<template>
  <view class="pa-page folio-page">
    <PaperNav eyebrow="FOLIO · 学徒手札" title="学徒手札" />

    <view class="folio-body pa-enter">
      <view class="folio-head">
        <view class="folio-head-left">
          <text class="folio-eyebrow">NOTES · 批注与随想</text>
          <text class="folio-title">写下你的一页</text>
        </view>
        <view class="folio-stamp">
          <text class="folio-stamp-num">{{ notes.length }}</text>
          <text class="folio-stamp-label">条手札</text>
        </view>
      </view>

      <view v-if="!notes.length" class="folio-empty">
        <EmptyState
          title="手札还是空白的一页"
          desc="在暗门落印之后，或读完一段史实，记下此刻的想法。手札只保存在这台设备上；你也可以选一条，作为结业手记的引语。"
          action-text="写下第一条"
          @action="openCreate()"
        />
      </view>

      <template v-else>
        <view class="folio-toolbar">
          <view class="folio-filters">
            <view
              v-for="item in filters"
              :key="item.key"
              class="folio-chip"
              :class="{ 'is-active': filter === item.key }"
              @click="filter = item.key"
            >
              <text class="folio-chip-text">{{ item.label }}</text>
            </view>
          </view>
          <PaperButton text="写一条" type="outline" :block="false" @click="openCreate()" />
        </view>

        <view class="slip-list">
          <view v-for="note in filteredNotes" :key="note.id" class="slip">
            <view class="slip-bar"></view>
            <view class="slip-body">
              <view class="slip-head">
                <view class="slip-head-left">
                  <text class="slip-target">{{ targetLabel(note) }}</text>
                  <text v-if="quoteNoteId === note.id" class="slip-quote-tag">结业引语</text>
                </view>
                <text class="slip-date">{{ dateText(note.updatedAt || note.createdAt) }}</text>
              </view>
              <text class="slip-text">{{ note.text }}</text>
              <view class="slip-actions">
                <view class="slip-action" :class="{ 'is-quoted': quoteNoteId === note.id }" @click.stop="onQuoteTap(note)">
                  <text class="slip-action-text">{{ quoteNoteId === note.id ? '取消引语' : '设为结业引语' }}</text>
                </view>
                <view class="slip-action" @click.stop="openEdit(note)">
                  <text class="slip-action-text">编辑</text>
                </view>
                <view class="slip-action" @click.stop="onDeleteTap(note)">
                  <text class="slip-action-text is-danger">删除</text>
                </view>
              </view>
            </view>
          </view>
          <text v-if="!filteredNotes.length" class="folio-filter-empty">这一栏还没有手札，换一栏看看。</text>
        </view>
      </template>
    </view>

    <BottomSheet
      :visible="sheet.visible"
      :eyebrow="sheet.editingId ? 'FOLIO · 修改批注' : 'FOLIO · 新批注'"
      :title="sheet.editingId ? '编辑这条手札' : '写一条手札'"
      @close="closeSheet"
    >
      <view class="editor">
        <text class="editor-label">记在哪一页</text>
        <view class="target-grid">
          <view
            v-for="target in targets"
            :key="target.type + target.id"
            class="target-chip"
            :class="{ 'is-active': form.targetType === target.type && form.targetId === target.id }"
            @click="pickTarget(target)"
          >
            <text class="target-chip-text">{{ target.label }}</text>
          </view>
        </view>

        <view class="editor-head">
          <text class="editor-label">写下你的批注</text>
          <text class="editor-count">{{ draftLength }}/{{ maxLen }}</text>
        </view>
        <textarea
          class="note-input"
          :value="form.text"
          :maxlength="maxLen"
          auto-height
          placeholder="此刻你想记下什么？"
          placeholder-class="note-placeholder"
          @input="onDraftInput"
        />
        <text class="editor-tip">落印之后不可更改，但手札可以随时改写。选「设为结业引语」后，这句话会出现在结业手记的引语位置。</text>
        <view class="editor-actions">
          <PaperButton text="保存手札" :disabled="!canSave" @click="saveAction" />
        </view>
      </view>
    </BottomSheet>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { getDoorsSorted, getDoorById } from '../../data/doors.js'
