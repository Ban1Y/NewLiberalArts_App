<template>
  <view class="pa-page summary-page">
    <PaperNav eyebrow="PL. 01 · PAPER ALMANAC" title="结业手记" />

    <view class="summary-body pa-enter">
      <!-- 成品海报预览：与 canvas 750×1125 同构，外层等比缩放至内容宽度 -->
      <view class="poster-stage">
        <image
          v-if="posterPath"
          class="poster-img"
          :src="posterPath"
          mode="widthFix"
          show-menu-by-longpress
        />
        <view v-else class="poster-frame">
          <view class="poster">
            <text class="poster-watermark">{{ plateYear }}</text>

            <view class="poster-meta-row">
              <text class="poster-meta">PAPER · ALMANAC</text>
              <text class="poster-meta poster-meta--red">PL. 01</text>
            </view>

            <text class="poster-title">结 业 手 记</text>
            <view class="poster-accent"></view>

            <text class="poster-name">{{ achievement.title }}</text>
            <text class="poster-date">{{ dateText }}</text>

            <view class="poster-rule"></view>

            <text class="poster-label poster-label--dims">学 徒 侧 写</text>
            <view class="poster-dims">
              <view v-for="item in dimensionItems" :key="item.key" class="poster-dim">
                <text class="dim-label">{{ item.label }}</text>
                <text class="dim-value">{{ item.value || '探索中' }}</text>
              </view>
            </view>

            <text class="poster-label poster-label--badges">徽 章</text>
            <view class="poster-badges">
              <view v-for="badge in achievement.badges" :key="badge.id" class="poster-badge">
                <Seal :char="badge.sealChar || '印'" :size="60" :animate="false" />
                <text class="badge-name">{{ badge.name }}</text>
              </view>
              <text v-if="!achievement.badges.length" class="poster-empty">尚未获得徽章</text>
            </view>

            <text class="poster-label poster-label--traj">抉 择 轨 迹</text>
            <view class="poster-traj">
              <view v-for="item in trajectory" :key="item.doorId" class="traj-row">
                <text class="traj-key">{{ item.doorId }} · {{ item.eraYear }}</text>
                <text class="traj-title">{{ item.doorTitle }}</text>
                <text class="traj-val">{{ item.decisionLabel }}</text>
              </view>
              <text v-if="!trajectory.length" class="poster-empty">尚未留下历史抉择</text>
            </view>

            <view class="poster-quote">
              <view class="quote-bar"></view>
              <text class="quote-text">“ {{ quoteText }} ”</text>
            </view>

            <view class="poster-foot-rule"></view>
            <view class="poster-foot">
              <view class="poster-foot-left">
                <text class="poster-foot-line">FLORENCE · DIGITAL STUDY</text>
                <text class="poster-foot-sub">Western Civilization Digital Study System</text>
              </view>
              <Seal char="记" :size="64" :animate="false" />
            </view>
          </view>
        </view>
      </view>

      <!-- 操作栏 -->
      <view class="summary-actions">
        <PaperButton
          text="保存到相册"
          :loading="saving"
          loading-text="正在落墨…"
          @click="saveCard"
        />
        <!-- #ifdef MP-WEIXIN -->
        <button class="share-btn" open-type="share" @click="onShareClick">分享给好友</button>
        <!-- #endif -->
        <view class="summary-links">
          <PaperButton text="读师傅的回信" type="text" :block="false" @click="goEpilogue" />
          <PaperButton text="回到城页" type="text" :block="false" @click="goCity" />
        </view>
        <text class="summary-hint">点「保存到相册」会按上方版式生成一张海报图，日期与内容取自你此刻的手记。</text>
      </view>
    </view>

    <!-- 离屏海报画布 -->
    <canvas
      class="poster-canvas"
      canvas-id="posterCanvas"
      id="posterCanvas"
      style="width: 750px; height: 1125px;"
    ></canvas>

    <!-- 非小程序端的保存预览（长按图片） -->
    <view v-if="previewVisible" class="preview-mask" @click="closePreview">
      <view class="preview-body" @click.stop>
        <text class="preview-title">长按图片保存或分享</text>
        <image class="preview-img" :src="posterPath" mode="widthFix" show-menu-by-longpress />
        <view class="preview-close">
          <PaperButton text="关闭" type="outline" :block="false" @click="closePreview" />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, getCurrentInstance } from 'vue'
