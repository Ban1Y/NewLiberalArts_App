/**
 * 成就卡数据生成（纯函数，无 uni 依赖）
 */
import { evaluateBadges, QUOTE_DEFAULT } from '../data/achievements.js'

const ALL_DOOR_IDS = ['A', 'B', 'C', 'D']

export function buildAchievement(tendency = {}, doors = {}, report = null) {
  const stats = report && report.stats ? report.stats : null
  const badges = evaluateBadges(doors, stats)
  const explored = stats ? stats.explored : 0
  const total = stats ? stats.total : ALL_DOOR_IDS.length
  const complete = ALL_DOOR_IDS.every((id) => {
    const value = doors && doors[id]
    const choice = !value ? '' : typeof value === 'string' ? value : value.choice
    return !!choice
  })
  const stable = !!stats && stats.explored >= 2 && stats.shifted === 0 && stats.special === 0
  const baseTitle = `文艺复兴·${tendency.apprenticeType || '初级'}学徒`
  const title = complete ? `${baseTitle} · 完整的旅人` : baseTitle

  let quote = QUOTE_DEFAULT
  if (stable) {
    quote = '你并非没有动摇，只是每一次抉择，都听从了同一种内心的秩序。'
  } else if (complete) {
    quote = '你走过了所有暗门，也看见了每一种选择背后的代价。'
  } else if (explored === 0) {
    quote = '你的研学之旅才刚刚开始，历史的厚重正等待你去发掘。'
  }

  return {
    title,
    quote,
    badges,
    explored,
    total,
    complete,
    stable
  }
}
