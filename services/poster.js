/**
 * 结业手记海报绘制（750 × 1125，Paper Almanac 纸本图录风格）
 * 使用 uni-app 通用 CanvasContext（canvas-id），兼容小程序与 H5。
 * 入参结构与旧版保持一致：{ achievement, dimensions, trajectory, dateText, yearText }
 */
const COLORS = {
  paper: '#F3ECDF',
  card: '#FBF7ED',
  ink: '#1D1915',
  ink2: '#5A5044',
  ink3: '#8A7F70',
  line: '#D9CDB8',
  lineStrong: '#B9AA90',
  vermilion: '#B23A26',
  vermilionDeep: '#8E2C1B',
  ochre: '#C79A45',
  watermark: '#E6DAC3'
}

export const POSTER_WIDTH = 750
export const POSTER_HEIGHT = 1125

function charWidth(ch, size) {
  if (/[\u4e00-\u9fa5]/.test(ch)) return size
  if (ch === ' ') return size * 0.32
  if (ch === '·' || ch === '“' || ch === '”' || ch === '‘' || ch === '’') return size * 0.6
  if (/[A-Z]/.test(ch)) return size * 0.68
  if (/[a-z0-9]/.test(ch)) return size * 0.56
  return size * 0.5
}

function textWidth(text, size) {
  let width = 0
  for (const ch of String(text)) width += charWidth(ch, size)
  return width
}

function wrapLines(text, size, maxWidth, maxLines) {
  const lines = []
  let line = ''
  let width = 0
  for (const ch of String(text)) {
    const cw = charWidth(ch, size)
    if (width + cw > maxWidth) {
      lines.push(line)
      line = ch
      width = cw
      if (maxLines && lines.length >= maxLines) return lines
    } else {
      line += ch
      width += cw
    }
  }
  if (line && (!maxLines || lines.length < maxLines)) lines.push(line)
  return lines
}

