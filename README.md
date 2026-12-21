# 《佛罗伦萨手记》——《西方文明史》数字研学系统（NewLiberalArts_UNI）

一款基于 **uni-app（Vue 3）** 的沉浸式历史研学小程序。1504 年的佛罗伦萨，你是刚踏入工坊的学徒：从序幕选定一件工具，经历三则「城事」，推开四扇通往不同年代的「暗门」，落印为定、读史实回响，最后在手记里回望自己走过的四页，生成可保存、可分享的纸本《结业手记》；主线之外还可在佛罗伦萨舆图、史料词条馆、学徒手札、城里的名字、1504 前后时间轴与「师傅的回信」里继续读城。

视觉语言为 **Paper Almanac（纸本图录）**：暖纸底、墨色正文、朱砂印章、普鲁士蓝批注、票根与图录编号、硬投影。设计基线见 [style-guide.md](style-guide.md)。

> **2026-12 页面美化版**：完成一轮设计与质感升级——统一字阶 / 卡片投影 tokens，移除 UI 小于 22rpx 的辅助小字；票根、图版、批注、固定底栏与抽屉统一为同一套纸本语言；结业手记的 DOM 预览与 canvas 导出改为严格同构缩放；可点热区与减弱动效降级全面补齐。详见下文「页面美化升级」章节。

> **2026-12 页面扩展版**：在主线之外新增 6 个栈页——佛罗伦萨舆图、史料词条馆、学徒手札、城里的名字、1504 前后时间轴、师傅的回信（后日谈）；页面总数由 8 增至 14，存储升级到 **v4**（地点印 / 手札 / 词条已读 / 结业引语 / 后日谈），并新增回信海报画布导出。详见下文页面表与「数据与存储」。

---

## 体验流程

```
序幕(onboarding) → 城(city) ──┬─ 城事(encounter) → 暗门(door) → 落印 → 史实回响
                              ├─ 佛罗伦萨舆图(map)（地点志与地点印）
                              ├─ 回望(review)（≥2 扇已落印）
                              │        ├→ 1504 前后(chronology)（年表与落印联动）
                              │        └→ 结业手记(summary)（看过回望后）
                              │                 └→ 师傅的回信(epilogue)（后日谈 + 回信海报）
                              ├─ 城里的名字(figures) / 史料词条馆(library)（词条与史料出处）
                              ├─ 学徒手札(folio)（按暗门/城事写批注，可设为结业引语）
                              ├─ 手记(journal)（Tab 2：档案卡 / 印记 / 抉择 / 手札入口）
                              └─ 我的(me)（Tab 3：称号 / 徽章墙 / 史料词条 / 手札 / 回信 / 设置）
```

