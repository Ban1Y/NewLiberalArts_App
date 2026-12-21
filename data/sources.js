/**
 * 史料出处（史料词条馆 · 出处页签）
 * 暗门档案的出处由 data/doors.js 汇总，另附两条通识背景。
 */
import { getDoorsSorted } from './doors.js'

const doorSources = getDoorsSorted().map((door) => ({
  id: 'door-' + door.id,
  title: door.archive.headline,
  era: `${door.era.year} · ${door.era.place}`,
  kind: '暗门档案',
  text: door.archive.text,
  facts: door.archive.facts || [],
  source: door.archive.source,
  relatedDoorId: door.id
}))

const generalSources = [
  {
    id: 'general-renaissance',
    title: '文艺复兴时期的佛罗伦萨',
    era: '14–16 世纪 · 佛罗伦萨',
    kind: '背景通识',
    text:
      '佛罗伦萨在 15 世纪是欧洲最重要的金融与毛纺中心之一。美第奇家族的银行网络、行会制度与密集的工坊，使得艺术委托、建筑竞赛与人文研究彼此交织。城市既是信仰生活的中心，也是新观念与财富流动的枢纽。',
    facts: [
      '羊毛业、银行业与跨国贸易是城市财富的主要来源',
      '美第奇家族长期通过赞助与政治联姻影响城市',
      '工坊师徒制是艺术家培养的主要路径'
    ],
    source: '参考：文艺复兴城市史通识条目（本应用编写）',
    relatedDoorId: ''
  },
  {
    id: 'general-paper',
    title: '纸本图录与手记体例说明',
    era: '编辑说明',
    kind: '体例说明',
    text:
      '本应用以 1504 年的佛罗伦萨为舞台，把三则城事与四扇暗门编织成一本可翻阅的纸本图录。页面中的“落印”象征做出并记住自己的选择；史实回响、史料出处与词条用于帮助学习者把叙事放回具体的历史语境。',
    facts: [
      '三则城事对应权柄、禁忌与目光三个主题',
      '四扇暗门分别连接 1633、1512、1497 与 1504 四个历史切片',
      '所有进度与手札仅保存在本机'
    ],
    source: '参考：本应用内容与视觉规范（Paper Almanac）',
    relatedDoorId: ''
  }
]

export const SOURCES = [...doorSources, ...generalSources]

export function getSourceById(id) {
  return SOURCES.find((item) => item.id === id) || null
}
