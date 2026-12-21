<template>
  <view class="pa-page epilogue-page">
    <PaperNav eyebrow="EPILOGUE · 后日谈" title="师傅的回信" />

    <view class="epilogue-body pa-enter">
      <view class="letter-frame">
        <view class="letter">
          <text class="letter-watermark">1504</text>

          <view class="letter-meta">
            <text class="letter-meta-text">PAPER · ALMANAC</text>
            <text class="letter-meta-text is-red">LETTER · 01</text>
          </view>

          <text class="letter-title">{{ epilogue.title }}</text>
          <view class="letter-accent"></view>

          <text class="letter-salutation">{{ epilogue.salutation }}</text>

          <view class="letter-paragraphs">
            <text v-for="(paragraph, index) in epilogue.paragraphs" :key="index" class="letter-p">
              {{ paragraph }}
            </text>
          </view>

          <view class="letter-sign">
            <view class="letter-sign-left">
              <text class="letter-signoff">{{ epilogue.signoff }}</text>
              <text class="letter-date">{{ dateText }}</text>
            </view>
            <Seal :char="epilogue.sealChar" :size="76" :animate="false" />
          </view>
        </view>
      </view>

      <view class="epilogue-hint">
        <text class="epilogue-hint-text">这封回信依据你的倾向、暗门落印与徽章写成；所有内容只保存在本机。点「保存这封回信」会按上方信纸版式生成一张独立海报。</text>
      </view>

      <view class="epilogue-actions">
        <PaperButton
          text="保存这封回信"
          :loading="saving"
          loading-text="正在落墨…"
          @click="saveLetter"
        />
        <view class="epilogue-links">
          <PaperButton text="重读结业手记" type="text" :block="false" @click="goSummary" />
          <PaperButton text="回到城页" type="text" :block="false" @click="goCity" />
        </view>
      </view>
    </view>

    <canvas
      class="letter-canvas"
      canvas-id="epilogueCanvas"
      id="epilogueCanvas"
      style="width: 750px; height: 1125px;"
    ></canvas>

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
import { onShow } from '@dcloudio/uni-app'
import { analyze } from '../../services/review-engine.js'
import { buildAchievement } from '../../services/achievement.js'
import { buildEpilogue } from '../../services/epilogue.js'
import { renderEpiloguePoster } from '../../services/epilogue-poster.js'
import { canEnterReview, missingForReview } from '../../services/progress.js'
import { track, EVENTS } from '../../services/analytics.js'
import {
  journeyState,
  reloadJourney,
  markEpilogueSeen
} from '../../store/journey.js'
import PaperNav from '../../components/PaperNav.vue'
import PaperButton from '../../components/PaperButton.vue'
import Seal from '../../components/Seal.vue'

const instance = getCurrentInstance()
const saving = ref(false)
const posterPath = ref('')
const previewVisible = ref(false)

const state = computed(() => journeyState.data)
const tendency = computed(() => state.value.tendency || {})
const report = computed(() => analyze(tendency.value, state.value.doors || {}))
const achievement = computed(() =>
  buildAchievement(tendency.value, state.value.doors || {}, report.value)
)
const epilogue = computed(() => buildEpilogue(state.value, report.value, achievement.value))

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
  title: epilogue.value.title,
  salutation: epilogue.value.salutation,
  paragraphs: epilogue.value.paragraphs,
  signoff: epilogue.value.signoff,
  dateText: dateText.value,
  sealChar: epilogue.value.sealChar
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

const goSummary = () => {
  uni.redirectTo({ url: '/pages/summary/summary' })
}

const goCity = () => {
  uni.switchTab({ url: '/pages/city/city' })
}

