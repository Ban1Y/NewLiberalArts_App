<template>
  <view class="chapter" :class="{ 'is-done': done }" @click="$emit('tap')">
    <view class="chapter-cover">
      <image v-if="!imgError" class="chapter-img" :src="item.image" mode="aspectFill" @error="imgError = true" />
      <view v-else class="chapter-fallback">
        <text class="chapter-fallback-num">{{ item.numeral }}</text>
      </view>
      <view v-if="!imgError" class="chapter-cover-scrim"></view>
      <text v-if="!imgError" class="chapter-num">{{ item.numeral }}</text>
      <text v-if="!imgError" class="chapter-plate">{{ plateNo }}</text>
    </view>
    <view class="chapter-body">
      <text class="chapter-meta">城事 · {{ item.sealTitle }}</text>
      <text class="chapter-title">{{ item.title }}</text>
      <view class="chapter-foot">
        <Seal
          :char="item.sealChar"
          :size="46"
          :state="done ? 'earned' : 'ghost'"
          :tone="done ? 'vermilion' : 'ink'"
          :animate="false"
        />
        <text class="chapter-state" :class="{ 'is-done': done }">
          {{ done ? '已落印 · ' + (trait || item.sealTitle) : item.place }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import Seal from './Seal.vue'

const props = defineProps({
  item: { type: Object, required: true },
  done: { type: Boolean, default: false },
  trait: { type: String, default: '' }
})

defineEmits(['tap'])

const imgError = ref(false)
const PLATE_NO = { authority: 'PL. 01', taboo: 'PL. 02', aesthetic: 'PL. 03' }
const plateNo = computed(() => PLATE_NO[props.item.id] || 'PL. 01')
</script>

<style lang="scss" scoped>
.chapter {
  width: 300rpx;
  flex-shrink: 0;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-card;
  overflow: hidden;
  box-shadow: $pa-shadow-card;
  transition: transform 140ms ease-out, box-shadow 140ms ease-out;

  &:active {
    transform: translate(2rpx, 2rpx);
    box-shadow: none;
  }
}

.chapter-cover {
  position: relative;
  width: 100%;
  height: 188rpx;
  background-color: $pa-paper-deep;
  overflow: hidden;
}

.chapter-img {
  width: 100%;
  height: 100%;
}

.chapter-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: $pa-paper-deep;
}

.chapter-fallback-num {
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 96rpx;
  line-height: 1;
  color: $pa-line-strong;
}

.chapter-cover-scrim {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 60%;
  background: linear-gradient(to top, rgba(29, 25, 21, 0.66), rgba(29, 25, 21, 0));
}

.chapter-cover::after {
  content: '';
  position: absolute;
  left: 10rpx;
  top: 10rpx;
  right: 10rpx;
  bottom: 10rpx;
  border: 2rpx solid rgba(251, 247, 237, 0.35);
  border-radius: 6rpx;
  pointer-events: none;
}

.chapter-num {
  position: absolute;
  left: 18rpx;
  bottom: 4rpx;
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 64rpx;
  line-height: 1.15;
  color: $pa-cream;
  z-index: 1;
}

.chapter-plate {
  position: absolute;
  right: 16rpx;
  top: 14rpx;
  z-index: 1;
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.2;
  letter-spacing: 0.12em;
  color: rgba(251, 247, 237, 0.92);
  padding: 2rpx 8rpx;
  border: 2rpx solid rgba(251, 247, 237, 0.5);
  border-radius: $pa-radius-tag;
}

.chapter-body {
  padding: 18rpx 18rpx 20rpx;
  display: flex;
  flex-direction: column;
}

.chapter-meta {
  @include pa-eyebrow;
  margin-bottom: 6rpx;
}

.chapter-title {
  @include pa-serif;
  font-size: 32rpx;
  line-height: 1.35;
  color: $pa-ink;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chapter-foot {
  margin-top: 16rpx;
  display: flex;
  align-items: center;
}

.chapter-state {
  flex: 1;
  margin-left: 12rpx;
  font-size: 22rpx;
  line-height: 1.4;
  color: $pa-ink-3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  &.is-done {
    color: $pa-sage;
  }
}

@media (prefers-reduced-motion: reduce) {
  .chapter {
    transition: none;

    &:active {
      transform: none;
    }
  }
}
</style>
