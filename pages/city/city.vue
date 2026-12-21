<template>
  <view class="pa-page city-page">
    <!-- 页头 -->
    <view class="city-head" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="city-head-row">
        <view class="city-head-left">
          <text class="city-eyebrow">佛罗伦萨 · 1504</text>
          <text class="city-title">上午的工坊</text>
        </view>
        <view class="city-head-actions">
          <view class="city-map-link" @click="goMap">
            <text class="city-map-link-text">舆图</text>
          </view>
          <view class="city-stamp" @click="goJournal">
            <text class="stamp-num">{{ explored }}/{{ doors.length }}</text>
            <text class="stamp-label">已落印</text>
          </view>
        </view>
      </view>
    </view>

    <view class="city-body">
      <!-- 全景 -->
      <view class="pano-wrap pa-enter">
        <PanoramaView :doors="panoramaDoors" @door="onDoorTap" />
      </view>

      <!-- 城事三则 -->
      <view class="city-section pa-enter pa-delay-1">
        <SectionHeader
          eyebrow="城里的三件小事"
          title="城事 · 三则"
          :right="doneEncounters + ' / 3 已落印'"
        />
        <scroll-view class="encounter-scroll" scroll-x :show-scrollbar="false">
          <view class="encounter-row">
            <view v-for="enc in encounters" :key="enc.id" class="encounter-cell">
              <ChapterCard
                :item="enc"
                :done="encounterMap[enc.id].done"
                :trait="encounterMap[enc.id].trait"
                @tap="onEncounterTap(enc)"
              />
            </view>
          </view>
        </scroll-view>
      </view>

      <!-- 城内索引 -->
      <view class="city-index pa-enter pa-delay-2">
        <text class="city-index-label">城内索引</text>
        <view class="city-index-links">
          <view class="city-index-link" @click="goFigures">
            <text class="city-index-link-text">城里的名字</text>
          </view>
          <view class="city-index-link" @click="goLibrary">
            <text class="city-index-link-text">史料词条</text>
          </view>
          <view class="city-index-link" @click="goChronology">
            <text class="city-index-link-text">时间轴</text>
          </view>
        </view>
      </view>

      <!-- 回望票根 -->
      <view v-if="canReview" class="review-wrap pa-enter pa-delay-3">
        <view class="review-ticket" @click="goReview">
          <view class="review-left">
            <text class="review-eyebrow">回望</text>
            <text class="review-title">{{ reviewTitle }}</text>
            <text class="review-desc">{{ reviewDesc }}</text>
          </view>
          <view class="review-right">
            <view class="review-seals">
              <Seal
                v-for="item in previewSeals"
                :key="item.id"
                :char="item.sealChar"
                :size="52"
                :animate="false"
              />
            </view>
            <text class="review-arrow">→</text>
          </view>
        </view>
      </view>
      <view v-else class="review-lock">
        <view class="review-lock-left">
          <text class="review-lock-eyebrow">回望 · 尚未开启</text>
          <text class="review-lock-text">再落印 {{ missing }} 页暗门，即可回望来路</text>
        </view>
        <view class="review-lock-dots">
          <view
            v-for="n in doors.length"
            :key="n"
            class="lock-dot"
            :class="{ 'is-on': n <= explored }"
          ></view>
        </view>
      </view>
    </view>

    <!-- 说明抽屉 -->
    <BottomSheet :visible="sheet.visible" :eyebrow="sheet.eyebrow" :title="sheet.title" @close="closeSheet">
      <view class="sheet-body">
        <text v-if="sheet.meta" class="sheet-meta">{{ sheet.meta }}</text>
        <text class="sheet-text">{{ sheet.text }}</text>
        <view class="sheet-actions">
          <PaperButton :text="sheet.actionText || '知道了'" @click="onSheetAction" />
        </view>
      </view>
    </BottomSheet>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import env from '../../config/env.js'
