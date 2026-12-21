# 视觉与交互规范基线（Paper Almanac · 纸本图录）

> 适用范围：`pages/` 全部页面、`components/` 全部组件、`App.vue` 与 `services/poster.js`。
> 取值以 `styles/tokens.scss` 为唯一来源；`uni.scss` 只负责注入，不新增业务变量。

## 1. 方向定义

把整个应用做成一本 1504 年的佛罗伦萨纸本图录：

- **纸**是底：暖纸色页面、比纸更亮的卡片、纸纹平铺、下沉区块用深一号的纸色。
- **墨**是字：墨色正文、宋体标题、衬线数字（大年份、页码、编号）；不使用彩色渐变与玻璃拟态。
- **朱砂**只做印与点：印章、大年份、主按钮底（深朱砂）、选中描边、关键数字；一屏内朱砂面积不超过约 5%。
- **普鲁士蓝**做批注与链接：页边批注、档案摘要、锁定信息。
- **硬边**替代圆润：2rpx 描边、6–16rpx 小圆角、`3rpx 3rpx 0` 或 `6rpx 6rpx 0` 的硬投影，按压时位移 3rpx 并收起投影（“盖到纸上”的手感）。
- **图录语言**：眉题用大写 + 字距（`ARCHIVES · 卡片目录`）、图版编号（`FIG. 01` / `PL. 01`）、票根撕线、书签式底栏。

禁止：黑底、金色渐变、玻璃模糊卡片、emoji 当作图标、系统色（success 绿 / warning 黄）标签、渐变光斑。

## 2. 色彩 Tokens（`styles/tokens.scss`）

| Token | 色值 | 用途 |
| --- | --- | --- |
| `$pa-paper` | `#F3ECDF` | 页面底色（暖纸） |
| `$pa-paper-deep` | `#E9DFCC` | 下沉区块 / 空卡槽 / 插画底 |
| `$pa-card` | `#FBF7ED` | 卡片、票面、抽屉表面、深底文字 |
| `$pa-ink` | `#1D1915` | 主文字 / 重要描边 / 深色面（选中筛选片） |
| `$pa-ink-2` | `#5A5044` | 次级正文（长段正文、解读、引语） |
| `$pa-ink-3` | `#8A7F70` | 眉题 / 页码 / 占位（仅 ≥22rpx，不用于长段正文） |
| `$pa-line` | `#D9CDB8` | 常规描边 / 分隔线 |
| `$pa-line-strong` | `#B9AA90` | 强调描边 / 票根撕线 / 虚线空槽 |
| `$pa-vermilion` | `#B23A26` | 品牌主色：印章、大年份、编号红、图标选中 |
| `$pa-vermilion-deep` | `#8E2C1B` | 主按钮底、按压态、朱砂小字、抉择值 |
| `$pa-vermilion-soft` | `#F7E5DF` | “转念”批注浅底 |
| `$pa-prussian` | `#23425C` | 批注 / 链接 / 锁定信息 / 档案摘要标题 |
| `$pa-prussian-soft` | `#E3EAF0` | 信息 / 锁定浅底 |
| `$pa-ochre` | `#C79A45` | 高光 / 特别态色条与描边（不用于小字） |
| `$pa-ochre-text` | `#7C5A1C` | 赭金小字（“克制”标签） |
| `$pa-ochre-soft` | `#F4E8D2` | “克制”批注浅底 |
| `$pa-sage` | `#4F6F5D` | 一致 / 完成 / 已落印（“如一”标签、已落印状态字） |
| `$pa-sage-soft` | `#E4ECE5` | “如一”批注浅底 |
| `$pa-cream` | `#FBF7ED` | 深底上的文字（主按钮、印章反白） |
| `$pa-watermark` | `#E6DAC3` | 卡片 / 海报大年份水印（身份卡、回望、结业海报） |
| `$pa-scrim` | `rgba(29,25,21,0.42)` | 抽屉遮罩；海报预览浮层可加深到 `rgba(29,25,21,0.78)` |

语义对照（用于批注条与状态）：

| 语义 | 色条 | 浅底 | 文案标签 | 小印 |
| --- | --- | --- | --- | --- |
| 一致（consistent / success） | `$pa-sage` | `$pa-sage-soft` | 如一 | 如 |
| 转折（shift / warning / info） | `$pa-vermilion` | `$pa-vermilion-soft` | 转念 | 转 |
| 特殊（special） | `$pa-ochre` | `$pa-ochre-soft` | 克制 | 克 |