| 页面 | 路径 | 说明 |
| --- | --- | --- |
| 城（Tab 1） | `pages/city/city` | 首页：自研全景（`movable-area` 拖拽 + 陀螺仪开关，双框图版 + `PL. 02 · 上午的工坊` 编号签，4 个暗门热点按解锁态显示印章/呼吸环/锁）、朱砂计数章、页头「舆图」入口、城内索引（城里的名字 / 史料词条 / 时间轴）、三则「城事」横向卡（封面 `PL. 01–03` 编号，图片失败走图版兜底）、回望票根（左右缺口 + 虚线撕口；未达 2 扇时为虚线空票根槽 + 进度圆点）；点击未解锁暗门弹出锁定说明与「去经历」直达 |
| 手记（Tab 2） | `pages/journal/journal` | 收藏夹：硬边索引签筛选（全部 / 档案卡 4 / 印记 3 / 抉择 4 / 手札入口，热区 88rpx）、三列档案卡网格（未获得为空卡槽 + 虚线内框）、底部抽屉回看档案与「翻到该页」、三枚城事印章与解读、落印抉择时间线（右侧大年份）；无进度时为空手记态 |
| 我的（Tab 3） | `pages/me/me` | 身份卡（`1504` 水印 + 学徒称号与收集进度）、徽章墙纸质卡片（5 枚，未获得为虚线印痕，名称支持换行，点击看由来）、我的结业手记入口、史料与词条（已读计数）、学徒手札（手札计数）、师傅的回信（结业后开启）、关于这份手记（研学说明与史料来源）、重新开始 / 清除本地数据（二次确认）、版本号；列表符号为 CSS 折角箭头 |
| 序幕 | `pages/onboarding/onboarding` | 首启唯一入口（不可返回）：三行开场、双框工坊图版 + `PL. 00 · FIG. 01` 图注条、四件工具卡（选中盖「已选」印签 + 朱砂投影，批注区定高防跳动）→ 写入 `apprenticeType` 与 `onboardedAt` → 进入城页 |
| 城事 | `pages/encounter/encounter?id=authority\|taboo\|aesthetic` | 一个模板承载三则故事：图版 `PL. 01–03` 编号、场景 / 引语 / 正文 / 四张回应票根（甲丙丁，选中盖「已选」印签）→ 纸纹撕线固定确认栏 → 落印动画 + 朱砂印晕 + 倾向解读 + 「后来」批注条；已完成再进入自动回城 |
| 暗门 | `pages/door/door?id=A\|B\|C\|D` | 锁定守卫（空印徽记）；图版 `FIG. 01–04` 编号、场景 + 二选一票根（甲/乙）→ 底部确认抽屉「落印为定 · 不可更改」→ 首次落印落印动画 + 史实回响（大年份、标题、正文、3 条事实、竖线脚注来源）；已落印再进入为只读回看；回响页附「添一句批注」「城里的名字」入口；底部确认栏纸纹底 + 撕线 + 硬投影 |
| 回望 | `pages/review/review` | ≥2 扇已落印解锁：`SUMMARY · 总览` Hero（大数字 + 「回望」水印）、学徒侧写（已设定倾向 + 解读）、逐页批注卡（左侧 6rpx 语义色条 + 硬边标签：一致=鼠尾草「如一」、转折=朱砂「转念」、特殊=赭金「克制」）、档案摘要可开抽屉、生成结业手记、把落印放回时间轴 |
| 结业手记 | `pages/summary/summary` | 需看过回望：纸本竖版海报预览（750×1125 同构 DOM：在 750×1125rpx 坐标系绝对定位后排布，整体缩放 `686/750` 至 1029rpx 预览框，与 canvas 导出坐标一一对应；画布小字同步放大；若手札被设为结业引语则优先采用）、保存到相册（小程序授权流程 / H5 长按预览）、分享（`onShareAppMessage` / `onShareTimeline`）、读师傅的回信入口、日期动态 |
| 佛罗伦萨舆图 | `pages/map/map` | PL. 03 图版：手绘风城市图版（街道网格 / 城墙 / 阿诺河 / 6 个地点热点）；轻触地点或列表打开史料卡（地点志、引语、相关暗门 / 城事）；「落印 · 我来过这里」写入地点印，`0/6 → 6/6` 朱砂计数章 |
| 史料词条馆 | `pages/library/library` | 分段筛选：词条（20 条，4 个分类 + 全部）/ 史料出处（4 条暗门档案 + 2 条通识）；词条卡展示编号 / 英文名 / 分类 / 已读态，抽屉内阅读全文、标记已读并跳转相关暗门；底部导流人物群像、时间轴、学徒手札 |
| 学徒手札 | `pages/folio/folio` | 按暗门（4）/ 城事（3）给任意一页写批注（≤120 字，本地存储）；支持全部 / 暗门 / 城事筛选、编辑、删除（二次确认）、设为 / 取消「结业引语」；支持从暗门回响带参数直达新建；无手札时走 `EmptyState` |
| 城里的名字 | `pages/figures/figures` | 人物群像：8 位人物卡（洛伦佐、萨伏那洛拉、米开朗基罗、达·芬奇、马基雅维利、伽利略、拉斐尔、皮科）；抽屉展示英文名、生卒、定位、小传、引语与相关暗门入口 |
| 1504 前后 | `pages/chronology/chronology` | 1436–1633 共 14 个事件的纵向年表：年份列 + 竖向虚线 + 事件卡；暗门事件与落印状态联动（朱砂卡 / 实心节点 / 「已落印」签），点击打开摘要抽屉并跳转对应暗门 |
| 师傅的回信 | `pages/epilogue/epilogue` | 结业后解锁的后日谈：根据倾向、复盘统计、暗门抉择与徽章生成 4 段个性化回信；信纸双框 + `1504` 水印 + 落款印章；支持「保存这封回信」导出 750×1125（2×）第二张海报（小程序保存相册 / H5 长按预览），并可返回结业手记或回城 |

### 扩展页入口与数据

