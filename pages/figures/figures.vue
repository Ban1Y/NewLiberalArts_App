<template>
  <view class="pa-page figures-page">
    <PaperNav eyebrow="PORTRAITS · 城里的名字" title="城里的名字" />

    <view class="figures-body pa-enter">
      <view class="figures-head">
        <text class="figures-eyebrow">WHO'S WHO · 1504</text>
        <text class="figures-title">塑造这座城的人</text>
        <text class="figures-desc">他们并不都活在同一个年代，却共同塑造了这座城的信仰、权力与美。轻触卡片，读一读他们的故事。</text>
      </view>

      <view class="figure-grid">
        <view
          v-for="(figure, index) in figures"
          :key="figure.id"
          class="figure-card"
          @click="openFigure(figure)"
        >
          <text class="figure-no">{{ padNo(index + 1) }}</text>
          <Seal :char="figure.sealChar" :size="76" :animate="false" />
          <text class="figure-name">{{ figure.name }}</text>
          <text class="figure-years">{{ figure.years }}</text>
          <text class="figure-role">{{ figure.role }}</text>
        </view>
      </view>
    </view>

    <BottomSheet :visible="sheet.visible" :eyebrow="sheet.eyebrow" :title="sheet.title" @close="closeSheet">
      <view v-if="currentFigure" class="figure-sheet">
        <view class="figure-sheet-head">
          <Seal :char="currentFigure.sealChar" :size="72" :animate="false" />
          <view class="figure-sheet-meta">
            <text class="figure-sheet-en">{{ currentFigure.en }}</text>
            <text class="figure-sheet-years">{{ currentFigure.years }} · {{ currentFigure.role }}</text>
          </view>
        </view>
        <text class="figure-sheet-oneline">{{ currentFigure.oneLine }}</text>
        <text class="figure-sheet-bio">{{ currentFigure.bio }}</text>

        <view class="figure-quote">
          <view class="figure-quote-bar"></view>
          <view class="figure-quote-body">
            <text class="figure-quote-text">{{ currentFigure.quote.text }}</text>
            <text class="figure-quote-by">—— {{ currentFigure.quote.by }}</text>
          </view>
        </view>

        <view v-if="currentFigure.relatedDoors.length" class="figure-doors">
          <text class="figure-doors-label">相关暗门</text>
          <view class="figure-door-list">
            <view
              v-for="doorId in currentFigure.relatedDoors"
              :key="doorId"
              class="figure-door"
              @click="goDoor(doorId)"
            >
              <text class="figure-door-text">FIG. 0{{ doorOrder(doorId) }} · {{ doorTitle(doorId) }} →</text>
            </view>
          </view>
        </view>

        <view class="figure-sheet-actions">
          <PaperButton text="知道了" @click="closeSheet" />
        </view>
      </view>
    </BottomSheet>
  </view>
</template>

<script setup>
import { reactive, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { FIGURES, getFigureById } from '../../data/figures.js'
import { getDoorById } from '../../data/doors.js'
import { track, EVENTS } from '../../services/analytics.js'
import { reloadJourney } from '../../store/journey.js'
import PaperNav from '../../components/PaperNav.vue'
import BottomSheet from '../../components/BottomSheet.vue'
import PaperButton from '../../components/PaperButton.vue'
import Seal from '../../components/Seal.vue'

const figures = FIGURES
const sheet = reactive({
  visible: false,
  figureId: '',
  eyebrow: '',
  title: ''
})

const currentFigure = computed(() => getFigureById(sheet.figureId))
const padNo = (n) => (n < 10 ? '0' + n : String(n))
const doorTitle = (id) => {
  const door = getDoorById(id)
  return door ? door.title : id
}
const doorOrder = (id) => {
  const door = getDoorById(id)
  return door ? door.order : 0
}

const openFigure = (figure) => {
  Object.assign(sheet, {
    visible: true,
    figureId: figure.id,
    eyebrow: `人物志 · ${figure.years}`,
    title: figure.name
  })
}

const closeSheet = () => {
  sheet.visible = false
}

const goDoor = (doorId) => {
  if (!doorId) return
  sheet.visible = false
  uni.navigateTo({ url: `/pages/door/door?id=${doorId}` })
}

onShow(() => {
  const current = reloadJourney()
  if (!current.onboardedAt) {
    uni.reLaunch({ url: '/pages/onboarding/onboarding' })
    return
  }
  track(EVENTS.FIGURE_OPEN, { count: figures.length })
})
</script>

<style lang="scss" scoped>
.figures-page {
  padding-bottom: 72rpx;
}

.figures-body {
  padding: 8rpx 32rpx 0;
}

.figures-head {
  display: flex;
  flex-direction: column;
}

.figures-eyebrow {
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
}

.figures-title {
  margin-top: 2rpx;
  @include pa-serif;
  font-size: $pa-fs-h2;
  line-height: 1.3;
  color: $pa-ink;
}

.figures-desc {
  margin-top: 12rpx;
  font-size: $pa-fs-caption;
  line-height: 1.75;
  color: $pa-ink-2;
}

.figure-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 24rpx;
}

