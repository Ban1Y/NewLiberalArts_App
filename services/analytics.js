/**
 * 轻量本地埋点：事件写入 journey_state.events（最多保留 200 条）
 * 任何异常都被吞掉，不影响主流程；云端上报在第三阶段接入。
 */
import { updateState } from './storage.js'

export const EVENTS = {
  PAGE_VIEW: 'page_view',
  CITY_OPEN: 'city_open',
  PROLOGUE_DONE: 'prologue_done',
  ENCOUNTER_DONE: 'encounter_done',
  DOOR_OPEN: 'door_open',
  DOOR_DECIDED: 'door_decided',
  DOOR_REVISIT: 'door_revisit',
  ARCHIVE_OPEN: 'archive_open',
  REVIEW_OPEN: 'review_open',
  SUMMARY_OPEN: 'summary_open',
  SUMMARY_SHARED: 'summary_shared',
  CARD_SAVE: 'card_save',
  MAP_OPEN: 'map_open',
  PLACE_VISIT: 'place_visit',
  LIBRARY_OPEN: 'library_open',
  TERM_OPEN: 'term_open',
  FOLIO_OPEN: 'folio_open',
  NOTE_SAVE: 'note_save',
  FIGURE_OPEN: 'figure_open',
  CHRONO_OPEN: 'chronology_open',
  EPILOGUE_OPEN: 'epilogue_open',
  EPILOGUE_SAVE: 'epilogue_save',
  JOURNEY_RESTART: 'journey_restart',
  DATA_CLEAR: 'data_clear'
}

export function track(name, payload = {}) {
  try {
    updateState((state) => {
      const events = Array.isArray(state.events) ? state.events : []
      events.push({ name, ts: Date.now(), payload })
      state.events = events.slice(-200)
    })
  } catch (e) {
    // 埋点失败不影响主流程
  }
}

export function getEvents() {
  try {
    const raw = typeof uni !== 'undefined' ? uni.getStorageSync('journey_state') : null
    return raw && Array.isArray(raw.events) ? raw.events : []
  } catch (e) {
    return []
  }
}
