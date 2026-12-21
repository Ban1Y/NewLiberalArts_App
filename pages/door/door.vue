<template>
  <view class="pa-page door-page">
    <PaperNav />

    <!-- 未解锁守卫 -->
    <view v-if="locked" class="door-locked pa-enter">
      <view class="locked-emblem">
        <Seal char="门" state="ghost" :size="128" :animate="false" />
      </view>
      <text class="locked-eyebrow">暗门 · 尚未开启</text>
      <text class="locked-title">{{ door ? door.title : '未知之门' }}</text>
      <text class="locked-text">这扇门被一团雾遮着。先去城里经历对应的城事，它才会显出来。</text>
      <view class="locked-action">
        <PaperButton text="回到城页" type="outline" :block="false" @click="goCity" />
      </view>
    </view>

    <view v-else-if="door" class="door-body pa-enter">
      <view class="door-head">
        <text class="door-meta">{{ eraLine }}</text>
        <text v-if="decided" class="door-stamp-tag">已落印 · {{ decidedShort }}</text>
      </view>
      <text class="door-title">{{ door.title }}</text>

      <view class="door-plate">
        <image
          v-if="!imgError"
          class="door-img"
          :src="door.image"
          mode="aspectFill"
          @error="onImgError"
        />
        <view v-else class="plate-fallback">
          <text class="plate-year">{{ door.era.year }}</text>
          <text class="plate-tag">{{ door.era.tag }}</text>
        </view>
        <view v-if="!imgError" class="plate-label">
          <text class="plate-label-text">{{ door.figNo }}</text>
        </view>
      </view>

      <text class="door-scene" :class="{ 'is-clamped': sceneLong && !sceneExpanded }">{{ door.scene }}</text>
      <view v-if="sceneLong" class="scene-toggle" @click="sceneExpanded = !sceneExpanded">
        <text class="scene-toggle-text">{{ sceneExpanded ? '收起' : '展开全文' }}</text>
      </view>

      <!-- 未决：选择决定 -->
      <template v-if="phase === 'choose'">
        <view v-if="aiText" class="door-ai">
          <TiltNote tone="prussian" label="页边批注" :text="aiText" :tilt="-1" />
        </view>

        <view class="door-divider">
          <view class="divider-line"></view>
          <text class="divider-text">你的决定</text>
          <view class="divider-line"></view>
        </view>

        <view class="door-tickets">
          <view v-for="(opt, index) in door.options" :key="opt.value" class="ticket-cell">
            <Ticket
              :index="stubLetters[index]"
              :title="opt.short"
              :desc="optionDesc(opt)"
              :selected="selected === opt.value"
              @select="selectOption(opt)"
            />
          </view>
        </view>

        <view class="door-foot-space"></view>

        <view class="door-confirm-bar">
          <PaperButton
            :text="selected ? '落印为定 · 不可更改' : '先做出你的决定'"
            :disabled="!selected"
            @click="openConfirm"
          />
        </view>
      </template>

      <!-- 已落印：决定 + 史实回响 -->
      <template v-else>
        <view class="door-divider">
          <view class="divider-line"></view>
          <text class="divider-text">你已落印</text>
          <view class="divider-line"></view>
        </view>

        <view class="door-decided">
          <Seal :char="door.sealChar" :size="72" :animate="fresh" />
          <view class="decided-info">
            <text class="decided-short">{{ decidedShort }}</text>
            <text class="decided-label">{{ decidedOptionLabel }}</text>
          </view>
        </view>

        <view class="echo" :class="{ 'echo--fresh': fresh }">
          <view class="echo-head">
            <text class="echo-eyebrow">史实回响</text>
            <text class="echo-fig">{{ door.archive.figNo || door.figNo }}</text>
          </view>
          <text class="echo-year">{{ door.era.year }}</text>
          <text class="echo-headline">{{ door.archive.headline || door.archive.title }}</text>
          <text class="echo-text">{{ door.archive.text }}</text>
          <view class="echo-facts">
            <view v-for="(fact, index) in door.archive.facts" :key="index" class="echo-fact">
              <text class="fact-no">{{ factNo(index) }}</text>
              <text class="fact-text">{{ fact }}</text>
            </view>
          </view>
          <text class="echo-source">{{ door.archive.source }}</text>
        </view>

        <view class="door-links">
          <view class="door-link" @click="goFolioNote">
            <text class="door-link-text">添一句批注 →</text>
          </view>
          <view class="door-link" @click="goFigures">
            <text class="door-link-text">城里的名字 →</text>
          </view>
        </view>

        <view class="door-actions">
          <PaperButton v-if="fresh" text="收入手记" @click="goCity" />
          <PaperButton v-else text="回到城页" type="outline" @click="goCity" />
        </view>
      </template>
    </view>

    <!-- 确认落印抽屉 -->
    <BottomSheet
      :visible="confirmVisible"
      eyebrow="落印为定"
      :title="'你的决定是“' + selectedShort + '”？'"
      @close="confirmVisible = false"
    >
      <view class="confirm-body">
        <text class="confirm-text">落印之后，这一页不能涂改。它会留在你的手记里，成为回望时的一部分。</text>
        <view class="confirm-actions">
          <PaperButton text="再想想" type="outline" @click="confirmVisible = false" />
          <view class="confirm-gap"></view>
          <PaperButton text="落印为定" @click="confirmDecision" />
        </view>
      </view>
    </BottomSheet>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onBackPress } from '@dcloudio/uni-app'
