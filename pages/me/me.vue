<template>
  <view class="pa-page me-page">
    <!-- 页头 -->
    <view class="me-head" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="me-head-row">
        <view class="me-head-left">
          <text class="me-eyebrow">佛罗伦萨 · 手记</text>
          <text class="me-title">我的</text>
        </view>
      </view>
    </view>

    <view class="me-body">
      <!-- 身份 -->
      <view class="me-id pa-enter">
        <text class="me-id-year">1504</text>
        <view class="me-id-seal">
          <Seal
            :char="apprenticeSeal"
            :size="96"
            :state="hasApprentice ? 'earned' : 'ghost'"
            :animate="false"
          />
        </view>
        <view class="me-id-info">
          <text class="me-id-label">学徒称号</text>
          <text class="me-id-title">{{ achievement.title }}</text>
          <text class="me-id-sub">已完成 {{ explored }}/{{ totalDoors }} 页 · 收集 {{ collected }}/{{ totalCollectibles }} 张档案卡</text>
        </view>
      </view>

      <!-- 徽章墙 -->
      <view class="me-section pa-enter pa-delay-1">
        <SectionHeader
          eyebrow="BADGES · 徽章墙"
          title="徽章墙"
          :right="earnedBadges + ' / ' + badgeWall.length + ' 已获得'"
        />
        <view class="badge-wall">
          <view v-for="badge in badgeWall" :key="badge.id" class="badge-cell" @click="openBadge(badge)">
            <Seal
              :char="badge.sealChar || '印'"
              :size="84"
              :state="badge.earned ? 'earned' : 'ghost'"
              :animate="false"
            />
            <text class="badge-name" :class="{ 'is-ghost': !badge.earned }">{{ badge.name }}</text>
          </view>
        </view>
        <text class="me-note">点一枚徽章，看看它的由来；虚线印痕会在合适的抉择之后落印。</text>
      </view>

      <!-- 功能列表 -->
      <view class="me-list pa-enter pa-delay-2">
        <view class="me-row" @click="onSummaryTap">
          <view class="me-row-main">
            <text class="me-row-title">我的结业手记</text>
            <text class="me-row-desc">{{ summaryDesc }}</text>
          </view>
          <text class="me-row-right" :class="{ 'is-ready': summaryReady }">{{ summaryRight }}</text>
        </view>

        <view class="me-row" @click="goLibrary">
          <view class="me-row-main">
            <text class="me-row-title">史料与词条</text>
            <text class="me-row-desc">佛罗伦萨的词条与史料出处</text>
          </view>
          <text class="me-row-right">已读 {{ readTermCount }} 条</text>
        </view>

        <view class="me-row" @click="goFolio">
          <view class="me-row-main">
            <text class="me-row-title">学徒手札</text>
            <text class="me-row-desc">写下你的批注，可设为结业引语</text>
          </view>
          <text class="me-row-right">{{ noteCount ? noteCount + ' 条' : '未提笔' }}</text>
        </view>

        <view class="me-row" @click="goEpilogue">
          <view class="me-row-main">
            <text class="me-row-title">师傅的回信</text>
            <text class="me-row-desc">完成结业手记后，读一封写给你的信</text>
          </view>
          <text class="me-row-right" :class="{ 'is-ready': hasEpilogue }">{{ hasEpilogue ? '去读信 →' : '结业后开启' }}</text>
        </view>

        <view class="me-row" @click="openAbout">
          <view class="me-row-main">
            <text class="me-row-title">关于这份手记</text>
            <text class="me-row-desc">研学说明与史料来源</text>
          </view>
          <view class="me-row-arrow"></view>
        </view>

        <view class="me-row" @click="onRestart">
          <view class="me-row-main">
            <text class="me-row-title">重新开始一段研学</text>
            <text class="me-row-desc">清空进度，从序幕重新出发</text>
          </view>
          <view class="me-row-arrow"></view>
        </view>

        <view class="me-row is-danger" @click="onClear">
          <view class="me-row-main">
            <text class="me-row-title">清除本地数据</text>
            <text class="me-row-desc">删除本机保存的全部研学记录</text>
          </view>
          <view class="me-row-arrow"></view>
        </view>
      </view>

      <view class="me-foot">
        <text class="me-foot-text">佛罗伦萨手记 · v{{ version }}</text>
        <text class="me-foot-sub">进度仅保存在本机，不设账号，也不上传云端</text>
      </view>
    </view>

    <!-- 说明抽屉 -->
    <BottomSheet :visible="sheet.visible" :eyebrow="sheet.eyebrow" :title="sheet.title" @close="closeSheet">
      <view class="sheet-body">
        <text v-if="sheet.text" class="sheet-text">{{ sheet.text }}</text>
        <view v-if="sheet.lines.length" class="sheet-lines">
          <text v-for="(line, index) in sheet.lines" :key="index" class="sheet-line">{{ line }}</text>
        </view>
        <view v-if="sheet.actionText" class="sheet-actions">
          <PaperButton :text="sheet.actionText" @click="closeSheet" />
        </view>
      </view>
    </BottomSheet>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import env from '../../config/env.js'