- **入口**：城页页头「舆图」与城内索引（人物 / 词条 / 时间轴）、手记筛选「手札」、暗门回响「添一句批注 / 城里的名字」、回望「把落印放回时间轴」、结业「读师傅的回信」、我的页新增三行（史料与词条 / 学徒手札 / 师傅的回信）。
- **数据文件**：`data/places.js`（6 地点）、`data/glossary.js`（20 词条）、`data/sources.js`（4 暗门档案 + 2 通识）、`data/figures.js`（8 人物）、`data/chronology.js`（14 事件）、`services/epilogue.js` + `services/epilogue-poster.js`。
- **状态**：`store/journey.js` 新增 `visitPlace / markTermRead / saveNote / removeNote / toggleQuoteNote / markEpilogueSeen`；埋点新增 `MAP_OPEN / PLACE_VISIT / LIBRARY_OPEN / TERM_OPEN / FOLIO_OPEN / NOTE_SAVE / FIGURE_OPEN / CHRONO_OPEN / EPILOGUE_OPEN / EPILOGUE_SAVE`。

### 解锁与守卫

| 规则 | 说明 |
| --- | --- |
| 首启 | `city` / `journal` / `me` 的 `onShow` 检测无 `onboardedAt` → `reLaunch` 到序幕 |
| 城事 | 三则可任意顺序完成，各一次；完成后写入对应倾向并解锁暗门 |
| 暗门 | A / B 需完成 `authority`（权柄）；C 需 `taboo`（禁忌）；D 需 `aesthetic`（目光）；落印后不可改选 |
| 回望 | 已落印暗门数 ≥ `MIN_DOORS_FOR_REVIEW`（2）；不足时深链回城并轻提示「还差 N 页，回城继续」 |
| 结业手记 | 需 `reviewSeenAt`（看过回望）且已落印 ≥ 2；仅看过回望未生成时进入回望页；首次进入写 `summaryCreatedAt` |
| 返回 | 栈页左上角返回；`door` 落印回响态与 `encounter` 落印态返回直接回城 |
| 扩展页 | `map` / `library` / `folio` / `figures` / `chronology` 的 `onShow` 检测无 `onboardedAt` 同样 `reLaunch` 回序幕；`epilogue` 另需满足回望门槛且已完成结业手记，否则回城或跳转结业手记 |

守卫集中为 `services/progress.js` 的纯函数，由各页 `onShow` 调用。

### 三则城事与四扇暗门

| 城事 | 落印字 | 倾向字段 | 四个回应值 |
| --- | --- | --- | --- |
| 主教的信（`authority`） | 言 · 权柄 | `authorityTendency` | 顺从者 / 协商者 / 反抗者 / 自由者 |
| 不该翻到的一页（`taboo`） | 藏 · 禁忌 | `tabooTendency` | 销毁者 / 守密者 / 传播者 / 公开者 |
| 她不像圣母（`aesthetic`） | 观 · 目光 | `aestheticTendency` | 古典派 / 写实派 / 叙事派 / 自由派 |

| 暗门 | 落印字 | 时代坐标 | 选项（值 / 短标签） | 解锁所需城事 |
| --- | --- | --- | --- | --- |
| A 审判天平 | 判 | 1633 · 罗马 · 宗教裁判所 | 辩护（公开辩护）/ 撤回（违心撤回） | authority |
| B 赞助合同 | 约 | 1512 · 佛罗伦萨 · 美第奇复辟 | 签署（签署合同）/ 拒绝（婉言拒绝） | authority |
| C 禁书抉择 | 火 | 1497 · 佛罗伦萨 · 虚荣之火 | 科学（解剖图谱）/ 思想（哲学论述） | taboo |
| D 美的标准 | 画 | 1504 · 佛罗伦萨 · 工坊 | 神性（神性永恒）/ 人性（人性真实） | aesthetic |

序幕四件工具：画布 / 刻刀（雕塑）/ 账簿（管家）/ 短匕（探子），写入 `apprenticeType`。

---

## 页面美化升级

在既有 Paper Almanac 基线上完成的一轮校准与质感升级，不改变流程、数据与页面职责：

### 1. 设计 Tokens 校准（`styles/tokens.scss`）
- 字阶新增 `$pa-fs-note`（28rpx，批注/解读/抽屉说明）与 `$pa-fs-caption`（24rpx，辅助注释）；UI 层不再出现 <22rpx 的说明文字（仅海报 750×1125 缩放坐标系例外）。
- 新增 `$pa-watermark`（`#E6DAC3`，卡片 / 回望 / 海报大年份水印）。
- 投影收敛为统一 tokens：`$pa-shadow-card`（常规卡片 4rpx）、`$pa-shadow-vermilion-sm / $pa-shadow-vermilion-card`（选中态与计数章）、`$pa-shadow-bar`（固定底栏上投）；移除页面内手写的 3/4/6rpx 混合投影。

