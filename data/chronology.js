/**
 * 1504 前后 · 纵向年表（按年份升序）
 * doorId 不为空的事件，会与玩家暗门落印状态联动。
 */
export const CHRONOLOGY = [
  {
    id: 'dome',
    year: 1436,
    title: '圣母百花大教堂穹顶祝圣',
    place: '佛罗伦萨',
    summary: '布鲁内莱斯基以双层壳体与鱼骨砌法完成巨型穹顶，被视为文艺复兴建筑的开端。',
    doorId: ''
  },
  {
    id: 'press',
    year: 1450,
    title: '古腾堡活字印刷术推广',
    place: '美因茨',
    summary: '活字印刷大幅降低书籍复制成本，知识传播的速度与范围被彻底改变。',
    doorId: ''
  },
  {
    id: 'pico',
    year: 1486,
    title: '皮科《论人的尊严》问世',
    place: '罗马 · 佛罗伦萨',
    summary: '皮科以“人可凭自由意志塑造自身”的宣言，为文艺复兴人文主义写下标志性文本。',
    doorId: ''
  },
  {
    id: 'lorenzo-death',
    year: 1492,
    title: '洛伦佐·德·美第奇去世',
    place: '佛罗伦萨',
    summary: '“豪华者”离世，美第奇家族对城市的稳定掌控开始动摇。',
    doorId: ''
  },
  {
    id: 'medici-exile',
    year: 1494,
    title: '美第奇家族被逐 · 萨伏那洛拉崛起',
    place: '佛罗伦萨',
    summary: '法王查理八世入侵意大利，佛罗伦萨驱逐美第奇家族，萨伏那洛拉主导宗教与道德改革。',
    doorId: ''
  },
  {
    id: 'vanity-fire',
    year: 1497,
    title: '“虚荣之火”焚烧奢侈品与书籍',
    place: '佛罗伦萨 · 领主广场',
    summary: '萨伏那洛拉的信众在广场焚毁奢靡之物与“不敬”的书籍画作，火光映红夜空。',
    doorId: 'C'
  },
  {
    id: 'savonarola-death',
    year: 1498,
    title: '萨伏那洛拉被处火刑',
    place: '佛罗伦萨',
    summary: '城市政权更迭，萨伏那洛拉被捕并以火刑处死；其改革实验随之终结。',
    doorId: ''
  },
  {
    id: 'david',
    year: 1504,
    title: '米开朗基罗《大卫》揭幕',
    place: '佛罗伦萨 · 领主广场',
    summary: '巨型大理石《大卫》落成并安放于领主广场，成为城市共和精神的象征；同年达·芬奇与米开朗基罗竞争市政厅壁画。',
    doorId: 'D'
  },
  {
    id: 'madonna',
    year: 1506,
    title: '拉斐尔《草地上的圣母》约作于此年',
    place: '佛罗伦萨',
    summary: '圣母子走进真实的草地与乡野，神性题材与人间温情相互融合。',
    doorId: ''
  },
  {
    id: 'medici-return',
    year: 1512,
    title: '美第奇家族重返佛罗伦萨',
    place: '佛罗伦萨',
    summary: '结束 18 年流亡，美第奇家族复辟并逐步强化统治，继续以艺术与建筑塑造家族荣耀。',
    doorId: 'B'
  },
  {
    id: 'prince',
    year: 1513,
    title: '马基雅维利完成《君主论》',
    place: '佛罗伦萨近郊',
    summary: '失势的书记官在流放中写下关于权力运作的冷峻分析，开启现代政治学讨论。',
    doorId: ''
  },
  {
    id: 'copernicus-vesalius',
    year: 1543,
    title: '哥白尼《天体运行论》与维萨里《人体构造》出版',
    place: '纽伦堡 · 巴塞尔',
    summary: '一个重塑宇宙中心，一个重塑人体图谱——两本书在同一年把“观察与理性”推向新高度。',
    doorId: ''
  },
  {
    id: 'bruno',
    year: 1600,
    title: '布鲁诺在罗马鲜花广场被处火刑',
    place: '罗马',
    summary: '因更激进的宇宙观与神学观点，布鲁诺被宗教裁判所处死，成为思想自由的象征。',
    doorId: ''
  },
  {
    id: 'galileo',
    year: 1633,
    title: '伽利略在宗教裁判所受审',
    place: '罗马',
    summary: '因支持日心说的著作受审，被迫公开放弃观点；传说他起身时低语“然而它仍在转动”。',
    doorId: 'A'
  }
]

export function getChronologySorted() {
  return [...CHRONOLOGY].sort((a, b) => a.year - b.year)
}

export function getChronologyEventById(id) {
  return CHRONOLOGY.find((event) => event.id === id) || null
}
