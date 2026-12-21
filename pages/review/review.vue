<template>
  <view class="pa-page review-page">
    <PaperNav eyebrow="回望" title="你走过的四页" />

    <view class="review-body">
      <!-- 总览 -->
      <view class="hero pa-enter">
        <text class="hero-watermark">回望</text>
        <text class="hero-eyebrow">SUMMARY · 总览</text>
        <view class="hero-row">
          <text class="hero-num">{{ stats.explored }}</text>
          <text class="hero-total">/ {{ stats.total }}</text>
          <text class="hero-unit">扇已落印</text>
        </view>
        <text class="hero-line">{{ shiftLine }}</text>
        <text class="hero-meta">{{ consistentLine }}</text>
      </view>

      <!-- 学徒侧写 -->
      <view class="section pa-enter pa-delay-1">
        <SectionHeader eyebrow="PORTRAITS · 三面侧写" title="学徒侧写" :right="profiles.length ? profiles.length + ' 面' : ''" />
        <view v-if="profiles.length" class="profile-list">
          <view v-for="item in profiles" :key="item.key" class="profile">
            <Seal :char="item.sealChar" :size="68" :animate="false" />
            <view class="profile-info">
              <text class="profile-label">{{ item.label }}</text>
              <text class="profile-value">{{ item.value }}</text>
              <text class="profile-reading">{{ item.reading }}</text>
            </view>
          </view>
        </view>
        <text v-else class="section-note">侧写仍是空白。回城完成一则城事，再落印一扇暗门，这里会慢慢显出你的轮廓。</text>
      </view>

      <!-- 逐页批注 -->
      <view class="section">
        <SectionHeader eyebrow="MARGINALIA · 逐页批注" title="逐页批注" :right="annotations.length + ' 页'" />

        <view
          v-for="item in annotations"
          :key="item.doorId"
          class="note-card"
          :class="'is-' + item.variant"
          :style="{ animationDelay: item.index * 60 + 'ms' }"
        >
          <view class="note-head">
            <text class="note-no">{{ item.no }}</text>
            <view class="note-head-info">
              <text class="note-title">{{ item.doorTitle }}</text>
              <text class="note-sub">{{ item.era.year }} · {{ item.era.place }} / {{ item.era.tag }}</text>
            </view>
          </view>

          <view class="note-decision">
            <text class="note-decision-label">你的决定 · {{ item.tendencyLabel }}「{{ item.tendency }}」</text>
            <text class="note-decision-value">{{ item.decisionLabel }}</text>
          </view>

          <view class="mark">
            <view class="mark-bar"></view>
            <view class="mark-body">
              <view class="mark-tag">
                <text class="mark-tag-char">{{ item.tagChar }}</text>
                <text class="mark-tag-text">{{ item.tagText }}</text>
              </view>
              <text class="mark-text">{{ item.comment }}</text>
            </view>
          </view>

          <view v-if="item.archive" class="note-archive" @click="openArchive(item)">
            <view class="note-archive-left">
              <text class="note-archive-title">{{ item.archive.headline || item.archive.title }}</text>
              <text class="note-archive-more">翻开档案卡</text>
            </view>
            <text class="note-archive-arrow">→</text>
          </view>
        </view>
      </view>

      <!-- 底部行动 -->
      <view class="review-foot pa-enter">
        <PaperButton
          :text="summaryCreatedAt ? '重读我的结业手记' : '生成我的结业手记'"
          @click="goSummary"
        />
        <view class="review-foot-links">
          <PaperButton text="把落印放回时间轴" type="text" :block="false" @click="goChronology" />
          <PaperButton text="再落印一页，回城" type="text" :block="false" @click="goCity" />
        </view>
      </view>
    </view>

    <!-- 档案卡抽屉 -->
    <BottomSheet :visible="sheet.visible" :eyebrow="sheet.eyebrow" :title="sheet.title" @close="closeSheet">
      <ArchiveDetail v-if="sheet.door" :door="sheet.door" :choice="sheet.choice" />
    </BottomSheet>
  </view>
</template>