import { getDoorById, getDoorOption } from '../../data/doors.js'
import { doorChoice } from '../../services/storage.js'
import { isDoorUnlocked, isDoorDecided } from '../../services/progress.js'
import { aiAdapter } from '../../services/ai-adapter.js'
import { track, EVENTS } from '../../services/analytics.js'
import { journeyState, reloadJourney, submitDoorDecision, openArchive } from '../../store/journey.js'
import PaperNav from '../../components/PaperNav.vue'
import PaperButton from '../../components/PaperButton.vue'
import Ticket from '../../components/Ticket.vue'
import TiltNote from '../../components/TiltNote.vue'
import BottomSheet from '../../components/BottomSheet.vue'
import Seal from '../../components/Seal.vue'

const stubLetters = ['甲', '乙']

const doorId = ref('')
const phase = ref('choose') // choose | echo | decided
const locked = ref(false)
const selected = ref('')
const decidedChoice = ref('')
const confirmVisible = ref(false)
const sceneExpanded = ref(false)
const imgError = ref(false)
const aiText = ref('')

const door = computed(() => getDoorById(doorId.value) || null)
const fresh = computed(() => phase.value === 'echo')
const decided = computed(() => phase.value === 'echo' || phase.value === 'decided')
const selectedOption = computed(() => getDoorOption(door.value, selected.value))
const decidedOption = computed(() => getDoorOption(door.value, decidedChoice.value))
const decidedShort = computed(() => (decidedOption.value ? decidedOption.value.short : decidedChoice.value))
const decidedOptionLabel = computed(() => (decidedOption.value ? decidedOption.value.label : decidedChoice.value))
const selectedShort = computed(() => (selectedOption.value ? selectedOption.value.short : ''))
const eraLine = computed(() =>
  door.value ? `${door.value.era.year} · ${door.value.era.place} / ${door.value.era.tag}` : ''
)
const sceneLong = computed(() => !!(door.value && door.value.scene && door.value.scene.length > 78))

const haptic = () => {
  try {
    if (typeof uni !== 'undefined' && uni.vibrateShort) uni.vibrateShort({ fail: () => {} })
  } catch (e) {
    // 忽略设备能力差异
  }
}

const optionDesc = (opt) => {
  if (!opt || !opt.label) return ''
  const index = opt.label.indexOf('：')
  return index > -1 ? opt.label.slice(index + 1) : opt.label
}

const factNo = (index) => (index + 1 < 10 ? '0' + (index + 1) : String(index + 1))

onLoad((options) => {
  reloadJourney()
  const id = options && options.id
  const target = getDoorById(id)
  if (!target) {
    uni.switchTab({ url: '/pages/city/city' })
    return
  }
  doorId.value = id
  const state = journeyState.data
  const existing = doorChoice(state.doors && state.doors[id])
  if (!existing && !isDoorUnlocked(state, id)) {
    locked.value = true
    return
  }
  track(EVENTS.DOOR_OPEN, { doorId: id, era: target.era.year })
  if (existing && isDoorDecided(state, id)) {
    decidedChoice.value = existing
    selected.value = existing
    phase.value = 'decided'
    track(EVENTS.DOOR_REVISIT, { doorId: id })
  } else {
    phase.value = 'choose'
    requestAdvice()
  }
})

