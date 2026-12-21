<template>
  <view class="pa-page map-page">
    <PaperNav eyebrow="PL. 03 · CITY PLAN" title="佛罗伦萨舆图" />

    <view class="map-body pa-enter">
      <view class="map-head">
        <view class="map-head-left">
          <text class="map-eyebrow">PLAN · 1504</text>
          <text class="map-title">上午的城</text>
        </view>
        <view class="map-stamp">
          <text class="map-stamp-num">{{ visitedCount }}/{{ places.length }}</text>
          <text class="map-stamp-label">已落印</text>
        </view>
      </view>

      <view class="map-plate">
        <view class="map-grid"></view>
        <view class="map-wall"></view>
        <view class="map-river"></view>
        <text class="map-caption">FIG. 05 · 阿诺河畔的佛罗伦萨</text>

        <view
          v-for="place in places"
          :key="place.id"
          class="map-hotspot"
          :class="{ 'is-visited': visitedMap[place.id] }"
          :style="{ left: place.hotspot.x * 100 + '%', top: place.hotspot.y * 100 + '%' }"
          @click="openPlace(place)"
        >
          <view class="hotspot-pin">
            <Seal
              :char="place.sealChar"
              :size="64"
              :state="visitedMap[place.id] ? 'earned' : 'ghost'"
              :animate="false"
            />
          </view>
          <text class="hotspot-name">{{ place.name }}</text>
        </view>
      </view>

      <view class="map-hint-row">
        <text class="map-hint">轻触地图上的地点或下方条目，翻开这一处的史料；到访即可落下地点印。</text>
      </view>

      <view class="map-list">
        <view
          v-for="place in places"
          :key="place.id"
          class="place-row"
          :class="{ 'is-visited': visitedMap[place.id] }"
          @click="openPlace(place)"
        >
          <Seal
            :char="place.sealChar"
            :size="56"
            :state="visitedMap[place.id] ? 'earned' : 'ghost'"
            :animate="false"
          />
          <view class="place-info">
            <text class="place-name">{{ place.name }}</text>
            <text class="place-brief">{{ place.brief }}</text>
          </view>
          <text class="place-state">{{ visitedMap[place.id] ? '已落印' : '未到访' }}</text>
        </view>
      </view>
    </view>

    <BottomSheet :visible="sheet.visible" :eyebrow="sheetEyebrow" :title="sheetTitle" @close="closeSheet">
      <view v-if="currentPlace" class="place-sheet">
        <text class="sheet-meta">{{ currentPlace.era }} · {{ currentPlace.tag }} / {{ currentPlace.en }}</text>
        <text class="place-sheet-text">{{ currentPlace.history }}</text>

        <view class="sheet-quote">
          <view class="sheet-quote-bar"></view>
          <text class="sheet-quote-text">{{ currentPlace.quote.text }}</text>
        </view>
        <text class="quote-by">—— {{ currentPlace.quote.by }}</text>

        <view class="sheet-actions">
          <PaperButton
            :text="currentPlaceVisited ? '已落印 · 地点印已收入手记' : '落印 · 我来过这里'"
            :disabled="currentPlaceVisited"
            @click="stampPlace"
          />
        </view>

        <view class="sheet-links">
          <view v-if="relatedDoor" class="sheet-link" @click="goDoor">
            <text class="sheet-link-text">走进相关暗门 · {{ relatedDoor.title }} →</text>
          </view>
          <view v-if="relatedEncounter" class="sheet-link" @click="goEncounter">
            <text class="sheet-link-text">翻开相关城事 · {{ relatedEncounter.title }} →</text>
          </view>
        </view>
      </view>
    </BottomSheet>
  </view>
</template>

<script setup>
import { reactive, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getPlacesSorted, getPlaceById } from '../../data/places.js'
import { getDoorById } from '../../data/doors.js'
import { getEncounter } from '../../data/encounters.js'
import { track, EVENTS } from '../../services/analytics.js'
import { journeyState, reloadJourney, visitPlace } from '../../store/journey.js'
import PaperNav from '../../components/PaperNav.vue'
import BottomSheet from '../../components/BottomSheet.vue'
import PaperButton from '../../components/PaperButton.vue'
import Seal from '../../components/Seal.vue'

const places = getPlacesSorted()