### 2. 组件语言统一
- **票根**：选中态整票转深朱砂并盖「已选」小印签，状态不再只靠颜色表达。
- **按钮**：`PaperButton` loading 增加三枚「落墨」墨点动效；文字按钮热区提升到 88rpx。
- **导航与抽屉**：`PaperNav` 改为纸纹底 + 底部细线 + 滚动吸顶；`BottomSheet` 关闭热区扩至 88rpx；`SectionHeader` 右侧操作区热区 ≥88rpx。
- **批注**：`TiltNote` 四种语义统一为「色条 + 浅底 + 描边」；回望批注卡左侧追加 6rpx 语义色条，标签由胶囊改为硬边签。
- **卡片与兜底**：`ChapterCard` 补图片加载失败兜底与 `PL.` 编号角标、封面内细框；`ArchiveCard` 空槽加虚线内框并补 reduced-motion 降级；未解锁 / 已落印均保持「形状 + 文字 + 颜色」多重表达。
- **图版规范**：序幕 / 城事 / 暗门主图统一为「墨线外框 + 浅色内细框 + 左上 PL./FIG. 编号签」；序幕图版增加底部图注条。

### 3. 逐页质感升级
- **城**：全景增加 `PL. 02` 图版签；计数字章改朱砂描边印章式；回望入口改为带缺口与虚线撕口的票根；未解锁态改为虚线空票根槽 + 进度圆点。
- **序幕**：工具卡选中增加「已选」印签、朱砂描边与投影；批注区固定最小高度避免选择时布局跳动；开场文案统一 56/44rpx 字阶。
- **手记**：筛选片改 6rpx 硬边索引签并统一 88rpx 高度；抉择时间线右侧新增衬线大年份；印记卡片改用统一卡片投影。
- **我的**：身份卡加入 `1504` 水印与层级；徽章墙收进纸质卡片容器，徽章名称恢复可换行；列表箭头由字符改为 CSS 折角。
- **暗门**：首次落印启用 `Seal` 落印动效；回响卡来源改为左侧竖线脚注；锁定守卫加入空印徽记；底部确认栏改纸纹底 + 撕线装饰。
- **城事**：结果页大印外增加淡朱砂扩散环；图版加 `PL. 01–03` 编号；固定确认栏统一纸纹 + 撕线样式。
- **回望**：Hero 增加 `SUMMARY · 总览` 眉题与「回望」水印；`hero-line` 采用 h2 字阶；批注卡左侧语义色条与硬边标签。
- **结业**：DOM 预览重构为 750×1125rpx 绝对定位坐标系，再整体 `scale(686/750)` 缩入 1029rpx 预览框，与 [services/poster.js](services/poster.js) 的 canvas 绘制坐标一一对应；同步放大海报内眉题、徽章名、轨迹、引语与页脚小字，导出与预览不再是两套版式。

### 4. 规范与验收
- 页面与组件样式零裸 hex，仅引用 `$pa-*` tokens；新增/修改动效均带 `prefers-reduced-motion` 降级。
- `node tests/verify.mjs`：807 条断言全部通过（含工程基线扫描与扩展数据 / 存储 v4 校验）。
- `@vue/compiler-sfc` + `sass`：27 个 `.vue`（14 页 + 12 组件 + `App.vue`）模板、脚本与 SCSS 编译全部通过。
- 剩余：Android 端宋体子集字体尚未内嵌（待字体资源），美化与扩展后的 H5 / 微信开发者工具视觉走查见「当前状态与待办」。

---

## 目录结构