function drawLine(ctx, x1, y1, x2, y2, color, width) {
  ctx.setStrokeStyle(color)
  ctx.setLineWidth(width || 1)
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

function drawDashedLine(ctx, x1, y1, x2, y2, color, width, dash, gap) {
  const d = dash || 6
  const g = gap || 5
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.sqrt(dx * dx + dy * dy)
  if (!len) return
  const ux = dx / len
  const uy = dy / len
  ctx.setStrokeStyle(color)
  ctx.setLineWidth(width || 1)
  let pos = 0
  while (pos < len) {
    const end = Math.min(pos + d, len)
    ctx.beginPath()
    ctx.moveTo(x1 + ux * pos, y1 + uy * pos)
    ctx.lineTo(x1 + ux * end, y1 + uy * end)
    ctx.stroke()
    pos += d + g
  }
}

function boldText(ctx, text, x, y) {
  // 通用 CanvasContext 没有字重参数：用 0.7px 重影近似加粗
  ctx.fillText(text, x, y)
  ctx.fillText(text, x + 0.7, y)
}

function drawSeal(ctx, cx, cy, r, char, fillColor, ringColor, fontSize) {
  ctx.setFillStyle(fillColor)
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.setStrokeStyle(ringColor)
  ctx.setLineWidth(1.5)
  ctx.beginPath()
  ctx.arc(cx, cy, r - 5, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setFillStyle(ringColor)
  ctx.setFontSize(fontSize)
  ctx.setTextAlign('center')
  boldText(ctx, char, cx, cy + fontSize * 0.36)
  ctx.setTextAlign('left')
}

function drawPaperGrain(ctx, W, H) {
  // 简单 LCG，保证每次导出纹理一致
  let seed = 1504
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }
  for (let i = 0; i < 260; i++) {
    const x = Math.floor(rand() * W)
    const y = Math.floor(rand() * H)
    const size = rand() > 0.7 ? 2 : 1
    ctx.setFillStyle(rand() > 0.5 ? 'rgba(29,25,21,0.045)' : 'rgba(255,255,255,0.10)')
    ctx.fillRect(x, y, size, size)
  }
}

export function drawPoster(ctx, payload = {}, W = POSTER_WIDTH, H = POSTER_HEIGHT) {
  const achievement = payload.achievement || {}
  const dimensions = payload.dimensions || []
  const trajectory = payload.trajectory || []
  const dateText = payload.dateText || ''
  const yearText = payload.yearText || String(new Date().getFullYear())

  // 纸底 + 纹理
  ctx.setFillStyle(COLORS.paper)
  ctx.fillRect(0, 0, W, H)
  drawPaperGrain(ctx, W, H)

  // 双线图录边框
  ctx.setStrokeStyle(COLORS.ink)
  ctx.setLineWidth(2)
  ctx.strokeRect(28, 28, W - 56, H - 56)
  ctx.setStrokeStyle(COLORS.lineStrong)
  ctx.setLineWidth(1)
  ctx.strokeRect(40, 40, W - 80, H - 80)

  // 顶部眉题
  ctx.setTextAlign('left')
  ctx.setFillStyle(COLORS.ink3)
  ctx.setFontSize(16)
  ctx.fillText('P A P E R   A L M A N A C', 64, 94)
  ctx.setTextAlign('right')
  ctx.setFillStyle(COLORS.vermilionDeep)
  ctx.setFontSize(16)
  ctx.fillText('PL. 01', W - 64, 94)
  ctx.setTextAlign('left')

  // 标题
  ctx.setFillStyle(COLORS.ink)
  ctx.setFontSize(54)
  boldText(ctx, '结 业 手 记', 62, 166)
  ctx.setStrokeStyle(COLORS.vermilion)
  ctx.setLineWidth(2)
  ctx.strokeRect(64, 180, 48, 4)
  ctx.setFillStyle(COLORS.vermilion)
  ctx.fillRect(64, 180, 48, 4)

  // 身份标题
  const title = achievement.title || '文艺复兴·初级学徒'
  let titleSize = 28
  const maxTitleWidth = W - 64 - 64 - 94
  while (textWidth(title, titleSize) > maxTitleWidth && titleSize > 17) titleSize -= 1
  ctx.setFillStyle(COLORS.ink)
  ctx.setFontSize(titleSize)
  boldText(ctx, title, 64, 228)
  ctx.setFillStyle(COLORS.ink2)
  ctx.setFontSize(17)
  ctx.fillText(dateText, 64, 258)

  drawDashedLine(ctx, 64, 280, W - 64, 280, COLORS.lineStrong, 1, 6, 5)

  // 背景大年份水印
  ctx.setTextAlign('right')
  ctx.setFillStyle(COLORS.watermark)
  ctx.setFontSize(150)
  boldText(ctx, yearText, W - 58, 470)
  ctx.setTextAlign('left')

  // 学徒侧写
  ctx.setFillStyle(COLORS.ink3)
  ctx.setFontSize(16)
  ctx.fillText('学 徒 侧 写', 64, 320)
  const cellW = (W - 128) / 2
  dimensions.slice(0, 4).forEach((item, index) => {
    const col = index % 2
    const row = Math.floor(index / 2)
    const x = 64 + col * cellW
    const y = 350 + row * 82
    ctx.setFillStyle(COLORS.ink3)
    ctx.setFontSize(15)
    ctx.fillText(item.label || '', x, y)
    ctx.setFillStyle(COLORS.ink)
    ctx.setFontSize(30)
    boldText(ctx, item.value || '探索中', x, y + 38)
    drawDashedLine(ctx, x, y + 54, x + cellW - 26, y + 54, COLORS.line, 1, 4, 4)
  })

  // 徽章
  ctx.setFillStyle(COLORS.ink3)
  ctx.setFontSize(16)
  ctx.fillText('徽 章', 64, 530)
  const badges = achievement.badges || []
  if (badges.length) {
    const slotW = 112
    const gap = 12
    badges.slice(0, 5).forEach((badge, i) => {
      const cx = 64 + slotW / 2 + i * (slotW + gap)
      const cy = 596
      drawSeal(ctx, cx, cy, 30, badge.sealChar || '印', COLORS.vermilion, COLORS.card, 25)
      ctx.setFillStyle(COLORS.ink2)
      ctx.setFontSize(15)
      ctx.setTextAlign('center')
      const name = badge.name || ''
      const show = textWidth(name, 15) > slotW ? name.slice(0, 5) : name
      ctx.fillText(show, cx, cy + 52)
      ctx.setTextAlign('left')
    })
  } else {
    ctx.setFillStyle(COLORS.ink3)
    ctx.setFontSize(18)
    ctx.fillText('尚未获得徽章', 64, 606)
  }

  // 抉择轨迹
  ctx.setFillStyle(COLORS.ink3)
  ctx.setFontSize(16)
  ctx.fillText('抉 择 轨 迹', 64, 698)
  if (!trajectory.length) {
    ctx.setFillStyle(COLORS.ink3)
    ctx.setFontSize(18)
    ctx.fillText('尚未留下历史抉择', 64, 748)
  } else {
    trajectory.slice(0, 4).forEach((item, index) => {
      const baseY = 742 + index * 42
      ctx.setFillStyle(COLORS.ink3)
      ctx.setFontSize(15)
      ctx.fillText(`${item.doorId || ''} · ${item.eraYear || ''}`.trim(), 64, baseY)
      ctx.setFillStyle(COLORS.ink)
      ctx.setFontSize(20)
      boldText(ctx, item.doorTitle || '', 122, baseY + 1)
      ctx.setTextAlign('right')
      ctx.setFillStyle(COLORS.vermilionDeep)
      ctx.setFontSize(20)
      boldText(ctx, item.decisionLabel || '', W - 64, baseY + 1)
      ctx.setTextAlign('left')
      drawDashedLine(ctx, 64, baseY + 16, W - 64, baseY + 16, COLORS.line, 1, 4, 4)
    })
  }

  // 结语
  ctx.setFillStyle(COLORS.vermilionDeep)
  ctx.fillRect(64, 922, 5, 78)
  ctx.setFillStyle(COLORS.ink2)
  ctx.setFontSize(19)
  const quoteLines = wrapLines(`“ ${achievement.quote || ''} ”`, 19, W - 64 - 88 - 16, 2)
  quoteLines.forEach((line, idx) => {
    ctx.fillText(line, 88, 948 + idx * 29)
  })

  // 页脚
  drawLine(ctx, 64, 1028, W - 64, 1028, COLORS.lineStrong, 1)
  ctx.setFillStyle(COLORS.ink3)
  ctx.setFontSize(14)
  ctx.fillText('F L O R E N C E   ·   D I G I T A L   S T U D Y', 64, 1060)
  ctx.setFontSize(13)
  ctx.fillText('Western Civilization Digital Study System', 64, 1080)

  // 右下角手记印
  drawSeal(ctx, W - 102, 1056, 32, '记', COLORS.vermilion, COLORS.card, 26)
}

/** 渲染并导出海报临时文件路径 */
export function renderPoster(canvasId, componentInstance, payload) {
  return new Promise((resolve, reject) => {
    try {
      const ctx = uni.createCanvasContext(canvasId, componentInstance)
      drawPoster(ctx, payload)
      ctx.draw(false, () => {
        setTimeout(() => {
          uni.canvasToTempFilePath(
            {
              canvasId,
              x: 0,
              y: 0,
              width: POSTER_WIDTH,
              height: POSTER_HEIGHT,
              destWidth: POSTER_WIDTH * 2,
              destHeight: POSTER_HEIGHT * 2,
              fileType: 'jpg',
              quality: 0.92,
              success: (res) => resolve(res.tempFilePath),
              fail: (err) => reject(err)
            },
            componentInstance
          )
        }, 120)
      })
    } catch (e) {
      reject(e)
    }
  })
}