import { getEncountersSorted, getEncounter } from '../../data/encounters.js'
import { NOTE_MAX_LEN } from '../../services/storage.js'
import { track, EVENTS } from '../../services/analytics.js'
import {
  journeyState,
  reloadJourney,
  saveNote,
  removeNote,
  toggleQuoteNote
} from '../../store/journey.js'
import PaperNav from '../../components/PaperNav.vue'
import BottomSheet from '../../components/BottomSheet.vue'
import EmptyState from '../../components/EmptyState.vue'
import PaperButton from '../../components/PaperButton.vue'

const maxLen = NOTE_MAX_LEN
const filters = [
  { key: 'all', label: '全部' },
  { key: 'door', label: '暗门' },
  { key: 'encounter', label: '城事' }
]

const targets = [
  ...getDoorsSorted().map((door) => ({
    type: 'door',
    id: door.id,
    label: `暗门 · ${door.title}`
  })),
  ...getEncountersSorted().map((enc) => ({
    type: 'encounter',
    id: enc.id,
    label: `城事 · ${enc.title}`
  }))
]

const filter = ref('all')
const pendingTarget = ref(null)
let pendingOpened = false

const state = computed(() => journeyState.data)
const notes = computed(() => {
  const raw = (state.value && state.value.notes) || {}
  return Object.values(raw)
    .filter((note) => note && note.text)
    .sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0))
})
const quoteNoteId = computed(() => (state.value && state.value.quoteNoteId) || null)
const filteredNotes = computed(() => {
  if (filter.value === 'all') return notes.value
  return notes.value.filter((note) => note.targetType === filter.value)
})

const sheet = reactive({
  visible: false,
  editingId: ''
})

const form = reactive({
  targetType: 'door',
  targetId: targets[0] ? targets[0].id : '',
  text: ''
})

const draftLength = computed(() => form.text.length)
const canSave = computed(() => form.text.trim().length > 0 && !!form.targetId)

const haptic = () => {
  try {
    if (typeof uni !== 'undefined' && uni.vibrateShort) uni.vibrateShort({ fail: () => {} })
  } catch (e) {
    // 忽略设备能力差异
  }
}

