/**
 * 统一存储层（schema v4 · 佛罗伦萨手记）
 * - 只使用一个 key: journey_state
 * - 自动迁移 v1（user_tendency + doors_data）与 v2/v3（journey_state）→ v4
 * - v4 新增：places（地点印）/ notes（学徒手札）/ readTerms（已读词条）/
 *   quoteNoteId（结业引语）/ epilogueSeenAt（后日谈）
 * - 页面不再直接调用 uni.setStorageSync / getStorageSync
 */
export const STORAGE_KEY = 'journey_state'
export const STORAGE_VERSION = 4
export const NOTE_MAX_LEN = 120
const LEGACY_TENDENCY_KEY = 'user_tendency'
const LEGACY_DOORS_KEY = 'doors_data'

export const ENCOUNTER_IDS = ['authority', 'taboo', 'aesthetic']
export const ENCOUNTER_FIELD = {
  authority: 'authorityTendency',
  taboo: 'tabooTendency',
  aesthetic: 'aestheticTendency'
}

const hasUni = typeof uni !== 'undefined'
const VALID_STAGES = ['idle', 'city', 'review', 'summary']

export function generateJourneyId() {
  return 'j_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8)
}

export function createDefaultState() {
  return {
    version: STORAGE_VERSION,
    journeyId: '',
    startedAt: null,
    updatedAt: null,
    onboardedAt: null,
    stage: 'idle', // idle | city | review | summary
    tendency: {
      apprenticeType: '',
      authorityTendency: '',
      tabooTendency: '',
      aestheticTendency: ''
    },
    encounters: {
      authority: { done: false, choice: '', at: null },
      taboo: { done: false, choice: '', at: null },
      aesthetic: { done: false, choice: '', at: null }
    },
    doors: {},
    openedArchive: {},
    reviewSeenAt: null,
    summaryCreatedAt: null,
    places: {},
    notes: {},
    readTerms: {},
    quoteNoteId: null,
    epilogueSeenAt: null,
    events: []
  }
}

export function doorChoice(value) {
  if (!value) return ''
  return typeof value === 'string' ? value : value.choice || ''
}

export function countDecidedDoors(state) {
  if (!state || !state.doors) return 0
  return Object.keys(state.doors).filter((id) => !!doorChoice(state.doors[id])).length
}

function normalizeDoors(rawDoors) {
  const doors = {}
  if (!rawDoors || typeof rawDoors !== 'object') return doors
  Object.keys(rawDoors).forEach((id) => {
    const choice = doorChoice(rawDoors[id])
    if (!choice) return
    const item = typeof rawDoors[id] === 'string' ? {} : rawDoors[id]
    doors[id] = {
      choice,
      decidedAt: item.decidedAt || null,
      revision: item.revision || 1
    }
  })
  return doors
}

function normalizeEncounters(rawEncounters, tendency, fallbackAt) {
  const out = {}
  const source = rawEncounters && typeof rawEncounters === 'object' ? rawEncounters : {}
  ENCOUNTER_IDS.forEach((id) => {
    const item = source[id]
    const rawChoice = typeof item === 'string' ? item : item && item.choice
    const doneByFlag = !!(item && typeof item === 'object' && item.done && rawChoice)
    const fieldValue = tendency[ENCOUNTER_FIELD[id]]
    if (doneByFlag) {
      out[id] = { done: true, choice: rawChoice, at: (item && item.at) || fallbackAt || null }
    } else if (fieldValue && !source[id]) {
      // 旧版数据：已获得该维度的倾向，视为已落印
      out[id] = { done: true, choice: fieldValue, at: fallbackAt || null }
    } else {
      out[id] = { done: false, choice: '', at: null }
    }
  })
  return out
}

function normalizePlaces(rawPlaces) {
  const places = {}
  if (!rawPlaces || typeof rawPlaces !== 'object') return places
  Object.keys(rawPlaces).forEach((id) => {
    const item = rawPlaces[id]
    if (!item) return
    const visitedAt = typeof item === 'object' ? item.visitedAt || null : null
    places[id] = { visitedAt }
  })
  return places
}

export function cleanNoteText(value) {
  const text = typeof value === 'string' ? value.trim() : ''
  return text.slice(0, NOTE_MAX_LEN)
}

function normalizeNotes(rawNotes) {
  const notes = {}
  if (!rawNotes || typeof rawNotes !== 'object') return notes
  Object.keys(rawNotes).forEach((id) => {
    const item = rawNotes[id]
    if (!item || typeof item !== 'object') return
    const text = cleanNoteText(item.text)
    const targetId = item.targetId ? String(item.targetId) : ''
    if (!text || !targetId) return
    const targetType = item.targetType === 'encounter' ? 'encounter' : 'door'
    const noteId = item.id || id
    notes[noteId] = {
      id: noteId,
      targetType,
      targetId,
      text,
      createdAt: item.createdAt || null,
      updatedAt: item.updatedAt || item.createdAt || null
    }
  })
  return notes
}

function normalizeReadTerms(rawTerms) {
  const terms = {}
  if (!rawTerms || typeof rawTerms !== 'object') return terms
  Object.keys(rawTerms).forEach((id) => {
    if (rawTerms[id]) terms[id] = rawTerms[id]
  })
  return terms
}

/**
 * 归一化为 v4：
 * - v4 数据原样保留
 * - v1/v2/v3 旧数据缺失的新字段补默认值
 * - v2 数据（tendency + doors + draft + stage=test/workshop）自动转换
 * - 无 encounters 的旧数据由 tendency 反推“已落印”
 */
