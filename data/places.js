/**
 * 佛罗伦萨地点志（舆图页）
 * hotspot 坐标为地图图版内的百分比位置（0–1）
 */
export const PLACES = [
  {
    id: 'workshop',
    order: 1,
    name: '工坊',
    en: 'BOTTEGA',
    sealChar: '坊',
    era: '1504',
    tag: '起点',
    hotspot: { x: 0.48, y: 0.58 },
    brief: '你踏入佛罗伦萨的第一扇门，四件工具仍在桌上。',
    history:
      '文艺复兴时期的佛罗伦萨工坊既是作坊，也是学校与实验室。学徒从研磨颜料、绷画布做起，数年后才能独立执笔；达·芬奇、米开朗基罗与拉斐尔都曾在这样的师徒制中成长。',
    quote: { text: '手艺不是一日练成的，先学会看，再学会画。', by: '工坊旧规' },
    relatedDoorId: 'D',
    relatedEncounterId: ''
  },
  {
    id: 'duomo',
    order: 2,
    name: '圣母百花大教堂',
    en: 'DUOMO',
    sealChar: '穹',
    era: '1436',
    tag: '穹顶落成',
    hotspot: { x: 0.66, y: 0.34 },
    brief: '布鲁内莱斯基的穹顶俯瞰全城，是工程与美的奇迹。',
    history:
      '圣母百花大教堂的穹顶由布鲁内莱斯基设计，1436 年祝圣。它不用传统脚手架，而以鱼骨式砌法与双层壳体合拢，被视为文艺复兴建筑的开端——人的计算与审美第一次如此鲜明地站在天空下。',
    quote: { text: '建筑应当像音乐一样，有比例，也有呼吸。', by: '布鲁内莱斯基' },
    relatedDoorId: '',
    relatedEncounterId: 'aesthetic'
  },
  {
    id: 'signoria',
    order: 3,
    name: '领主广场',
    en: 'PIAZZA DELLA SIGNORIA',
    sealChar: '场',
    era: '1497 · 1504',
    tag: '广场与火',
    hotspot: { x: 0.41, y: 0.47 },
    brief: '虚荣之火在此点燃，大卫像也在此揭幕。',
    history:
      '领主广场是佛罗伦萨的政治心脏。1497 年萨伏那洛拉的信众在这里堆起“虚荣之火”，焚毁奢侈品、画作与书籍；1504 年米开朗基罗的《大卫》又在同一片广场揭幕，火与美在几年间先后照亮这里。',
    quote: { text: '同一片石板，既承受过灰烬，也托起过石头。', by: '城志残页' },
    relatedDoorId: 'C',
    relatedEncounterId: ''
  },
  {
    id: 'san-marco',
    order: 4,
    name: '圣马可修道院',
    en: 'SAN MARCO',
    sealChar: '修',
    era: '1490s',
    tag: '布道与藏书',
    hotspot: { x: 0.75, y: 0.2 },
    brief: '萨伏那洛拉曾在此布道，修院回廊藏着壁画与书卷。',
    history:
      '圣马可修道院因安吉利科的壁画而闻名，也是萨伏那洛拉在 1490 年代布道与推行改革的中心。修道院的藏书吸引过皮科·德拉·米兰多拉等人，燃烧的广场与安静的阅览室，构成了那个时代的两面。',
    quote: { text: '书页很轻，但它压在人心上的分量并不轻。', by: '修道院抄书人' },
    relatedDoorId: '',
    relatedEncounterId: 'taboo'
  },
  {
    id: 'san-lorenzo',
    order: 5,
    name: '圣洛伦佐教堂',
    en: 'SAN LORENZO',
    sealChar: '洛',
    era: '1512 后',
    tag: '美第奇礼拜堂',
    hotspot: { x: 0.54, y: 0.28 },
    brief: '美第奇家族的家族教堂，赞助与权力在此交织。',
    history:
      '圣洛伦佐教堂是美第奇家族的堂区教堂。1512 年家族复辟后，米开朗基罗受委托设计新圣器室与美第奇礼拜堂；精美的建筑与雕塑既是信仰的表达，也是家族荣耀与政治语言的载体。',
    quote: { text: '石头不会说话，但它记得是谁出钱让它成形。', by: '石匠行会札记' },
    relatedDoorId: 'B',
    relatedEncounterId: ''
  },
  {
    id: 'ponte-vecchio',
    order: 6,
    name: '旧桥与阿诺河',
    en: 'PONTE VECCHIO',
    sealChar: '桥',
    era: '1345',
    tag: '河与商路',
    hotspot: { x: 0.3, y: 0.78 },
    brief: '阿诺河穿过城市，旧桥上的店铺连着羊毛与银钱。',
    history:
      '旧桥始建于 1345 年，桥上曾布满肉铺，后来多为金匠与银匠的作坊。阿诺河不仅供水与运输，也驱动着佛罗伦萨的羊毛业、染坊与银行业——美第奇家族的财富，正是从这条河的商路上积累起来的。',
    quote: { text: '河水带走布料与钱币，也带走时间。', by: '河畔账房' },
    relatedDoorId: '',
    relatedEncounterId: 'authority'
  }
]

export function getPlacesSorted() {
  return [...PLACES].sort((a, b) => a.order - b.order)
}

export function getPlaceById(id) {
  return PLACES.find((place) => place.id === id) || null
}