// #ifdef MP-WEIXIN
const guideOpenSetting = () => {
  uni.showModal({
    title: '需要相册权限',
    content: '保存回信需要访问相册，请在设置中允许“保存到相册”后重试。',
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

const saveLetter = async () => {
  if (saving.value) return
  haptic()
  saving.value = true
  try {
    const path = await renderEpiloguePoster(
      'epilogueCanvas',
      instance ? instance.proxy : null,
      posterPayload()
    )
    posterPath.value = path
    track(EVENTS.EPILOGUE_SAVE, { explored: report.value.stats.explored })
    // #ifdef MP-WEIXIN
    await saveToAlbum(path)
    // #endif
    // #ifndef MP-WEIXIN
    previewVisible.value = true
    // #endif
  } catch (e) {
    console.error('生成师傅的回信失败', e)
    try {
      uni.showToast({ title: '回信生成失败，请重试', icon: 'none' })
    } catch (err) {
      // 忽略提示异常
    }
  } finally {
    saving.value = false
  }
}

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
  if (!current.summaryCreatedAt) {
    uni.redirectTo({ url: '/pages/summary/summary' })
    return
  }
  markEpilogueSeen()
  track(EVENTS.EPILOGUE_OPEN, { explored: report.value.stats.explored })
})
</script>

<style lang="scss" scoped>
.epilogue-page {
  padding-bottom: 72rpx;
}

.epilogue-body {
  padding: 8rpx 32rpx 0;
}

.letter-frame {
  width: 100%;
  border-radius: 6rpx;
  box-shadow: $pa-shadow-offset;
}

.letter {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 40rpx 38rpx 36rpx;
  box-sizing: border-box;
  background-color: $pa-paper;
  background-image: url('/static/images/paper-grain.png');
  background-size: 128px 128px;
  border: 2rpx solid $pa-ink;
  border-radius: 6rpx;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 12rpx;
    top: 12rpx;
    right: 12rpx;
    bottom: 12rpx;
    border: 2rpx solid $pa-line-strong;
    border-radius: 4rpx;
    pointer-events: none;
  }
}

.letter-watermark {
  position: absolute;
  right: 24rpx;
  bottom: 120rpx;
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 190rpx;
  line-height: 1;
  letter-spacing: -0.02em;
  color: $pa-watermark;
  pointer-events: none;
  z-index: 0;
}

.letter-meta {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.letter-meta-text {
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.4;
  letter-spacing: 0.16em;
  color: $pa-ink-3;

  &.is-red {
    color: $pa-vermilion-deep;
  }
}

.letter-title {
  position: relative;
  z-index: 1;
  display: block;
  margin-top: 20rpx;
  @include pa-serif;
  font-size: 46rpx;
  line-height: 1.3;
  color: $pa-ink;
}

.letter-accent {
  position: relative;
  z-index: 1;
  width: 48rpx;
  height: 4rpx;
  margin-top: 14rpx;
  background-color: $pa-vermilion;
}

.letter-salutation {
  position: relative;
  z-index: 1;
  display: block;
  margin-top: 28rpx;
  @include pa-serif;
  font-size: 34rpx;
  line-height: 1.4;
  color: $pa-ink;
}

.letter-paragraphs {
  position: relative;
  z-index: 1;
  margin-top: 16rpx;
  display: flex;
  flex-direction: column;
}

.letter-p {
  display: block;
  margin-bottom: 18rpx;
  font-size: $pa-fs-note;
  line-height: 1.9;
  color: $pa-ink;
  text-align: justify;

  &:last-child {
    margin-bottom: 0;
  }
}

.letter-sign {
  position: relative;
  z-index: 1;
  margin-top: 28rpx;
  padding-top: 22rpx;
  border-top: 2rpx dashed $pa-line-strong;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.letter-sign-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.letter-signoff {
  @include pa-serif;
  font-size: 30rpx;
  line-height: 1.4;
  color: $pa-ink;
}

.letter-date {
  margin-top: 6rpx;
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.5;
  letter-spacing: 0.04em;
  color: $pa-ink-3;
}

.epilogue-hint {
  margin-top: 20rpx;
  padding: 0 4rpx;
}

.epilogue-hint-text {
  display: block;
  font-size: $pa-fs-micro;
  line-height: 1.7;
  color: $pa-ink-3;
}

.epilogue-actions {
  margin-top: 28rpx;
}

.epilogue-links {
  margin-top: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
}

.letter-canvas {
  position: fixed;
  left: -9999px;
  top: 0;
  z-index: -1;
  pointer-events: none;
}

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
  font-size: $pa-fs-small;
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
</style>
