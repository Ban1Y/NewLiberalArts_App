<template>
  <view
    class="seal"
    :class="['seal--' + state, 'seal--' + tone, { 'seal--animate': animate && state === 'earned' }]"
    :style="sizeStyle"
  >
    <text class="seal-char">{{ state === 'ghost' ? '印' : char }}</text>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  char: { type: String, default: '印' },
  state: { type: String, default: 'earned' }, // earned | ghost
  size: { type: Number, default: 96 },
  tone: { type: String, default: 'vermilion' }, // vermilion | ink | sage | ochre
  animate: { type: Boolean, default: true }
})

const sizeStyle = computed(() => ({
  width: props.size + 'rpx',
  height: props.size + 'rpx',
  fontSize: Math.round(props.size * 0.42) + 'rpx'
}))
</script>

<style lang="scss" scoped>
.seal {
  position: relative;
  flex-shrink: 0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  font-family: $pa-font-display;
  font-weight: 600;
  line-height: 1;
}

.seal-char {
  position: relative;
  z-index: 1;
  line-height: 1;
  padding-bottom: 2rpx;
}

.seal--earned {
  border: 3rpx solid currentColor;

  &::after {
    content: '';
    position: absolute;
    left: 8rpx;
    top: 8rpx;
    right: 8rpx;
    bottom: 8rpx;
    border: 2rpx solid currentColor;
    border-radius: 50%;
    opacity: 0.55;
  }

  &.seal--animate {
    animation: sealIn 320ms cubic-bezier(0.2, 0.9, 0.3, 1.15) both;
  }
}

.seal--ghost {
  border: 2rpx dashed $pa-line-strong;
  color: $pa-line-strong;
  background-color: transparent;

  .seal-char {
    opacity: 0.7;
  }
}

.seal--vermilion {
  color: $pa-vermilion;
}

.seal--ink {
  color: $pa-ink;
}

.seal--sage {
  color: $pa-sage;
}

.seal--ochre {
  color: $pa-ochre-text;
}

@keyframes sealIn {
  from {
    transform: scale(1.3);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .seal--animate {
    animation: none;
  }
}
</style>