import { getDoorsSorted } from '../../data/doors.js'
import { getEncountersSorted, getEncounter } from '../../data/encounters.js'
import { getReading } from '../../data/tendencies.js'
import { doorChoice, countDecidedDoors } from '../../services/storage.js'
import { isDoorUnlocked, isDoorDecided, canEnterReview, missingForReview, countDoneEncounters } from '../../services/progress.js'
import { track, EVENTS } from '../../services/analytics.js'
import { journeyState, reloadJourney } from '../../store/journey.js'
import PanoramaView from '../../components/PanoramaView.vue'
import SectionHeader from '../../components/SectionHeader.vue'
import ChapterCard from '../../components/ChapterCard.vue'
import BottomSheet from '../../components/BottomSheet.vue'
import PaperButton from '../../components/PaperButton.vue'
import Seal from '../../components/Seal.vue'

const doors = getDoorsSorted()
const encounters = getEncountersSorted()

const statusBarHeight = ref(0)
try {
  const info = typeof uni.getWindowInfo === 'function' ? uni.getWindowInfo() : uni.getSystemInfoSync()
  statusBarHeight.value = (info && info.statusBarHeight) || 0
} catch (e) {
  statusBarHeight.value = 0
}

const state = computed(() => journeyState.data)
const explored = computed(() => countDecidedDoors(state.value))
const doneEncounters = computed(() => countDoneEncounters(state.value))
const canReview = computed(() => canEnterReview(state.value))
const missing = computed(() => missingForReview(state.value))

const panoramaDoors = computed(() =>
  doors.map((door) => ({
    id: door.id,
    title: door.title,
    sealChar: door.sealChar,
    hotspot: door.hotspot,
    state: isDoorDecided(state.value, door.id)
      ? 'decided'
      : isDoorUnlocked(state.value, door.id)
        ? 'unlocked'
        : 'locked'
  }))
)

const encounterMap = computed(() => {
  const map = {}
  encounters.forEach((enc) => {
    const record = (state.value.encounters && state.value.encounters[enc.id]) || {}
    map[enc.id] = { done: !!record.done, trait: record.choice || '' }
  })
  return map
})

const previewSeals = computed(() =>
  doors
    .filter((door) => isDoorDecided(state.value, door.id))
    .slice(0, 3)
    .map((door) => ({ id: door.id, sealChar: door.sealChar }))
)

const reviewTitle = computed(() =>
  state.value.summaryCreatedAt ? '回望 · 已结业' : '回望 · 已可开启'
)
const reviewDesc = computed(() =>
  state.value.summaryCreatedAt
    ? '结业手记已收入手记，可随时重读'
    : `${explored.value} 扇已落印，翻开这一页读读自己的选择`
)

const sheet = reactive({
  visible: false,
  eyebrow: '',
  title: '',
  meta: '',
  text: '',
  actionText: '',
  actionType: '',
  target: ''
})

const closeSheet = () => {
  sheet.visible = false
}

const openSheet = (payload) => {
  Object.assign(sheet, {
    visible: true,
    eyebrow: payload.eyebrow || '',
    title: payload.title || '',
    meta: payload.meta || '',
    text: payload.text || '',
    actionText: payload.actionText || '',
    actionType: payload.actionType || '',
    target: payload.target || ''
  })
}

onShow(() => {
  reloadJourney()
  if (!journeyState.data.onboardedAt) {
    uni.reLaunch({ url: '/pages/onboarding/onboarding' })
    return
  }
  track(EVENTS.CITY_OPEN, {
    explored: explored.value,
    encounters: doneEncounters.value
  })
})

const lockHintEncounter = (doorId) => {
  const required = { A: 'authority', B: 'authority', C: 'taboo', D: 'aesthetic' }[doorId]
  return required ? getEncounter(required) : null
}

