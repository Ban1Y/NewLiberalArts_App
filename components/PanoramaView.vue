<template>
  <view class="pano">
    <template v-if="isPanorama">
      <view class="pano-plate-tag">
        <text class="pano-plate-tag-text">PL. 02 · 上午的工坊</text>
      </view>
      <movable-area class="pano-area">
        <movable-view
          class="pano-view"
          direction="horizontal"
          :x="panX"
          :damping="28"
          :out-of-bounds="false"
          @change="onPanChange"
        >
          <image
            class="pano-img"
            :src="image"
            mode="aspectFill"
            @load="onImgLoad"
            @error="onImgError"
          ></image>
          <view class="pano-shade"></view>

          <view
            v-for="door in doors"
            :key="door.id"
            class="hotspot"
            :class="'is-' + door.state"
            :style="{ left: door.hotspot.x * 100 + '%', top: door.hotspot.y * 100 + '%' }"
            @click="onDoor(door)"
          >
            <view class="hotspot-ring"></view>
            <view class="hotspot-chip">
              <template v-if="door.state === 'locked'">
                <view class="lock-icon">
                  <view class="lock-shackle"></view>
                  <view class="lock-body"></view>
                </view>
              </template>
              <Seal
                v-else
                :char="door.sealChar"
                :size="70"
                :state="door.state === 'decided' ? 'earned' : 'ghost'"
                :tone="door.state === 'decided' ? 'vermilion' : 'ink'"
                :animate="false"
              />
            </view>
            <text class="hotspot-label">{{ door.title }}</text>
          </view>
        </movable-view>
      </movable-area>

      <view v-if="!imgLoaded" class="pano-loading">
        <text class="pano-loading-text">{{ imgError ? '' : '正在展开工坊…' }}</text>
      </view>

      <view class="pano-dots">
        <view
          v-for="(dot, index) in dotList"
          :key="index"
          class="pano-dot"
          :class="{ 'is-active': index === activeDot }"
        ></view>
      </view>
    </template>

    <!-- 降级：静态底图 + 暗门条（入口不丢失） -->
    <view v-else class="pano-fallback">
      <image v-if="!imgError" class="pano-fallback-img" :src="image" mode="aspectFill" @error="onImgError"></image>
      <view v-else class="pano-fallback-plate">
        <text class="fallback-year">1504</text>
        <text class="fallback-text">工坊的灯还亮着</text>
      </view>
      <view class="fallback-doors">
        <view
          v-for="door in doors"
          :key="door.id"
          class="fallback-door"
          :class="'is-' + door.state"
          @click="onDoor(door)"
        >
          <text class="fallback-door-title">{{ door.title }}</text>
          <text class="fallback-door-state">{{ door.state === 'decided' ? '已落印' : door.state === 'unlocked' ? '可进入' : '未开启' }}</text>
        </view>
      </view>
    </view>

    <view class="pano-bar">
      <text class="pano-hint">左右拖动 · 寻找四扇暗门</text>
      <view class="gyro-toggle" @click="toggleGyro">
        <view class="gyro-dot" :class="{ 'is-on': gyroEnabled }"></view>
        <text class="gyro-text">{{ gyroEnabled ? '陀螺仪已开' : '陀螺仪' }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { onHide, onUnload } from '@dcloudio/uni-app'
import env from '../config/env.js'
import Seal from './Seal.vue'

const props = defineProps({
  doors: { type: Array, default: () => [] },
  image: { type: String, default: '/static/images/workshop-paper.jpg' }
})

const emit = defineEmits(['door'])

const imgError = ref(false)
const imgLoaded = ref(false)
const windowWidth = ref(375)
const panX = ref(-180)
const currentPanX = ref(-180)
const gyroEnabled = ref(false)
let gyroLast = 0

const isPanorama = computed(() => env.VR_MODE === 'panorama' && !imgError.value)
const dotList = computed(() => props.doors || [])
const activeDot = computed(() => {
  const w = windowWidth.value || 375
  const ratio = Math.max(0, Math.min(1, -currentPanX.value / w))
  return Math.min(Math.max(dotList.value.length - 1, 0), Math.round(ratio * Math.max(dotList.value.length - 1, 1)))
})

const clampPan = (x) => {
  const limit = windowWidth.value
  return Math.max(-limit, Math.min(0, x))
}

const setupWindow = () => {
  try {
    const info = typeof uni.getWindowInfo === 'function' ? uni.getWindowInfo() : uni.getSystemInfoSync()
    windowWidth.value = (info && info.windowWidth) || 375
  } catch (e) {
    windowWidth.value = 375
  }
  panX.value = -Math.round(windowWidth.value * 0.5)
  currentPanX.value = panX.value
}

onMounted(() => {
  setupWindow()
})

const stopGyro = () => {
  try {
    if (gyroEnabled.value) {
      uni.stopGyroscope({})
      if (typeof uni.offGyroscopeChange === 'function') uni.offGyroscopeChange()
    }
  } catch (e) {
    // 忽略设备能力差异
  }
  gyroEnabled.value = false
}

onHide(() => stopGyro())
onUnload(() => stopGyro())
onUnmounted(() => stopGyro())

const onImgLoad = () => {
  imgLoaded.value = true
}

const onImgError = () => {
  imgError.value = true
  stopGyro()
}

const onPanChange = (e) => {
  const detail = (e && e.detail) || {}
  if (typeof detail.x === 'number') {
    currentPanX.value = detail.x
  }
}

const onGyroChange = (res) => {
  if (!gyroEnabled.value) return
  const now = Date.now()
  const dt = gyroLast ? Math.min(0.05, (now - gyroLast) / 1000) : 0.02
  gyroLast = now
  let rate = res && typeof res.y === 'number' ? res.y : 0
  rate = Math.max(-3, Math.min(3, rate))
  const next = clampPan(currentPanX.value - rate * dt * 460)
  panX.value = next
  currentPanX.value = next
}

const toggleGyro = () => {
  if (gyroEnabled.value) {
    stopGyro()
    uni.showToast({ title: '陀螺仪已关闭', icon: 'none' })
    return
  }
  try {
    uni.startGyroscope({
      interval: 'game',
      success: () => {
        gyroEnabled.value = true
        gyroLast = Date.now()
        uni.onGyroscopeChange(onGyroChange)
        uni.showToast({ title: '转动手机探索工坊', icon: 'none' })
      },
      fail: () => {
        uni.showToast({ title: '当前设备不支持陀螺仪', icon: 'none' })
      }
    })
  } catch (e) {
    uni.showToast({ title: '当前设备不支持陀螺仪', icon: 'none' })
  }
}

const onDoor = (door) => {
  try {
    if (typeof uni !== 'undefined' && uni.vibrateShort) uni.vibrateShort({ fail: () => {} })
  } catch (e) {
    // 忽略设备能力差异
  }
  emit('door', door)
}
</script>

<style lang="scss" scoped>
.pano {
  position: relative;
  width: 100%;
}

.pano-plate-tag {
  position: absolute;
  left: 20rpx;
  top: 20rpx;
  z-index: 6;
  padding: 6rpx 14rpx;
  background-color: rgba(20, 17, 14, 0.68);
  border-radius: $pa-radius-tag;
  pointer-events: none;
}

.pano-plate-tag-text {
  display: block;
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.3;
  letter-spacing: 0.12em;
  color: $pa-cream;
}

.pano-area {
  width: 100%;
  height: 520rpx;
  border-radius: $pa-radius-card;
  overflow: hidden;
  border: 2rpx solid $pa-ink;
  background-color: $pa-ink;
  box-sizing: border-box;
}

.pano-view {
  width: 200%;
  height: 100%;
  position: relative;
}

.pano-img {
  width: 100%;
  height: 100%;
  display: block;
}

.pano-shade {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: linear-gradient(to bottom, rgba(16, 13, 11, 0.34), rgba(16, 13, 11, 0) 36%, rgba(16, 13, 11, 0.42));
  pointer-events: none;
}

.pano-loading {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 520rpx;
  border-radius: $pa-radius-card;
  background-color: $pa-paper-deep;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
}

.pano-loading-text {
  font-size: 24rpx;
  letter-spacing: 0.14em;
  color: $pa-ink-3;
}

.hotspot {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 6;
  width: 150rpx;
  padding: 8rpx 0;
}

.hotspot-chip {
  width: 86rpx;
  height: 86rpx;
  border-radius: 50%;
  background-color: rgba(251, 247, 237, 0.94);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6rpx 18rpx rgba(16, 13, 11, 0.45);
  position: relative;
  z-index: 1;
}

.hotspot-ring {
  position: absolute;
  top: 2rpx;
  width: 104rpx;
  height: 104rpx;
  border-radius: 50%;
  opacity: 0;
}

.hotspot-label {
  margin-top: 10rpx;
  font-size: 22rpx;
  line-height: 1.3;
  color: $pa-cream;
  background-color: rgba(20, 17, 14, 0.68);
  padding: 4rpx 14rpx;
  border-radius: 6rpx;
  white-space: nowrap;
}

.hotspot.is-unlocked {
  .hotspot-ring {
    border: 2rpx solid rgba(251, 247, 237, 0.85);
    animation: hotspotBreath 2.4s ease-in-out infinite;
  }
}

.hotspot.is-locked {
  .hotspot-chip {
    background-color: $pa-prussian-soft;
  }

  .hotspot-label {
    color: rgba(251, 247, 237, 0.82);
  }
}

.lock-icon {
  position: relative;
  width: 34rpx;
  height: 42rpx;
}

.lock-shackle {
  position: absolute;
  left: 7rpx;
  top: 0;
  width: 20rpx;
  height: 22rpx;
  border: 4rpx solid $pa-prussian;
  border-bottom: none;
  border-radius: 12rpx 12rpx 0 0;
  box-sizing: border-box;
}

.lock-body {
  position: absolute;
  left: 3rpx;
  bottom: 0;
  width: 28rpx;
  height: 22rpx;
  background-color: $pa-prussian;
  border-radius: 5rpx;
}

.pano-dots {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 118rpx;
  display: flex;
  justify-content: center;
  z-index: 4;
  pointer-events: none;
}

.pano-dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  margin: 0 8rpx;
  background-color: rgba(251, 247, 237, 0.45);

  &.is-active {
    background-color: $pa-cream;
    transform: scale(1.2);
  }
}