<script setup>
import { reactive, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getDoorById } from '../../data/doors.js'
import { getEncounter } from '../../data/encounters.js'
import { getToolByTrait, getReading } from '../../data/tendencies.js'
import { analyze } from '../../services/review-engine.js'
import { canEnterReview, missingForReview } from '../../services/progress.js'
import { track, EVENTS } from '../../services/analytics.js'
import { journeyState, reloadJourney, markReviewSeen, setStage } from '../../store/journey.js'
import PaperNav from '../../components/PaperNav.vue'
import Seal from '../../components/Seal.vue'
import SectionHeader from '../../components/SectionHeader.vue'
import BottomSheet from '../../components/BottomSheet.vue'
import ArchiveDetail from '../../components/ArchiveDetail.vue'
import PaperButton from '../../components/PaperButton.vue'

const TENDENCY_META = [
  { key: 'authorityTendency', label: '处世之道', encounterId: 'authority' },
  { key: 'tabooTendency', label: '求知之道', encounterId: 'taboo' },
  { key: 'aestheticTendency', label: '审美倾向', encounterId: 'aesthetic' }
]

const state = computed(() => journeyState.data)
const tendency = computed(() => state.value.tendency || {})
const report = computed(() => analyze(tendency.value, state.value.doors || {}))
const stats = computed(() => report.value.stats)
const summaryCreatedAt = computed(() => !!state.value.summaryCreatedAt)

const shiftLine = computed(() => {
  const s = stats.value
  if (!s.explored) return '尚未落印'
  if (s.shifted > 0) return `${s.shifted} 处转折`
  return '一路从心'
})

const consistentLine = computed(() => {
  const s = stats.value
  if (!s.explored) return ''
  const base = `其中 ${s.consistent} 处与你的本性相互印证`
  if (s.special > 0) return `${base}，另有 ${s.special} 处克制的守护`
  return base
})

const profiles = computed(() => {
  const t = tendency.value
  const list = []
  if (t.apprenticeType) {
    const tool = getToolByTrait(t.apprenticeType)
    list.push({
      key: 'apprenticeType',
      label: '行动原型',
      value: t.apprenticeType,
      sealChar: tool ? tool.sealChar : '印',
      reading: getReading(t.apprenticeType)
    })
  }
  TENDENCY_META.forEach((meta) => {
    const value = t[meta.key]
    if (!value) return
    const enc = getEncounter(meta.encounterId)
    list.push({
      key: meta.key,
      label: meta.label,
      value,
      sealChar: enc ? enc.sealChar : '印',
      reading: getReading(value)
    })
  })
  return list
})

const annotations = computed(() =>
  report.value.cards.map((card, index) => {
    const special = card.type === 'special'
    const consistent = card.consistent
    return {
      ...card,
      index,
      no: index + 1 < 10 ? '0' + (index + 1) : String(index + 1),
      variant: special ? 'ochre' : consistent ? 'sage' : 'vermilion',
      tagText: special ? '克制' : consistent ? '如一' : '转念',
      tagChar: special ? '克' : consistent ? '如' : '转'
    }
  })
)

const sheet = reactive({
  visible: false,
  eyebrow: '',
  title: '',
  door: null,
  choice: ''
})

const closeSheet = () => {
  sheet.visible = false
}

const openArchive = (item) => {
  const door = getDoorById(item.doorId)
  if (!door) return
  Object.assign(sheet, {
    visible: true,
    eyebrow: `${door.figNo || '档案卡'} · 史实回响`,
    title: door.title,
    door,
    choice: item.decision
  })
  track(EVENTS.ARCHIVE_OPEN, { doorId: item.doorId, from: 'review' })
}

const goSummary = () => {
  uni.navigateTo({ url: '/pages/summary/summary' })
}

const goCity = () => {
  uni.switchTab({ url: '/pages/city/city' })
}

const goChronology = () => {
  uni.navigateTo({ url: '/pages/chronology/chronology' })
}