import { getToolByTrait } from '../../data/tendencies.js'
import { evaluateBadgeWall } from '../../data/achievements.js'
import { analyze } from '../../services/review-engine.js'
import { buildAchievement } from '../../services/achievement.js'
import { canEnterReview, canEnterSummary, missingForReview, countDoneEncounters } from '../../services/progress.js'
import { track, EVENTS } from '../../services/analytics.js'
import {
  journeyState,
  reloadJourney,
  startNewJourney,
  resetJourney
} from '../../store/journey.js'
import SectionHeader from '../../components/SectionHeader.vue'
import Seal from '../../components/Seal.vue'
import BottomSheet from '../../components/BottomSheet.vue'
import PaperButton from '../../components/PaperButton.vue'

const ABOUT_LINES = [
  '这份手记取材于 1504 年前后的佛罗伦萨：三则「城事」与四扇「暗门」，分别对应伽利略受审（1633）、美第奇复辟（1512）、虚荣之火焚书（1497）与 1504 年的画架。',
  '每一扇暗门的「史实回响」都附有参考来源；落印为定、不可涂改，回望会对照你的倾向给出批注。',
  '本应用不要求登录，也不上传数据。进度、档案卡与徽章只保存在这台设备上，清除数据或卸载后无法恢复。'
]

const version = env.APP_VERSION

const statusBarHeight = ref(0)
try {
  const info = typeof uni.getWindowInfo === 'function' ? uni.getWindowInfo() : uni.getSystemInfoSync()
  statusBarHeight.value = (info && info.statusBarHeight) || 0
} catch (e) {
  statusBarHeight.value = 0
}

const state = computed(() => journeyState.data)
const tendency = computed(() => state.value.tendency || {})
const report = computed(() => analyze(tendency.value, state.value.doors || {}))
const achievement = computed(() =>
  buildAchievement(tendency.value, state.value.doors || {}, report.value)
)
const explored = computed(() => report.value.stats.explored)
const totalDoors = computed(() => report.value.stats.total)
const doneEncounters = computed(() => countDoneEncounters(state.value))
const collected = computed(
  () => explored.value + doneEncounters.value + (state.value.summaryCreatedAt ? 1 : 0)
)
const totalCollectibles = 8

const hasApprentice = computed(() => !!tendency.value.apprenticeType)
const apprenticeSeal = computed(() => {
  const tool = hasApprentice.value ? getToolByTrait(tendency.value.apprenticeType) : null
  return tool ? tool.sealChar : '印'
})

const badgeWall = computed(() => evaluateBadgeWall(state.value.doors || {}, report.value.stats))
const earnedBadges = computed(() => badgeWall.value.filter((badge) => badge.earned).length)
const readTermCount = computed(() => Object.keys((state.value && state.value.readTerms) || {}).length)
const noteCount = computed(() => Object.keys((state.value && state.value.notes) || {}).length)
const hasEpilogue = computed(() => !!(state.value && state.value.summaryCreatedAt))

