<template>
  <view class="pa-page encounter-page">
    <!-- 场景 -->
    <template v-if="phase === 'scene'">
      <PaperNav />
      <view v-if="enc" class="enc-body pa-enter">
        <text class="enc-meta">{{ enc.chapter }} / {{ enc.place }}</text>
        <text class="enc-title">{{ enc.title }}</text>

        <view class="enc-plate" :class="{ 'is-fallback': imgError }">
          <image v-if="!imgError" class="enc-img" :src="enc.image" mode="aspectFill" @error="onImgError" />
          <view v-else class="plate-fallback">
            <text class="plate-numeral">{{ enc.numeral }}</text>
            <text class="plate-tag">{{ enc.place }}</text>
          </view>
          <view v-if="!imgError" class="plate-label">
            <text class="plate-label-text">{{ plateNo }}</text>
          </view>
        </view>

        <text class="enc-lead">{{ enc.lead }}</text>

        <view class="enc-quote">
          <text class="quote-text">{{ enc.quote }}</text>
          <text class="quote-by">{{ enc.quoteBy }}</text>
        </view>

        <text class="enc-scene">{{ enc.body }}</text>
        <text class="enc-prompt">{{ enc.prompt }}</text>

        <view class="enc-choices-head">
          <text class="choices-label">你的回应</text>
          <text class="choices-hint">轻触选择，再确认</text>
        </view>

        <view class="enc-tickets">
          <view v-for="(opt, index) in enc.options" :key="opt.value" class="ticket-cell">
            <Ticket
              :index="stubLetters[index]"
              :title="opt.action"
              :desc="opt.hint"
              :selected="selected === opt.value"
              @select="selectOption(opt)"
            />
          </view>
        </view>

        <view class="enc-bottom-space"></view>

        <view v-if="selectedOption" class="confirm-bar pa-fade-in">
          <PaperButton :text="enc.confirmLabel || '就这样回应'" @click="confirmChoice" />
          <view class="confirm-cancel" @click="selected = ''">
            <text class="confirm-cancel-text">再想想</text>
          </view>
        </view>
      </view>
    </template>

    <!-- 落印 -->
    <template v-else>
      <PaperNav :back="false">
        <text class="out-nav">城事 · 已落印</text>
      </PaperNav>
      <view v-if="enc && selectedOption" class="outcome pa-enter">
        <view class="outcome-seal">
          <Seal :char="enc.sealChar" :size="168" tone="vermilion" />
        </view>
        <text class="outcome-kicker">你落下了「{{ enc.sealTitle }}」之印</text>

        <view class="outcome-trait">
          <Seal :char="enc.sealChar" :size="54" :animate="false" />
          <text class="outcome-trait-name">{{ selectedOption.value }}</text>
        </view>
        <text class="outcome-reading">{{ getReading(selectedOption.value) }}</text>

        <view class="outcome-rule"></view>

        <view class="outcome-note">
          <TiltNote tone="prussian" label="后来" :text="selectedOption.outcome" :tilt="-1" />
        </view>

        <view class="outcome-actions">
          <PaperButton text="收入手记并回城" @click="goCity" />
        </view>
      </view>
    </template>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onBackPress } from '@dcloudio/uni-app'
import { getEncounter, getEncounterOption } from '../../data/encounters.js'
import { getReading } from '../../data/tendencies.js'
import { track, EVENTS } from '../../services/analytics.js'
import { journeyState, reloadJourney, completeEncounter } from '../../store/journey.js'
import PaperNav from '../../components/PaperNav.vue'
import PaperButton from '../../components/PaperButton.vue'
import Ticket from '../../components/Ticket.vue'
import TiltNote from '../../components/TiltNote.vue'
import Seal from '../../components/Seal.vue'

const stubLetters = ['甲', '乙', '丙', '丁']

const encounterId = ref('')
const selected = ref('')
const phase = ref('scene')
const imgError = ref(false)

const enc = computed(() => getEncounter(encounterId.value))
const selectedOption = computed(() => getEncounterOption(enc.value, selected.value))
const PLATE_NO = { authority: 'PL. 01', taboo: 'PL. 02', aesthetic: 'PL. 03' }
const plateNo = computed(() => PLATE_NO[encounterId.value] || 'PL. 01')

onLoad((options) => {
  reloadJourney()
  const id = options && options.id
  const target = getEncounter(id)
  if (!target) {
    uni.switchTab({ url: '/pages/city/city' })
    return
  }
  encounterId.value = id
  const record = journeyState.data.encounters && journeyState.data.encounters[id]
  if (record && record.done) {
    // 已完成只读回看由手记抽屉承载，不重复进入叙事
    uni.switchTab({ url: '/pages/city/city' })
    return
  }
  track(EVENTS.PAGE_VIEW, { page: 'encounter', id })
})

const onImgError = () => {
  imgError.value = true
}

const selectOption = (opt) => {
  selected.value = opt.value
  try {
    if (typeof uni !== 'undefined' && uni.vibrateShort) uni.vibrateShort({ fail: () => {} })
  } catch (e) {
    // 忽略设备能力差异
  }
}

const confirmChoice = () => {
  if (!selectedOption.value || !enc.value) return
  completeEncounter(encounterId.value, selectedOption.value.value)
  track(EVENTS.ENCOUNTER_DONE, { id: encounterId.value, choice: selectedOption.value.value })
  phase.value = 'outcome'
  try {
    if (uni.pageScrollTo) uni.pageScrollTo({ scrollTop: 0, duration: 0 })
  } catch (e) {
    // 忽略滚动异常
  }
}

