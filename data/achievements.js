/**
 * 成就徽章与结语规则（纯数据 + 纯函数判定）
 */
function choiceOf(value) {
  if (!value) return ''
  return typeof value === 'string' ? value : value.choice || ''
}

export const QUOTE_DEFAULT = '艺术是真理的呈现，而真理隐藏在每一次勇敢的抉择之中。'

export const BADGES = [
  {
    id: 'truth',
    name: '求真的火种',
    sealChar: '真',
    desc: '在审判与禁书之间，选择让真理被看见',
    condition: ({ doors }) => choiceOf(doors.A) === '辩护' || choiceOf(doors.C) === '科学'
  },
  {
    id: 'sober',
    name: '权力的清醒者',
    sealChar: '醒',
    desc: '面对赞助与庇护，选择不让创作成为附庸',
    condition: ({ doors }) => choiceOf(doors.B) === '拒绝'
  },
  {
    id: 'humanist',
    name: '人性的画师',
    sealChar: '人',
    desc: '在神坛与市井之间，看见普通人的温度',
    condition: ({ doors }) => choiceOf(doors.D) === '人性'
  },
  {
    id: 'traveler',
    name: '完整的旅人',
    sealChar: '旅',
    desc: '走遍全部四扇暗门，看见每一种选择的代价',
    condition: ({ doors }) => ['A', 'B', 'C', 'D'].every((id) => !!choiceOf(doors[id]))
  },
  {
    id: 'unshaken',
    name: '知行如一',
    sealChar: '一',
    desc: '已探索的暗门中，每一次抉择都听从同一种内心秩序',
    condition: ({ stats }) => !!stats && stats.explored >= 2 && stats.shifted === 0 && stats.special === 0
  }
]

export function evaluateBadges(doors = {}, stats = null) {
  const ctx = { doors: doors || {}, stats }
  return BADGES.filter((badge) => {
    try {
      return !!badge.condition(ctx)
    } catch (e) {
      return false
    }
  }).map((badge) => ({ id: badge.id, name: badge.name, desc: badge.desc, sealChar: badge.sealChar || '' }))
}

/** 徽章墙：返回全部徽章与获得状态（我的页使用） */
export function evaluateBadgeWall(doors = {}, stats = null) {
  const earned = new Set(evaluateBadges(doors, stats).map((badge) => badge.id))
  return BADGES.map((badge) => ({
    id: badge.id,
    name: badge.name,
    desc: badge.desc,
    sealChar: badge.sealChar || '',
    earned: earned.has(badge.id)
  }))
}