```
NewLiberalArts_UNI/
├── App.vue                      # 启动时触发存储迁移；引入全局纸本基础类
├── index.html                   # H5 入口（HBuilderX 运行 H5 必需）
├── main.js / manifest.json      # 入口与多端配置（vueVersion=3，appid 待填）
├── pages.json                   # 路由（14 页）、custom 导航、三 Tab（城 / 手记 / 我的）
├── uni.scss                     # 注入 styles/tokens.scss 全局变量
├── style-guide.md               # Paper Almanac 视觉与交互规范基线（含美化后新 tokens / 热区 / 图版 / 海报同构说明）
├── config/env.js                # 版本、资源基址、全景/AI/云开关、回望门槛
├── styles/
│   ├── tokens.scss              # 全部 $pa-* 设计 tokens（色彩/字阶 note·caption/间距/圆角/卡片·选中·底栏投影/水印/混合宏）
│   └── paper.scss               # 全局基础类（.pa-page/.pa-eyebrow/入场动画/减弱动效）
├── data/
│   ├── tendencies.js            # 序幕四工具、16 条倾向解读、四维展示
│   ├── encounters.js            # 三则城事叙事与回应选项
│   ├── doors.js                 # 四扇暗门：时期、场景、选项、史实档案、热点、图录编号
│   ├── review-rules.js          # 4 维度 × 8 倾向的期望与一致/偏移点评
│   ├── achievements.js          # 5 枚徽章（含印字）与徽章墙判定、结语
│   ├── places.js                # 佛罗伦萨舆图：6 处地点、热点坐标、史料与引语
│   ├── glossary.js              # 史料词条：20 条词条（4 分类）与关联暗门
│   ├── sources.js               # 史料出处：4 条暗门档案 + 2 条通识背景
│   ├── figures.js               # 城里的名字：8 位人物小传与引语
│   └── chronology.js            # 1504 前后：14 个事件与暗门联动
├── services/
│   ├── storage.js               # journey_state v4、v1/v2/v3 自动迁移、手札/地点/已读清洗
│   ├── progress.js              # 纯函数守卫：解锁、回望、结业、继续落点
│   ├── review-engine.js         # 纯函数复盘引擎（evaluateDoor / analyze）
│   ├── achievement.js           # 结业称号、徽章、结语生成
│   ├── poster.js                # 750×1125 纸本海报绘制与导出（坐标与 DOM 预览同构，导出 2×）
│   ├── epilogue.js              # 后日谈：依据倾向/抉择/徽章生成师傅回信文本
│   ├── epilogue-poster.js       # 回信海报 750×1125 绘制与 2× 导出
│   ├── analytics.js             # 本地事件埋点（最多 200 条，含扩展页事件）
│   ├── ai-adapter.js            # 智能专业接口适配器（默认关闭，失败降级）
│   └── asset.js                 # 本地/远端资源解析
├── store/journey.js             # 响应式进度状态：序幕/城事/暗门/地点印/词条已读/手札/引语/后日谈
├── components/                  # 12 个纸本组件：PaperNav / Seal / PaperButton / Ticket /
│                                #   TiltNote / BottomSheet / SectionHeader / ArchiveCard /
│                                #   ArchiveDetail / ChapterCard / EmptyState / PanoramaView
│                                #   （美化：吸顶导航、落墨 loading、已选印签、语义浅底、
│                                #    图版兜底与编号、虚线空槽、88rpx 热区）
├── pages/                       # city / journal / me / onboarding / encounter / door / review / summary
│                                #   + map / library / folio / figures / chronology / epilogue
├── static/images/               # 纸本占位插画：onboarding、workshop-paper、4 张 encounter、4 张 door、paper-grain
├── static/tabbar/               # 三 Tab 常态/选中图标（6 张 81×81 PNG）
├── tests/verify.mjs             # 807 条纯逻辑断言（Node 22+，无需安装依赖）
└── unpackage/                   # 构建产物（已 gitignore）
```

---

## 数据与存储

唯一存储 key 为 `journey_state`（schema **v4**），由 `services/storage.js` 统一读写；页面不直接调用 `uni.getStorageSync` / `setStorageSync`。

```json
{
  "version": 4,
  "journeyId": "j_xxx",
  "startedAt": 1765987200000,
  "updatedAt": 1765987800000,
  "onboardedAt": 1765987210000,
  "stage": "city",                       // idle | city | review | summary
  "tendency": {
    "apprenticeType": "画布",
    "authorityTendency": "协商者",
    "tabooTendency": "",
    "aestheticTendency": "写实派"
  },
  "encounters": {
    "authority": { "done": true, "choice": "协商者", "at": 1765987300000 },
    "taboo": { "done": false, "choice": "", "at": null },
    "aesthetic": { "done": true, "choice": "写实派", "at": 1765987400000 }
  },
  "doors": {
    "A": { "choice": "撤回", "decidedAt": 1765987600000, "revision": 1 }
  },
  "openedArchive": { "A": true },
  "reviewSeenAt": null,
  "summaryCreatedAt": null,
  "places": { "workshop": { "visitedAt": 1765987900000 } },
  "notes": {
    "n_xxx": {
      "id": "n_xxx",
      "targetType": "door",              // door | encounter
      "targetId": "A",
      "text": "落印之后，才明白沉默也有重量。",
      "createdAt": 1765988000000,
      "updatedAt": 1765988000000
    }
  },
  "readTerms": { "humanism": 1765988100000 },
  "quoteNoteId": "n_xxx",                // 结业手记引语（须指向存在的 notes 记录，否则归一化为 null）
  "epilogueSeenAt": null,
  "events": []
}
```

