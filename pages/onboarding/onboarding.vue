<template>
  <view class="pa-page ob-page">
    <view class="ob-nav" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="ob-nav-row">
        <text class="ob-vol">卷一 · 序</text>
        <text class="ob-place">佛罗伦萨 · 1504</text>
      </view>
    </view>

    <view class="ob-body">
      <view class="ob-lines">
        <text class="ob-line pa-enter">1504 年，佛罗伦萨。</text>
        <text class="ob-line pa-enter pa-delay-1">你带着一封没有署名的荐书，</text>
        <text class="ob-line pa-enter pa-delay-2">站在工坊的门槛前。</text>
      </view>

      <view class="ob-plate pa-enter pa-delay-2" :class="{ 'is-fallback': imgError }">
        <view class="ob-plate-inner">
          <image v-if="!imgError" class="ob-img" :src="image" mode="widthFix" @error="onImgError" />
          <view v-else class="ob-plate-fallback">
            <text class="fallback-year">1504</text>
            <text class="fallback-text">工坊的门半掩着</text>
          </view>
        </view>
        <view class="plate-caption">
          <text class="plate-fig">PL. 00 · FIG. 01</text>
          <text class="plate-note">工坊的门槛 · 佛罗伦萨 1504</text>
        </view>
      </view>

      <text class="ob-caption pa-enter pa-delay-3">
        师傅没有抬头，只指了指桌上四件东西：画布 · 刻刀 · 账簿 · 短匕。
      </text>

      <view class="tool-grid pa-enter pa-delay-3">
        <view
          v-for="tool in tools"
          :key="tool.id"
          class="tool-card"
          :class="{ 'is-active': selected === tool.id }"
          @click="pick(tool)"
        >
          <view v-if="selected === tool.id" class="tool-picked">
            <text class="tool-picked-text">已选</text>
          </view>
          <view class="tool-top">
            <Seal
              :char="tool.sealChar"
              :size="60"
              :state="selected === tool.id ? 'earned' : 'ghost'"
              tone="vermilion"
              :animate="false"
            />
            <text class="tool-name">{{ tool.tool }}</text>
          </view>
          <text class="tool-hint">{{ tool.hint }}</text>
        </view>
      </view>

      <view v-if="selectedTool" class="ob-reading pa-fade-in">
        <view class="reading-bar"></view>
        <view class="reading-body">
          <text class="reading-eyebrow">你拿起了{{ selectedTool.tool }}</text>
          <text class="reading-text">{{ selectedTool.reading }}</text>
        </view>
      </view>
      <view v-else class="ob-reading is-empty">
        <text class="empty-tip">伸手，选一件带走。</text>
      </view>

      <view class="ob-actions">
        <PaperButton
          :text="selectedTool ? '落印，推开工坊的门' : '先选一件工具'"
          :disabled="!selectedTool"
          @click="finish"
        />
        <view v-if="canSkip" class="ob-skip" @click="skip">
          <text class="ob-skip-text">我已来过，直接回城</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { PROLOGUE_TOOLS } from '../../data/tendencies.js'
import { track, EVENTS } from '../../services/analytics.js'
import { journeyState, reloadJourney, completePrologue } from '../../store/journey.js'
import Seal from '../../components/Seal.vue'
import PaperButton from '../../components/PaperButton.vue'

const tools = PROLOGUE_TOOLS
const image = '/static/images/onboarding.jpg'
const selected = ref('')
const imgError = ref(false)

const statusBarHeight = ref(0)
try {
  const info = typeof uni.getWindowInfo === 'function' ? uni.getWindowInfo() : uni.getSystemInfoSync()
  statusBarHeight.value = (info && info.statusBarHeight) || 0
} catch (e) {
  statusBarHeight.value = 0
}

const selectedTool = computed(() => tools.find((tool) => tool.id === selected.value) || null)
const canSkip = computed(() => !!journeyState.data.onboardedAt)

onShow(() => {
  reloadJourney()
  track(EVENTS.PAGE_VIEW, { page: 'onboarding' })
})

const onImgError = () => {
  imgError.value = true
}

const pick = (tool) => {
  selected.value = tool.id
  try {
    if (typeof uni !== 'undefined' && uni.vibrateShort) uni.vibrateShort({ fail: () => {} })
  } catch (e) {
    // 忽略设备能力差异
  }
}

const finish = () => {
  if (!selectedTool.value) return
  completePrologue(selectedTool.value)
  track(EVENTS.PROLOGUE_DONE, { tool: selectedTool.value.trait })
  uni.switchTab({ url: '/pages/city/city' })
}

const skip = () => {
  if (!canSkip.value) return
  uni.switchTab({ url: '/pages/city/city' })
}
</script>

<style lang="scss" scoped>
.ob-page {
  padding-bottom: 72rpx;
}

.ob-nav {
  padding-left: 32rpx;
  padding-right: 32rpx;
}

