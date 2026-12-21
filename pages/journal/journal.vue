<template>
  <view class="pa-page journal-page">
    <!-- 页头 -->
    <view class="journal-head" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="journal-head-row">
        <view class="journal-head-left">
          <text class="journal-eyebrow">佛罗伦萨 · 手记</text>
          <text class="journal-title">手记</text>
        </view>
        <view class="journal-stamp">
          <text class="stamp-num">{{ explored }} 门</text>
          <text class="stamp-label">{{ collected }} 卡</text>
        </view>
      </view>

      <!-- 分段筛选 -->
      <scroll-view v-if="hasAny" class="filter-scroll" scroll-x :show-scrollbar="false">
        <view class="filter-row">
          <view
            v-for="tab in filters"
            :key="tab.key"
            class="filter-chip"
            :class="{ 'is-active': filter === tab.key }"
            @click="onFilterTap(tab)"
          >
            <text class="filter-label">{{ tab.label }}</text>
            <text class="filter-count">{{ tab.count }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 空手记态 -->
    <view v-if="!hasAny" class="journal-empty pa-enter">
      <EmptyState
        title="城里的第一件事还没发生"
        desc="这页手记还是空白的。去城页看看上午的工坊，经历一则城事，再走进一扇暗门——我会替你把它记下来。"
        action-text="回城看看"
        @action="goCity"
      />
    </view>

    <view v-else class="journal-body">
      <!-- 档案卡 -->
      <view v-if="showArchive" class="journal-section pa-enter">
        <SectionHeader
          eyebrow="ARCHIVES · 卡片目录"
          title="档案卡"
          :right="explored + ' / ' + doors.length + ' 已收'"
        />
        <view class="archive-grid">
          <view v-for="door in doors" :key="door.id" class="archive-cell">
            <ArchiveCard :door-id="door.id" :unlocked="!!decidedMap[door.id]" @open="openArchiveSheet" />
          </view>
        </view>
        <text class="section-note">点开已落印的卡片，可以重读史实；空卡槽会在落印后自动填上。</text>
      </view>

      <!-- 印记 -->
      <view v-if="showSeal" class="journal-section pa-enter pa-delay-1">
        <SectionHeader
          eyebrow="SEALS · 城事三印"
          title="印记"
          :right="doneEncounters + ' / ' + sealItems.length + ' 已落印'"
        />
        <view class="seal-list">
          <view v-for="item in sealItems" :key="item.id" class="seal-card" :class="{ 'is-ghost': !item.done }">
            <Seal
              :char="item.sealChar"
              :size="76"
              :state="item.done ? 'earned' : 'ghost'"
              :animate="false"
            />
            <view class="seal-info">
              <text class="seal-title">{{ item.sealTitle }}之印</text>
              <text class="seal-trait">{{ item.done ? item.trait : '尚未落印' }}</text>
              <text class="seal-reading">{{ item.done ? item.reading : item.hint }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 抉择时间线 -->
      <view v-if="showDecision" class="journal-section pa-enter pa-delay-2">
        <SectionHeader eyebrow="DECISIONS · 落印为定" title="抉择" :right="explored + ' 处落印'" />
        <view v-if="decisions.length" class="timeline">
          <view
            v-for="(item, index) in decisions"
            :key="item.doorId"
            class="timeline-item"
            @click="goDoor(item.doorId)"
          >
            <view class="timeline-rail">
              <view class="timeline-dot"></view>
              <view v-if="index < decisions.length - 1" class="timeline-line"></view>
            </view>
            <view class="timeline-body">
              <view class="timeline-head">
                <text class="timeline-date">{{ item.dateText }} · {{ item.placeLine }}</text>
                <text class="timeline-year">{{ item.year }}</text>
              </view>
              <text class="timeline-title">{{ item.doorTitle }}</text>
              <view class="timeline-choice">
                <Seal :char="item.sealChar" :size="40" :animate="false" />
                <text class="timeline-choice-text">{{ item.decisionLabel }}</text>
                <text class="timeline-arrow">→</text>
              </view>
            </view>
          </view>
        </view>
        <text v-else class="section-note">还没有落印的抉择。翻开一扇暗门，写下手记的第一笔。</text>
      </view>
    </view>

    <!-- 档案卡抽屉 / 空卡槽提示 -->
    <BottomSheet :visible="sheet.visible" :eyebrow="sheet.eyebrow" :title="sheet.title" @close="closeSheet">
      <ArchiveDetail
        v-if="sheet.mode === 'archive' && sheet.door"
        :door="sheet.door"
        :choice="sheet.choice"
        show-go
        @go="goDoorFromSheet"
      />
      <view v-else class="hint-body">
        <text class="hint-text">{{ sheet.text }}</text>
        <view class="hint-actions">
          <PaperButton :text="sheet.actionText || '回城看看'" @click="onHintAction" />
        </view>
      </view>
    </BottomSheet>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getDoorsSorted, getDoorById } from '../../data/doors.js'
import { getEncountersSorted, getEncounter } from '../../data/encounters.js'
import { getReading } from '../../data/tendencies.js'
import { doorChoice, countDecidedDoors } from '../../services/storage.js'
import { isDoorDecided, countDoneEncounters, DOOR_REQUIRED_ENCOUNTER } from '../../services/progress.js'
import { track, EVENTS } from '../../services/analytics.js'
import { journeyState, reloadJourney } from '../../store/journey.js'
import SectionHeader from '../../components/SectionHeader.vue'
import ArchiveCard from '../../components/ArchiveCard.vue'
import ArchiveDetail from '../../components/ArchiveDetail.vue'
import BottomSheet from '../../components/BottomSheet.vue'
import EmptyState from '../../components/EmptyState.vue'
import PaperButton from '../../components/PaperButton.vue'
import Seal from '../../components/Seal.vue'

const doors = getDoorsSorted()
const encounters = getEncountersSorted()

const filter = ref('all') // all | archive | seal | decision

const statusBarHeight = ref(0)
try {
  const info = typeof uni.getWindowInfo === 'function' ? uni.getWindowInfo() : uni.getSystemInfoSync()
  statusBarHeight.value = (info && info.statusBarHeight) || 0
} catch (e) {
  statusBarHeight.value = 0
}

const state = computed(() => journeyState.data)
const explored = computed(() => countDecidedDoors(state.value))
const doneEncounters = computed(() => countDoneEncounters(state.value))
const collected = computed(() => explored.value + doneEncounters.value)
const hasAny = computed(() => explored.value > 0 || doneEncounters.value > 0)

const decidedMap = computed(() => {
  const map = {}
  doors.forEach((door) => {
    map[door.id] = isDoorDecided(state.value, door.id)
  })
  return map
})

const noteCount = computed(() => Object.keys((state.value && state.value.notes) || {}).length)

const filters = computed(() => [
  { key: 'all', label: '全部', count: collected.value },
  { key: 'archive', label: '档案卡', count: doors.length },
  { key: 'seal', label: '印记', count: encounters.length },
  { key: 'decision', label: '抉择', count: doors.length },
  { key: 'folio', label: '手札', count: noteCount.value }
])

const onFilterTap = (tab) => {
  if (tab.key === 'folio') {
    uni.navigateTo({ url: '/pages/folio/folio' })
    return
  }
  filter.value = tab.key
}

const showArchive = computed(() => filter.value === 'all' || filter.value === 'archive')
const showSeal = computed(() => filter.value === 'all' || filter.value === 'seal')
const showDecision = computed(() => filter.value === 'all' || filter.value === 'decision')

const sealItems = computed(() =>
  encounters.map((enc) => {
    const record = (state.value.encounters && state.value.encounters[enc.id]) || {}
    const done = !!record.done
    const trait = record.choice || ''
    return {
      id: enc.id,
      sealChar: enc.sealChar,
      sealTitle: enc.sealTitle,
      title: enc.title,
      done,
      trait,
      reading: done ? getReading(trait) : '',
      hint: `去城页翻开《${enc.title}》，做出你的回应，这枚印才会落下。`
    }
  })
)

const decisions = computed(() => {
  const list = []
  const doorsState = state.value.doors || {}
  doors.forEach((door) => {
    const choice = doorChoice(doorsState[door.id])
    if (!choice) return
    const record = doorsState[door.id] || {}
    const decidedAt = typeof record === 'object' ? record.decidedAt || 0 : 0
    const option = (door.options || []).find((opt) => opt.value === choice)
    list.push({
      doorId: door.id,
      doorTitle: door.title,
      sealChar: door.sealChar,
      decisionLabel: option ? option.short : choice,
      year: door.era.year,
      placeLine: `${door.era.place} / ${door.era.tag}`,
      decidedAt,
      dateText: formatDate(decidedAt)
    })
  })
  list.sort((a, b) => a.decidedAt - b.decidedAt)
  return list
})

function formatDate(ts) {
  if (!ts) return ''
  const date = new Date(ts)
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(date.getMonth() + 1)}.${pad(date.getDate())}`
}

const sheet = reactive({
  visible: false,
  mode: 'archive', // archive | hint
  eyebrow: '',
  title: '',
  door: null,
  choice: '',
  text: '',
  actionText: ''
})

const closeSheet = () => {
  sheet.visible = false
}

const openArchiveSheet = (doorId) => {
  const door = getDoorById(doorId)
  if (!door) return
  if (!decidedMap.value[doorId]) {
    const required = DOOR_REQUIRED_ENCOUNTER[doorId]
    const enc = required ? getEncounter(required) : null
    Object.assign(sheet, {
      visible: true,
      mode: 'hint',
      eyebrow: `空卡槽 · ${door.figNo || ''}`,
      title: door.title,
      door: null,
      choice: '',
      text: `这页还是空的。去城页翻开《${enc ? enc.title : '对应的城事'}》，再走进这扇暗门——落印之后，它才会被写进手记。`,
      actionText: '回城看看'
    })
    return
  }
  const choice = doorChoice(state.value.doors && state.value.doors[doorId])
  Object.assign(sheet, {
    visible: true,
    mode: 'archive',
    eyebrow: `${door.figNo || '档案卡'} · 已收入手记`,
    title: door.title,
    door,
    choice,
    text: '',
    actionText: ''
  })
  track(EVENTS.ARCHIVE_OPEN, { doorId, from: 'journal' })
}

const onHintAction = () => {
  sheet.visible = false
  goCity()
}

const goCity = () => {
  uni.switchTab({ url: '/pages/city/city' })
}

const goDoor = (doorId) => {
  if (!doorId) return
  uni.navigateTo({ url: `/pages/door/door?id=${doorId}` })
}

const goDoorFromSheet = () => {
  const door = sheet.door
  sheet.visible = false
  if (door) goDoor(door.id)
}

onShow(() => {
  reloadJourney()
  if (!journeyState.data.onboardedAt) {
    uni.reLaunch({ url: '/pages/onboarding/onboarding' })
    return
  }
  track(EVENTS.PAGE_VIEW, { page: 'journal' })
})
</script>

<style lang="scss" scoped>
.journal-page {
  padding-bottom: 72rpx;
}

.journal-head {
  padding-left: 32rpx;
  padding-right: 32rpx;
}

.journal-head-row {
  height: 104rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.journal-head-left {
  display: flex;
  flex-direction: column;
}

.journal-eyebrow {
  @include pa-eyebrow;
}

.journal-title {
  @include pa-serif;
  font-size: $pa-fs-h2;
  line-height: 1.25;
  color: $pa-ink;
}

.journal-stamp {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding: 10rpx 18rpx;
  border: 2rpx solid $pa-vermilion;
  border-radius: $pa-radius-tag;
  background-color: $pa-card;
  box-shadow: $pa-shadow-vermilion-sm;
}

.stamp-num {
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 30rpx;
  line-height: 1.25;
  color: $pa-vermilion;
}

.stamp-label {
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-vermilion-deep;
  letter-spacing: 0.08em;
}

.filter-scroll {
  width: calc(100% + 64rpx);
  margin-left: -32rpx;
  margin-top: 8rpx;
}

.filter-row {
  display: flex;
  align-items: center;
  width: max-content;
  padding: 4rpx 32rpx 8rpx;
}

.filter-chip {
  display: flex;
  align-items: center;
  height: 88rpx;
  padding: 0 28rpx;
  margin-right: 14rpx;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-tag;
  background-color: $pa-card;
  box-sizing: border-box;
  transition: background-color 160ms ease-out, border-color 160ms ease-out;

  &:last-child {
    margin-right: 0;
  }

  &.is-active {
    background-color: $pa-ink;
    border-color: $pa-ink;

    .filter-label {
      color: $pa-cream;
    }

    .filter-count {
      color: $pa-ochre;
    }
  }
}

.filter-label {
  font-size: 26rpx;
  line-height: 1.3;
  color: $pa-ink-2;
}

.filter-count {
  margin-left: 8rpx;
  font-family: $pa-font-num;
  font-size: 22rpx;
  line-height: 1.3;
  letter-spacing: 0.04em;
  color: $pa-ink-3;
}

.journal-empty {
  padding-top: 16rpx;
}

.journal-body {
  padding: 24rpx 32rpx 0;
}

.journal-section {
  margin-bottom: 48rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.archive-grid {
  display: flex;
  flex-wrap: wrap;
  margin: 0 -8rpx;
}

.archive-cell {
  width: calc(33.3333% - 16rpx);
  margin: 0 8rpx 16rpx;
  box-sizing: border-box;
}

.section-note {
  display: block;
  margin-top: 4rpx;
  font-size: $pa-fs-caption;
  line-height: 1.7;
  color: $pa-ink-3;
}

/* 印记 */
.seal-list {
  display: flex;
  flex-direction: column;
}

.seal-card {
  display: flex;
  align-items: flex-start;
  padding: 24rpx 24rpx 26rpx;
  margin-bottom: 16rpx;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-card;

  &:last-child {
    margin-bottom: 0;
  }

  &.is-ghost {
    background-color: $pa-paper-deep;
    border-style: dashed;
    border-color: $pa-line-strong;
    box-shadow: none;
  }
}

.seal-info {
  flex: 1;
  min-width: 0;
  margin-left: 22rpx;
  display: flex;
  flex-direction: column;
}

.seal-title {
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
}

.seal-trait {
  margin-top: 2rpx;
  @include pa-serif;
  font-size: 34rpx;
  line-height: 1.35;
  color: $pa-ink;
}

.seal-reading {
  margin-top: 8rpx;
  font-size: $pa-fs-small;
  line-height: 1.7;
  color: $pa-ink-2;
}

.seal-card.is-ghost {
  .seal-title {
    color: $pa-ink-3;
  }

  .seal-trait {
    color: $pa-ink-3;
  }

  .seal-reading {
    color: $pa-ink-3;
  }
}

/* 抉择时间线 */
.timeline {
  padding-top: 4rpx;
}

.timeline-item {
  display: flex;
  align-items: stretch;
  padding-bottom: 8rpx;
}

.timeline-rail {
  width: 32rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 10rpx;
}

.timeline-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background-color: $pa-vermilion;
  flex-shrink: 0;
}

.timeline-line {
  flex: 1;
  width: 0;
  margin-top: 8rpx;
  border-left: 2rpx dashed $pa-line-strong;
}

.timeline-body {
  flex: 1;
  min-width: 0;
  margin-left: 12rpx;
  padding: 0 0 28rpx;
  display: flex;
  flex-direction: column;
}

.timeline-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.timeline-date {
  @include pa-eyebrow;
}

.timeline-year {
  margin-left: 16rpx;
  flex-shrink: 0;
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: $pa-fs-h2;
  line-height: 1;
  letter-spacing: 0.01em;
  color: $pa-line-strong;
}

.timeline-title {
  margin-top: 6rpx;
  @include pa-serif;
  font-size: 32rpx;
  line-height: 1.4;
  color: $pa-ink;
}

.timeline-choice {
  margin-top: 12rpx;
  display: flex;
  align-items: center;
}

.timeline-choice-text {
  flex: 1;
  margin-left: 12rpx;
  font-size: $pa-fs-note;
  line-height: 1.5;
  color: $pa-vermilion-deep;
}

.timeline-arrow {
  font-size: 26rpx;
  color: $pa-ink-3;
  margin-left: 8rpx;
}

/* 抽屉提示 */
.hint-body {
  padding-bottom: 8rpx;
}

.hint-text {
  display: block;
  font-size: $pa-fs-note;
  line-height: 1.8;
  color: $pa-ink;
}

.hint-actions {
  margin-top: 32rpx;
}

@media (prefers-reduced-motion: reduce) {
  .filter-chip {
    transition: none;
  }
}
</style>
