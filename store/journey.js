/**
 * 研学进度全局状态（响应式单例）
 * 页面通过它读写进度，不直接触碰 uni storage。
 * 纯守卫/派生函数在 services/progress.js（可单独单测）。
 */
import { reactive } from 'vue'
import * as storage from '../services/storage.js'
import { ENCOUNTER_FIELD } from '../data/encounters.js'

export const journeyState = reactive({
  data: storage.loadState()
})

export function reloadJourney() {
  journeyState.data = storage.loadState()
  return journeyState.data
}

function ensureStarted(state) {
  if (!state.startedAt) {
    state.startedAt = Date.now()
    state.journeyId = state.journeyId || storage.generateJourneyId()
  }
  if (!state.onboardedAt) state.onboardedAt = Date.now()
}

/** 序幕：选定一件工具 → 写下行动原型，推开工坊的门 */
export function completePrologue(tool) {
  const trait = typeof tool === 'string' ? tool : (tool && tool.trait) || ''
  const next = storage.updateState((state) => {
    ensureStarted(state)
    state.tendency.apprenticeType = trait
    state.stage = 'city'
  })
  journeyState.data = next
  return next
}

/** 城事：选定一种回应 → 写入对应倾向与印记 */
export function completeEncounter(id, trait) {
  const field = ENCOUNTER_FIELD[id]
  const next = storage.updateState((state) => {
    if (!field || !trait) return
    ensureStarted(state)
    state.encounters[id] = { done: true, choice: trait, at: Date.now() }
    state.tendency[field] = trait
    state.stage = 'city'
  })
  journeyState.data = next
  return next
}

/**
 * 暗门：落印为定（一次落印，不再涂改）
 * 返回 { ok, reason?, count?, canReview?, state }
 */
export function submitDoorDecision(doorId, choice) {
  const result = { ok: false, reason: 'invalid' }
  const next = storage.updateState((state) => {
    if (!choice) return
    const required = { A: 'authority', B: 'authority', C: 'taboo', D: 'aesthetic' }[doorId]
    const unlocked = !!(required && state.encounters[required] && state.encounters[required].done)
    if (!unlocked) {
      result.reason = 'locked'
      return
    }
    if (storage.doorChoice(state.doors[doorId])) {
      result.reason = 'decided'
      return
    }
    state.doors[doorId] = { choice, decidedAt: Date.now(), revision: 1 }
    state.stage = 'city'
    result.ok = true
    result.count = storage.countDecidedDoors(state)
    result.canReview = result.count >= 2
  })
  journeyState.data = next
  return { ...result, state: next }
}

export function openArchive(doorId) {
  const next = storage.updateState((state) => {
    if (!state.openedArchive) state.openedArchive = {}
    state.openedArchive[doorId] = true
  })
  journeyState.data = next
  return next
}

/** 首次进入回望时记录（只记录一次） */
export function markReviewSeen() {
  if (journeyState.data.reviewSeenAt) return journeyState.data
  const next = storage.updateState((state) => {
    if (!state.reviewSeenAt) state.reviewSeenAt = Date.now()
  })
  journeyState.data = next
  return next
}

/** 首次生成结业手记时记录（只记录一次） */
export function markSummaryCreated() {
  if (journeyState.data.summaryCreatedAt) return journeyState.data
  const next = storage.updateState((state) => {
    if (!state.summaryCreatedAt) state.summaryCreatedAt = Date.now()
  })
  journeyState.data = next
  return next
}

/** 舆图：到访一处地点并落下地点印 */
export function visitPlace(placeId) {
  if (!placeId) return journeyState.data
  const next = storage.updateState((state) => {
    ensureStarted(state)
    if (!state.places) state.places = {}
    if (!state.places[placeId]) state.places[placeId] = { visitedAt: Date.now() }
  })
  journeyState.data = next
  return next
}

/** 史料词条馆：标记已读词条 */
export function markTermRead(termId) {
  if (!termId) return journeyState.data
  if (journeyState.data.readTerms && journeyState.data.readTerms[termId]) return journeyState.data
  const next = storage.updateState((state) => {
    if (!state.readTerms) state.readTerms = {}
    if (!state.readTerms[termId]) state.readTerms[termId] = Date.now()
  })
  journeyState.data = next
  return next
}

/**
 * 学徒手札：新建或编辑一条批注
 * 返回 { ok, reason?, noteId?, state }
 */
export function saveNote(input = {}) {
  const text = storage.cleanNoteText(input.text)
  const targetType = input.targetType === 'encounter' ? 'encounter' : 'door'
  const targetId = input.targetId ? String(input.targetId) : ''
  if (!text) return { ok: false, reason: 'empty', state: journeyState.data }
  if (!targetId) return { ok: false, reason: 'target', state: journeyState.data }
  const editingId = input.id || ''
  let noteId = editingId
  const next = storage.updateState((state) => {
    ensureStarted(state)
    if (!state.notes) state.notes = {}
    const now = Date.now()
    if (editingId && state.notes[editingId]) {
      const prev = state.notes[editingId]
      state.notes[editingId] = { ...prev, text, updatedAt: now }
    } else {
      noteId = 'n_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6)
      state.notes[noteId] = {
        id: noteId,
        targetType,
        targetId,
        text,
        createdAt: now,
        updatedAt: now
      }
    }
  })
  journeyState.data = next
  return { ok: true, noteId, state: next }
}

/** 学徒手札：删除一条批注（同时清理引语引用） */
export function removeNote(noteId) {
  if (!noteId) return journeyState.data
  const next = storage.updateState((state) => {
    if (state.notes && state.notes[noteId]) delete state.notes[noteId]
    if (state.quoteNoteId === noteId) state.quoteNoteId = null
  })
  journeyState.data = next
  return next
}

/** 学徒手札：设为 / 取消结业引语（再次点击同一则即取消） */
export function toggleQuoteNote(noteId) {
  if (!noteId) return journeyState.data
  if (!journeyState.data.notes || !journeyState.data.notes[noteId]) return journeyState.data
  const next = storage.updateState((state) => {
    state.quoteNoteId = state.quoteNoteId === noteId ? null : noteId
  })
  journeyState.data = next
  return next
}

/** 后日谈：首次读信时记录 */
export function markEpilogueSeen() {
  if (journeyState.data.epilogueSeenAt) return journeyState.data
  const next = storage.updateState((state) => {
    if (!state.epilogueSeenAt) state.epilogueSeenAt = Date.now()
  })
  journeyState.data = next
  return next
}

export function setStage(stage) {
  const next = storage.updateState((state) => {
    if (!state.onboardedAt) return
    state.stage = stage
  })
  journeyState.data = next
  return next
}

export function resetJourney() {
  storage.resetState()
  journeyState.data = storage.loadState()
  return journeyState.data
}

/** 开始一段全新研学（清空后由序幕接管） */
export function startNewJourney() {
  storage.resetState()
  const fresh = storage.createDefaultState()
  fresh.journeyId = storage.generateJourneyId()
  fresh.startedAt = Date.now()
  fresh.stage = 'idle'
  storage.saveState(fresh)
  journeyState.data = storage.loadState()
  return journeyState.data
}