- **v1 → v4**：读取旧键 `user_tendency` + `doors_data` 时自动重建；已设定倾向视为对应城事已落印，回写 `journey_state`（v4）。
- **v2 → v4**：`version: 2` 的 `journey_state` 自动归一化：`encounters` 由倾向反推补齐、`onboardedAt` 由 `startedAt` 补齐、`draft` 丢弃、`stage: test/workshop` 归并为 `city`（或 `idle`）；原 `doors`、`events` 保留。
- **v3 → v4**：`version: 3` 的 `journey_state` 保留原有进度、档案、回望与结业字段，新增 `places / notes / readTerms / quoteNoteId / epilogueSeenAt` 默认值并回写；三类旧数据都会经过 `normalizeState` 清洗（空手札与无目标手札丢弃、手札正文去空白并截断至 120 字、失效 `quoteNoteId` 清空）。
- **扩展字段**：`places` 记录舆图地点到访（`visitedAt`）；`notes` 为学徒手札（目标类型 `door` / `encounter`）；`readTerms` 记录已读词条；`quoteNoteId` 可指定一条手札覆盖结业手记的引语；`epilogueSeenAt` 记录首次读信时间。状态操作集中在 `store/journey.js`（`visitPlace / markTermRead / saveNote / removeNote / toggleQuoteNote / markEpilogueSeen`）。
- **倾向来源**：`apprenticeType` 来自序幕工具；`authorityTendency` / `tabooTendency` / `aestheticTendency` 来自三则城事；暗门落印只写 `doors`，不再改动倾向。
- **复盘判定**（`services/review-engine.js`，规则在 `data/review-rules.js`）：A/B 依据 `authorityTendency`，C 依据 `tabooTendency`，D 依据 `aestheticTendency`；8 种倾向各有「期望选择 + 一致点评 + 偏移点评」；`销毁者 × 暗门 C 选择“思想”` 记为特殊一致「克制的守护」；缺倾向时回退为偏移并给出兜底点评。
- **徽章**：求真的火种（A 辩护或 C 科学）、权力的清醒者（B 拒绝）、人性的画师（D 人性）、完整的旅人（四门皆落印）、知行如一（已探索 ≥2 且无转折、无特殊）。

---

## 配置项（`config/env.js`）

| 配置 | 默认值 | 说明 |
| --- | --- | --- |
| `APP_NAME` / `APP_VERSION` | `《西方文明史》数字研学系统` / `2.0.0` | 我的页版本号取自此处 |
| `ASSET_URL_BASE` | 云端地址 | 仅用于非关键远端资源；关键图均本地化 |
| `VR_MODE` | `'panorama'` | `panorama` 全景拖拽/陀螺仪；`static` 静态图 + 暗门列表降级 |
| `AI_ENABLED` | `false` | 关闭时暗门页不渲染任何 AI 区块；开启后以「页边批注」卡片出现在票根上方 |
| `AI_PROVIDER` / `AI_ENDPOINT` / `AI_TIMEOUT` | `'mock'` / `''` / `6000` | 智能专业接口；失败/超时静默降级 |
| `CLOUD_ENABLED` | `false` | 云同步预留开关（尚未实现） |
| `MIN_DOORS_FOR_REVIEW` | `2` | 解锁回望所需的最少已落印暗门数 |

---

## 运行与开发

本项目为 **HBuilderX 工程**（无 `package.json`，未使用 CLI 脚手架）。

### 方式一：HBuilderX（推荐，可预览 H5 / 小程序 / App）

1. 用 HBuilderX 打开项目根目录。
2. 在 `manifest.json` 填写目标平台 `appid`（当前为空，需在微信公众平台申请）。
3. 运行 → 运行到浏览器 → H5 先看全流程；需要小程序时选择 运行到小程序模拟器 → 微信开发者工具。
4. 构建产物输出到 `unpackage/dist/`。

### 方式二：命令行构建 H5 静态包

本机已安装 HBuilderX（`E:/DevelopmentTool/HBuilderX/HBuilderX`），复用其内置 uni-app 编译工具链，无需联网安装依赖：

```bash
HB="E:/DevelopmentTool/HBuilderX/HBuilderX"
P="$HB/plugins/uniapp-cli-vite"
cd "E:/code0/NewLiberalArts_UNI"
HX_APP_ROOT="$HB" UNI_HBUILDERX_PLUGINS="$HB/plugins" RUN_BY_HBUILDERX=1 \
UNI_INPUT_DIR="E:/code0/NewLiberalArts_UNI" \
UNI_OUTPUT_DIR="E:/code0/NewLiberalArts_UNI/unpackage/dist/dev/h5" \
UNI_PLATFORM=h5 node "$P/node_modules/@dcloudio/vite-plugin-uni/bin/uni.js" build -p h5
```