.pano-bar {
  margin-top: 8rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pano-hint {
  font-size: $pa-fs-caption;
  line-height: 1.5;
  color: $pa-ink-3;
  letter-spacing: 0.06em;
}

.gyro-toggle {
  display: flex;
  align-items: center;
  min-height: 88rpx;
  padding: 0 24rpx;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-tag;
  background-color: $pa-card;
  box-sizing: border-box;

  &:active {
    background-color: $pa-paper-deep;
  }
}

.gyro-dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background-color: $pa-line-strong;
  margin-right: 10rpx;

  &.is-on {
    background-color: $pa-vermilion;
  }
}

.gyro-text {
  font-size: $pa-fs-caption;
  color: $pa-ink-2;
  letter-spacing: 0.06em;
}

.pano-fallback {
  position: relative;
  height: 520rpx;
  border-radius: $pa-radius-card;
  overflow: hidden;
  border: 2rpx solid $pa-ink;
  background-color: $pa-ink;
}

.pano-fallback-img {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
}

.pano-fallback-plate {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background-color: $pa-paper-deep;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.fallback-year {
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 128rpx;
  color: $pa-line-strong;
  line-height: 1;
}

.fallback-text {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: $pa-ink-3;
  letter-spacing: 0.12em;
}

.fallback-doors {
  position: absolute;
  left: 20rpx;
  right: 20rpx;
  bottom: 20rpx;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.fallback-door {
  width: 48%;
  margin-top: 12rpx;
  padding: 16rpx 18rpx;
  background-color: rgba(251, 247, 237, 0.94);
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fallback-door-title {
  font-size: 26rpx;
  font-weight: 600;
  color: $pa-ink;
}

.fallback-door-state {
  font-size: 22rpx;
  color: $pa-ink-3;
}

.fallback-door.is-locked {
  background-color: rgba(227, 234, 240, 0.94);

  .fallback-door-state {
    color: $pa-prussian;
  }
}

@keyframes hotspotBreath {
  0% {
    transform: scale(0.92);
    opacity: 0.9;
  }
  70% {
    transform: scale(1.32);
    opacity: 0;
  }
  100% {
    transform: scale(1.32);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hotspot.is-unlocked .hotspot-ring {
    animation: none;
    opacity: 0.5;
  }
}
</style>
