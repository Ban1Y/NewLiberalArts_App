# 《西方文明史》全局视觉样式指引 (Style Guide)

> **设计准则**：本项目采用 **"Classical Renaissance Noir" (古典文艺复兴之暗)** 视觉体系，旨在结合历史的厚重感与现代高奢大片的沉浸式交互体验。

## 1. 核心配色准则 (Color Palette)

基于 `products.csv` (Luxury Premium) 与 `styles.csv` (Dark Mode) 自主推导。

| 角色 | 色值 | 作用描述 |
| :--- | :--- | :--- |
| **页面主底色** | `#0A0A0B` | **全局强制**：通过 `page { background: #0A0A0B !important; }` 覆盖，防御小程序原生黑边。 |
| **核心高亮/金** | `#D4AF37` | 用于品牌标题、关键按钮边框、激活状态反馈。代表文艺复兴的辉煌。 |
| **辅助深度/红** | `#5C1616` | 用于警告、历史抉择的冲突感、次要按钮的深色背景。 |
| **文本主色** | `#F5F1E8` | 羊皮纸白，用于正文与核心标题，降低高对比度带来的视觉疲劳。 |
| **文本次色** | `#8E8E93` | 石碑灰，用于辅助说明文字、禁用的状态。 |

## 2. 全景质感与边框规范 (Visual Texture)

### 2.1 玻璃拟态 (Glassmorphism)
容器与卡片应具备半透明悬浮感，模仿历史博物馆的展示橱窗：
- **背景**：`background: rgba(255, 255, 255, 0.05);`
- **模糊**：`backdrop-filter: blur(15px);`
- **边框**：`1px solid rgba(212, 175, 55, 0.2);` (金丝边框效果)

### 2.2 圆角与阴影
- **圆角 (Border Radius)**：`4px` (硬朗、专业) 或 `12px` (大幅卡片、现代感)。
- **阴影 (Box Shadow)**：`0 12px 40px rgba(0, 0, 0, 0.7);` 增强页面层级深度。

## 3. 排版与间距系统 (Typography & Spacing)

### 3.1 字体策略
- **标题 (Headings)**：优先使用衬线体 (Serif)，如 `Georgia` 或系统默认衬线，强调历史感。
- **正文 (Body)**：使用无衬线体 (Sans-serif)，如 `Inter` 或 `PingFang SC`，确保移动端易读性。
- **字间距**：标题类建议 `letter-spacing: 0.1em;` 以提升“高级感”。

### 3.2 布局间距
- **基准间距**：采用 `8px` 倍数系统 (8/16/24/32px)。
- **页面边距**：建议两侧留白 `20px`，确保内容呼吸感。

## 4. UX 交互回馈 (Interaction)

### 4.1 选择项 (<radio> / <checkbox>)
- **激活态**：背景色渐变为 `#D4AF37` 的 10% 透明度，边框高亮。
- **动效**：`transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);`
- **反馈**：点击时应伴随轻微的缩放效果 `transform: scale(0.98);`。

### 4.2 按钮反馈
- **Primary Button**：金底黑字，点击时产生金色光晕扩散效果 (Box Shadow Spread)。