const requestAdvice = async () => {
  if (!aiAdapter.available()) return
  try {
    const tendency = journeyState.data.tendency || {}
    const result = await aiAdapter.getAdvice({
      doorId: doorId.value,
      optionValue: '',
      tendency: {
        apprenticeType: tendency.apprenticeType || '',
        authorityTendency: tendency.authorityTendency || '',
        tabooTendency: tendency.tabooTendency || '',
        aestheticTendency: tendency.aestheticTendency || ''
      }
    })
    if (phase.value === 'choose') {
      aiText.value = result && result.text ? result.text : ''
    }
  } catch (e) {
    aiText.value = ''
  }
}

const onImgError = () => {
  imgError.value = true
}

const selectOption = (opt) => {
  if (phase.value !== 'choose') return
  selected.value = opt.value
  haptic()
}

const openConfirm = () => {
  if (!selected.value) return
  haptic()
  confirmVisible.value = true
}

const confirmDecision = () => {
  if (!selected.value || phase.value !== 'choose') return
  confirmVisible.value = false
  haptic()
  const result = submitDoorDecision(doorId.value, selected.value)
  if (!result.ok) {
    uni.showToast({
      title: result.reason === 'decided' ? '这一页已经落印' : '这扇门尚未开启',
      icon: 'none'
    })
    return
  }
  decidedChoice.value = selected.value
  phase.value = 'echo'
  openArchive(doorId.value)
  track(EVENTS.DOOR_DECIDED, {
    doorId: doorId.value,
    choice: selected.value,
    count: result.count,
    canReview: result.canReview
  })
  try {
    if (uni.pageScrollTo) uni.pageScrollTo({ scrollTop: 0, duration: 0 })
  } catch (e) {
    // 忽略滚动异常
  }
}

onBackPress(() => {
  if (phase.value === 'echo') {
    goCity()
    return true
  }
  return false
})

const goCity = () => {
  uni.switchTab({ url: '/pages/city/city' })
}

const goFolioNote = () => {
  if (!doorId.value) return
  uni.navigateTo({ url: `/pages/folio/folio?targetType=door&targetId=${doorId.value}` })
}

const goFigures = () => {
  uni.navigateTo({ url: '/pages/figures/figures' })
}
</script>

<style lang="scss" scoped>
.door-page {
  padding-bottom: 72rpx;
}

.door-body {
  padding: 8rpx 32rpx 0;
  display: flex;
  flex-direction: column;
}

.door-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.door-meta {
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
}

.door-stamp-tag {
  font-size: 22rpx;
  line-height: 1.4;
  color: $pa-sage;
  border: 2rpx solid $pa-sage;
  border-radius: $pa-radius-tag;
  padding: 4rpx 12rpx;
  background-color: $pa-sage-soft;
}

.door-title {
  margin-top: 10rpx;
  @include pa-serif;
  font-size: $pa-fs-h1;
  line-height: 1.25;
  color: $pa-ink;
}