import { onShow, onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app'
import { getDoorsSorted, getDoorOption } from '../../data/doors.js'
import { getDimensions } from '../../data/tendencies.js'
import { analyze } from '../../services/review-engine.js'
import { buildAchievement } from '../../services/achievement.js'
import { doorChoice } from '../../services/storage.js'
import { canEnterReview, missingForReview } from '../../services/progress.js'
import { renderPoster } from '../../services/poster.js'
import { track, EVENTS } from '../../services/analytics.js'
import { journeyState, reloadJourney, markSummaryCreated, setStage } from '../../store/journey.js'
import PaperNav from '../../components/PaperNav.vue'
import PaperButton from '../../components/PaperButton.vue'
import Seal from '../../components/Seal.vue'

const instance = getCurrentInstance()
const saving = ref(false)
const posterPath = ref('')
const previewVisible = ref(false)
const plateYear = '1504'

const state = computed(() => journeyState.data)
const tendency = computed(() => state.value.tendency || {})
const report = computed(() => analyze(tendency.value, state.value.doors || {}))
const achievement = computed(() =>
  buildAchievement(tendency.value, state.value.doors || {}, report.value)
)

const dimensionItems = computed(() => getDimensions(tendency.value))

const quoteNote = computed(() => {
  const id = state.value.quoteNoteId
  const notes = state.value.notes || {}
  const note = id ? notes[id] : null
  return note && note.text ? note.text : ''
})
const quoteText = computed(() => quoteNote.value || achievement.value.quote)

const trajectory = computed(() => {
  const list = []
  const doors = state.value.doors || {}
  getDoorsSorted().forEach((door) => {
    const choice = doorChoice(doors[door.id])
    if (!choice) return
    const option = getDoorOption(door, choice)
    list.push({
      doorId: door.id,
      eraYear: door.era.year,
      doorTitle: door.title,
      decisionLabel: option ? option.short : choice
    })
  })
  return list
})

function formatDate(ts) {
  const date = new Date(ts || Date.now())
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`
}

const dateText = computed(() => {
  const ts = state.value.summaryCreatedAt || state.value.startedAt || Date.now()
  return `Florence, ${formatDate(ts)}`
})

const posterPayload = () => ({
  achievement: { ...achievement.value, quote: quoteText.value },
  dimensions: dimensionItems.value.map((item) => ({
    label: item.label,
    value: item.value || '探索中'
  })),
  trajectory: trajectory.value,
  dateText: dateText.value,
  yearText: plateYear
})

const haptic = () => {
  try {
    if (typeof uni !== 'undefined' && uni.vibrateShort) uni.vibrateShort({ fail: () => {} })
  } catch (e) {
    // 忽略设备能力差异
  }
}

const closePreview = () => {
  previewVisible.value = false
}

const goCity = () => {
  uni.switchTab({ url: '/pages/city/city' })
}

const goEpilogue = () => {
  uni.navigateTo({ url: '/pages/epilogue/epilogue' })
}

// #ifdef MP-WEIXIN
const guideOpenSetting = () => {
  uni.showModal({
    title: '需要相册权限',
    content: '保存手记需要访问相册，请在设置中允许“保存到相册”后重试。',
    confirmText: '去设置',
    confirmColor: '#8E2C1B',
    success: (res) => {
      if (res.confirm) uni.openSetting({})
    }
  })
}

const saveToAlbum = (filePath) =>
  new Promise((resolve) => {
    const doSave = () => {
      uni.saveImageToPhotosAlbum({
        filePath,
        success: () => {
          uni.showToast({ title: '已存入相册', icon: 'success' })
          resolve(true)
        },
        fail: (err) => {
          const msg = (err && err.errMsg) || ''
          if (msg.indexOf('auth') > -1 || msg.indexOf('deny') > -1) {
            guideOpenSetting()
          } else {
            uni.showToast({ title: '保存失败，请重试', icon: 'none' })
          }
          resolve(false)
        }
      })
    }
    uni.getSetting({
      success: (res) => {
        const auth = res.authSetting ? res.authSetting['scope.writePhotosAlbum'] : undefined
        if (auth === true) {
          doSave()
        } else if (auth === false) {
          guideOpenSetting()
          resolve(false)
        } else {
          uni.authorize({
            scope: 'scope.writePhotosAlbum',
            success: doSave,
            fail: () => {
              guideOpenSetting()
              resolve(false)
            }
          })
        }
      },
      fail: () => {
        doSave()
      }
    })
  })
// #endif

const saveCard = async () => {
  if (saving.value) return
  haptic()
  saving.value = true
  try {
    const path = await renderPoster('posterCanvas', instance ? instance.proxy : null, posterPayload())
    posterPath.value = path
    track(EVENTS.CARD_SAVE, { explored: report.value.stats.explored })
    // #ifdef MP-WEIXIN
    await saveToAlbum(path)
    // #endif
    // #ifndef MP-WEIXIN
    previewVisible.value = true
    // #endif
  } catch (e) {
    console.error('生成结业手记失败', e)
    try {
      uni.showToast({ title: '海报生成失败，请重试', icon: 'none' })
    } catch (err) {
      // 忽略提示异常
    }
  } finally {
    saving.value = false
  }
}

const onShareClick = () => {
  haptic()
}

onShareAppMessage(() => {
  track(EVENTS.SUMMARY_SHARED, { channel: 'friend' })
  const payload = {
    title: `我的佛罗伦萨手记：${achievement.value.title}`,
    path: '/pages/city/city'
  }
  if (posterPath.value) payload.imageUrl = posterPath.value
  return payload
})

onShareTimeline(() => {
  track(EVENTS.SUMMARY_SHARED, { channel: 'timeline' })
  const payload = {
    title: `我的佛罗伦萨手记：${achievement.value.title}`
  }
  if (posterPath.value) payload.imageUrl = posterPath.value
  return payload
})

onShow(() => {
  reloadJourney()
  const current = journeyState.data
  if (!current.onboardedAt) {
    uni.reLaunch({ url: '/pages/onboarding/onboarding' })
    return
  }
  if (!canEnterReview(current)) {
    try {
      uni.showToast({ title: `还差 ${missingForReview(current)} 页，回城继续`, icon: 'none' })
    } catch (e) {
      // 忽略提示异常
    }
    uni.switchTab({ url: '/pages/city/city' })
    return
  }
  if (!current.reviewSeenAt) {
    uni.redirectTo({ url: '/pages/review/review' })
    return
  }
  markSummaryCreated()
  setStage('summary')
  track(EVENTS.SUMMARY_OPEN, { explored: report.value.stats.explored })
})
</script>

<style lang="scss" scoped>
.summary-page {
  padding-bottom: 72rpx;
}

.summary-body {
  padding: 8rpx 32rpx 0;
}

.poster-stage {
  margin-bottom: 36rpx;
}

.poster-img {
  display: block;
  width: 100%;
  border: 2rpx solid $pa-ink;
  border-radius: 6rpx;
  box-shadow: $pa-shadow-offset;
  box-sizing: border-box;
}

/* 纸本海报预览：750×1125 坐标系，整体缩放 686/750 ≈ 0.914667 至内容宽度 */
.poster-frame {
  position: relative;
  width: 100%;
  height: 1029rpx;
  overflow: hidden;
  box-shadow: $pa-shadow-offset;
}

.poster {
  position: absolute;
  left: 0;
  top: 0;
  width: 750rpx;
  height: 1125rpx;
  box-sizing: border-box;
  background-color: $pa-paper;
  background-image: url('/static/images/paper-grain.png');
  background-size: 128px 128px;
  overflow: hidden;
  transform: scale(0.914667);
  transform-origin: left top;

  &::before {
    content: '';
    position: absolute;
    left: 28rpx;
    top: 28rpx;
    right: 28rpx;
    bottom: 28rpx;
    border: 2rpx solid $pa-ink;
    z-index: 1;
    pointer-events: none;
  }

  &::after {
    content: '';
    position: absolute;
    left: 40rpx;
    top: 40rpx;
    right: 40rpx;
    bottom: 40rpx;
    border: 2rpx solid $pa-line-strong;
    z-index: 1;
    pointer-events: none;
  }
}

.poster > view,
.poster > text {
  position: absolute;
  z-index: 2;
  box-sizing: border-box;
}

.poster-watermark {
  right: 58rpx;
  top: 350rpx;
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 150rpx;
  line-height: 1;
  letter-spacing: -0.02em;
  color: $pa-watermark;
}

.poster > .poster-watermark {
  z-index: 0;
}

.poster-meta-row {
  left: 64rpx;
  right: 64rpx;
  top: 78rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.poster-meta {
  font-family: $pa-font-num;
  font-size: 16rpx;
  line-height: 1.2;
  letter-spacing: 0.14em;
  color: $pa-ink-3;

  &--red {
    color: $pa-vermilion-deep;
  }
}

.poster-title {
  left: 62rpx;
  top: 112rpx;
  @include pa-serif;
  font-size: 54rpx;
  line-height: 1.05;
  letter-spacing: 0.08em;
  color: $pa-ink;
}

.poster-accent {
  left: 64rpx;
  top: 180rpx;
  width: 48rpx;
  height: 4rpx;
  background-color: $pa-vermilion;
}

.poster-name {
  left: 64rpx;
  top: 198rpx;
  max-width: 528rpx;
  @include pa-serif;
  font-size: 28rpx;
  line-height: 1.15;
  color: $pa-ink;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.poster-date {
  left: 64rpx;
  top: 240rpx;
  font-family: $pa-font-num;
  font-size: 17rpx;
  line-height: 1.2;
  letter-spacing: 0.04em;
  color: $pa-ink-2;
}

.poster-rule {
  left: 64rpx;
  right: 64rpx;
  top: 280rpx;
  height: 0;
  border-top: 2rpx dashed $pa-line-strong;
}

.poster-label {
  left: 64rpx;
  font-family: $pa-font-num;
  font-size: 16rpx;
  line-height: 1.2;
  letter-spacing: 0.24em;
  color: $pa-ink-3;

  &--dims {
    top: 306rpx;
  }

  &--badges {
    top: 516rpx;
  }

  &--traj {
    top: 684rpx;
  }
}

.poster-dims {
  left: 64rpx;
  top: 344rpx;
  width: 622rpx;
  display: flex;
  flex-wrap: wrap;
}

.poster-dim {
  position: relative;
  width: 50%;
  height: 82rpx;
  padding-right: 26rpx;
  display: flex;
  flex-direction: column;

  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 26rpx;
    top: 54rpx;
    height: 0;
    border-top: 2rpx dashed $pa-line;
  }
}

.dim-label {
  font-size: 15rpx;
  line-height: 1;
  letter-spacing: 0.06em;
  color: $pa-ink-3;
}

.dim-value {
  margin-top: 10rpx;
  @include pa-serif;
  font-size: 30rpx;
  line-height: 1.1;
  color: $pa-ink;
}

.poster-badges {
  left: 64rpx;
  top: 566rpx;
  width: 622rpx;
  display: flex;
  align-items: flex-start;
}

.poster-badge {
  width: 112rpx;
  margin-right: 12rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.badge-name {
  margin-top: 8rpx;
  width: 100%;
  font-size: 15rpx;
  line-height: 1.2;
  color: $pa-ink-2;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.poster-empty {
  font-size: 18rpx;
  line-height: 1.6;
  color: $pa-ink-3;
  padding-top: 16rpx;
}

.poster-traj {
  left: 64rpx;
  right: 64rpx;
  top: 718rpx;
}

.traj-row {
  height: 42rpx;
  display: flex;
  align-items: baseline;
  padding-top: 10rpx;
  border-bottom: 2rpx dashed $pa-line;
}

.traj-key {
  width: 58rpx;
  flex-shrink: 0;
  font-family: $pa-font-num;
  font-size: 15rpx;
  line-height: 1;
  letter-spacing: 0;
  color: $pa-ink-3;
  white-space: nowrap;
}

.traj-title {
  flex: 1;
  min-width: 0;
  @include pa-serif;
  font-size: 20rpx;
  line-height: 1;
  color: $pa-ink;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.traj-val {
  margin-left: 12rpx;
  flex-shrink: 0;
  @include pa-serif;
  font-size: 20rpx;
  line-height: 1;
  color: $pa-vermilion-deep;
}

.poster-quote {
  left: 64rpx;
  right: 64rpx;
  top: 922rpx;
  height: 78rpx;
  display: flex;
  align-items: stretch;
}

.quote-bar {
  width: 5rpx;
  flex-shrink: 0;
  background-color: $pa-vermilion-deep;
}

.quote-text {
  flex: 1;
  min-width: 0;
  margin-left: 19rpx;
  font-size: 19rpx;
  line-height: 1.52;
  color: $pa-ink-2;
  overflow: hidden;
}

.poster-foot-rule {
  left: 64rpx;
  right: 64rpx;
  top: 1028rpx;
  height: 0;
  border-top: 2rpx solid $pa-line-strong;
}

.poster-foot {
  left: 64rpx;
  right: 64rpx;
  top: 1028rpx;
  height: 68rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.poster-foot-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.poster-foot-line {
  font-family: $pa-font-num;
  font-size: 14rpx;
  line-height: 1.3;
  letter-spacing: 0.12em;
  color: $pa-ink-3;
}

.poster-foot-sub {
  margin-top: 4rpx;
  font-size: 13rpx;
  line-height: 1.3;
  color: $pa-ink-3;
}

/* 操作栏 */
.summary-actions {
  padding-top: 4rpx;
}

.share-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 92rpx;
  margin: 20rpx 0 0;
  padding: 0 40rpx;
  box-sizing: border-box;
  background-color: $pa-card;
  border: 2rpx solid $pa-ink;
  border-radius: $pa-radius-btn;
  box-shadow: $pa-shadow-offset-sm;
  font-size: $pa-fs-btn;
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1.3;
  color: $pa-ink;

  &::after {
    border: none;
  }

  &:active {
    transform: translate(3rpx, 3rpx);
    box-shadow: $pa-shadow-press;
  }
}

.summary-links {
  margin-top: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
}

.summary-hint {
  display: block;
  margin-top: 14rpx;
  font-size: 22rpx;
  line-height: 1.7;
  color: $pa-ink-3;
  text-align: center;
}

.poster-canvas {
  position: fixed;
  left: -9999px;
  top: 0;
  z-index: -1;
  pointer-events: none;
}

/* 预览浮层 */
.preview-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 999;
  background-color: rgba(29, 25, 21, 0.78);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48rpx;
}

.preview-body {
  width: 100%;
  max-width: 600rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.preview-title {
  font-size: 26rpx;
  line-height: 1.5;
  letter-spacing: 0.08em;
  color: $pa-cream;
  margin-bottom: 20rpx;
}

.preview-img {
  width: 100%;
  border: 2rpx solid $pa-ink;
  box-shadow: $pa-shadow-offset;
  box-sizing: border-box;
}

.preview-close {
  margin-top: 28rpx;
}

@media (prefers-reduced-motion: reduce) {
  .share-btn {
    &:active {
      transform: none;
      box-shadow: $pa-shadow-offset-sm;
    }
  }
}
</style>
