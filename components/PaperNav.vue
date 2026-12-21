<template>
  <view class="paper-nav" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="paper-nav-row">
      <view v-if="back" class="nav-back" @click="goBack">
        <view class="nav-back-arrow"></view>
      </view>
      <view v-else class="nav-back is-placeholder"></view>

      <view class="nav-center">
        <slot>
          <text v-if="eyebrow" class="nav-eyebrow">{{ eyebrow }}</text>
          <text v-if="title" class="nav-title">{{ title }}</text>
        </slot>
      </view>

      <view class="nav-right">
        <slot name="right"></slot>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  back: { type: Boolean, default: true },
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' }
})

const statusBarHeight = ref(0)
try {
  const info = typeof uni.getWindowInfo === 'function' ? uni.getWindowInfo() : uni.getSystemInfoSync()
  statusBarHeight.value = (info && info.statusBarHeight) || 0
} catch (e) {
  statusBarHeight.value = 0
}

const haptic = () => {
  try {
    if (typeof uni !== 'undefined' && uni.vibrateShort) uni.vibrateShort({ fail: () => {} })
  } catch (e) {
    // 忽略设备能力差异
  }
}

const goBack = () => {
  haptic()
  const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : []
  if (pages.length > 1) {
    uni.navigateBack({ delta: 1 })
  } else {
    uni.switchTab({ url: '/pages/city/city' })
  }
}
</script>

<style lang="scss" scoped>
.paper-nav {
  width: 100%;
  position: sticky;
  top: 0;
  z-index: 30;
  background-color: $pa-paper;
  background-image: url('/static/images/paper-grain.png');
  background-size: 128px 128px;
  background-repeat: repeat;
  border-bottom: 2rpx solid $pa-line;
}

.paper-nav-row {
  height: 88rpx;
  display: flex;
  align-items: center;
  padding: 0 24rpx 0 16rpx;
}

.nav-back {
  width: 88rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &.is-placeholder {
    visibility: hidden;
  }
}

.nav-back-arrow {
  width: 22rpx;
  height: 22rpx;
  border-left: 4rpx solid $pa-ink;
  border-bottom: 4rpx solid $pa-ink;
  transform: rotate(45deg);
  margin-left: 10rpx;
}

.nav-center {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.nav-eyebrow {
  @include pa-eyebrow;
  line-height: 1.2;
}

.nav-title {
  @include pa-serif;
  font-size: 32rpx;
  color: $pa-ink;
  line-height: 1.3;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-right {
  min-width: 88rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-shrink: 0;
}
</style>
