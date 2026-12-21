<template>
  <view class="empty">
    <view class="empty-art">
      <view class="empty-paper">
        <view class="empty-line"></view>
        <view class="empty-line is-short"></view>
        <view class="empty-line"></view>
        <view class="empty-line is-med"></view>
        <view class="empty-seal">
          <text class="empty-seal-char">印</text>
        </view>
      </view>
      <view class="empty-shadow"></view>
    </view>
    <text class="empty-title">{{ title }}</text>
    <text v-if="desc" class="empty-desc">{{ desc }}</text>
    <view v-if="actionText" class="empty-action">
      <PaperButton :text="actionText" type="outline" :block="false" @click="$emit('action')" />
    </view>
  </view>
</template>

<script setup>
import PaperButton from './PaperButton.vue'

defineProps({
  title: { type: String, default: '' },
  desc: { type: String, default: '' },
  actionText: { type: String, default: '' }
})

defineEmits(['action'])
</script>

<style lang="scss" scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 56rpx 32rpx 48rpx;
  text-align: center;
}

.empty-art {
  position: relative;
  width: 250rpx;
  height: 250rpx;
  margin-bottom: 36rpx;
}

.empty-shadow {
  position: absolute;
  left: 88rpx;
  top: 92rpx;
  width: 136rpx;
  height: 150rpx;
  background-color: rgba(29, 25, 21, 0.1);
  transform: rotate(7deg);
  border-radius: 6rpx;
  z-index: 0;
}

.empty-paper {
  position: absolute;
  left: 44rpx;
  top: 40rpx;
  width: 146rpx;
  height: 168rpx;
  background-color: $pa-card;
  border: 2rpx solid $pa-ink;
  border-radius: 6rpx;
  transform: rotate(-5deg);
  z-index: 1;
  padding: 26rpx 20rpx 0;
  box-shadow: $pa-shadow-card;
}

.empty-line {
  height: 0;
  border-top: 2rpx dashed $pa-line-strong;
  margin-bottom: 16rpx;

  &.is-short {
    width: 54%;
  }

  &.is-med {
    width: 72%;
  }
}

.empty-seal {
  position: absolute;
  right: -18rpx;
  bottom: -16rpx;
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  border: 3rpx dashed $pa-line-strong;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: $pa-paper;
}

.empty-seal-char {
  font-family: $pa-font-display;
  font-size: 30rpx;
  color: $pa-line-strong;
  line-height: 1;
}

.empty-title {
  @include pa-serif;
  font-size: $pa-fs-h3;
  line-height: 1.4;
  color: $pa-ink;
}

.empty-desc {
  margin-top: 12rpx;
  font-size: 26rpx;
  line-height: 1.7;
  color: $pa-ink-2;
  max-width: 520rpx;
}

.empty-action {
  margin-top: 32rpx;
}
</style>