构建后静态预览：

```bash
python -m http.server 5178 --bind 127.0.0.1 --directory unpackage/dist/dev/h5
# 浏览器打开 http://127.0.0.1:5178/ ，切到手机尺寸（390×844）
```

逻辑自测（无需安装依赖，需 Node 22+）：

```bash
node tests/verify.mjs
```

### 已完成的验证

- **纯逻辑断言**：`tests/verify.mjs` 共 **807 条断言**，覆盖内容数据完整性（暗门 / 城事 / 倾向解读 / 6 地点 / 20 词条 / 出处 / 8 人物 / 14 年表）、4 门 × 8 倾向 × 2 选项共 32 组判定、特殊规则、`analyze` 统计、徽章墙、后日谈生成、存储 v4、v1/v2/v3 → v4 迁移与 v4 清洗、解锁/回望/结业守卫、埋点上限与扩展事件、canvas 主海报与回信海报绘制、工程基线扫描（无 `$rn-`/旧类名/emoji 图标/问卷文案/写死色值、旧页面已删、14 个路由与文件一致）。**页面美化与扩展后全部通过**。
- **编译检查**：以 HBuilderX 内置 `@vue/compiler-sfc` + `sass` 校验全部 **27 个 `.vue`**（14 页 + 12 组件 + `App.vue`）模板、脚本与 SCSS，全部通过。
- **H5 端到端走查**（美化前基线，无头 Edge，390×844）：27 步全通过、无控制台异常、无横向溢出。覆盖 序幕 → 城的城事 → 落印 → 三则城事与四扇暗门任意顺序完成 → 回望 → 档案抽屉 → 结业手记 → H5 海报保存预览 → 手记筛选/抽屉 → 我的徽章/说明 → 暗门锁定页 → 回望深链守卫 → 结业守卫。**美化与扩展后的视觉、交互与新增页面需重新走查一遍**（见待办）。

### 待在目标平台验证

- 微信开发者工具 / 真机：相册授权与保存（`scope.writePhotosAlbum`，含回信海报）、`canvas-id` 导出（`posterCanvas` / `epilogueCanvas`）、`movable-view` 拖拽与陀螺仪（`uni.startGyroscope`）、`onBackPress` 返回拦截、`open-type="share"` 分享、`textarea` 键盘与抽屉滚动的遮挡情况。
- 视觉与交互回归：375×812 与 390×844 下重点确认结业海报 750×1125 同构缩放、回信信纸版式、吸顶导航、纸纹撕线底栏、图版双框 / 编号签、舆图热点与标签是否重叠、时间线卡片宽度、水印是否遮挡文字。
- 扩展页功能回归：舆图落印持久化、词条已读计数、手札增删改与「结业引语」覆盖海报/预览、人物/时间线抽屉跳转、后日谈守卫（未结业不可读信）。
- 历史文案与「时代坐标」需历史教师审核（新增地点、词条、人物、年表与回信文本）。
- 真机字体：当前依赖系统宋体栈（未内嵌子集字体），Android 缺宋体时标题气质会减弱。

---

## 当前状态与待办

