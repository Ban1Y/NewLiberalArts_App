/**
 * 复盘规则引擎（纯函数，无 uni 依赖，可独立单测）
 * 输入：tendency + doors 状态
 * 输出：每扇已探索暗门的判定卡片 + 汇总统计
 */
import { REVIEW_RULES } from '../data/review-rules.js'
import { getDoorById, getDoorOption, getDoorsSorted } from '../data/doors.js'

export function extractChoice(value) {
  if (!value) return ''
  return typeof value === 'string' ? value : value.choice || ''
}

/** 判定单扇暗门；未做该门或配置缺失返回 null */
export function evaluateDoor(doorId, tendency = {}, choice = '') {
  const cfg = REVIEW_RULES[doorId]
  const door = getDoorById(doorId)
  if (!cfg || !door || !choice) return null

  const tendencyValue = (tendency && tendency[cfg.tendencyField]) || ''
  const rule = (cfg.rules && cfg.rules[tendencyValue]) || null
  const fallback = cfg.fallback || {}
  const option = getDoorOption(door, choice)

  let consistent = false
  let status
  let type
  let comment

  if (!tendencyValue || !rule) {
    // 没有对应倾向数据：按偏移处理，给出兜底点评
    consistent = false
    status = cfg.labels.shift
    type = cfg.shiftType || 'warning'
    comment = fallback.shift || '你的选择与预设倾向之间存在新的可能。'
  } else {
    consistent = rule.expected === choice
    if (consistent) {
      status = rule.consistentLabel || cfg.labels.consistent
      type = rule.consistentType || cfg.consistentType || 'success'
      comment = rule.consistent || fallback.consistent || ''
    } else {
      status = rule.shiftLabel || cfg.labels.shift
      type = rule.shiftType || cfg.shiftType || 'warning'
      comment = rule.shift || fallback.shift || ''
    }
  }

  return {
    doorId,
    doorTitle: door.title,
    era: door.era,
    dimension: cfg.dimension,
    status,
    type,
    consistent,
    tendencyLabel: cfg.tendencyLabel,
    tendency: tendencyValue || '未设定',
    decision: choice,
    decisionLabel: option ? option.short : choice,
    optionLabel: option ? option.label : '',
    comment,
    archive: door.archive || null
  }
}

/** 分析全部已做暗门 */
export function analyze(tendency = {}, doors = {}) {
  const allDoors = getDoorsSorted()
  const cards = []
  allDoors.forEach((door) => {
    const choice = extractChoice(doors && doors[door.id])
    const card = evaluateDoor(door.id, tendency, choice)
    if (card) cards.push(card)
  })
  const consistent = cards.filter((card) => card.consistent).length
  const special = cards.filter((card) => card.consistent && card.type === 'special').length
  const stats = {
    total: allDoors.length,
    explored: cards.length,
    consistent,
    special,
    shifted: cards.length - consistent
  }
  return { cards, stats }
}
