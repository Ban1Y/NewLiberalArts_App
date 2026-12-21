<template>
  <view class="pa-page library-page">
    <PaperNav eyebrow="ARCHIVES · 词条与史料" title="史料词条馆" />

    <view class="library-body pa-enter">
      <view class="library-head">
        <view class="library-head-left">
          <text class="library-eyebrow">GLOSSARY &amp; SOURCES</text>
          <text class="library-title">读懂这座城</text>
        </view>
        <view class="library-stamp">
          <text class="library-stamp-num">{{ readCount }}/{{ terms.length }}</text>
          <text class="library-stamp-label">词条已读</text>
        </view>
      </view>

      <view class="library-tabs">
        <view
          class="library-tab"
          :class="{ 'is-active': tab === 'terms' }"
          @click="tab = 'terms'"
        >
          <text class="library-tab-text">词条</text>
          <text class="library-tab-count">{{ terms.length }}</text>
        </view>
        <view
          class="library-tab"
          :class="{ 'is-active': tab === 'sources' }"
          @click="tab = 'sources'"
        >
          <text class="library-tab-text">史料出处</text>
          <text class="library-tab-count">{{ sources.length }}</text>
        </view>
      </view>

      <template v-if="tab === 'terms'">
        <scroll-view class="category-scroll" scroll-x :show-scrollbar="false">
          <view class="category-row">
            <view
              v-for="cat in categories"
              :key="cat.key"
              class="category-chip"
              :class="{ 'is-active': category === cat.key }"
              @click="category = cat.key"
            >
              <text class="category-chip-text">{{ cat.label }}</text>
            </view>
          </view>
        </scroll-view>

        <view class="term-list">
          <view
            v-for="(term, index) in filteredTerms"
            :key="term.id"
            class="term-card"
            :class="{ 'is-read': readMap[term.id] }"
            @click="openTerm(term)"
          >
            <view class="term-head">
              <text class="term-no">{{ padNo(index + 1) }}</text>
              <view class="term-head-info">
                <view class="term-title-row">
                  <text class="term-title">{{ term.term }}</text>
                  <text class="term-cat">{{ term.category }}</text>
                </view>
                <text class="term-en">{{ term.en }}</text>
              </view>
              <text class="term-state">{{ readMap[term.id] ? '已读' : '未读' }}</text>
            </view>
            <text class="term-summary">{{ term.summary }}</text>
          </view>
        </view>
        <text v-if="!filteredTerms.length" class="library-empty">这一类还没有词条，换一个分类看看。</text>
      </template>

      <template v-else>
        <view class="source-list">
          <view
            v-for="item in sources"
            :key="item.id"
            class="source-card"
            @click="openSource(item)"
          >
            <view class="source-head">
              <text class="source-kind">{{ item.kind }}</text>
              <text class="source-era">{{ item.era }}</text>
            </view>
            <text class="source-title">{{ item.title }}</text>
            <text class="source-excerpt">{{ item.text }}</text>
            <text class="source-cite">{{ item.source }}</text>
          </view>
        </view>
      </template>

      <view class="library-links">
        <view class="library-link" @click="goFigures">
          <text class="library-link-text">城里的名字 · 人物群像 →</text>
        </view>
        <view class="library-link" @click="goChronology">
          <text class="library-link-text">1504 前后 · 时间轴 →</text>
        </view>
        <view class="library-link" @click="goFolio">
          <text class="library-link-text">学徒手札 · 写下你的批注 →</text>
        </view>
      </view>
    </view>

    <BottomSheet :visible="sheet.visible" :eyebrow="sheet.eyebrow" :title="sheet.title" @close="closeSheet">
      <view v-if="sheet.term" class="term-sheet">
        <view class="term-sheet-meta">
          <text class="term-sheet-en">{{ sheet.term.en }}</text>
          <text class="term-sheet-cat">{{ sheet.term.category }}</text>
        </view>
        <text class="term-sheet-summary">{{ sheet.term.summary }}</text>
        <text class="term-sheet-body">{{ sheet.term.body }}</text>
        <view v-if="sheet.term.relatedDoors.length" class="term-doors">
          <text class="term-doors-label">相关暗门</text>
          <view class="term-door-list">
            <view
              v-for="doorId in sheet.term.relatedDoors"
              :key="doorId"
              class="term-door"
              @click="goDoor(doorId)"
            >
              <text class="term-door-text">FIG. 0{{ doorOrder(doorId) }} · {{ doorTitle(doorId) }} →</text>
            </view>
          </view>
        </view>
        <view class="term-sheet-actions">
          <PaperButton text="知道了" @click="closeSheet" />
        </view>
      </view>

      <view v-else-if="sheet.source" class="source-sheet">
        <text class="source-sheet-era">{{ sheet.source.era }}</text>
        <text class="source-sheet-text">{{ sheet.source.text }}</text>
        <view v-if="sheet.source.facts && sheet.source.facts.length" class="source-facts">
          <view v-for="(fact, idx) in sheet.source.facts" :key="idx" class="source-fact">
            <text class="source-fact-no">{{ padNo(idx + 1) }}</text>
            <text class="source-fact-text">{{ fact }}</text>
          </view>
        </view>
        <text class="source-sheet-cite">{{ sheet.source.source }}</text>
        <view v-if="sheet.source.relatedDoorId" class="source-sheet-actions">
          <PaperButton
            :text="'翻开对应暗门 · ' + doorTitle(sheet.source.relatedDoorId)"
            @click="goDoor(sheet.source.relatedDoorId)"
          />
        </view>
      </view>
    </BottomSheet>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  GLOSSARY,
  GLOSSARY_CATEGORIES,
  getGlossaryByCategory
} from '../../data/glossary.js'
import { SOURCES } from '../../data/sources.js'
import { getDoorById } from '../../data/doors.js'
import { track, EVENTS } from '../../services/analytics.js'
import { journeyState, reloadJourney, markTermRead } from '../../store/journey.js'
import PaperNav from '../../components/PaperNav.vue'
import BottomSheet from '../../components/BottomSheet.vue'
import PaperButton from '../../components/PaperButton.vue'