- [x] Paper Almanac 设计基线（`styles/tokens.scss`、`styles/paper.scss`、12 个基础组件）
- [x] 三 Tab 信息架构（城 / 手记 / 我的）与 11 个栈页（序幕 / 城事 / 暗门 / 回望 / 结业 + 舆图 / 史料词条馆 / 学徒手札 / 城里的名字 / 时间轴 / 后日谈）
- [x] 存储 schema v4、v1/v2/v3 自动迁移与清洗、纯函数守卫与 `tests/verify.mjs`（807 断言）
- [x] 三则城事 + 四扇暗门故事线与解锁联动（任意顺序、落印为定、只读回看）
- [x] 手记收藏（档案卡空槽 / 印记 / 抉择时间线 / 底部抽屉）
- [x] 回望批注（一致/转折/克制三色批注条）与结业手记纸本海报（canvas 重绘 + H5 预览）
- [x] 我的页：称号、徽章墙、研学说明、重新开始 / 清除数据二次确认
- [x] 旧页面（index/test/workshop）与旧黑金样式清理
- [x] **页面美化升级（P0–P2）**：字阶 / 卡片投影 tokens 校准，组件纸本语言统一（已选印签、落墨 loading、吸顶导航、语义浅底、图版兜底），逐页质感升级（图版双框与编号、票根缺口、水印、撕线底栏），结业海报 DOM / canvas 同构缩放与画布小字放大
- [x] **页面扩展（6 新页）**：佛罗伦萨舆图（地点印）、史料词条馆（20 词条 + 出处）、学徒手札（批注 CRUD + 结业引语）、城里的名字（8 人物）、1504 前后时间轴（14 事件与落印联动）、师傅的回信（个性化后日谈 + 回信海报），并接入全站入口、存储 v4、埋点、CSS/SCSS 与断言校验
- [x] H5 构建与 390×844 端到端走查通过（美化前基线）
- [ ] **全量视觉与交互复验**：重新构建 H5 并在 375×812 / 390×844 与微信开发者工具走查，重点确认海报同构缩放、回信信纸与海报导出、吸顶导航、撕线底栏、图版标签、舆图热点 / 时间线布局与水印无遮挡 / 横向溢出
- [ ] **扩展页功能回归**：舆图落印持久化、词条已读、手札增删改 / 引语覆盖、人物与时间线跳转、后日谈守卫、`textarea` 在抽屉中的键盘遮挡
- [ ] **置入正式插画**：当前 11 张场景图为本地生成的双色版画占位，待美术替换（路径与尺寸不变即可）；舆图 / 人物目前以 CSS 图版与印章字表现，可按需补正式插画
- [ ] **衬线子集字体**：是否内嵌子集化思源宋体（Android 缺宋体时会退化为无衬线），待准备字体文件并在 H5 与微信开发者工具各验一次后决定
- [ ] **真机回归**：需 HBuilderX + 平台 appid 后在微信开发者工具验证相册（主海报 / 回信海报）、分享、全景与返回
- [ ] **`manifest.json` appid**：仍为空，需项目方填写
- [ ] **第三阶段**：AI 真实接口、云同步、教师端、音效/旁白、多语言
- [ ] **后续内容扩展**：E/F 暗门、今日年鉴、第二卷章节、签名位与更多图录版式

---

## 相关文档

- [视觉与交互规范基线](style-guide.md)：现行 Paper Almanac 的 tokens、字阶、间距、阴影、组件、动效与资源规范；已同步 2026-12 美化升级的新增 tokens、88rpx 热区、图版装裱与海报同构缩放规范。

## 技术说明

- Vue 3 `<script setup>`，页面生命周期使用 `@dcloudio/uni-app` 的 `onLoad` / `onShow` / `onBackPress` / `onShareAppMessage` / `onShareTimeline`。
- 设计变量集中在 `styles/tokens.scss`，由 `uni.scss` 注入每个 SFC 样式块；页面与组件样式只引用 `$pa-*` tokens，不写死色值（海报 canvas 除外，其色值与 tokens 手动对齐）。新增 `$pa-fs-note / $pa-fs-caption / $pa-watermark` 与 `$pa-shadow-card / $pa-shadow-vermilion-sm / $pa-shadow-vermilion-card / $pa-shadow-bar` 等 tokens，卡片投影统一使用 `$pa-shadow-card`。
- 纸纹 `static/images/paper-grain.png` 由 `.pa-page`、吸顶 `PaperNav`、固定确认栏与海报预览复用同一纹理。
- 交互与无障碍：可点元素热区 ≥88rpx（文字按钮、抽屉关闭、摘要右侧、陀螺仪开关、展开全文等）；状态不单独依赖颜色（票根「已选」印签、空槽虚线、批注色条 + 小印 + 标签）；所有 `uni.vibrateShort`、陀螺仪、相册、剪贴板等平台能力均带 `try/catch` 或 `fail` 回调兜底；减弱动效通过 `@media (prefers-reduced-motion: reduce)` 统一降级。
- 海报同构：`pages/summary/summary.vue` 的 DOM 预览在 750×1125rpx 坐标系内绝对定位（数值与 `services/poster.js` 的 canvas 绘制坐标一一对应），外层以 `scale(686/750)` 缩入 1029rpx 高的预览框；canvas 离屏按 750×1125 绘制并以 2×（1500×2250）导出。`pages/epilogue/epilogue.vue` 使用同一模式：信纸 DOM 预览 + `services/epilogue-poster.js` 离屏画布（`epilogueCanvas`）导出 1500×2250 回信海报。
- 扩展页约定：`map / library / folio / figures / chronology / epilogue` 均为栈页（不占 Tab），统一使用 `.pa-page` 根类与 `PaperNav`；复习与统计类数据（地点、词条、人物、年表、出处）集中在 `data/` 纯数据模块，新增内容只需追加数据并补 `tests/verify.mjs` 断言；页面状态统一经 `store/journey.js` 写入 `journey_state` v4。