规则：

- 页面与组件只引用 `$pa-*`；`tests/verify.mjs` 会扫描 `<style>` 中的裸 hex 色值。透明阴影/遮罩允许 `rgba(29,25,21,x)`（墨色投影）与少量语义 `rgba`（如 `rgba(79,111,93,0.12)` 浅底）。
- `$pa-ink-3` 只用于眉题、页码、占位等辅助信息，最小 22rpx；正文不用。
- 朱砂不铺大面积背景卡；深底主按钮仅用于主行动，一屏一个。
- 海报 canvas 取色与 tokens 手动对齐（`services/poster.js` 顶部 `COLORS`）。

## 3. 字体与字阶

| 用途 | 字体栈 token | 说明 |
| --- | --- | --- |
| 标题 / 大年份 / 印章 / 数值 | `$pa-font-display` | `"Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", "SimSun", serif`；`@include pa-serif` 统一字重 600、字距 0.02em |
| 正文 / 按钮 / 标签 | `$pa-font-ui` | 系统无衬线（PingFang / HarmonyOS Sans / 微软雅黑） |
| 眉题 / 编号 / 西文小字 | `$pa-font-num` | `"DIN Alternate", "Helvetica Neue", Arial, sans-serif`；`@include pa-eyebrow` 统一 22rpx、字距 0.16em、`$pa-ink-3` |

字阶（750rpx 设计稿，页面内不得超出此表）：

| Token | 字号 | 典型用途 |
| --- | --- | --- |
| `$pa-fs-giant` | 160rpx | 回望大数字（`4 / 4`）、档案抽屉大年份（128rpx）、海报水印 |
| `$pa-fs-h1` | 56rpx | 城事标题、回望主句 |
| `$pa-fs-h2` | 44rpx | 城 / 手记 / 我的 页头标题 |
| `$pa-fs-h3` | 34rpx | 区块标题（SectionHeader）、卡片主标题（32–36rpx） |
| `$pa-fs-card` / `$pa-fs-body` | 30rpx | 卡片标题、正文 |
| `$pa-fs-note` | 28rpx | 批注正文、解读、抽屉说明 |
| `$pa-fs-small` | 26rpx | 说明、票根描述、解读 |
| `$pa-fs-caption` | 24rpx | 辅助注释、卡片副文、说明条 |
| `$pa-fs-micro` | 22rpx | 眉题、编号、标签（最小字号，仅海报缩放坐标系例外） |
| `$pa-fs-btn` | 30rpx | 按钮文字（字重 600、字距 0.04em） |

## 4. 栅格、间距、形状与质感

- 页面左右内边距 `$pa-page-x: 32rpx`；内容最大宽度 750rpx 等比。
- 间距阶梯：`8 / 12 / 16 / 24 / 32 / 48 / 64rpx`（`$pa-sp-1..7`）；区块间距 44–52rpx。
- 圆角：标签 6rpx、档案卡 12rpx、按钮 12rpx、卡片 16rpx、底部抽屉顶部 28rpx。
- 描边：`$pa-border`（线）、`$pa-border-ink`（墨线，主卡 / 图版）、`$pa-border-vermilion`。
- 投影（硬边，无模糊）：`$pa-shadow-offset`（6rpx 6rpx 0 墨 12%）、`$pa-shadow-offset-sm`（3rpx 3rpx）、`$pa-shadow-card`（4rpx 4rpx 0 墨 8%，常规卡片统一用此档）、`$pa-shadow-offset-vermilion`（6rpx 6rpx 0 深朱砂 22%）、`$pa-shadow-vermilion-sm` / `$pa-shadow-vermilion-card`（选中态 / 计数章）、`$pa-shadow-press`（按压态 2rpx 2rpx）、`$pa-shadow-bar`（固定底栏上投）。
- 按压：`@include pa-press`（translate(3rpx,3rpx) + 收投影），过渡 120–140ms；仅用于可点卡片与按钮。
- 纸纹：页面 `.pa-page` 铺 `/static/images/paper-grain.png`（128×128 透明纸纹，`background-size: 128px`）；海报预览同样铺纸纹。
- 虚线：`$pa-hairline` / `.pa-rule-dashed` 用于分栏与时间线；票根与抽屉顶部撕线用 45° 斜纹或虚线。

## 5. 标志性元素