onShow(() => {
  reloadJourney()
  const current = journeyState.data
  if (!current.onboardedAt) {
    uni.reLaunch({ url: '/pages/onboarding/onboarding' })
    return
  }
  if (!canEnterReview(current)) {
    const missing = missingForReview(current)
    try {
      uni.showToast({ title: `还差 ${missing} 页，回城继续`, icon: 'none' })
    } catch (e) {
      // 忽略提示异常
    }
    uni.switchTab({ url: '/pages/city/city' })
    return
  }
  markReviewSeen()
  setStage('review')
  track(EVENTS.REVIEW_OPEN, {
    explored: stats.value.explored,
    consistent: stats.value.consistent,
    shifted: stats.value.shifted
  })
})
</script>

<style lang="scss" scoped>
.review-page {
  padding-bottom: 80rpx;
}

.review-body {
  padding: 12rpx 32rpx 0;
}

/* 总览 */
.hero {
  position: relative;
  padding: 20rpx 0 40rpx;
  border-bottom: 2rpx dashed $pa-line-strong;
  margin-bottom: 44rpx;
  overflow: hidden;
}

.hero-watermark {
  position: absolute;
  right: -6rpx;
  top: -8rpx;
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 150rpx;
  line-height: 1;
  letter-spacing: 0.04em;
  color: $pa-watermark;
  pointer-events: none;
  z-index: 0;
}

.hero-eyebrow {
  position: relative;
  z-index: 1;
  display: block;
  @include pa-eyebrow;
  margin-bottom: 14rpx;
}

.hero-row {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: baseline;
}

.hero-num {
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 160rpx;
  line-height: 0.95;
  color: $pa-vermilion;
  letter-spacing: 0.01em;
}

.hero-total {
  margin-left: 14rpx;
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 56rpx;
  line-height: 1;
  color: $pa-ink-3;
}

.hero-unit {
  margin-left: 12rpx;
  font-size: 26rpx;
  line-height: 1.4;
  color: $pa-ink-2;
}

.hero-line {
  position: relative;
  z-index: 1;
  display: block;
  margin-top: 16rpx;
  @include pa-serif;
  font-size: $pa-fs-h2;
  line-height: 1.35;
  color: $pa-ink;
}

.hero-meta {
  position: relative;
  z-index: 1;
  display: block;
  margin-top: 10rpx;
  font-size: $pa-fs-small;
  line-height: 1.7;
  color: $pa-ink-2;
}

.section {
  margin-bottom: 52rpx;
}

.section-note {
  display: block;
  font-size: $pa-fs-small;
  line-height: 1.75;
  color: $pa-ink-3;
}

/* 学徒侧写 */
.profile-list {
  display: flex;
  flex-direction: column;
}

.profile {
  display: flex;
  align-items: flex-start;
  padding: 24rpx 0;
  border-bottom: 2rpx dashed $pa-line;

  &:first-child {
    padding-top: 4rpx;
  }

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
}

.profile-info {
  flex: 1;
  min-width: 0;
  margin-left: 22rpx;
  display: flex;
  flex-direction: column;
}

.profile-label {
  @include pa-eyebrow;
}

.profile-value {
  margin-top: 2rpx;
  @include pa-serif;
  font-size: $pa-fs-h3;
  line-height: 1.35;
  color: $pa-ink;
}

.profile-reading {
  margin-top: 8rpx;
  font-size: $pa-fs-small;
  line-height: 1.75;
  color: $pa-ink-2;
}

/* 批注卡 */
.note-card {
  position: relative;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-card;
  padding: 26rpx 26rpx 24rpx 30rpx;
  margin-bottom: 24rpx;
  box-shadow: $pa-shadow-card;
  overflow: hidden;
  animation: noteIn 340ms ease-out both;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 6rpx;
    background-color: $pa-vermilion;
  }

  &:last-child {
    margin-bottom: 0;
  }

  &.is-sage::before {
    background-color: $pa-sage;
  }

  &.is-ochre::before {
    background-color: $pa-ochre;
  }
}

.note-head {
  display: flex;
  align-items: flex-start;
}

.note-no {
  width: 64rpx;
  flex-shrink: 0;
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 44rpx;
  line-height: 1.2;
  color: $pa-vermilion;
}

.note-head-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.note-title {
  @include pa-serif;
  font-size: 34rpx;
  line-height: 1.35;
  color: $pa-ink;
}

