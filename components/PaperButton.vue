<template>
  <view
    class="pa-btn"
    :class="['pa-btn--' + type, { 'is-disabled': disabled || loading, 'is-block': block }]"
    @click="onClick"
  >
    <view v-if="loading" class="pa-btn-dots">
      <view class="pa-btn-dot"></view>
      <view class="pa-btn-dot"></view>
      <view class="pa-btn-dot"></view>
    </view>
    <text class="pa-btn-text">{{ loading ? loadingText || text : text }}</text>
  </view>
</template>

<script setup>
const props = defineProps({
  text: { type: String, default: '' },
  type: { type: String, default: 'primary' }, // primary | outline | text
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  loadingText: { type: String, default: '' },
  block: { type: Boolean, default: true }
})

const emit = defineEmits(['click'])

const onClick = () => {
  if (props.disabled || props.loading) return
  try {
    if (typeof uni !== 'undefined' && uni.vibrateShort) uni.vibrateShort({ fail: () => {} })
  } catch (e) {
    // 忽略设备能力差异
  }
  emit('click')
}
</script>

<style lang="scss" scoped>
.pa-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 92rpx;
  padding: 0 40rpx;
  border-radius: $pa-radius-btn;
  box-sizing: border-box;
  transition: transform 120ms ease-out, box-shadow 120ms ease-out, background-color 160ms ease-out;

  &.is-block {
    display: flex;
    width: 100%;
  }
}

.pa-btn-dots {
  display: flex;
  align-items: center;
  margin-right: 14rpx;
}

.pa-btn-dot {
  width: 8rpx;
  height: 8rpx;
  border-radius: 50%;
  background-color: currentColor;
  margin-right: 6rpx;
  animation: paBtnInk 900ms ease-in-out infinite;

  &:nth-child(2) {
    animation-delay: 150ms;
  }

  &:nth-child(3) {
    animation-delay: 300ms;
    margin-right: 0;
  }
}

@keyframes paBtnInk {
  0%,
  100% {
    opacity: 0.25;
    transform: translateY(0);
  }
  45% {
    opacity: 1;
    transform: translateY(-4rpx);
  }
}

.pa-btn-text {
  font-size: $pa-fs-btn;
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1.3;
  text-align: center;
}

.pa-btn--primary {
  background-color: $pa-vermilion-deep;
  border: 2rpx solid $pa-vermilion-deep;
  box-shadow: $pa-shadow-offset-sm;

  .pa-btn-text,
  .pa-btn-dot {
    color: $pa-cream;
  }

  &:active {
    transform: translate(3rpx, 3rpx);
    box-shadow: $pa-shadow-press;
  }
}

.pa-btn--outline {
  background-color: $pa-card;
  border: 2rpx solid $pa-ink;
  box-shadow: $pa-shadow-offset-sm;

  .pa-btn-text,
  .pa-btn-dot {
    color: $pa-ink;
  }

  &:active {
    transform: translate(3rpx, 3rpx);
    box-shadow: $pa-shadow-press;
  }
}

.pa-btn--text {
  min-height: 88rpx;
  padding: 0 24rpx;
  background-color: transparent;

  .pa-btn-text {
    color: $pa-ink-2;
    font-weight: 500;
    text-decoration: underline;
    text-underline-offset: 8rpx;
    text-decoration-color: $pa-line-strong;
  }
}

.pa-btn.is-disabled {
  background-color: rgba(29, 25, 21, 0.1);
  border-color: transparent;
  box-shadow: none;

  .pa-btn-text {
    color: $pa-ink-3;
    text-decoration: none;
  }

  &:active {
    transform: none;
    box-shadow: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pa-btn {
    transition: none;

    &:active {
      transform: none;
    }
  }

  .pa-btn-dot {
    animation: none;
    opacity: 0.6;
  }
}
</style>