| 元素 | 组件 / 类 | 规范 |
| --- | --- | --- |
| 印章 | `Seal.vue` | 圆形、外圈 3rpx + 内圈 2rpx、字为宋体 42% 尺寸；`state='earned'` 为朱砂/墨/鼠尾草/赭金，`state='ghost'` 为虚线空印，字显示「印」；`animate` 时 320ms `sealIn` 落印（3.7→1 倍 + 淡入），减弱动效关闭 |
| 按钮 | `PaperButton.vue` | 主按钮：深朱砂底 + 奶油字 + 硬投影；次按钮：纸卡底 + 墨线；文字按钮：下划线（热区 ≥88rpx）；最小高度 92rpx；loading 时显示三枚「落墨」墨点动效（减弱动效关闭）；禁用为 10% 墨底 + `$pa-ink-3` 字，不用透明 opacity；点击带轻震动（容错） |
| 票根 | `Ticket.vue` | 左右半圆缺口、虚线撕口、甲乙丙丁序号「票根存根」；选中态整票转深朱砂底奶油字，并盖「已选」小印签（状态不单独依赖颜色）；最小高度 112rpx |
| 眉题与编号 | `.pa-eyebrow` / `SectionHeader` | 全大写西文 + 中文副题（`ARCHIVES · 卡片目录`）；图录编号 `FIG. 01..04`、`PL. 01` 用 `$pa-font-num`；章节页头 104rpx，栈页 `PaperNav` 88rpx 且滚动吸顶 |
| 批注条 | `TiltNote.vue` / 回望 `.mark` | 左侧 6rpx 色条 + 对应语义浅底（普鲁士 / 朱砂 / 鼠尾草 / 赭金）+ 2rpx 描边 + 4rpx 硬投影；页边批注默认 `tilt=-1°`；标签用 22rpx，正文 28rpx；回望批注卡左侧另有 6rpx 语义色条 |
| 底部抽屉 | `BottomSheet.vue` | 顶部撕边 10rpx、标题（34rpx）+ 右上关闭（热区 88rpx，整行 ≥ 88rpx）；`max-height: 84vh`，内部 `scroll-view`；`z-index: 1200`（高于 TabBar）；遮罩 `$pa-scrim` |
| 顶栏 | `PaperNav.vue` | 状态栏高度 + 88rpx 行，纸色纸纹底 + 底部细线，滚动吸顶；返回箭头热区 88rpx；居中可放 `eyebrow` + `title` 或自定义插槽；`back=false` 时不占位 |
| 图版 | 序幕 / 城事 / 暗门主图 | 墨线外框 + 内嵌 2rpx 浅色细框（双框装裱）+ 左上 `PL. / FIG.` 编号签；图注条 / 图版说明；加载失败走 `.plate-fallback` |
| 固定确认栏 | 暗门 / 城事底部 | 纸色 + 纸纹底、顶部 2rpx 墨线与撕线装饰、`$pa-shadow-bar`；选项切换出现；安全区适配 |
| 时间线 | 手记 `.timeline` | 左侧朱砂圆点 + 虚线连接，右侧日期眉题 / 宋体标题 / 印章 + 抉择值 + 箭头 |
| 空态 | `EmptyState.vue` | 纸页 + 虚线 + 空白印 CSS 插画 + 一句叙事标题 + 说明 + 一个描边按钮；不使用「暂无数据」 |
| 图版占位 | `.plate-fallback` | 图片加载失败显示 `$pa-paper-deep` 底 + 大年份/大序数 + 小标签，不出现破图 |

## 6. 动效

| 场景 | 时长 / 曲线 | 说明 |
| --- | --- | --- |
| 栈页进入 | 260ms `ease-out`，上移 24rpx + 淡入（`.pa-enter`） | `.pa-delay-1..4` 60ms 阶梯；不使用自动轮播 |
| 选段卡片 | 340ms 淡入上移，60ms/条错峰（回望） | 减弱动效关闭 |
| 落印 | 320ms `cubic-bezier(0.2,0.9,0.3,1.15)` 缩放 + 淡入 | `Seal.animate` |
| 回响卡揭示 | 380ms `ease-out`（`.echo--fresh`） | 暗门首次落印后 |
| 抽屉 / 遮罩 | 280ms 上滑 / 260ms 淡入 | 减弱动效改为 120ms 淡入 |
| 按压 | 120–140ms | 位移 3rpx + 收投影 |
| 热点呼吸环 | 2.4s 循环 | 仅未落印且已解锁的暗门热点；减弱动效关闭 |

统一遵守 `@media (prefers-reduced-motion: reduce)`：位移、缩放、翻牌动画全部改为无位移或 120ms 淡入。

