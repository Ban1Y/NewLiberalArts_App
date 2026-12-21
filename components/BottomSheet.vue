<template>
  <view v-if="visible" class="sheet-root">
    <view class="sheet-mask" @click="onMask"></view>
    <view class="sheet">
      <view class="sheet-tear"></view>
      <view class="sheet-head">
        <view class="sheet-head-left">
          <text v-if="eyebrow" class="sheet-eyebrow">{{ eyebrow }}</text>
          <text v-if="title" class="sheet-title">{{ title }}</text>
        </view>
        <view class="sheet-close" @click="close">
          <view class="close-line close-line--a"></view>
          <view class="close-line close-line--b"></view>
        </view>
      </view>
      <scroll-view class="sheet-scroll" scroll-y>
        <view class="sheet-content">
          <slot></slot>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  visible: { type: Boolean, default: false },
  title: { type: String, default: '' },
  eyebrow: { type: String, default: '' }
})

const emit = defineEmits(['close'])

const close = () => emit('close')
const onMask = () => {
  if (props.visible) emit('close')
}
</script>

<style lang="scss" scoped>
.sheet-root {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 1200;
}

.sheet-mask {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background-color: $pa-scrim;
  animation: maskIn 260ms ease-out both;
}

.sheet {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  max-height: 84vh;
  background-color: $pa-card;
  border-top: 2rpx solid $pa-ink;
  border-radius: $pa-radius-sheet $pa-radius-sheet 0 0;
  padding: 0 32rpx;
  padding-bottom: 32rpx;
  padding-bottom: calc(32rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  animation: sheetUp 280ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
  overflow: hidden;
}

.sheet-tear {
  height: 10rpx;
  flex-shrink: 0;
  margin: 0 -32rpx;
  background-image: repeating-linear-gradient(
    -45deg,
    $pa-line-strong 0,
    $pa-line-strong 2rpx,
    transparent 2rpx,
    transparent 12rpx
  );
  opacity: 0.55;
}

.sheet-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding-top: 28rpx;
  padding-bottom: 20rpx;
  flex-shrink: 0;
}

.sheet-head-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.sheet-eyebrow {
  @include pa-eyebrow;
  margin-bottom: 6rpx;
}

.sheet-title {
  @include pa-serif;
  font-size: $pa-fs-h3;
  line-height: 1.35;
  color: $pa-ink;
}

.sheet-close {
  width: 88rpx;
  height: 88rpx;
  margin-top: -8rpx;
  margin-right: -8rpx;
  margin-left: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  flex-shrink: 0;
}

.close-line {
  position: absolute;
  width: 30rpx;
  height: 3rpx;
  background-color: $pa-ink-2;
  border-radius: 2rpx;
}

.close-line--a {
  transform: rotate(45deg);
}

.close-line--b {
  transform: rotate(-45deg);
}

.sheet-scroll {
  flex: 1;
  min-height: 0;
  max-height: 60vh;
}

.sheet-content {
  padding-bottom: 12rpx;
}

@keyframes sheetUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

@keyframes maskIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sheet,
  .sheet-mask {
    animation: maskIn 120ms linear both;
  }
}
</style>
