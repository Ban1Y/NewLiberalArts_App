/**
 * 史料词条与出处（史料词条馆）
 */
export const GLOSSARY_CATEGORIES = ['思想', '艺术', '权力', '信仰']

export const GLOSSARY = [
  {
    id: 'humanism',
    term: '人文主义',
    en: 'HUMANISM',
    category: '思想',
    summary: '相信人的尊严与潜能，主张从古典文献中重新理解世界。',
    body:
      '人文主义是文艺复兴的核心思潮。它并非否定信仰，而是把目光从抽象的来世拉回到具体的人：人的才能、责任与尊严值得被认真对待。彼特拉克重读古典拉丁文，皮科写下《论人的尊严》，人文主义者进入官署、书院与画室，改变了知识人的自我理解。',
    relatedDoors: ['C', 'D']
  },
  {
    id: 'rinascita',
    term: '文艺复兴',
    en: 'RENAISSANCE',
    category: '思想',
    summary: '14–16 世纪欧洲对古典文化的“再生”，也是观念与技艺的更新。',
    body:
      '“文艺复兴”一词原意是“再生”。它并不意味着中世纪一片漆黑，而是指学者、艺术家与工匠有意识地回到古希腊罗马寻找资源，并在新的城市生活中加以改造。印刷术、银行、行会与赞助网络共同促成了这场跨越数个世纪的变动。',
    relatedDoors: ['D']
  },
  {
    id: 'patronage',
    term: '赞助制',
    en: 'PATRONAGE',
    category: '艺术',
    summary: '艺术家依靠家族、教会或行会委托创作，作品承载赞助者的意图。',
    body:
      '在文艺复兴的佛罗伦萨，艺术家很少“自由创作”，多数作品来自赞助人的委托。合同会规定题材、尺寸、颜料与交付日期；赞助人借作品彰显虔诚、财富与政治声望。美第奇家族、行会与修会都深度参与其中，艺术与权力因此难以分割。',
    relatedDoors: ['B']
  },
  {
    id: 'perspective',
    term: '透视法',
    en: 'PERSPECTIVE',
    category: '艺术',
    summary: '用几何方法在平面上构造空间深度，让画面仿佛通向真实世界。',
    body:
      '布鲁内莱斯基的透视实验把“观看”变成可以计算的几何问题：平行线汇聚于单一灭点，物体的近大远小有了可验证的比例。马萨乔与后来的拉斐尔把它用于壁画与祭坛画，使观众仿佛站在一扇打开的窗前。',
    relatedDoors: ['D']
  },
  {
    id: 'fresco',
    term: '湿壁画',
    en: 'FRESCO',
    category: '艺术',
    summary: '在尚未干透的灰泥上作画，颜色随墙体一起固化，耐久而庄重。',
    body:
      '湿壁画要求画家在石灰灰泥未干时迅速落笔，颜色渗入墙面，干燥后不易脱落。它常见于教堂与市政建筑，适合大幅连续叙事。安吉利科在圣马可修道院、米开朗基罗在西斯廷礼拜堂都使用了这种技艺，成为城市公共记忆的一部分。',
    relatedDoors: ['D']
  },
  {
    id: 'vanity-fire',
    term: '虚荣之火',
    en: 'BONFIRE OF THE VANITIES',
    category: '信仰',
    summary: '1497 年佛罗伦萨广场上焚毁奢侈品、画作与书籍的宗教运动。',
    body:
      '在萨伏那洛拉的号召下，1497 年狂欢节期间，信众在领主广场堆起高塔，焚烧镜子、华服、骰子、异教书籍与“不敬”的画作。这场火是对文艺复兴世俗趣味的一次激烈反弹，也显示出宗教改革情绪如何在城市政治中爆发。',
    relatedDoors: ['C']
  },
  {
    id: 'savonarola',
    term: '萨伏那洛拉',
    en: 'GIROLAMO SAVONAROLA',
    category: '信仰',
    summary: '1490 年代在佛罗伦萨布道的修士，以严厉道德改革对抗美第奇与教廷。',
    body:
      '萨伏那洛拉是圣马可修道院的多明我会修士。1494 年美第奇家族被逐后，他一度主导佛罗伦萨的宗教与政治改革，谴责奢华、高利贷与腐败；1498 年，他的政权被推翻，本人被处以火刑。他的兴衰是信仰与城市政治纠缠的缩影。',
    relatedDoors: ['C']
  },
  {
    id: 'inquisition',
    term: '宗教裁判所',
    en: 'INQUISITION',
    category: '信仰',
    summary: '天主教会审查异端与违禁学说的机构，以审判与忏悔维持教义秩序。',
    body:
      '宗教裁判所并非单一固定机构，而是教会在不同时期设立的审查体系。17 世纪，罗马的宗教裁判所审理了伽利略关于日心说的著作，最终迫使其公开放弃观点。它提醒我们：知识的生产从来不只是学者之间的事。',
    relatedDoors: ['A']
  },
  {
    id: 'heliocentrism',
    term: '日心说',
    en: 'HELIOCENTRISM',
    category: '思想',
    summary: '以太阳而非地球为宇宙中心的学说，由哥白尼系统提出。',
    body:
      '1543 年哥白尼出版《天体运行论》，提出地球绕太阳运行。这一模型能更简洁地解释行星的逆行，却与当时占主导地位的地心体系及部分经文解释冲突。伽利略用望远镜观测木星卫星与月面地形，为日心说提供了新的证据，也因此受审。',
    relatedDoors: ['A']
  },
  {
    id: 'medici',
    term: '美第奇家族',
    en: 'MEDICI',
    category: '权力',
    summary: '从银行业起家的佛罗伦萨家族，长期以财富、联姻与赞助影响城市政治。',
    body:
      '美第奇家族 15 世纪凭借银行网络与政治联姻成为佛罗伦萨的实际统治者。科西莫与洛伦佐“豪华者”大量资助建筑、图书与艺术家；1494 年家族被逐，1512 年重返佛罗伦萨，后来又成为托斯卡纳大公。',
    relatedDoors: ['B']
  },
  {
    id: 'medici-restoration',
    term: '美第奇复辟',
    en: 'RETURN OF THE MEDICI',
    category: '权力',
    summary: '1512 年美第奇家族结束 18 年流亡，重返佛罗伦萨并恢复统治。',
    body:
      '1494 年法王查理八世入侵意大利，佛罗伦萨驱逐美第奇家族。1512 年，在教皇与西班牙军队支持下，美第奇家族重返佛罗伦萨，此后逐步恢复并强化统治。复辟后的家族更加重视用艺术与建筑塑造公共形象。',
    relatedDoors: ['B']
  },
  {
    id: 'david',
    term: '大卫像',
    en: 'MICHELANGELO’S DAVID',
    category: '艺术',
    summary: '米开朗基罗以整块大理石雕成的青年大卫，1504 年在佛罗伦萨揭幕。',
    body:
      '大卫像是米开朗基罗在 1501–1504 年间完成的巨型大理石雕塑，原拟置于大教堂高处，后安放在领主广场。它以极其精确的人体解剖与紧绷的神态，成为佛罗伦萨共和精神的象征，也是“人文主义身体”的宣言。',
    relatedDoors: ['D']
  },
  {
    id: 'anatomy',
    term: '人体解剖学',
    en: 'ANATOMY',
    category: '思想',
    summary: '通过解剖与图谱认识人体结构，是文艺复兴艺术与医学的共同语言。',
    body:
      '1316 年蒙迪诺的解剖学著作重新推动人体研究；1543 年维萨里出版《人体构造》，以精细木版图纠正了沿用千年的错误。达·芬奇也在秘密解剖中留下大量手稿。艺术家与医生都相信：理解身体，才能理解人。',
    relatedDoors: ['C']
  },
  {
    id: 'dignity-of-man',
    term: '《论人的尊严》',
    en: 'ORATION ON THE DIGNITY OF MAN',
    category: '思想',
    summary: '皮科于 1486 年写成的演说，被视为人文主义的宣言。',
    body:
      '皮科·德拉·米兰多拉在《论人的尊严》中提出：人没有被固定在某个位置，而能凭自由意志塑造自身，上升或下降都由自己选择。这一乐观而庄严的表述，把人的自由与责任放在宇宙的中心，成为文艺复兴思想的标志。',
    relatedDoors: ['C']
  },
  {
    id: 'index',
    term: '禁书目录',
    en: 'INDEX LIBRORUM PROHIBITORUM',
    category: '信仰',
    summary: '教会列出的禁止阅读或需要删改的书目，用以管控思想的传播。',
    body:
      '1559 年，罗马教廷首次颁布《禁书目录》，列出被视为危险或异端的著作，并要求删改。它对出版、翻译与学术交流产生长期影响，也解释了为什么许多思想家选择隐晦写作或把手稿留给少数人传阅。',
    relatedDoors: ['A']
  },
  {
    id: 'classical-antiquity',
    term: '古典复兴',
    en: 'CLASSICAL ANTIQUITY',
    category: '艺术',
    summary: '重新发现古希腊罗马的雕塑、建筑与文本，并以此建立新的审美标准。',
    body:
      '文艺复兴艺术家从残存的罗马雕像与建筑中学习人体比例、对称与秩序，但并不简单复制。他们试图让古代的理性与基督教的题材相互融合，从而创造出既庄严又贴近人的形象，这在圣母像与公共雕塑中尤为明显。',
    relatedDoors: ['D']
  },
  {
    id: 'guild',
    term: '行会',
    en: 'GUILDS',
    category: '权力',
    summary: '同行业工匠与商人的组织，管理学徒制度、价格与城市政治中的席位。',
    body:
      '佛罗伦萨的羊毛商行会、染色行会、石匠与木匠行会等，不仅管理行业标准与学徒培养，也参与城市政务与大型工程委托。艺术家通常要在行会中注册，行会因此成为理解文艺复兴城市运转的关键线索。',
    relatedDoors: ['D']
  },
  {
    id: 'arno-wool',
    term: '阿诺河与羊毛业',
    en: 'THE ARNO & WOOL TRADE',
    category: '权力',
    summary: '阿诺河的水力支撑染坊与洗涤，羊毛业是佛罗伦萨财富的根基之一。',
    body:
      '阿诺河为佛罗伦萨提供运输、水源与水力，沿岸的染坊与洗衣场支撑着庞大的羊毛与纺织贸易。银行家为跨国贸易提供信用与汇兑，商路与钱庄把整座城市编织进欧洲经济网络，也养得起那么多画家与雕塑家。',
    relatedDoors: ['B']
  },
  {
    id: 'madonna',
    term: '圣母像',
    en: 'MADONNA',
    category: '艺术',
    summary: '圣母与圣子的图像母题，在文艺复兴时期逐渐融入真实的人间亲情。',
    body:
      '中世纪圣母像强调神圣的庄严与象征秩序；进入文艺复兴，画家开始让圣母子置身真实的室内、草地与远山，赋予他们温柔的目光与身体。拉斐尔的《草地上的圣母》正是这种变化的代表：神性并未消失，只是被放进了人的情感里。',
    relatedDoors: ['D']
  },
  {
    id: 'marble',
    term: '大理石与雕塑',
    en: 'MARBLE & SCULPTURE',
    category: '艺术',
    summary: '从整块石料中“释放”出人体的姿态，是文艺复兴雕塑的核心信念。',
    body:
      '米开朗基罗相信形象原本就沉睡在石头里，雕塑家的任务是把多余的部分去掉。为了保证石材完整与比例准确，他亲自到采石场挑选大理石；一块巨石的运输与竖立，常常需要数十人与复杂机械，也是一项城市工程。',
    relatedDoors: ['B', 'D']
  }
]

export function getTermById(id) {
  return GLOSSARY.find((term) => term.id === id) || null
}

export function getGlossaryByCategory(category) {
  if (!category || category === 'all') return GLOSSARY
  return GLOSSARY.filter((term) => term.category === category)
}
