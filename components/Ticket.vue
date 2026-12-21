<template>
  <view class="ticket" :class="{ 'is-selected': selected }" @click="$emit('select')">
    <view class="ticket-stub">
      <text class="stub-index">{{ index }}</text>
    </view>
    <view class="ticket-divider"></view>
    <view class="ticket-body">
      <text class="ticket-title">{{ title }}</text>
      <text v-if="desc" class="ticket-desc">{{ desc }}</text>
    </view>
    <view v-if="selected" class="ticket-picked">
      <text class="ticket-picked-text">已选</text>
    </view>
    <text v-else class="ticket-arrow">→</text>
  </view>
</template>

<script setup>
defineProps({
  index: { type: String, default: '甲' },
  title: { type: String, default: '' },
  desc: { type: String, default: '' },
  selected: { type: Boolean, default: false }
})

defineEmits(['select'])
</script>

<style lang="scss" scoped>
.ticket {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 112rpx;
  padding: 20rpx 24rpx 20rpx 0;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-offset-sm;
  overflow: visible;
  transition: transform 160ms ease-out, box-shadow 160ms ease-out, background-color 160ms ease-out;

  &::before,
  &::after {
    content: '';
    position: absolute;
    top: 50%;
    width: 26rpx;
    height: 26rpx;
    margin-top: -13rpx;
    border-radius: 50%;
    background-color: $pa-paper;
    border: 2rpx solid $pa-line;
    box-sizing: border-box;
    z-index: 2;
  }

  &::before {
    left: -15rpx;
    border-left-color: transparent;
  }

  &::after {
    right: -15rpx;
    border-right-color: transparent;
  }

  &:active {
    transform: translate(2rpx, 2rpx);
    box-shadow: $pa-shadow-press;
  }
}

.ticket-stub {
  width: 78rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: stretch;
}

.stub-index {
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: $pa-fs-h3;
  color: $pa-vermilion;
  line-height: 1;
}

.ticket-divider {
  width: 0;
  align-self: stretch;
  margin: 6rpx 20rpx 6rpx 0;
  border-left: 2rpx dashed $pa-line-strong;
  flex-shrink: 0;
}

.ticket-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.ticket-title {
  font-size: $pa-fs-card;
  font-weight: 600;
  color: $pa-ink;
  line-height: 1.4;
  letter-spacing: 0.01em;
}

.ticket-desc {
  margin-top: 6rpx;
  font-size: $pa-fs-small;
  color: $pa-ink-2;
  line-height: 1.55;
}

.ticket-arrow {
  margin-left: 16rpx;
  font-size: 30rpx;
  color: $pa-ink-3;
  flex-shrink: 0;
}

.ticket-picked {
  margin-left: 16rpx;
  flex-shrink: 0;
  padding: 6rpx 12rpx;
  border: 2rpx solid currentColor;
  border-radius: $pa-radius-tag;
  transform: rotate(-4deg);
}

.ticket-picked-text {
  display: block;
  font-size: $pa-fs-micro;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: 0.12em;
  color: $pa-cream;
}

.ticket.is-selected {
  background-color: $pa-vermilion-deep;
  border-color: $pa-vermilion-deep;
  box-shadow: $pa-shadow-offset-vermilion;

  .stub-index,
  .ticket-title,
  .ticket-desc,
  .ticket-picked {
    color: $pa-cream;
  }

  .ticket-desc {
    opacity: 0.86;
  }

  .ticket-divider {
    border-left-color: rgba(251, 247, 237, 0.4);
  }

  &::before,
  &::after {
    border-color: $pa-vermilion-deep;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ticket {
    transition: none;

    &:active {
      transform: none;
    }
  }
}
</style>