.figure-card {
  position: relative;
  width: calc(50% - 10rpx);
  margin-bottom: 20rpx;
  padding: 26rpx 16rpx 22rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-card;
  box-sizing: border-box;
  transition: transform 120ms ease-out, box-shadow 120ms ease-out;

  &:active {
    transform: translate(3rpx, 3rpx);
    box-shadow: $pa-shadow-press;
  }
}

.figure-no {
  position: absolute;
  left: 14rpx;
  top: 12rpx;
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.3;
  letter-spacing: 0.08em;
  color: $pa-ink-3;
}

.figure-name {
  margin-top: 14rpx;
  @include pa-serif;
  font-size: 30rpx;
  line-height: 1.35;
  color: $pa-ink;
}

.figure-years {
  margin-top: 4rpx;
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.4;
  letter-spacing: 0.06em;
  color: $pa-vermilion-deep;
}

.figure-role {
  margin-top: 8rpx;
  font-size: $pa-fs-micro;
  line-height: 1.5;
  color: $pa-ink-2;
}

.figure-sheet {
  padding-bottom: 8rpx;
}

.figure-sheet-head {
  display: flex;
  align-items: center;
}

.figure-sheet-meta {
  flex: 1;
  min-width: 0;
  margin-left: 20rpx;
  display: flex;
  flex-direction: column;
}

.figure-sheet-en {
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.4;
  letter-spacing: 0.1em;
  color: $pa-ink-3;
}

.figure-sheet-years {
  margin-top: 4rpx;
  font-size: $pa-fs-caption;
  line-height: 1.5;
  color: $pa-ink-2;
}

.figure-sheet-oneline {
  display: block;
  margin-top: 20rpx;
  @include pa-serif;
  font-size: 32rpx;
  line-height: 1.55;
  color: $pa-ink;
}

.figure-sheet-bio {
  display: block;
  margin-top: 16rpx;
  font-size: $pa-fs-note;
  line-height: 1.85;
  color: $pa-ink-2;
}

.figure-quote {
  margin-top: 24rpx;
  display: flex;
  align-items: stretch;
  padding: 18rpx 20rpx;
  background-color: $pa-paper;
  border: 2rpx solid $pa-line;
  border-radius: 8rpx;
}

.figure-quote-bar {
  width: 6rpx;
  flex-shrink: 0;
  background-color: $pa-vermilion;
}

.figure-quote-body {
  flex: 1;
  min-width: 0;
  margin-left: 16rpx;
  display: flex;
  flex-direction: column;
}

.figure-quote-text {
  @include pa-serif;
  font-size: $pa-fs-note;
  line-height: 1.7;
  color: $pa-ink;
}

.figure-quote-by {
  margin-top: 8rpx;
  font-size: $pa-fs-micro;
  line-height: 1.5;
  color: $pa-ink-3;
  text-align: right;
}

.figure-doors {
  margin-top: 24rpx;
  padding-top: 18rpx;
  border-top: 2rpx dashed $pa-line-strong;
}

.figure-doors-label {
  display: block;
  @include pa-eyebrow;
  margin-bottom: 2rpx;
}

.figure-door {
  min-height: 88rpx;
  display: flex;
  align-items: center;
}

.figure-door-text {
  font-size: $pa-fs-small;
  line-height: 1.5;
  color: $pa-prussian;
  text-decoration: underline;
  text-underline-offset: 6rpx;
  text-decoration-color: $pa-line-strong;
}

.figure-sheet-actions {
  margin-top: 12rpx;
}

@media (prefers-reduced-motion: reduce) {
  .figure-card {
    transition: none;

    &:active {
      transform: none;
    }
  }
}
</style>
