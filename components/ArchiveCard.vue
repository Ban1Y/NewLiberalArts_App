<template>
  <view class="archive" :class="{ 'is-locked': !unlocked }" @click="$emit('open', door.id)">
    <view class="archive-top">
      <text class="archive-fig">{{ door.figNo }}</text>
      <view v-if="unlocked" class="archive-seal">
        <Seal :char="door.sealChar" :size="52" :animate="false" />
      </view>
    </view>
    <text class="archive-year">{{ door.era.year }}</text>
    <text class="archive-title">{{ unlocked ? door.title : '未解锁' }}</text>
    <text class="archive-place">{{ unlocked ? door.era.place : '尚未落印' }}</text>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { getDoorById } from '../data/doors.js'
import Seal from './Seal.vue'

const props = defineProps({
  doorId: { type: String, required: true },
  unlocked: { type: Boolean, default: false }
})

defineEmits(['open'])

const door = computed(() => getDoorById(props.doorId) || { era: {}, figNo: '', title: '', sealChar: '印', image: '' })
</script>

<style lang="scss" scoped>
.archive {
  position: relative;
  display: flex;
  flex-direction: column;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-archive;
  padding: 16rpx 16rpx 20rpx;
  min-height: 236rpx;
  box-shadow: $pa-shadow-card;
  transition: transform 140ms ease-out, box-shadow 140ms ease-out;
  overflow: hidden;

  &:active {
    transform: translate(2rpx, 2rpx);
    box-shadow: none;
  }
}

.archive-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  min-height: 52rpx;
}

.archive-fig {
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  letter-spacing: 0.08em;
  color: $pa-ink-3;
  line-height: 1.4;
  padding-top: 6rpx;
}

.archive-seal {
  margin-top: -2rpx;
  margin-right: -2rpx;
}

.archive-year {
  margin-top: 4rpx;
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 54rpx;
  line-height: 1.05;
  color: $pa-ink;
  letter-spacing: 0.01em;
}

.archive-title {
  margin-top: 10rpx;
  font-size: 26rpx;
  font-weight: 600;
  color: $pa-ink;
  line-height: 1.4;
}

.archive-place {
  margin-top: 4rpx;
  font-size: 22rpx;
  color: $pa-ink-3;
  line-height: 1.4;
}

.archive.is-locked {
  background-color: $pa-paper-deep;
  border-style: dashed;
  border-color: $pa-line-strong;
  box-shadow: none;

  .archive-year,
  .archive-title {
    color: $pa-line-strong;
  }

  .archive-fig,
  .archive-place {
    color: $pa-ink-3;
    opacity: 0.75;
  }

  &::after {
    content: '';
    position: absolute;
    left: 8rpx;
    top: 8rpx;
    right: 8rpx;
    bottom: 8rpx;
    border: 2rpx dashed $pa-line-strong;
    border-radius: 6rpx;
    opacity: 0.75;
    pointer-events: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .archive {
    transition: none;

    &:active {
      transform: none;
    }
  }
}
</style>
