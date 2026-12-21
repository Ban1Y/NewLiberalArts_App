<template>
  <view class="pa-page chrono-page">
    <PaperNav eyebrow="CHRONOLOGY · 1450–1650" title="1504 前后" />

    <view class="chrono-body pa-enter">
      <view class="chrono-head">
        <view class="chrono-head-left">
          <text class="chrono-eyebrow">TIMELINE · 年表</text>
          <text class="chrono-title">把落印放回时间里</text>
        </view>
        <view class="chrono-stamp">
          <text class="chrono-stamp-num">{{ decidedCount }}/{{ doorEventsCount }}</text>
          <text class="chrono-stamp-label">暗门已落印</text>
        </view>
      </view>
      <text class="chrono-desc">从穹顶落成到伽利略受审，十四件事串起文艺复兴的起落。你在暗门里落下的每一枚印，都能在这条时间线上找到它的位置。</text>

      <view class="chrono-list">
        <view
          v-for="(event, index) in events"
          :key="event.id"
          class="chrono-item"
          :class="{ 'is-door': !!event.doorId, 'is-decided': isDoorDecided(event.doorId) }"
          @click="openEvent(event)"
        >
          <view class="chrono-year">
            <text class="chrono-year-text">{{ event.year }}</text>
          </view>
          <view class="chrono-rail">
            <view class="chrono-dot"></view>
            <view v-if="index < events.length - 1" class="chrono-line"></view>
          </view>
          <view class="chrono-card">
            <view class="chrono-card-head">
              <text class="chrono-place">{{ event.place }}</text>
              <view v-if="event.doorId" class="chrono-door-tag">
                <text class="chrono-door-tag-text">{{ isDoorDecided(event.doorId) ? '已落印' : '暗门' }}</text>
              </view>
            </view>
            <text class="chrono-event-title">{{ event.title }}</text>
            <text class="chrono-event-summary">{{ event.summary }}</text>
            <view v-if="event.doorId" class="chrono-seal">
              <Seal
                :char="doorSeal(event.doorId)"
                :size="44"
                :state="isDoorDecided(event.doorId) ? 'earned' : 'ghost'"
                :animate="false"
              />
              <text class="chrono-seal-text">{{ doorTitle(event.doorId) }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <BottomSheet :visible="sheet.visible" :eyebrow="sheet.eyebrow" :title="sheet.title" @close="closeSheet">
      <view v-if="currentEvent" class="event-sheet">
        <text class="event-sheet-place">{{ currentEvent.year }} · {{ currentEvent.place }}</text>
        <text class="event-sheet-text">{{ currentEvent.summary }}</text>
        <view v-if="currentEvent.doorId" class="event-sheet-door">
          <view class="event-sheet-door-info">
            <text class="event-sheet-door-label">对应暗门</text>
            <text class="event-sheet-door-title">{{ doorTitle(currentEvent.doorId) }} · {{ doorEra(currentEvent.doorId) }}</text>
          </view>
          <PaperButton
            :text="isDoorDecided(currentEvent.doorId) ? '回看这一页' : '去这一页'"
            type="outline"
            :block="false"
            @click="goDoor(currentEvent.doorId)"
          />
        </view>
        <view v-else class="event-sheet-actions">
          <PaperButton text="知道了" @click="closeSheet" />
        </view>
      </view>
    </BottomSheet>
  </view>
</template>

<script setup>
import { reactive, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getChronologySorted, getChronologyEventById } from '../../data/chronology.js'
import { getDoorById } from '../../data/doors.js'
import { isDoorDecided } from '../../services/progress.js'
import { track, EVENTS } from '../../services/analytics.js'
import { journeyState, reloadJourney } from '../../store/journey.js'
import PaperNav from '../../components/PaperNav.vue'
import BottomSheet from '../../components/BottomSheet.vue'
import PaperButton from '../../components/PaperButton.vue'
import Seal from '../../components/Seal.vue'

const events = getChronologySorted()

const state = computed(() => journeyState.data)
const doorEventsCount = computed(() => new Set(events.filter((e) => e.doorId).map((e) => e.doorId)).size)
const decidedCount = computed(() => {
  const ids = new Set(events.filter((e) => e.doorId).map((e) => e.doorId))
  let count = 0
  ids.forEach((id) => {
    if (isDoorDecided(state.value, id)) count++
  })
  return count
})

const sheet = reactive({
  visible: false,
  eventId: '',
  eyebrow: '',
  title: ''
})

const currentEvent = computed(() => getChronologyEventById(sheet.eventId))
const doorTitle = (id) => {
  const door = getDoorById(id)
  return door ? door.title : id
}
const doorSeal = (id) => {
  const door = getDoorById(id)
  return door ? door.sealChar : '印'
}
const doorEra = (id) => {
  const door = getDoorById(id)
  return door ? `${door.era.year} · ${door.era.place}` : ''
}

const openEvent = (event) => {
  Object.assign(sheet, {
    visible: true,
    eventId: event.id,
    eyebrow: event.doorId ? '年表 · 暗门事件' : '年表 · 历史一页',
    title: event.title
  })
}

const closeSheet = () => {
  sheet.visible = false
}

const goDoor = (doorId) => {
  if (!doorId) return
  sheet.visible = false
  uni.navigateTo({ url: `/pages/door/door?id=${doorId}` })
}

onShow(() => {
  reloadJourney()
  if (!journeyState.data.onboardedAt) {
    uni.reLaunch({ url: '/pages/onboarding/onboarding' })
    return
  }
  track(EVENTS.CHRONO_OPEN, { decided: decidedCount.value })
})
</script>

<style lang="scss" scoped>
.chrono-page {
  padding-bottom: 72rpx;
}

.chrono-body {
  padding: 8rpx 32rpx 0;
}

.chrono-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.chrono-head-left {
  display: flex;
  flex-direction: column;
}

.chrono-eyebrow {
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
}

.chrono-title {
  @include pa-serif;
  font-size: $pa-fs-h2;
  line-height: 1.25;
  color: $pa-ink;
}

.chrono-stamp {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding: 10rpx 18rpx;
  border: 2rpx solid $pa-vermilion;
  border-radius: $pa-radius-tag;
  background-color: $pa-card;
  box-shadow: $pa-shadow-vermilion-sm;
}

.chrono-stamp-num {
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 30rpx;
  line-height: 1.25;
  color: $pa-vermilion;
}

.chrono-stamp-label {
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-vermilion-deep;
  letter-spacing: 0.08em;
}

.chrono-desc {
  display: block;
  margin-top: 16rpx;
  font-size: $pa-fs-caption;
  line-height: 1.75;
  color: $pa-ink-2;
}

.chrono-list {
  margin-top: 28rpx;
}

.chrono-item {
  display: flex;
  align-items: stretch;
}

.chrono-year {
  width: 96rpx;
  flex-shrink: 0;
  padding-top: 8rpx;
  text-align: right;
}

.chrono-year-text {
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 32rpx;
  line-height: 1.2;
  color: $pa-ink-3;
}

.chrono-item.is-door .chrono-year-text {
  color: $pa-ink;
}

.chrono-item.is-decided .chrono-year-text {
  color: $pa-vermilion;
}

.chrono-rail {
  width: 36rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 16rpx;
}

.chrono-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  border: 2rpx solid $pa-line-strong;
  background-color: $pa-paper;
  box-sizing: border-box;
  flex-shrink: 0;
}

