<template>
  <view class="detail">
    <text class="detail-year">{{ door.era.year }}</text>
    <text class="detail-headline">{{ door.archive.headline || door.archive.title }}</text>
    <text class="detail-meta">{{ door.era.place }} · {{ door.era.tag }}</text>

    <text class="detail-text">{{ door.archive.text }}</text>

    <view class="detail-facts">
      <view v-for="(fact, index) in door.archive.facts" :key="index" class="detail-fact">
        <text class="fact-no">{{ factNo(index) }}</text>
        <text class="fact-text">{{ fact }}</text>
      </view>
    </view>

    <text class="detail-source">{{ door.archive.source }}</text>

    <view v-if="choice" class="detail-choice">
      <Seal :char="door.sealChar" :size="56" :animate="false" />
      <view class="choice-info">
        <text class="choice-label">你的抉择</text>
        <text class="choice-value">{{ choiceLabel }}</text>
      </view>
    </view>

    <view v-if="showGo" class="detail-actions">
      <PaperButton text="翻到该页" type="outline" @click="$emit('go')" />
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { getDoorOption } from '../data/doors.js'
import Seal from './Seal.vue'
import PaperButton from './PaperButton.vue'

const props = defineProps({
  door: { type: Object, required: true },
  choice: { type: String, default: '' },
  showGo: { type: Boolean, default: false }
})

defineEmits(['go'])

const option = computed(() => getDoorOption(props.door, props.choice))
const choiceLabel = computed(() => (option.value ? option.value.short : props.choice))
const factNo = (index) => (index + 1 < 10 ? '0' + (index + 1) : String(index + 1))
</script>

<style lang="scss" scoped>
.detail {
  padding-bottom: 8rpx;
}

.detail-year {
  display: block;
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 128rpx;
  line-height: 1;
  color: $pa-vermilion;
  letter-spacing: 0.01em;
}

.detail-headline {
  display: block;
  margin-top: 8rpx;
  @include pa-serif;
  font-size: $pa-fs-h3;
  line-height: 1.4;
  color: $pa-ink;
}

.detail-meta {
  display: block;
  margin-top: 6rpx;
  @include pa-eyebrow;
}

.detail-text {
  display: block;
  margin-top: 22rpx;
  font-size: 28rpx;
  line-height: 1.85;
  color: $pa-ink;
}

.detail-facts {
  margin-top: 24rpx;
  border-top: 2rpx dashed $pa-line-strong;
  padding-top: 8rpx;
}

.detail-fact {
  display: flex;
  align-items: flex-start;
  padding: 16rpx 0;
  border-bottom: 2rpx dashed $pa-line;
}

.fact-no {
  width: 52rpx;
  flex-shrink: 0;
  font-family: $pa-font-num;
  font-size: 22rpx;
  line-height: 1.9;
  letter-spacing: 0.06em;
  color: $pa-vermilion-deep;
}

.fact-text {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  line-height: 1.75;
  color: $pa-ink-2;
}

.detail-source {
  display: block;
  margin-top: 18rpx;
  font-size: 22rpx;
  line-height: 1.7;
  color: $pa-ink-3;
}

.detail-choice {
  margin-top: 28rpx;
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
  background-color: $pa-paper;
  border: 2rpx solid $pa-line;
  border-radius: 12rpx;
}

.choice-info {
  margin-left: 18rpx;
  display: flex;
  flex-direction: column;
}

.choice-label {
  @include pa-eyebrow;
}

.choice-value {
  margin-top: 2rpx;
  @include pa-serif;
  font-size: 32rpx;
  line-height: 1.35;
  color: $pa-ink;
}

.detail-actions {
  margin-top: 32rpx;
}
</style>