const terms = GLOSSARY
const sources = SOURCES
const categories = [
  { key: 'all', label: '全部' },
  ...GLOSSARY_CATEGORIES.map((name) => ({ key: name, label: name }))
]

const tab = ref('terms')
const category = ref('all')

const state = computed(() => journeyState.data)
const readMap = computed(() => (state.value && state.value.readTerms) || {})
const readCount = computed(() => Object.keys(readMap.value).length)
const filteredTerms = computed(() => getGlossaryByCategory(category.value))

const sheet = reactive({
  visible: false,
  term: null,
  source: null,
  eyebrow: '',
  title: ''
})

const padNo = (n) => (n < 10 ? '0' + n : String(n))
const doorTitle = (id) => {
  const door = getDoorById(id)
  return door ? door.title : id
}
const doorOrder = (id) => {
  const door = getDoorById(id)
  return door ? door.order : 0
}

const openTerm = (term) => {
  markTermRead(term.id)
  track(EVENTS.TERM_OPEN, { termId: term.id, category: term.category })
  Object.assign(sheet, {
    visible: true,
    term,
    source: null,
    eyebrow: `词条 · ${term.category}`,
    title: term.term
  })
}

const openSource = (item) => {
  Object.assign(sheet, {
    visible: true,
    term: null,
    source: item,
    eyebrow: item.kind,
    title: item.title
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

const goFigures = () => {
  uni.navigateTo({ url: '/pages/figures/figures' })
}

const goChronology = () => {
  uni.navigateTo({ url: '/pages/chronology/chronology' })
}

const goFolio = () => {
  uni.navigateTo({ url: '/pages/folio/folio' })
}

onShow(() => {
  reloadJourney()
  if (!journeyState.data.onboardedAt) {
    uni.reLaunch({ url: '/pages/onboarding/onboarding' })
    return
  }
  track(EVENTS.LIBRARY_OPEN, { read: readCount.value })
})
</script>

<style lang="scss" scoped>
.library-page {
  padding-bottom: 72rpx;
}

.library-body {
  padding: 8rpx 32rpx 0;
}

.library-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.library-head-left {
  display: flex;
  flex-direction: column;
}

.library-eyebrow {
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
}

.library-title {
  @include pa-serif;
  font-size: $pa-fs-h2;
  line-height: 1.25;
  color: $pa-ink;
}

.library-stamp {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding: 10rpx 18rpx;
  border: 2rpx solid $pa-vermilion;
  border-radius: $pa-radius-tag;
  background-color: $pa-card;
  box-shadow: $pa-shadow-vermilion-sm;
}

.library-stamp-num {
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 30rpx;
  line-height: 1.25;
  color: $pa-vermilion;
}

.library-stamp-label {
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-vermilion-deep;
  letter-spacing: 0.08em;
}

.library-tabs {
  display: flex;
  margin-top: 28rpx;
}

.library-tab {
  flex: 1;
  min-height: 88rpx;
  margin-right: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-tag;
  background-color: $pa-card;
  box-sizing: border-box;

  &:last-child {
    margin-right: 0;
  }

  &.is-active {
    background-color: $pa-ink;
    border-color: $pa-ink;

    .library-tab-text {
      color: $pa-cream;
    }

    .library-tab-count {
      color: $pa-ochre;
    }
  }
}

.library-tab-text {
  font-size: $pa-fs-body;
  font-weight: 600;
  line-height: 1.3;
  color: $pa-ink-2;
}

.library-tab-count {
  margin-left: 10rpx;
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.3;
  color: $pa-ink-3;
}

.category-scroll {
  width: calc(100% + 64rpx);
  margin-left: -32rpx;
  margin-top: 16rpx;
}

.category-row {
  display: flex;
  align-items: center;
  width: max-content;
  padding: 4rpx 32rpx 8rpx;
}

.category-chip {
  min-height: 88rpx;
  padding: 0 26rpx;
  margin-right: 14rpx;
  display: flex;
  align-items: center;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-tag;
  background-color: $pa-card;
  box-sizing: border-box;

  &.is-active {
    border-color: $pa-vermilion;
    background-color: $pa-vermilion-soft;

    .category-chip-text {
      color: $pa-vermilion-deep;
    }
  }
}

.category-chip-text {
  font-size: $pa-fs-caption;
  line-height: 1.4;
  color: $pa-ink-2;
}

.term-list {
  margin-top: 12rpx;
}

.term-card {
  padding: 24rpx;
  margin-bottom: 20rpx;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-card;
  transition: transform 120ms ease-out, box-shadow 120ms ease-out;

  &:active {
    transform: translate(3rpx, 3rpx);
    box-shadow: $pa-shadow-press;
  }

  &.is-read {
    border-color: $pa-line-strong;
  }
}

.term-head {
  display: flex;
  align-items: flex-start;
}

.term-no {
  width: 56rpx;
  flex-shrink: 0;
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 40rpx;
  line-height: 1.1;
  color: $pa-vermilion;
}

.term-head-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.term-title-row {
  display: flex;
  align-items: center;
}

.term-title {
  @include pa-serif;
  font-size: 34rpx;
  line-height: 1.3;
  color: $pa-ink;
}

.term-cat {
  margin-left: 12rpx;
  padding: 2rpx 10rpx;
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-ink-2;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-tag;
}

.term-en {
  margin-top: 2rpx;
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.4;
  letter-spacing: 0.1em;
  color: $pa-ink-3;
}

.term-state {
  margin-left: 12rpx;
  flex-shrink: 0;
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-ink-3;
}

.term-card.is-read .term-state {
  color: $pa-sage;
}

.term-summary {
  display: block;
  margin-top: 14rpx;
  font-size: $pa-fs-caption;
  line-height: 1.7;
  color: $pa-ink-2;
}

.library-empty {
  display: block;
  padding: 48rpx 0;
  text-align: center;
  font-size: $pa-fs-caption;
  color: $pa-ink-3;
}

.source-list {
  margin-top: 24rpx;
}

.source-card {
  padding: 24rpx;
  margin-bottom: 20rpx;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-card;

  &:active {
    transform: translate(3rpx, 3rpx);
    box-shadow: $pa-shadow-press;
  }
}

.source-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.source-kind {
  @include pa-eyebrow;
  color: $pa-prussian;
}

.source-era {
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.4;
  letter-spacing: 0.06em;
  color: $pa-ink-3;
}

.source-title {
  display: block;
  margin-top: 8rpx;
  @include pa-serif;
  font-size: 34rpx;
  line-height: 1.35;
  color: $pa-ink;
}

.source-excerpt {
  margin-top: 12rpx;
  font-size: $pa-fs-caption;
  line-height: 1.75;
  color: $pa-ink-2;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}

.source-cite {
  display: block;
  margin-top: 12rpx;
  padding-left: 14rpx;
  border-left: 4rpx solid $pa-line-strong;
  font-size: $pa-fs-micro;
  line-height: 1.6;
  color: $pa-ink-3;
}

.library-links {
  margin-top: 36rpx;
  padding: 8rpx 24rpx;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-card;
}

.library-link {
  min-height: 88rpx;
  display: flex;
  align-items: center;
  border-bottom: 2rpx dashed $pa-line;

  &:last-child {
    border-bottom: none;
  }
}

.library-link-text {
  font-size: $pa-fs-small;
  line-height: 1.5;
  color: $pa-vermilion-deep;
  text-decoration: underline;
  text-underline-offset: 6rpx;
  text-decoration-color: $pa-line-strong;
}

.term-sheet {
  padding-bottom: 8rpx;
}

.term-sheet-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.term-sheet-en {
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  letter-spacing: 0.12em;
  color: $pa-ink-3;
}

.term-sheet-cat {
  padding: 2rpx 12rpx;
  font-size: $pa-fs-micro;
  color: $pa-vermilion-deep;
  border: 2rpx solid $pa-vermilion;
  border-radius: $pa-radius-tag;
}

.term-sheet-summary {
  display: block;
  margin-top: 16rpx;
  @include pa-serif;
  font-size: 32rpx;
  line-height: 1.55;
  color: $pa-ink;
}

.term-sheet-body {
  display: block;
  margin-top: 16rpx;
  font-size: $pa-fs-note;
  line-height: 1.85;
  color: $pa-ink-2;
}

.term-doors {
  margin-top: 28rpx;
  padding-top: 20rpx;
  border-top: 2rpx dashed $pa-line-strong;
}

.term-doors-label {
  display: block;
  @include pa-eyebrow;
  margin-bottom: 4rpx;
}

.term-door {
  min-height: 88rpx;
  display: flex;
  align-items: center;
}

.term-door-text {
  font-size: $pa-fs-small;
  line-height: 1.5;
  color: $pa-prussian;
  text-decoration: underline;
  text-underline-offset: 6rpx;
  text-decoration-color: $pa-line-strong;
}

.term-sheet-actions {
  margin-top: 12rpx;
}

.source-sheet-era {
  display: block;
  @include pa-eyebrow;
  margin-bottom: 12rpx;
}

.source-sheet-text {
  display: block;
  font-size: $pa-fs-note;
  line-height: 1.85;
  color: $pa-ink;
}

.source-facts {
  margin-top: 22rpx;
  border-top: 2rpx dashed $pa-line-strong;
  padding-top: 6rpx;
}

.source-fact {
  display: flex;
  align-items: flex-start;
  padding: 14rpx 0;
  border-bottom: 2rpx dashed $pa-line;
}

.source-fact-no {
  width: 48rpx;
  flex-shrink: 0;
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.8;
  color: $pa-vermilion-deep;
}

.source-fact-text {
  flex: 1;
  min-width: 0;
  font-size: $pa-fs-small;
  line-height: 1.7;
  color: $pa-ink-2;
}

.source-sheet-cite {
  display: block;
  margin-top: 16rpx;
  padding-left: 14rpx;
  border-left: 4rpx solid $pa-line-strong;
  font-size: $pa-fs-micro;
  line-height: 1.6;
  color: $pa-ink-3;
}

.source-sheet-actions {
  margin-top: 28rpx;
}

@media (prefers-reduced-motion: reduce) {
  .term-card,
  .source-card {
    transition: none;

    &:active {
      transform: none;
    }
  }
}
</style>
