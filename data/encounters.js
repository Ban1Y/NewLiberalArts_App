/**
 * 三则“城事”叙事配置（一页模板承载三则故事）
 * - option.value 即倾向值（与 review-rules.js 完全兼容）
 * - field 指向 tendency 字段
 * - sealChar 为落印印章字
 */
export const ENCOUNTERS = [
  {
    id: 'authority',
    order: 1,
    numeral: '一',
    chapter: '城事 · 一',
    sealChar: '言',
    sealTitle: '权柄',
    field: 'authorityTendency',
    title: '主教的信',
    place: '圣马可修道院 · 黄昏',
    image: '/static/images/encounter-authority.jpg',
    lead:
      '修道院的执事送来主教的亲笔信。信里说，祭坛画上那个“过于像凡人”的圣母，要按经文里的样子重画。',
    quote: '“改两笔，没人会知道。”',
    quoteBy: '师兄靠在门边，压低了声音。',
    body:
      '你低头看画。那张脸是你照着街角一位母亲画的，眼下有细纹，嘴角有笑。执事在门外等着回话。',
    prompt: '你放下画笔。',
    options: [
      {
        value: '顺从者',
        action: '照信里说的改',
        hint: '把那张脸改回经文里的样子。',
        outcome:
          '你调好颜料，把眉眼一点点抹去。收工时师兄拍了拍你的肩：“没人会为难你了。”你看着画，像看着一扇关上的门。'
      },
      {
        value: '协商者',
        action: '悄悄留一处不改',
        hint: '表面照办，把最重要的细节藏进暗处。',
        outcome:
          '你改了衣袍的金线，却把手势原样留着。没有人注意。你知道，有些话不必喊出来，也能留在画里。'
      },
      {
        value: '反抗者',
        action: '把信贴在门口',
        hint: '让路过的人都看见主教写了什么。',
        outcome:
          '信纸被你钉在工坊门板上，风掀起一角。今晚你可能会失去这单委托。可你回到画架前，胸口是热的。'
      },
      {
        value: '自由者',
        action: '收笔另起一幅',
        hint: '这一幅不交了，画你想画的。',
        outcome:
          '你把祭坛画推到墙角，重新绷了一张画布。既然挂不上教堂，那就挂在自己看得见的地方。'
      }
    ]
  },
  {
    id: 'taboo',
    order: 2,
    numeral: '二',
    chapter: '城事 · 二',
    sealChar: '藏',
    sealTitle: '禁忌',
    field: 'tabooTendency',
    title: '不该翻到的一页',
    place: '圣马可图书室 · 夜',
    image: '/static/images/encounter-taboo.jpg',
    lead: '整理旧书时，一页解剖图谱从《圣经》夹层滑出，页脚还留着上一任抄写员的批注。',
    quote: '“这东西，你看过了？”',
    quoteBy: '师兄的手停在半空。',
    body:
      '烛火晃了一下。纸上的人体轮廓精确得近乎冒犯。师兄没有伸手去接，只是看着你，等你先开口。',
    prompt: '你伸手拿起那一页。',
    options: [
      {
        value: '销毁者',
        action: '把它扔进火盆',
        hint: '有些知识，不该被点亮。',
        outcome:
          '纸页卷起来，很快变成一小团灰。师兄松了口气。你盯着火盆看了很久，说不清那是安心，还是遗憾。'
      },
      {
        value: '守密者',
        action: '夹回原处，装作没看见',
        hint: '就让它留在书页之间。',
        outcome:
          '你把那页折好，夹回《圣经》最末一章。合上书的时候，你记住了它在第几页。'
      },
      {
        value: '传播者',
        action: '趁夜抄一份',
        hint: '让火种悄悄换一只手。',
        outcome:
          '你借着月光抄了整整一夜，第二天把它塞进新学徒的枕下。没有署名，也没有解释。'
      },
      {
        value: '公开者',
        action: '明早贴上布告栏',
        hint: '让全城的人都读到它。',
        outcome:
          '天亮时，那张图谱贴在了领主广场的布告栏上。人群围拢过来，有人倒吸一口气，有人开始读上面的拉丁文。'
      }
    ]
  },
  {
    id: 'aesthetic',
    order: 3,
    numeral: '三',
    chapter: '城事 · 三',
    sealChar: '观',
    sealTitle: '目光',
    field: 'aestheticTendency',
    title: '她不像圣母',
    place: '工坊画架前 · 晨',
    image: '/static/images/encounter-aesthetic.jpg',
    lead:
      '你在画一幅圣母像。街对面，一位母亲正弯腰替孩子擦去脸上的灰，孩子仰头笑，阳光落在她疲惫的眼角。',
    quote: '“圣母应当望向天上。”',
    quoteBy: '师傅昨晚经过时，只留下这一句。',
    body: '可你看见的那位母亲，正望着怀里的孩子。你握着笔，久久没有落下去。',
    prompt: '你握笔的手停在半空。',
    options: [
      {
        value: '古典派',
        action: '按古典比例落笔',
        hint: '神圣的宁静，不该被世俗打扰。',
        outcome:
          '你让她的目光越过窗外，落向一个更远的地方。画面安静、完美，像一座没有人住进去的殿堂。'
      },
      {
        value: '写实派',
        action: '画下那对母子',
        hint: '让画里的人有皱纹，也有体温。',
        outcome:
          '你画下她眼角的细纹，也画下孩子沾着灰的手。这幅画不完美，可任何人站在它面前，都会想起一个具体的人。'
      },
      {
        value: '叙事派',
        action: '把街巷画成圣地',
        hint: '让神圣的故事发生在门外。',
        outcome:
          '你在背景添上钟楼与晾衣绳，让那对母子站在光里。神圣不再高悬，它走进了楼下的街巷。'
      },
      {
        value: '自由派',
        action: '放下范本，跟着心走',
        hint: '不照着谁画，只画此刻的心跳。',
        outcome:
          '你合上范本，凭记忆落笔。画面不太规矩，却是你今天真正看见的东西。'
      }
    ]
  }
]

export const ENCOUNTER_FIELD = {
  authority: 'authorityTendency',
  taboo: 'tabooTendency',
  aesthetic: 'aestheticTendency'
}

export const FIELD_TO_ENCOUNTER = {
  authorityTendency: 'authority',
  tabooTendency: 'taboo',
  aestheticTendency: 'aesthetic'
}

export function getEncounter(id) {
  return ENCOUNTERS.find((item) => item.id === id) || null
}

export function getEncounterOption(encounter, value) {
  if (!encounter || !encounter.options) return null
  return encounter.options.find((opt) => opt.value === value) || null
}

export function getEncountersSorted() {
  return [...ENCOUNTERS].sort((a, b) => a.order - b.order)
}
