<template>
  <view class="section-header">
    <view class="section-left">
      <text v-if="eyebrow" class="section-eyebrow">{{ eyebrow }}</text>
      <text class="section-title">{{ title }}</text>
    </view>
    <view v-if="right" class="section-right" @click="$emit('right-click')">
      <text class="section-right-text">{{ right }}</text>
      <text v-if="arrow" class="section-arrow">→</text>
    </view>
  </view>
</template>

<script setup>
defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  right: { type: String, default: '' },
  arrow: { type: Boolean, default: false }
})

defineEmits(['right-click'])
</script>

<style lang="scss" scoped>
.section-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.section-left {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.section-eyebrow {
  @include pa-eyebrow;
  margin-bottom: 4rpx;
}

.section-title {
  @include pa-serif;
  font-size: $pa-fs-h3;
  line-height: 1.4;
  color: $pa-ink;
}

.section-right {
  display: flex;
  align-items: center;
  min-height: 88rpx;
  padding: 8rpx 0 8rpx 16rpx;
  margin: -26rpx 0;
  flex-shrink: 0;
}

.section-right-text {
  font-size: $pa-fs-micro;
  color: $pa-ink-3;
  letter-spacing: 0.06em;
}

.section-arrow {
  margin-left: 8rpx;
  font-size: 24rpx;
  color: $pa-vermilion;
}
</style>