onBackPress(() => {
  if (phase.value === 'outcome') {
    goCity()
    return true
  }
  return false
})

const goCity = () => {
  uni.switchTab({ url: '/pages/city/city' })
}
</script>

<style lang="scss" scoped>
.enc-body {
  padding: 8rpx 32rpx 0;
  display: flex;
  flex-direction: column;
}

.enc-meta {
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
}

.enc-title {
  margin-top: 10rpx;
  @include pa-serif;
  font-size: $pa-fs-h1;
  line-height: 1.25;
  color: $pa-ink;
}

.enc-plate {
  position: relative;
  margin-top: 28rpx;
  height: 380rpx;
  border: 2rpx solid $pa-ink;
  border-radius: $pa-radius-card;
  overflow: hidden;
  background-color: $pa-paper-deep;

  &::after {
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
}

.plate-label {
  position: absolute;
  left: 22rpx;
  top: 22rpx;
  z-index: 2;
  padding: 4rpx 12rpx;
  background-color: rgba(20, 17, 14, 0.62);
  border-radius: $pa-radius-tag;
}

.plate-label-text {
  display: block;
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.3;
  letter-spacing: 0.12em;
  color: $pa-cream;
}

.enc-img {
  width: 100%;
  height: 100%;
}

.plate-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.plate-numeral {
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 128rpx;
  line-height: 1;
  color: $pa-line-strong;
}

.plate-tag {
  margin-top: 12rpx;
  font-size: $pa-fs-caption;
  color: $pa-ink-3;
  letter-spacing: 0.12em;
}

.enc-lead {
  margin-top: 32rpx;
  font-size: $pa-fs-body;
  line-height: 1.85;
  color: $pa-ink;
}

.enc-quote {
  margin-top: 24rpx;
  padding-left: 24rpx;
  border-left: 6rpx solid $pa-vermilion;
  display: flex;
  flex-direction: column;
}

.quote-text {
  @include pa-serif;
  font-size: $pa-fs-h3;
  line-height: 1.5;
  color: $pa-ink;
  display: block;
}

.quote-by {
  margin-top: 8rpx;
  font-size: $pa-fs-caption;
  line-height: 1.6;
  color: $pa-ink-3;
  display: block;
}

.enc-scene {
  margin-top: 24rpx;
  font-size: $pa-fs-body;
  line-height: 1.85;
  color: $pa-ink;
}

.enc-prompt {
  margin-top: 20rpx;
  font-size: $pa-fs-body;
  font-weight: 600;
  line-height: 1.7;
  color: $pa-ink;
}

.enc-choices-head {
  margin-top: 44rpx;
  margin-bottom: 16rpx;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.choices-label {
  @include pa-serif;
  font-size: 34rpx;
  line-height: 1.4;
  color: $pa-ink;
}

.choices-hint {
  font-size: 22rpx;
  color: $pa-ink-3;
  letter-spacing: 0.04em;
}

.enc-tickets {
  display: flex;
  flex-direction: column;
}

.ticket-cell {
  margin-bottom: 20rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.enc-bottom-space {
  height: 220rpx;
}

.confirm-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 50;
  padding: 26rpx 32rpx 12rpx;
  padding-bottom: 12rpx;
  padding-bottom: calc(12rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(12rpx + env(safe-area-inset-bottom));
  background-color: $pa-paper;
  background-image: url('/static/images/paper-grain.png');
  background-size: 128px 128px;
  border-top: 2rpx solid $pa-ink;
  box-shadow: $pa-shadow-bar;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: 8rpx;
    height: 8rpx;
    background-image: repeating-linear-gradient(
      -45deg,
      $pa-line-strong 0,
      $pa-line-strong 2rpx,
      transparent 2rpx,
      transparent 12rpx
    );
    opacity: 0.55;
    pointer-events: none;
  }
}

.confirm-cancel {
  min-height: 88rpx;
  padding: 4rpx 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.confirm-cancel-text {
  font-size: $pa-fs-small;
  color: $pa-ink-3;
  text-decoration: underline;
  text-underline-offset: 6rpx;
  text-decoration-color: $pa-line-strong;
}

.out-nav {
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
  font-size: $pa-fs-caption;
}

.outcome {
  padding: 24rpx 32rpx 72rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.outcome-seal {
  position: relative;
  margin-top: 24rpx;
  padding: 20rpx;

  &::before {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 236rpx;
    height: 236rpx;
    margin: -118rpx 0 0 -118rpx;
    border-radius: 50%;
    border: 2rpx solid rgba(178, 58, 38, 0.16);
    pointer-events: none;
  }
}

.outcome-kicker {
  margin-top: 16rpx;
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
  font-size: $pa-fs-caption;
}

.outcome-trait {
  margin-top: 28rpx;
  display: flex;
  align-items: center;
}

.outcome-trait-name {
  margin-left: 16rpx;
  @include pa-serif;
  font-size: $pa-fs-h2;
  line-height: 1.2;
  color: $pa-ink;
}

.outcome-reading {
  margin-top: 20rpx;
  font-size: $pa-fs-note;
  line-height: 1.85;
  color: $pa-ink-2;
  max-width: 600rpx;
}

.outcome-rule {
  width: 100%;
  height: 0;
  border-top: 2rpx dashed $pa-line-strong;
  margin: 40rpx 0 32rpx;
}

.outcome-note {
  width: 100%;
  text-align: left;
}

.outcome-actions {
  width: 100%;
  margin-top: 48rpx;
}
</style>