.note-sub {
  margin-top: 4rpx;
  @include pa-eyebrow;
}

.note-decision {
  margin-top: 18rpx;
  padding-top: 16rpx;
  border-top: 2rpx solid $pa-line;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.note-decision-label {
  flex: 1;
  min-width: 0;
  font-size: $pa-fs-caption;
  line-height: 1.5;
  color: $pa-ink-3;
}

.note-decision-value {
  margin-left: 16rpx;
  flex-shrink: 0;
  @include pa-serif;
  font-size: 30rpx;
  line-height: 1.35;
  color: $pa-ink;
}

/* 批注条 */
.mark {
  margin-top: 20rpx;
  display: flex;
  align-items: stretch;
  border: 2rpx solid $pa-line;
  border-radius: 8rpx;
  overflow: hidden;
  background-color: $pa-paper;
}

.mark-bar {
  width: 6rpx;
  flex-shrink: 0;
  background-color: $pa-vermilion;
}

.mark-body {
  flex: 1;
  min-width: 0;
  padding: 18rpx 20rpx 20rpx 18rpx;
  display: flex;
  flex-direction: column;
}

.mark-tag {
  align-self: flex-start;
  display: flex;
  align-items: center;
  padding: 4rpx 12rpx 4rpx 6rpx;
  border-radius: $pa-radius-tag;
  background-color: rgba(29, 25, 21, 0.05);
}

.mark-tag-char {
  width: 36rpx;
  height: 36rpx;
  line-height: 32rpx;
  text-align: center;
  border: 2rpx solid currentColor;
  border-radius: 50%;
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: $pa-fs-micro;
  box-sizing: border-box;
}

.mark-tag-text {
  margin-left: 8rpx;
  font-size: 22rpx;
  line-height: 1.4;
  letter-spacing: 0.12em;
  color: inherit;
}

.mark-text {
  margin-top: 12rpx;
  font-size: $pa-fs-note;
  line-height: 1.8;
  color: $pa-ink;
}

.note-card.is-sage {
  .mark {
    background-color: $pa-sage-soft;
    border-color: rgba(79, 111, 93, 0.35);
  }

  .mark-bar {
    background-color: $pa-sage;
  }

  .mark-tag {
    color: $pa-sage;
    background-color: rgba(79, 111, 93, 0.12);
  }
}

.note-card.is-vermilion {
  .mark {
    background-color: $pa-vermilion-soft;
    border-color: rgba(178, 58, 38, 0.3);
  }

  .mark-bar {
    background-color: $pa-vermilion;
  }

  .mark-tag {
    color: $pa-vermilion-deep;
    background-color: rgba(178, 58, 38, 0.1);
  }
}

.note-card.is-ochre {
  .mark {
    background-color: $pa-ochre-soft;
    border-color: $pa-ochre;
  }

  .mark-bar {
    background-color: $pa-ochre;
  }

  .mark-tag {
    color: $pa-ochre-text;
    background-color: rgba(199, 154, 69, 0.16);
  }
}

/* 档案摘要 */
.note-archive {
  margin-top: 20rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18rpx 20rpx;
  border: 2rpx dashed $pa-line-strong;
  border-radius: 8rpx;
  background-color: $pa-paper;
  transition: background-color 140ms ease-out;

  &:active {
    background-color: $pa-paper-deep;
  }
}

.note-archive-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.note-archive-title {
  font-size: $pa-fs-note;
  font-weight: 600;
  line-height: 1.45;
  color: $pa-prussian;
}

.note-archive-more {
  margin-top: 2rpx;
  font-size: 22rpx;
  line-height: 1.5;
  color: $pa-ink-3;
  letter-spacing: 0.06em;
}

.note-archive-arrow {
  margin-left: 12rpx;
  font-size: 28rpx;
  color: $pa-vermilion;
  flex-shrink: 0;
}

/* 底部 */
.review-foot {
  margin-top: 12rpx;
  padding-top: 8rpx;
}

.review-foot-links {
  margin-top: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
}

@keyframes noteIn {
  from {
    opacity: 0;
    transform: translateY(20rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .note-card {
    animation: none;
  }

  .note-archive {
    transition: none;
  }
}
</style>