const onDoorTap = (doorId) => {
  const door = doors.find((item) => item.id === doorId)
  if (!door) return
  if (isDoorDecided(state.value, doorId)) {
    uni.navigateTo({ url: `/pages/door/door?id=${doorId}` })
    return
  }
  if (isDoorUnlocked(state.value, doorId)) {
    uni.navigateTo({ url: `/pages/door/door?id=${doorId}` })
    return
  }
  const enc = lockHintEncounter(doorId)
  openSheet({
    eyebrow: `暗门 ${doorId} · 尚未开启`,
    title: door.title,
    meta: `${door.era.year} · ${door.era.place} / ${door.era.tag}`,
    text: `这扇门被一团雾遮着。先去城里经历『${enc ? enc.sealTitle : '城事'}』一页，它才会显出来。`,
    actionText: enc ? `去经历 · ${enc.sealTitle}` : '回到城页',
    actionType: enc ? 'encounter' : 'close',
    target: enc ? enc.id : ''
  })
}

const onEncounterTap = (enc) => {
  if (!encounterMap.value[enc.id].done) {
    uni.navigateTo({ url: `/pages/encounter/encounter?id=${enc.id}` })
    return
  }
  const trait = encounterMap.value[enc.id].trait
  const record = state.value.encounters[enc.id] || {}
  openSheet({
    eyebrow: `城事 · 已落印`,
    title: enc.title,
    meta: `${enc.place} · ${trait}`,
    text: getReading(trait) || '这一页已经翻过去了。',
    actionText: '去手记看看',
    actionType: 'journal'
  })
}

const onSheetAction = () => {
  const type = sheet.actionType
  const target = sheet.target
  sheet.visible = false
  if (type === 'encounter' && target) {
    uni.navigateTo({ url: `/pages/encounter/encounter?id=${target}` })
  } else if (type === 'journal') {
    uni.switchTab({ url: '/pages/journal/journal' })
  }
}

const goJournal = () => {
  uni.switchTab({ url: '/pages/journal/journal' })
}

const goReview = () => {
  if (!canReview.value) return
  uni.navigateTo({ url: '/pages/review/review' })
}

const goMap = () => {
  uni.navigateTo({ url: '/pages/map/map' })
}

const goFigures = () => {
  uni.navigateTo({ url: '/pages/figures/figures' })
}

const goLibrary = () => {
  uni.navigateTo({ url: '/pages/library/library' })
}

const goChronology = () => {
  uni.navigateTo({ url: '/pages/chronology/chronology' })
}
</script>

<style lang="scss" scoped>
.city-page {
  padding-bottom: 64rpx;
}

.city-head {
  padding-left: 32rpx;
  padding-right: 32rpx;
}