const state = computed(() => journeyState.data)
const visitedMap = computed(() => {
  const raw = (state.value && state.value.places) || {}
  const map = {}
  Object.keys(raw).forEach((id) => {
    if (raw[id]) map[id] = true
  })
  return map
})
const visitedCount = computed(() => Object.keys(visitedMap.value).length)

const sheet = reactive({
  visible: false,
  placeId: ''
})

const currentPlace = computed(() => getPlaceById(sheet.placeId))
const currentPlaceVisited = computed(() => !!visitedMap.value[sheet.placeId])
const sheetTitle = computed(() => (currentPlace.value ? currentPlace.value.name : ''))
const sheetEyebrow = computed(() => (currentPlace.value ? `地点志 · ${currentPlace.value.era}` : '地点志'))
const relatedDoor = computed(() => {
  const id = currentPlace.value && currentPlace.value.relatedDoorId
  return id ? getDoorById(id) : null
})
const relatedEncounter = computed(() => {
  const id = currentPlace.value && currentPlace.value.relatedEncounterId
  return id ? getEncounter(id) : null
})

const haptic = () => {
  try {
    if (typeof uni !== 'undefined' && uni.vibrateShort) uni.vibrateShort({ fail: () => {} })
  } catch (e) {
    // 忽略设备能力差异
  }
}

const openPlace = (place) => {
  sheet.placeId = place.id
  sheet.visible = true
}

const closeSheet = () => {
  sheet.visible = false
}

const stampPlace = () => {
  if (!currentPlace.value || currentPlaceVisited.value) return
  haptic()
  visitPlace(currentPlace.value.id)
  track(EVENTS.PLACE_VISIT, { placeId: currentPlace.value.id })
  try {
    uni.showToast({ title: '地点印已落下', icon: 'none' })
  } catch (e) {
    // 忽略提示异常
  }
}

const goDoor = () => {
  if (!currentPlace.value || !currentPlace.value.relatedDoorId) return
  const id = currentPlace.value.relatedDoorId
  sheet.visible = false
  uni.navigateTo({ url: `/pages/door/door?id=${id}` })
}

const goEncounter = () => {
  if (!currentPlace.value || !currentPlace.value.relatedEncounterId) return
  const id = currentPlace.value.relatedEncounterId
  sheet.visible = false
  uni.navigateTo({ url: `/pages/encounter/encounter?id=${id}` })
}

onShow(() => {
  reloadJourney()
  if (!journeyState.data.onboardedAt) {
    uni.reLaunch({ url: '/pages/onboarding/onboarding' })
    return
  }
  track(EVENTS.MAP_OPEN, { visited: visitedCount.value })
})
</script>

<style lang="scss" scoped>
.map-page {
  padding-bottom: 72rpx;
}

.map-body {
  padding: 8rpx 32rpx 0;
}

.map-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.map-head-left {
  display: flex;
  flex-direction: column;
}

.map-eyebrow {
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
}

.map-title {
  @include pa-serif;
  font-size: $pa-fs-h2;
  line-height: 1.25;
  color: $pa-ink;
}

.map-stamp {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding: 10rpx 18rpx;
  border: 2rpx solid $pa-vermilion;
  border-radius: $pa-radius-tag;
  background-color: $pa-card;
  box-shadow: $pa-shadow-vermilion-sm;
}

.map-stamp-num {
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 30rpx;
  line-height: 1.25;
  color: $pa-vermilion;
}

.map-stamp-label {
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-vermilion-deep;
  letter-spacing: 0.08em;
}

.map-plate {
  position: relative;
  height: 640rpx;
  border: 2rpx solid $pa-ink;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-offset-sm;
  background-color: $pa-paper-deep;
  overflow: hidden;
}

.map-grid {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background-image:
    repeating-linear-gradient(
      0deg,
      rgba(29, 25, 21, 0.05) 0,
      rgba(29, 25, 21, 0.05) 2rpx,
      transparent 2rpx,
      transparent 56rpx
    ),
    repeating-linear-gradient(
      90deg,
      rgba(29, 25, 21, 0.05) 0,
      rgba(29, 25, 21, 0.05) 2rpx,
      transparent 2rpx,
      transparent 56rpx
    );
  pointer-events: none;
}