const summaryReady = computed(() => canEnterSummary(state.value))
const summaryRight = computed(() => {
  const s = state.value
  if (canEnterSummary(s)) return s.summaryCreatedAt ? '已生成 →' : '去生成 →'
  if (canEnterReview(s)) return '先看回望 →'
  return '未解锁'
})
const summaryDesc = computed(() => {
  const s = state.value
  if (canEnterSummary(s)) {
    return s.summaryCreatedAt ? '纸本海报，可随时重读、保存与分享' : '回望已看过，可以生成你的纸本结业手记了'
  }
  if (canEnterReview(s)) return '翻过回望之后，才能生成结业手记'
  return `再落印 ${missingForReview(s)} 页暗门，即可开启回望与结业手记`
})

const sheet = reactive({
  visible: false,
  eyebrow: '',
  title: '',
  text: '',
  lines: [],
  actionText: ''
})

const closeSheet = () => {
  sheet.visible = false
}

const openBadge = (badge) => {
  Object.assign(sheet, {
    visible: true,
    eyebrow: badge.earned ? '已获得的徽章' : '尚未获得',
    title: badge.name,
    text: badge.desc,
    lines: [],
    actionText: ''
  })
}

const openAbout = () => {
  Object.assign(sheet, {
    visible: true,
    eyebrow: '研学说明',
    title: '关于这份手记',
    text: '',
    lines: ABOUT_LINES,
    actionText: '知道了'
  })
}

const goLibrary = () => {
  uni.navigateTo({ url: '/pages/library/library' })
}

const goFolio = () => {
  uni.navigateTo({ url: '/pages/folio/folio' })
}

const goEpilogue = () => {
  if (!hasEpilogue.value) {
    try {
      uni.showToast({ title: '完成结业手记后，师傅才会回信', icon: 'none' })
    } catch (e) {
      // 忽略提示异常
    }
    return
  }
  uni.navigateTo({ url: '/pages/epilogue/epilogue' })
}

const onSummaryTap = () => {
  const s = state.value
  if (canEnterSummary(s)) {
    uni.navigateTo({ url: '/pages/summary/summary' })
    return
  }
  if (canEnterReview(s)) {
    uni.navigateTo({ url: '/pages/review/review' })
    return
  }
  try {
    uni.showToast({ title: `再落印 ${missingForReview(s)} 页暗门，即可生成结业手记`, icon: 'none' })
  } catch (e) {
    // 忽略提示异常
  }
}

const onRestart = () => {
  uni.showModal({
    title: '重新开始一段研学',
    content: '这会清空本次研学的全部进度：已落印的暗门、收集的档案卡与徽章都会消失，且无法恢复。',
    confirmText: '重新开始',
    cancelText: '再想想',
    confirmColor: '#8E2C1B',
    success: (res) => {
      if (!res.confirm) return
      startNewJourney()
      track(EVENTS.JOURNEY_RESTART)
      uni.reLaunch({ url: '/pages/onboarding/onboarding' })
    }
  })
}

const onClear = () => {
  uni.showModal({
    title: '清除本地数据',
    content: '将删除这台设备上保存的全部研学记录（进度、档案卡、徽章与使用记录），回到最初打开时的样子。',
    confirmText: '确认清除',
    cancelText: '取消',
    confirmColor: '#8E2C1B',
    success: (res) => {
      if (!res.confirm) return
      resetJourney()
      track(EVENTS.DATA_CLEAR)
      uni.reLaunch({ url: '/pages/onboarding/onboarding' })
    }
  })
}

onShow(() => {
  reloadJourney()
  if (!journeyState.data.onboardedAt) {
    uni.reLaunch({ url: '/pages/onboarding/onboarding' })
    return
  }
  track(EVENTS.PAGE_VIEW, { page: 'me' })
})
</script>

<style lang="scss" scoped>
.me-page {
  padding-bottom: 72rpx;
}

.me-head {
  padding-left: 32rpx;
  padding-right: 32rpx;
}

.me-head-row {
  height: 104rpx;
  display: flex;
  align-items: center;
}

.me-head-left {
  display: flex;
  flex-direction: column;
}

.me-eyebrow {
  @include pa-eyebrow;
}

.me-title {
  @include pa-serif;
  font-size: $pa-fs-h2;
  line-height: 1.25;
  color: $pa-ink;
}

.me-body {
  padding: 12rpx 32rpx 0;
}