.city-head-row {
  height: 104rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.city-head-left {
  display: flex;
  flex-direction: column;
}

.city-head-actions {
  display: flex;
  align-items: center;
}

.city-map-link {
  min-width: 88rpx;
  min-height: 88rpx;
  margin-right: 14rpx;
  padding: 0 18rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  border: 2rpx solid $pa-line-strong;
  border-radius: $pa-radius-tag;
  background-color: $pa-card;
  transition: transform 120ms ease-out, background-color 120ms ease-out;

  &:active {
    transform: translate(2rpx, 2rpx);
    background-color: $pa-paper-deep;
  }
}

.city-map-link-text {
  font-size: $pa-fs-caption;
  line-height: 1.4;
  letter-spacing: 0.08em;
  color: $pa-ink-2;
}

.city-eyebrow {
  @include pa-eyebrow;
}

.city-title {
  @include pa-serif;
  font-size: $pa-fs-h2;
  line-height: 1.25;
  color: $pa-ink;
}

.city-stamp {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding: 10rpx 18rpx;
  border: 2rpx solid $pa-vermilion;
  border-radius: $pa-radius-tag;
  background-color: $pa-card;
  box-shadow: $pa-shadow-vermilion-sm;
  transition: transform 120ms ease-out, box-shadow 120ms ease-out;

  &:active {
    transform: translate(2rpx, 2rpx);
    box-shadow: none;
  }
}

.stamp-num {
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 32rpx;
  line-height: 1.2;
  color: $pa-vermilion;
}

.stamp-label {
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-vermilion-deep;
  letter-spacing: 0.08em;
}

.city-body {
  padding: 8rpx 32rpx 0;
}

.pano-wrap {
  margin-bottom: 44rpx;
}

.city-section {
  margin-bottom: 32rpx;
}

.city-index {
  margin-bottom: 32rpx;
  padding: 8rpx 20rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-card;
}

.city-index-label {
  @include pa-eyebrow;
  flex-shrink: 0;
}

.city-index-links {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.city-index-link {
  min-height: 88rpx;
  padding: 0 10rpx;
  display: flex;
  align-items: center;

  &:last-child {
    padding-right: 0;
  }
}

.city-index-link-text {
  font-size: $pa-fs-caption;
  line-height: 1.4;
  color: $pa-vermilion-deep;
  text-decoration: underline;
  text-underline-offset: 6rpx;
  text-decoration-color: $pa-line-strong;
}

.encounter-scroll {
  width: calc(100% + 64rpx);
  margin-left: -32rpx;
}

.encounter-row {
  display: flex;
  align-items: stretch;
  width: max-content;
  padding: 8rpx 32rpx 14rpx;
}

.encounter-cell {
  margin-right: 20rpx;

  &:last-child {
    margin-right: 0;
  }
}

.review-ticket {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 26rpx 28rpx;
  background-color: $pa-card;
  border: 2rpx solid $pa-ink;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-offset-sm;
  transition: transform 140ms ease-out, box-shadow 140ms ease-out;

  &::before,
  &::after {
    content: '';
    position: absolute;
    top: 50%;
    width: 24rpx;
    height: 24rpx;
    margin-top: -12rpx;
    border-radius: 50%;
    background-color: $pa-paper;
    border: 2rpx solid $pa-ink;
    box-sizing: border-box;
    z-index: 2;
  }

  &::before {
    left: -13rpx;
    border-left-color: transparent;
  }

  &::after {
    right: -13rpx;
    border-right-color: transparent;
  }

  &:active {
    transform: translate(3rpx, 3rpx);
    box-shadow: $pa-shadow-press;
  }
}

.review-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.review-eyebrow {
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
}

.review-title {
  @include pa-serif;
  font-size: 34rpx;
  line-height: 1.35;
  color: $pa-ink;
  margin-top: 4rpx;
}
.review-desc {
  margin-top: 6rpx;
  font-size: $pa-fs-caption;
  line-height: 1.5;
  color: $pa-ink-2;
}

.review-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  margin-left: 20rpx;
  padding-left: 20rpx;
  border-left: 2rpx dashed $pa-line-strong;
  flex-shrink: 0;
}

.review-seals {
  display: flex;
  align-items: center;

  .seal + .seal {
    margin-left: 6rpx;
  }
}

.review-arrow {
  margin-top: 6rpx;
  font-size: 28rpx;
  color: $pa-ink-3;
}

.review-lock {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 24rpx;
  background-color: $pa-paper-deep;
  border: 2rpx dashed $pa-line-strong;
  border-radius: $pa-radius-card;
}

.review-lock-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.review-lock-eyebrow {
  @include pa-eyebrow;
  color: $pa-ink-3;
  margin-bottom: 4rpx;
}

.review-lock-text {
  font-size: $pa-fs-caption;
  line-height: 1.55;
  color: $pa-ink-2;
  letter-spacing: 0.02em;
}

.review-lock-dots {
  display: flex;
  align-items: center;
  margin-left: 20rpx;
  flex-shrink: 0;
}

.lock-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  border: 2rpx solid $pa-line-strong;
  background-color: transparent;
  margin-left: 10rpx;

  &:first-child {
    margin-left: 0;
  }

  &.is-on {
    border-color: $pa-vermilion;
    background-color: $pa-vermilion;
  }
}

.sheet-body {
  padding-bottom: 8rpx;
}

.sheet-meta {
  display: block;
  @include pa-eyebrow;
  margin-bottom: 12rpx;
}

.sheet-text {
  display: block;
  font-size: $pa-fs-note;
  line-height: 1.8;
  color: $pa-ink;
}

.sheet-actions {
  margin-top: 32rpx;
}

@media (prefers-reduced-motion: reduce) {
  .review-ticket,
  .city-stamp,
  .city-map-link {
    transition: none;

    &:active {
      transform: none;
    }
  }
}
</style>