.map-wall {
  position: absolute;
  left: 34rpx;
  right: 34rpx;
  top: 34rpx;
  bottom: 34rpx;
  border: 2rpx dashed $pa-line-strong;
  border-radius: 8rpx;
  pointer-events: none;
}

.map-river {
  position: absolute;
  left: -20%;
  top: 68%;
  width: 140%;
  height: 84rpx;
  background-color: rgba(35, 66, 92, 0.14);
  border-top: 2rpx solid rgba(35, 66, 92, 0.28);
  border-bottom: 2rpx solid rgba(35, 66, 92, 0.28);
  transform: rotate(-7deg);
  pointer-events: none;
}

.map-caption {
  position: absolute;
  left: 22rpx;
  bottom: 16rpx;
  z-index: 2;
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.3;
  letter-spacing: 0.12em;
  color: $pa-ink-3;
}

.map-hotspot {
  position: absolute;
  z-index: 3;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8rpx;
}

.hotspot-pin {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background-color: $pa-card;
  border: 2rpx solid $pa-line-strong;
  box-shadow: $pa-shadow-offset-sm;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.map-hotspot.is-visited .hotspot-pin {
  border-color: $pa-vermilion;
  box-shadow: $pa-shadow-vermilion-sm;
}

.hotspot-name {
  margin-top: 6rpx;
  padding: 2rpx 10rpx;
  font-size: $pa-fs-micro;
  line-height: 1.35;
  color: $pa-ink;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-tag;
  white-space: nowrap;
}

.map-hotspot.is-visited .hotspot-name {
  border-color: $pa-vermilion;
  color: $pa-vermilion-deep;
}

.map-hint-row {
  margin-top: 20rpx;
}

.map-hint {
  display: block;
  font-size: $pa-fs-caption;
  line-height: 1.65;
  color: $pa-ink-3;
  letter-spacing: 0.02em;
}

.map-list {
  margin-top: 24rpx;
  padding: 0 24rpx;
  background-color: $pa-card;
  border: $pa-border;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-card;
}

.place-row {
  display: flex;
  align-items: center;
  min-height: 132rpx;
  padding: 20rpx 0;
  border-bottom: 2rpx dashed $pa-line;
  box-sizing: border-box;

  &:last-child {
    border-bottom: none;
  }
}

.place-info {
  flex: 1;
  min-width: 0;
  margin-left: 20rpx;
  display: flex;
  flex-direction: column;
}

.place-name {
  @include pa-serif;
  font-size: $pa-fs-card;
  line-height: 1.35;
  color: $pa-ink;
}

.place-brief {
  margin-top: 4rpx;
  font-size: $pa-fs-caption;
  line-height: 1.55;
  color: $pa-ink-2;
}

.place-state {
  margin-left: 16rpx;
  flex-shrink: 0;
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-ink-3;
  letter-spacing: 0.04em;
}

.place-row.is-visited .place-state {
  color: $pa-sage;
}

.place-sheet {
  padding-bottom: 8rpx;
}

.sheet-meta {
  display: block;
  @include pa-eyebrow;
  margin-bottom: 16rpx;
}

.place-sheet-text {
  display: block;
  font-size: $pa-fs-note;
  line-height: 1.85;
  color: $pa-ink;
}

.sheet-quote {
  margin-top: 24rpx;
  display: flex;
  align-items: stretch;
}

.sheet-quote-bar {
  width: 6rpx;
  flex-shrink: 0;
  background-color: $pa-vermilion;
}

.sheet-quote-text {
  flex: 1;
  min-width: 0;
  margin-left: 18rpx;
  @include pa-serif;
  font-size: $pa-fs-body;
  line-height: 1.65;
  color: $pa-ink;
}

.quote-by {
  display: block;
  margin-top: 8rpx;
  padding-left: 24rpx;
  font-size: $pa-fs-caption;
  line-height: 1.5;
  color: $pa-ink-3;
  text-align: right;
}

.sheet-actions {
  margin-top: 32rpx;
}

.sheet-links {
  margin-top: 12rpx;
}

.sheet-link {
  min-height: 88rpx;
  display: flex;
  align-items: center;
}

.sheet-link-text {
  font-size: $pa-fs-small;
  line-height: 1.5;
  color: $pa-prussian;
  text-decoration: underline;
  text-underline-offset: 6rpx;
  text-decoration-color: $pa-line-strong;
}
</style>
