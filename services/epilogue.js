/**
 * 师傅的回信（后日谈）文本生成（纯函数）
 * 依据倾向、暗门落印、复盘统计与徽章生成一封个性化回信。
 */
import { getReading } from '../data/tendencies.js'
import { getDoorsSorted, getDoorOption } from '../data/doors.js'
import { doorChoice } from './storage.js'

export function buildEpilogue(state, report, achievement) {
  const tendency = (state && state.tendency) || {}
  const doorsState = (state && state.doors) || {}
  const stats = (report && report.stats) || { explored: 0, consistent: 0, shifted: 0, special: 0, total: 4 }

  const tool = tendency.apprenticeType || ''
  const toolName = tool || '年轻'
  const paragraphs = []

  const reading = getReading(tool)
  paragraphs.push(
    tool
      ? `你在工坊的门槛前拿起了「${tool}」。${reading || '那一刻你还没有察觉，这件东西会陪你走完整座城。'}`
      : '你还没有在桌上选走任何一件工具。没关系，工坊的门从不催促来客，先看清自己，再挑选趁手的家伙。'
  )

  const explored = stats.explored || 0
  const consistent = stats.consistent || 0
  const shifted = stats.shifted || 0
  const special = stats.special || 0
  if (explored === 0) {
    paragraphs.push(
      '你还没有推开工坊之外的门。城里的三件小事、四扇暗门都在等你，别怕选错——落印之后，历史自会回声。'
    )
  } else {
    const parts = [`你推开了 ${explored} 扇暗门，落下 ${consistent} 处与本心相印的印`]
    if (shifted > 0) parts.push(`也有 ${shifted} 处选择了与本性不同的方向`)
    if (special > 0) parts.push(`还有 ${special} 处克制的守护`)
    paragraphs.push(
      parts.join('，') + '。这些转折不是错误，而是你开始理解他人的起点。'
    )
  }

  const decided = getDoorsSorted()
    .map((door) => {
      const choice = doorChoice(doorsState[door.id])
      if (!choice) return null
      const option = getDoorOption(door, choice)
      return {
        title: door.title,
        era: door.era.year,
        place: door.era.place,
        short: option ? option.short : choice
      }
    })
    .filter(Boolean)

  if (decided.length) {
    const first = decided[0]
    paragraphs.push(
      `在「${first.title}」里，你选择了「${first.short}」。${first.era} 年的${first.place}不会因为一个学徒的选择而改写，但你在那一刻明白了：所谓落印，不是替历史作答，而是对自己的判断负责。`
    )
  } else {
    paragraphs.push(
      '你还没有在任何一扇暗门前落印。别着急——犹豫本身也是认识自己的一部分，等你准备好了，再推开门。'
    )
  }

  const badges = (achievement && achievement.badges) || []
  const badgeLine = badges.length
    ? `你带走的徽章是「${badges.map((badge) => badge.name).join('」「')}」。记住，它们不是旁人贴上的记号，而是你在这段路上留下的姿态。`
    : '你的徽章墙还空着——它说明你仍在路上。等你把心中的选择落到纸上，那枚印自然会显出来。'
  paragraphs.push(
    `${badgeLine}继续走吧，佛罗伦萨的钟声会记得你来过；工坊的门，也随时为愿意继续追问的人敞开。`
  )

  return {
    eyebrow: 'EPILOGUE · 后日谈',
    title: `给${toolName}学徒的一封信`,
    salutation: '孩子：',
    paragraphs,
    signoff: '工坊主 · 写于佛罗伦萨的灯下',
    sealChar: '师'
  }
}