## 7. 组件规范

- **所有可点元素**热区 ≥ 88rpx × 88rpx（返回、抽屉关闭、票根整行、图标热点）；主行动按钮 ≥ 92rpx。
- **卡片**默认 `$pa-card` 底 + `$pa-border` + 16rpx 圆角 + 4rpx 硬投影；主卡可用墨线；嵌套卡（抽屉内档案）不再叠加投影。
- **状态不靠颜色单独表达**：已落印用“印章 + 已落印 · 协商者”，空槽用“虚线 + 未解锁 / 尚未落印”，批注条用“色条 + 小印 + 标签（如一 / 转念 / 克制）”。
- **表单与选择**：不使用 radio 圆点；所有二选一 / 四选一以票根（Ticket）呈现，选中后再由底部固定栏确认；暗门落印需 BottomSheet 二次确认。
- **全景**：`PanoramaView.vue` 视口 520rpx，支持拖拽与底部圆点指示；热点 88rpx，已落印=朱砂印字，已解锁未落印=虚线印 + 呼吸环，未解锁=普鲁士锁标 + 名称；`VR_MODE !== 'panorama'` 或图片失败时降级为静态图 + 4 行暗门条，入口不丢失。
- **长文本**：暗门场景超过 78 字时默认 4 行截断，提供「展开全文 / 收起」。

## 8. 无障碍与适配

- 文本对比：`$pa-ink` / `$pa-ink-2` 用于正文与说明，满足纸底上的可读对比；`$pa-ink-3` 仅用于 ≥22rpx 的辅助信息；`$pa-vermilion-deep` 用于小字强调（避免 `$pa-vermilion` 小字）。
- 触感反馈（`uni.vibrateShort`）与设备能力全部 `try/catch` / `fail` 兜底，失败不阻塞流程。
- 安全区：固定底栏、抽屉底部使用 `env(safe-area-inset-bottom)`；页面底部预留 64–80rpx。
- 适配基准 390×844（已自动化走查无横向溢出），同时按 rpx 等比适配 375×812；Tab 页底部为原生 TabBar 预留高度。
- 长按/右键保存仅用于 H5 预览图；小程序端走 `saveImageToPhotosAlbum` 授权流程，拒绝后引导 `openSetting`。

## 9. 资源规范

| 资源 | 路径 | 规格 |
| --- | --- | --- |
| 序幕图版 | `static/images/onboarding.jpg` | 约 1100px 宽，双色纸本插画，≤ 200KB |
| 城页全景 | `static/images/workshop-paper.jpg` | 约 1400px 宽，双色处理，≤ 220KB |
| 城事 / 暗门图版 | `static/images/encounter-*.jpg`、`door-a..d.jpg` | 1100px 宽，≤ 200KB；缺图走 `.plate-fallback` |
| 纸纹 | `static/images/paper-grain.png` | 128×128 透明 PNG，平铺用 |
| Tab 图标 | `static/tabbar/*.png` | 81×81 PNG；常态 `#8A7F70`，选中 `#B23A26` |

- 当前插画为脚本生成的占位图（双色版画 + 颗粒滤网），后续替换为成稿时保持路径与 1100/1400 宽度即可，无需改页面。
- 全部关键资源本地化，断网不影响流程；`ASSET_URL_BASE` 仅作增强来源。
- 不引入图表库与外部字体 CDN；如需数据可视化用内联 CSS / SVG。
- 海报：DOM 预览与 `services/poster.js`（750×1125，导出 2× 高分 JPG）保持同构版式（眉题 / 标题 / 侧写 / 徽章 / 轨迹 / 结语 / 页脚印记）。DOM 预览在 750×1125rpx 坐标系内绝对定位排版，再整体 `scale(686/750)` 缩入内容宽度（预览框高 1029rpx），与 canvas 坐标一一对应；海报内小字号属于缩放坐标系，不受页面 22rpx 最小字号约束。

## 10. 自检清单（提交前）

- [ ] 只使用 `$pa-*` tokens；`grep '\$rn-'` 无结果；`<style>` 中无裸 hex。
- [ ] 新页面有 `.pa-page` 根类；标题走 `@include pa-serif`；眉题走 `@include pa-eyebrow`。
- [ ] 新组件有 `prefers-reduced-motion` 降级；可点热区 ≥ 88rpx。
- [ ] 空态、加载失败、禁用态、二次确认均已设计。
- [ ] `node tests/verify.mjs` 通过；`pages.json` 注册路径与文件一致。