.chrono-item.is-door .chrono-dot {
  border-color: $pa-vermilion;
  background-color: $pa-vermilion-soft;
}

.chrono-item.is-decided .chrono-dot {
  background-color: $pa-vermilion;
}

.chrono-line {
  flex: 1;
  width: 0;
  margin-top: 6rpx;
  border-left: 2rpx dashed $pa-line-strong;
}

.chrono-card {
  flex: 1;
  min-width: 0;
  margin-left: 8rpx;
  margin-bottom: 20rpx;
  padding: 18rpx 20rpx;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-card;

  &:active {
    transform: translate(2rpx, 2rpx);
    box-shadow: $pa-shadow-press;
  }
}

.chrono-item.is-door .chrono-card {
  border-color: $pa-line-strong;
}

.chrono-item.is-decided .chrono-card {
  border-color: $pa-vermilion;
  box-shadow: $pa-shadow-vermilion-card;
}

.chrono-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.chrono-place {
  @include pa-eyebrow;
}

.chrono-door-tag {
  padding: 2rpx 10rpx;
  border: 2rpx solid $pa-line-strong;
  border-radius: $pa-radius-tag;
}

.chrono-door-tag-text {
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-ink-2;
}

.chrono-item.is-decided .chrono-door-tag {
  border-color: $pa-vermilion;
  background-color: $pa-vermilion-soft;
}

.chrono-item.is-decided .chrono-door-tag-text {
  color: $pa-vermilion-deep;
}

.chrono-event-title {
  display: block;
  margin-top: 8rpx;
  @include pa-serif;
  font-size: 30rpx;
  line-height: 1.4;
  color: $pa-ink;
}

.chrono-event-summary {
  display: block;
  margin-top: 8rpx;
  font-size: $pa-fs-caption;
  line-height: 1.7;
  color: $pa-ink-2;
}

.chrono-seal {
  margin-top: 14rpx;
  display: flex;
  align-items: center;
}

.chrono-seal-text {
  margin-left: 12rpx;
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-ink-2;
  letter-spacing: 0.04em;
}

.event-sheet {
  padding-bottom: 8rpx;
}

.event-sheet-place {
  display: block;
  @include pa-eyebrow;
  margin-bottom: 12rpx;
}

.event-sheet-text {
  display: block;
  font-size: $pa-fs-note;
  line-height: 1.85;
  color: $pa-ink;
}

.event-sheet-door {
  margin-top: 28rpx;
  padding-top: 20rpx;
  border-top: 2rpx dashed $pa-line-strong;
}

.event-sheet-door-info {
  display: flex;
  flex-direction: column;
  margin-bottom: 16rpx;
}

.event-sheet-door-label {
  @include pa-eyebrow;
}

.event-sheet-door-title {
  margin-top: 4rpx;
  @include pa-serif;
  font-size: 34rpx;
  line-height: 1.35;
  color: $pa-ink;
}

.event-sheet-actions {
  margin-top: 28rpx;
}

@media (prefers-reduced-motion: reduce) {
  .chrono-card {
    &:active {
      transform: none;
    }
  }
}
</style>