.door-plate {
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

.door-img {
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

.plate-year {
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

.door-scene {
  margin-top: 28rpx;
  font-size: $pa-fs-body;
  line-height: 1.85;
  color: $pa-ink;

  &.is-clamped {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 4;
    overflow: hidden;
  }
}

.scene-toggle {
  min-height: 88rpx;
  padding: 0 24rpx 0 0;
  margin-top: -12rpx;
  display: flex;
  align-items: center;
  align-self: flex-start;
}

.scene-toggle-text {
  font-size: $pa-fs-small;
  color: $pa-vermilion-deep;
  text-decoration: underline;
  text-underline-offset: 6rpx;
  text-decoration-color: $pa-line-strong;
}

.door-ai {
  margin-top: 28rpx;
}

.door-divider {
  margin-top: 40rpx;
  display: flex;
  align-items: center;
}

.divider-line {
  flex: 1;
  height: 0;
  border-top: 2rpx solid $pa-line;
}

.divider-text {
  margin: 0 20rpx;
  @include pa-eyebrow;
  color: $pa-ink-3;
}

.door-tickets {
  margin-top: 24rpx;
  display: flex;
  flex-direction: column;
}

.ticket-cell {
  margin-bottom: 20rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.door-foot-space {
  height: 200rpx;
}

.door-confirm-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 50;
  padding: 26rpx 32rpx 20rpx;
  padding-bottom: 20rpx;
  padding-bottom: calc(20rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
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

/* 已落印 */
.door-decided {
  margin-top: 24rpx;
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-card;
}

.decided-info {
  margin-left: 20rpx;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.decided-short {
  @include pa-serif;
  font-size: 34rpx;
  line-height: 1.35;
  color: $pa-ink;
}

.decided-label {
  margin-top: 4rpx;
  font-size: $pa-fs-caption;
  line-height: 1.6;
  color: $pa-ink-2;
}

.echo {
  margin-top: 40rpx;
  padding: 32rpx 28rpx 30rpx;
  background-color: $pa-card;
  border: 2rpx solid $pa-ink;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-offset-sm;

  &.echo--fresh {
    animation: echoReveal 380ms ease-out both;
  }
}

.echo-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.echo-eyebrow {
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
  font-size: 24rpx;
}

.echo-fig {
  font-family: $pa-font-num;
  font-size: 22rpx;
  letter-spacing: 0.1em;
  color: $pa-ink-3;
}

.echo-year {
  margin-top: 12rpx;
  display: block;
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 128rpx;
  line-height: 1;
  color: $pa-vermilion;
  letter-spacing: 0.01em;
}

.echo-headline {
  margin-top: 8rpx;
  display: block;
  @include pa-serif;
  font-size: $pa-fs-h3;
  line-height: 1.4;
  color: $pa-ink;
}

.echo-text {
  margin-top: 20rpx;
  display: block;
  font-size: 28rpx;
  line-height: 1.85;
  color: $pa-ink;
}

.echo-facts {
  margin-top: 24rpx;
  padding-top: 8rpx;
  border-top: 2rpx dashed $pa-line-strong;
}

.echo-fact {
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

.echo-source {
  margin-top: 18rpx;
  display: block;
  padding-left: 16rpx;
  border-left: 4rpx solid $pa-line-strong;
  font-size: $pa-fs-micro;
  line-height: 1.7;
  color: $pa-ink-3;
}

.door-links {
  margin-top: 24rpx;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.door-link {
  min-height: 88rpx;
  padding-right: 32rpx;
  display: flex;
  align-items: center;

  &:last-child {
    padding-right: 0;
  }
}

.door-link-text {
  font-size: $pa-fs-caption;
  line-height: 1.5;
  color: $pa-vermilion-deep;
  text-decoration: underline;
  text-underline-offset: 6rpx;
  text-decoration-color: $pa-line-strong;
}

.door-actions {
  margin-top: 24rpx;
}

/* 锁定守卫 */
.door-locked {
  padding: 96rpx 48rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.locked-emblem {
  margin-bottom: 28rpx;
}

.locked-eyebrow {
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
}

.locked-title {
  margin-top: 16rpx;
  @include pa-serif;
  font-size: $pa-fs-h2;
  line-height: 1.3;
  color: $pa-ink;
}

.locked-text {
  margin-top: 20rpx;
  font-size: $pa-fs-note;
  line-height: 1.85;
  color: $pa-ink-2;
}

.locked-action {
  margin-top: 48rpx;
}

/* 确认抽屉 */
.confirm-body {
  padding-bottom: 8rpx;
}

.confirm-text {
  display: block;
  font-size: 28rpx;
  line-height: 1.85;
  color: $pa-ink;
}

.confirm-actions {
  margin-top: 36rpx;
  display: flex;
  align-items: center;
}

.confirm-gap {
  width: 20rpx;
  flex-shrink: 0;
}

@keyframes echoReveal {
  from {
    opacity: 0;
    transform: translateY(28rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .echo.echo--fresh {
    animation: paFadeIn 120ms linear both;
  }
}
</style>
