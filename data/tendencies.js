/**
 * 学徒倾向数据（纯数据，无 uni 依赖）
 * - PROLOGUE_TOOLS：序幕“桌上四件东西”，产出 apprenticeType（画布/雕塑/管家/探子）
 * - TRAIT_READINGS：全部 16 个倾向值的解读，供印记卡、侧写、回望使用
 * - DIMENSIONS：四个维度的展示标签（字段名与 review-rules 完全兼容）
 * 三则“城事”的叙事与行动票见 data/encounters.js
 */

export const PROLOGUE_TOOLS = [
  {
    id: 'canvas',
    tool: '画布',
    trait: '画布',
    sealChar: '画',
    hint: '绷好的亚麻布，和一支还没蘸色的笔。',
    reading: '你以和谐与神性观看世界，天生适合执掌画布。'
  },
  {
    id: 'chisel',
    tool: '刻刀',
    trait: '雕塑',
    sealChar: '刻',
    hint: '刀口有细小的缺口，像被用过很多年。',
    reading: '你相信力量藏于肌理，愿用双手释放石头的灵魂。'
  },
  {
    id: 'ledger',
    tool: '账簿',
    trait: '管家',
    sealChar: '账',
    hint: '羊皮封面磨得发亮，页角记着几笔欠款。',
    reading: '你擅长秩序与计算，是家族与工坊运转的轴心。'
  },
  {
    id: 'dagger',
    tool: '短匕',
    trait: '探子',
    sealChar: '匕',
    hint: '收在皮鞘里，刀柄缠着不显眼的黑线。',
    reading: '你对秘密保持敏锐，总在暗处看见别人忽略的线索。'
  }
]

export const TRAIT_READINGS = {
  // 行动原型
  画布: '你以和谐与神性观看世界，天生适合执掌画布。',
  雕塑: '你相信力量藏于肌理，愿用双手释放石头的灵魂。',
  管家: '你擅长秩序与计算，是家族与工坊运转的轴心。',
  探子: '你对秘密保持敏锐，总在暗处看见别人忽略的线索。',
  // 处世倾向（权威）
  顺从者: '你懂得在权威面前保存自己，把生存本身当作一种智慧。',
  协商者: '你不硬碰，也不全退，习惯在缝隙里为理想争取空间。',
  反抗者: '你把真实看得比安稳更重，宁可付出代价也要说出口。',
  自由者: '你不愿把信念交给任何人裁决，选择在自己的暗处坚持。',
  // 求知倾向（禁忌）
  销毁者: '你对危险知识保持警惕，相信有些火不该被点亮。',
  守密者: '你相信真理属于少数准备好的人，秘密值得被守住。',
  传播者: '你愿意做黑暗里的传火人，让思想悄悄蔓延。',
  公开者: '你相信知识唯有被所有人看见，才算真正存在。',
  // 审美倾向
  古典派: '你在古希腊与罗马的秩序里寻找不会褪色的美。',
  写实派: '你更愿意凝视人的真实处境，包括苦难与皱褶。',
  叙事派: '你着迷于把宏大的故事凝固在画面里，让人读懂神圣。',
  自由派: '你不复刻任何范本，只想画出自己灵魂的形状。'
}

export const DIMENSIONS = [
  { key: 'apprenticeType', label: '行动原型', short: '原型' },
  { key: 'authorityTendency', label: '处世之道', short: '处世' },
  { key: 'tabooTendency', label: '求知之道', short: '求知' },
  { key: 'aestheticTendency', label: '审美倾向', short: '审美' }
]

export function getReading(trait) {
  return TRAIT_READINGS[trait] || ''
}

export function getToolByTrait(trait) {
  return PROLOGUE_TOOLS.find((tool) => tool.trait === trait) || null
}

export function getDimensions(tendency = {}) {
  return DIMENSIONS.map((dim) => ({
    key: dim.key,
    label: dim.label,
    short: dim.short,
    value: (tendency && tendency[dim.key]) || ''
  }))
}
