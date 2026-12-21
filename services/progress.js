/**
 * 进度守卫与派生（纯函数，无 uni / vue 依赖，可独立单测）
 * - 解锁规则：A/B 需完成城事 authority；C 需 taboo；D 需 aesthetic
 * - 回望：已抉择数 ≥ env.MIN_DOORS_FOR_REVIEW
 * - 结业手记：已看过回望（reviewSeenAt）且满足回望条件
 */
import env from '../config/env.js'
import { getDoorsSorted } from '../data/doors.js'
import { countDecidedDoors, doorChoice } from './storage.js'

export const DOOR_REQUIRED_ENCOUNTER = {
  A: 'authority',
  B: 'authority',
  C: 'taboo',
  D: 'aesthetic'
}

export function encounterDone(state, id) {
  return !!(state && state.encounters && state.encounters[id] && state.encounters[id].done)
}

export function isDoorUnlocked(state, doorId) {
  const required = DOOR_REQUIRED_ENCOUNTER[doorId]
  return !!required && encounterDone(state, required)
}

export function unlockedDoors(state) {
  return getDoorsSorted().filter((door) => isDoorUnlocked(state, door.id))
}

export function isDoorDecided(state, doorId) {
  return !!doorChoice(state && state.doors && state.doors[doorId])
}

export function canEnterReview(state) {
  return countDecidedDoors(state) >= env.MIN_DOORS_FOR_REVIEW
}

export function canEnterSummary(state) {
  return !!(state && state.onboardedAt && state.reviewSeenAt) && canEnterReview(state)
}

export function missingForReview(state) {
  return Math.max(0, env.MIN_DOORS_FOR_REVIEW - countDecidedDoors(state))
}

export function countDoneEncounters(state) {
  return ['authority', 'taboo', 'aesthetic'].filter((id) => encounterDone(state, id)).length
}

export function countCollectedArchives(state) {
  return countDecidedDoors(state)
}

/** 根据当前进度给出“继续”的落点（保留给首页/分享落地使用） */
export function resumeTarget(state) {
  if (!state || !state.onboardedAt) return '/pages/onboarding/onboarding'
  if (canEnterReview(state) && !state.reviewSeenAt) return '/pages/review/review'
  if (canEnterSummary(state) && !state.summaryCreatedAt) return '/pages/review/review'
  return '/pages/city/city'
}