const pad = (n) => String(n).padStart(2, '0')
const dateText = (ts) => {
  if (!ts) return ''
  const date = new Date(ts)
  return `${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const targetLabel = (note) => {
  if (note.targetType === 'encounter') {
    const enc = getEncounter(note.targetId)
    return `城事 · ${enc ? enc.title : note.targetId}`
  }
  const door = getDoorById(note.targetId)
  return `暗门 · ${door ? door.title : note.targetId}`
}

const resetForm = (target) => {
  const picked = target || targets[0] || { type: 'door', id: 'A' }
  form.targetType = picked.type
  form.targetId = picked.id
  form.text = ''
}

const openCreate = (target) => {
  sheet.editingId = ''
  resetForm(target || null)
  sheet.visible = true
}

const openEdit = (note) => {
  sheet.editingId = note.id
  form.targetType = note.targetType
  form.targetId = note.targetId
  form.text = note.text
  sheet.visible = true
}

const closeSheet = () => {
  sheet.visible = false
}

const pickTarget = (target) => {
  form.targetType = target.type
  form.targetId = target.id
}

const onDraftInput = (e) => {
  const value = (e && e.detail && e.detail.value) || ''
  form.text = value.slice(0, maxLen)
}

const saveAction = () => {
  if (!canSave.value) return
  const isEdit = !!sheet.editingId
  const result = saveNote({
    id: sheet.editingId || undefined,
    targetType: form.targetType,
    targetId: form.targetId,
    text: form.text
  })
  if (!result.ok) {
    try {
      uni.showToast({ title: '先写下一点什么吧', icon: 'none' })
    } catch (e) {
      // 忽略提示异常
    }
    return
  }
  haptic()
  track(EVENTS.NOTE_SAVE, {
    targetType: form.targetType,
    targetId: form.targetId,
    isEdit,
    length: form.text.trim().length
  })
  sheet.visible = false
  try {
    uni.showToast({ title: isEdit ? '手札已更新' : '已收入手札', icon: 'none' })
  } catch (e) {
    // 忽略提示异常
  }
}

const onDeleteTap = (note) => {
  uni.showModal({
    title: '删除这条手札？',
    content: '删除后无法恢复；若它正被设为结业引语，引语也会一并取消。',
    confirmText: '删除',
    cancelText: '再想想',
    confirmColor: '#8E2C1B',
    success: (res) => {
      if (!res.confirm) return
      removeNote(note.id)
      track(EVENTS.NOTE_SAVE, { action: 'delete', noteId: note.id })
      try {
        uni.showToast({ title: '已删除', icon: 'none' })
      } catch (e) {
        // 忽略提示异常
      }
    }
  })
}

const onQuoteTap = (note) => {
  haptic()
  const before = quoteNoteId.value === note.id
  toggleQuoteNote(note.id)
  track(EVENTS.NOTE_SAVE, { action: 'quote', noteId: note.id, quoted: !before })
  try {
    uni.showToast({ title: before ? '已取消引语' : '已设为结业引语', icon: 'none' })
  } catch (e) {
    // 忽略提示异常
  }
}

onLoad((options) => {
  reloadJourney()
  const targetType = options && options.targetType
  const targetId = options && options.targetId
  if (targetType && targetId) {
    const found = targets.find((t) => t.type === targetType && t.id === targetId)
    if (found) pendingTarget.value = found
  }
})

onShow(() => {
  reloadJourney()
  if (!journeyState.data.onboardedAt) {
    uni.reLaunch({ url: '/pages/onboarding/onboarding' })
    return
  }
  track(EVENTS.FOLIO_OPEN, { notes: notes.value.length })
  if (pendingTarget.value && !pendingOpened) {
    pendingOpened = true
    openCreate(pendingTarget.value)
  }
})
</script>

<style lang="scss" scoped>
.folio-page {
  padding-bottom: 72rpx;
}

.folio-body {
  padding: 8rpx 32rpx 0;
}

.folio-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.folio-head-left {
  display: flex;
  flex-direction: column;
}

.folio-eyebrow {
  @include pa-eyebrow;
  color: $pa-vermilion-deep;
}

.folio-title {
  @include pa-serif;
  font-size: $pa-fs-h2;
  line-height: 1.25;
  color: $pa-ink;
}

.folio-stamp {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding: 10rpx 18rpx;
  border: 2rpx solid $pa-vermilion;
  border-radius: $pa-radius-tag;
  background-color: $pa-card;
  box-shadow: $pa-shadow-vermilion-sm;
}

.folio-stamp-num {
  font-family: $pa-font-display;
  font-weight: 600;
  font-size: 30rpx;
  line-height: 1.25;
  color: $pa-vermilion;
}

.folio-stamp-label {
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-vermilion-deep;
  letter-spacing: 0.08em;
}

.folio-empty {
  padding-top: 12rpx;
}

.folio-toolbar {
  margin-top: 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.folio-filters {
  display: flex;
  align-items: center;
}

.folio-chip {
  height: 88rpx;
  padding: 0 22rpx;
  margin-right: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-tag;
  background-color: $pa-card;
  box-sizing: border-box;

  &.is-active {
    background-color: $pa-ink;
    border-color: $pa-ink;

    .folio-chip-text {
      color: $pa-cream;
    }
  }
}

.folio-chip-text {
  font-size: $pa-fs-caption;
  line-height: 1.4;
  color: $pa-ink-2;
}

.slip-list {
  margin-top: 24rpx;
}

.slip {
  display: flex;
  align-items: stretch;
  margin-bottom: 20rpx;
  background-color: $pa-card;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-card;
  box-shadow: $pa-shadow-card;
  overflow: hidden;
}

.slip-bar {
  width: 6rpx;
  flex-shrink: 0;
  background-color: $pa-prussian;
}

.slip-body {
  flex: 1;
  min-width: 0;
  padding: 22rpx 22rpx 4rpx 22rpx;
  display: flex;
  flex-direction: column;
}

.slip-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.slip-head-left {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.slip-target {
  @include pa-eyebrow;
  color: $pa-prussian;
}

.slip-quote-tag {
  margin-left: 12rpx;
  padding: 2rpx 10rpx;
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-vermilion-deep;
  border: 2rpx solid $pa-vermilion;
  border-radius: $pa-radius-tag;
}

.slip-date {
  margin-left: 12rpx;
  flex-shrink: 0;
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-ink-3;
  letter-spacing: 0.04em;
}

.slip-text {
  display: block;
  margin-top: 12rpx;
  font-size: $pa-fs-note;
  line-height: 1.8;
  color: $pa-ink;
}

.slip-actions {
  margin-top: 4rpx;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.slip-action {
  min-height: 88rpx;
  padding-right: 28rpx;
  display: flex;
  align-items: center;

  &:last-child {
    padding-right: 0;
  }
}

.slip-action-text {
  font-size: $pa-fs-caption;
  line-height: 1.4;
  color: $pa-ink-2;
  text-decoration: underline;
  text-underline-offset: 6rpx;
  text-decoration-color: $pa-line-strong;

  &.is-danger {
    color: $pa-vermilion-deep;
  }
}

.slip-action.is-quoted .slip-action-text {
  color: $pa-vermilion-deep;
  font-weight: 600;
}

.folio-filter-empty {
  display: block;
  padding: 40rpx 0;
  text-align: center;
  font-size: $pa-fs-caption;
  color: $pa-ink-3;
}

.editor {
  padding-bottom: 8rpx;
}

.editor-label {
  display: block;
  font-size: $pa-fs-caption;
  line-height: 1.5;
  color: $pa-ink-2;
  letter-spacing: 0.04em;
}

.target-grid {
  display: flex;
  flex-wrap: wrap;
  margin: 12rpx -6rpx 0;
}

.target-chip {
  width: calc(50% - 12rpx);
  min-height: 88rpx;
  margin: 6rpx;
  padding: 8rpx 14rpx;
  display: flex;
  align-items: center;
  border: 2rpx solid $pa-line;
  border-radius: $pa-radius-tag;
  background-color: $pa-paper;
  box-sizing: border-box;

  &.is-active {
    border-color: $pa-vermilion;
    background-color: $pa-vermilion-soft;

    .target-chip-text {
      color: $pa-vermilion-deep;
    }
  }
}

.target-chip-text {
  font-size: $pa-fs-caption;
  line-height: 1.4;
  color: $pa-ink-2;
}

.editor-head {
  margin-top: 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.editor-count {
  font-family: $pa-font-num;
  font-size: $pa-fs-micro;
  line-height: 1.4;
  color: $pa-ink-3;
  letter-spacing: 0.04em;
}

.note-input {
  margin-top: 12rpx;
  width: 100%;
  min-height: 220rpx;
  padding: 20rpx;
  background-color: $pa-paper;
  border: 2rpx solid $pa-line;
  border-radius: 8rpx;
  box-sizing: border-box;
  font-size: $pa-fs-note;
  line-height: 1.8;
  color: $pa-ink;
}

.note-placeholder {
  color: $pa-ink-3;
  font-size: $pa-fs-note;
  line-height: 1.8;
}

.editor-tip {
  display: block;
  margin-top: 14rpx;
  font-size: $pa-fs-micro;
  line-height: 1.7;
  color: $pa-ink-3;
}

.editor-actions {
  margin-top: 24rpx;
}
</style>