export function normalizeState(raw) {
  const base = createDefaultState()
  if (!raw || typeof raw !== 'object') return base
  const rawTendency = raw.tendency && typeof raw.tendency === 'object' ? raw.tendency : {}
  const tendency = {
    apprenticeType: rawTendency.apprenticeType || '',
    authorityTendency: rawTendency.authorityTendency || '',
    tabooTendency: rawTendency.tabooTendency || '',
    aestheticTendency: rawTendency.aestheticTendency || ''
  }
  const startedAt = raw.startedAt || null
  const updatedAt = raw.updatedAt || null
  const fallbackAt = updatedAt || startedAt || null
  const encounters = normalizeEncounters(raw.encounters, tendency, fallbackAt)
  const onboardedAt =
    raw.onboardedAt || (tendency.apprenticeType ? startedAt || updatedAt || Date.now() : null)

  const openedArchive = {}
  if (raw.openedArchive && typeof raw.openedArchive === 'object') {
    Object.keys(raw.openedArchive).forEach((id) => {
      if (raw.openedArchive[id]) openedArchive[id] = true
    })
  }

  const stage = VALID_STAGES.indexOf(raw.stage) > -1 ? raw.stage : onboardedAt ? 'city' : 'idle'
  const places = normalizePlaces(raw.places)
  const notes = normalizeNotes(raw.notes)
  const readTerms = normalizeReadTerms(raw.readTerms)
  const quoteNoteId = raw.quoteNoteId && notes[raw.quoteNoteId] ? raw.quoteNoteId : null

  return {
    ...base,
    version: STORAGE_VERSION,
    journeyId: raw.journeyId || '',
    startedAt,
    updatedAt,
    onboardedAt,
    stage,
    tendency,
    encounters,
    doors: normalizeDoors(raw.doors),
    openedArchive,
    reviewSeenAt: raw.reviewSeenAt || null,
    summaryCreatedAt: raw.summaryCreatedAt || null,
    places,
    notes,
    readTerms,
    quoteNoteId,
    epilogueSeenAt: raw.epilogueSeenAt || null,
    events: Array.isArray(raw.events) ? raw.events.slice(-200) : []
  }
}

/** v1（user_tendency + doors_data）→ v4 */
export function migrateLegacy(tendency, doorsData) {
  const state = createDefaultState()
  const ts = Date.now()
  const src = tendency && typeof tendency === 'object' ? tendency : {}
  state.startedAt = ts
  state.updatedAt = ts
  state.journeyId = generateJourneyId()
  state.tendency = {
    apprenticeType: src.apprenticeType || '',
    authorityTendency: src.authorityTendency || '',
    tabooTendency: src.tabooTendency || '',
    aestheticTendency: src.aestheticTendency || ''
  }
  state.encounters = normalizeEncounters(null, state.tendency, ts)
  if (state.tendency.apprenticeType) state.onboardedAt = ts
  if (doorsData && typeof doorsData === 'object') {
    Object.keys(doorsData).forEach((id) => {
      const choice = doorChoice(doorsData[id])
      if (!choice) return
      state.doors[id] = { choice, decidedAt: ts, revision: 1 }
    })
  }
  state.stage = state.onboardedAt ? 'city' : 'idle'
  return state
}

function readLegacy() {
  if (!hasUni) return null
  let tendency = null
  let doors = null
  try {
    tendency = uni.getStorageSync(LEGACY_TENDENCY_KEY)
    doors = uni.getStorageSync(LEGACY_DOORS_KEY)
  } catch (e) {
    return null
  }
  const hasTendency = tendency && typeof tendency === 'object' && Object.keys(tendency).length
  const hasDoors = doors && typeof doors === 'object' && Object.keys(doors).length
  if (!hasTendency && !hasDoors) return null
  return { tendency: hasTendency ? tendency : null, doors: hasDoors ? doors : null }
}

export function loadState() {
  if (!hasUni) return createDefaultState()
  let raw = null
  try {
    raw = uni.getStorageSync(STORAGE_KEY)
  } catch (e) {
    raw = null
  }
  if (raw && typeof raw === 'object' && raw.version === STORAGE_VERSION) {
    return normalizeState(raw)
  }
  if (raw && typeof raw === 'object' && Object.keys(raw).length) {
    // v1 / v2 / v3 → v4，并回写
    const migrated = normalizeState(raw)
    saveState(migrated)
    return migrated
  }
  const legacy = readLegacy()
  if (legacy) {
    const migrated = migrateLegacy(legacy.tendency, legacy.doors)
    saveState(migrated)
    return migrated
  }
  return createDefaultState()
}

export function saveState(state) {
  if (!state || typeof state !== 'object') return state
  if (!state.journeyId) state.journeyId = generateJourneyId()
  state.version = STORAGE_VERSION
  state.updatedAt = Date.now()
  if (hasUni) {
    try {
      uni.setStorageSync(STORAGE_KEY, state)
    } catch (e) {
      console.error('保存研学进度失败', e)
    }
  }
  return state
}

/** 读取 → 修改 → 写回，返回最新状态 */
export function updateState(mutator) {
  const state = loadState()
  if (typeof mutator === 'function') mutator(state)
  return saveState(state)
}

export function resetState() {
  if (hasUni) {
    try {
      uni.removeStorageSync(STORAGE_KEY)
      uni.removeStorageSync(LEGACY_TENDENCY_KEY)
      uni.removeStorageSync(LEGACY_DOORS_KEY)
    } catch (e) {
      // 忽略清理异常
    }
  }
  return createDefaultState()
}