/* 身份 */
.me-id {
  position: relative;
  display: flex;
  align-items: center;
  padding: 30rpx 28rpx;
  background-color: $pa-card;
  border: $pa-border-ink;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-offset;
  overflow: hidden;
}

.me-id-year {
  position: absolute;
  right: 12rpx;
  bottom: -22rpx;
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 136rpx;
  line-height: 1;
  letter-spacing: -0.02em;
  color: $pa-watermark;
  pointer-events: none;
  z-index: 0;
}

.me-id-seal {
  position: relative;
  z-index: 1;
}

.me-id-info {
  position: relative;
  z-index: 1;
  flex: 1;
  min-width: 0;
  margin-left: 24rpx;
  display: flex;
  flex-direction: column;
}

.me-id-label {
  @include pa-eyebrow;
}

.me-id-title {
  margin-top: 4rpx;
  @include pa-serif;
  font-size: 32rpx;
  line-height: 1.35;
  color: $pa-ink;
}

.me-id-sub {
  margin-top: 8rpx;
  font-size: $pa-fs-caption;
  line-height: 1.6;
  color: $pa-ink-2;
}

/* 徽章墙 */
.me-section {
  margin-top: 48rpx;
  margin-bottom: 44rpx;
}

.badge-wall {
  display: flex;
  align-items: flex-start;
  padding: 14rpx 4rpx 18rpx;
  background-color: $pa-card;
  border: $pa-border;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-card;
}

.badge-cell {
  width: 20%;
  box-sizing: border-box;
  padding: 10rpx 4rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.badge-name {
  margin-top: 12rpx;
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-ink;
  text-align: center;
  padding: 0 2rpx;

  &.is-ghost {
    color: $pa-ink-3;
  }
}

.me-note {
  display: block;
  margin-top: 20rpx;
  font-size: $pa-fs-caption;
  line-height: 1.7;
  color: $pa-ink-3;
}

/* 列表 */
.me-list {
  background-color: $pa-card;
  border: $pa-border;
  border-radius: $pa-radius-card;
  padding: 0 26rpx;
}

.me-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 132rpx;
  padding: 22rpx 0;
  border-bottom: 2rpx dashed $pa-line;
  box-sizing: border-box;

  &:last-child {
    border-bottom: none;
  }

  &.is-danger {
    .me-row-title {
      color: $pa-vermilion-deep;
    }
  }
}

.me-row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.me-row-title {
  @include pa-serif;
  font-size: 32rpx;
  line-height: 1.4;
  color: $pa-ink;
}

.me-row-desc {
  margin-top: 4rpx;
  font-size: $pa-fs-caption;
  line-height: 1.6;
  color: $pa-ink-3;
}

.me-row-right {
  margin-left: 16rpx;
  flex-shrink: 0;
  font-size: 24rpx;
  line-height: 1.5;
  color: $pa-ink-3;

  &.is-ready {
    color: $pa-vermilion-deep;
  }
}

.me-row-arrow {
  margin-left: 16rpx;
  flex-shrink: 0;
  width: 16rpx;
  height: 16rpx;
  border-right: 3rpx solid $pa-ink-3;
  border-bottom: 3rpx solid $pa-ink-3;
  transform: rotate(-45deg);
}

.me-foot {
  margin-top: 48rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.me-foot-text {
  font-family: $pa-font-num;
  font-size: 22rpx;
  line-height: 1.5;
  letter-spacing: 0.08em;
  color: $pa-ink-3;
}

.me-foot-sub {
  margin-top: 6rpx;
  font-size: 22rpx;
  line-height: 1.6;
  color: $pa-ink-3;
  text-align: center;
}

/* 抽屉 */
.sheet-body {
  padding-bottom: 8rpx;
}

.sheet-text {
  display: block;
  font-size: $pa-fs-note;
  line-height: 1.8;
  color: $pa-ink;
}

.sheet-lines {
  display: flex;
  flex-direction: column;
}

.sheet-line {
  font-size: $pa-fs-note;
  line-height: 1.85;
  color: $pa-ink-2;
  margin-bottom: 18rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.sheet-actions {
  margin-top: 32rpx;
}
</style>