.ob-nav-row {
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ob-vol {
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
}

.ob-place {
  @include pa-eyebrow;
}

.ob-body {
  padding: 16rpx 32rpx 0;
}

.ob-lines {
  display: flex;
  flex-direction: column;
}

.ob-line {
  display: block;
  @include pa-serif;
  font-size: $pa-fs-h2;
  line-height: 1.45;
  color: $pa-ink;

  &:first-child {
    font-size: $pa-fs-h1;
  }
}

.ob-plate {
  margin-top: 32rpx;
  border: 2rpx solid $pa-ink;
  border-radius: $pa-radius-card;
  overflow: hidden;
  background-color: $pa-paper-deep;
  box-shadow: $pa-shadow-offset-sm;
}

.ob-plate-inner {
  position: relative;
  background-color: $pa-paper-deep;

  &::after {
    content: '';
    position: absolute;
    left: 12rpx;
    top: 12rpx;
    right: 12rpx;
    bottom: 12rpx;
    border: 2rpx solid rgba(251, 247, 237, 0.35);
    border-radius: 6rpx;
    pointer-events: none;
  }
}

.ob-img {
  width: 100%;
  display: block;
}

.plate-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 18rpx;
  background-color: $pa-card;
  border-top: 2rpx dashed $pa-line-strong;
}

.plate-fig {
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.4;
  letter-spacing: 0.12em;
  color: $pa-vermilion-deep;
}

.plate-note {
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-ink-3;
  letter-spacing: 0.04em;
}

.ob-plate-fallback {
  height: 440rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.fallback-year {
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 128rpx;
  line-height: 1;
  color: $pa-line-strong;
}

.fallback-text {
  margin-top: 12rpx;
  font-size: $pa-fs-caption;
  color: $pa-ink-3;
  letter-spacing: 0.12em;
}

.ob-caption {
  display: block;
  margin-top: 24rpx;
  font-size: $pa-fs-note;
  line-height: 1.8;
  color: $pa-ink-2;
}

.tool-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 24rpx;
}

.tool-card {
  position: relative;
  width: calc(50% - 10rpx);
  margin-bottom: 20rpx;
  padding: 22rpx 20rpx 24rpx;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-card;
  transition: transform 140ms ease-out, box-shadow 140ms ease-out, border-color 140ms ease-out;

  &.is-active {
    border-color: $pa-vermilion;
    box-shadow: $pa-shadow-vermilion-card;

    .tool-name {
      color: $pa-vermilion-deep;
    }
  }

  &:active {
    transform: translate(2rpx, 2rpx);
    box-shadow: $pa-shadow-press;
  }
}

.tool-picked {
  position: absolute;
  top: 12rpx;
  right: 12rpx;
  padding: 2rpx 10rpx;
  border: 2rpx solid $pa-vermilion;
  border-radius: $pa-radius-tag;
  transform: rotate(-4deg);
}

.tool-picked-text {
  display: block;
  font-size: $pa-fs-micro;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 0.1em;
  color: $pa-vermilion-deep;
}

.tool-top {
  display: flex;
  align-items: center;
}

.tool-name {
  margin-left: 16rpx;
  @include pa-serif;
  font-size: 34rpx;
  line-height: 1.3;
  color: $pa-ink;
}

.tool-hint {
  display: block;
  margin-top: 14rpx;
  font-size: $pa-fs-caption;
  line-height: 1.65;
  color: $pa-ink-2;
}

.ob-reading {
  display: flex;
  align-items: stretch;
  min-height: 150rpx;
  margin-top: 4rpx;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: 8rpx;
  box-shadow: $pa-shadow-card;
  overflow: hidden;

  &.is-empty {
    align-items: center;
    justify-content: center;
    background-color: $pa-paper-deep;
    border-style: dashed;
    border-color: $pa-line-strong;
    box-shadow: none;
  }
}

.reading-bar {
  width: 6rpx;
  flex-shrink: 0;
  background-color: $pa-vermilion;
}

.reading-body {
  flex: 1;
  min-width: 0;
  padding: 20rpx 24rpx 22rpx;
  display: flex;
  flex-direction: column;
}

.reading-eyebrow {
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
  margin-bottom: 6rpx;
}

.reading-text {
  font-size: $pa-fs-note;
  line-height: 1.75;
  color: $pa-ink;
}

.empty-tip {
  font-size: $pa-fs-caption;
  color: $pa-ink-3;
  letter-spacing: 0.08em;
}

.ob-actions {
  margin-top: 40rpx;
}

.ob-skip {
  min-height: 88rpx;
  padding-top: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ob-skip-text {
  font-size: $pa-fs-small;
  color: $pa-ink-2;
  text-decoration: underline;
  text-underline-offset: 8rpx;
  text-decoration-color: $pa-line-strong;
}

@media (prefers-reduced-motion: reduce) {
  .tool-card {
    transition: none;

    &:active {
      transform: none;
    }
  }
}
</style>
