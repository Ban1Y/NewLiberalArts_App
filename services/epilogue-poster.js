/**
 * 师傅的回信 · 第二张海报（750 × 1125，导出 2×）
 * 与 services/poster.js 使用同一套 CanvasContext API 与纸本版式。
 */
export const EPILOGUE_WIDTH = 750
export const EPILOGUE_HEIGHT = 1125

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
  watermark: '#E6DAC3'
}

function charWidth(ch, size) {
  if (/[\u4e00-\u9fa5]/.test(ch)) return size
  if (ch === ' ') return size * 0.32
  if (/[A-Z]/.test(ch)) return size * 0.68
  if (/[a-z0-9]/.test(ch)) return size * 0.56
  return size * 0.5
}

function wrapLines(text, size, maxWidth) {
  const lines = []
  let line = ''
  let width = 0
  for (const ch of String(text || '')) {
    const cw = charWidth(ch, size)
    if (width + cw > maxWidth && line) {
      lines.push(line)
      line = ch
      width = cw
    } else {
      line += ch
      width += cw
    }
  }
  if (line) lines.push(line)
  return lines
}

function boldText(ctx, text, x, y) {
  ctx.fillText(text, x, y)
  ctx.fillText(text, x + 0.7, y)
}

function drawPaperGrain(ctx, W, H) {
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

export function drawEpiloguePoster(ctx, payload = {}, W = EPILOGUE_WIDTH, H = EPILOGUE_HEIGHT) {
  const title = payload.title || '给学徒的一封信'
  const salutation = payload.salutation || '孩子：'
  const paragraphs = Array.isArray(payload.paragraphs) ? payload.paragraphs : []
  const signoff = payload.signoff || '工坊主 · 写于佛罗伦萨的灯下'
  const dateText = payload.dateText || ''
  const sealChar = payload.sealChar || '师'

  ctx.setFillStyle(COLORS.paper)
  ctx.fillRect(0, 0, W, H)
  drawPaperGrain(ctx, W, H)

  ctx.setStrokeStyle(COLORS.ink)
  ctx.setLineWidth(2)
  ctx.strokeRect(28, 28, W - 56, H - 56)
  ctx.setStrokeStyle(COLORS.lineStrong)
  ctx.setLineWidth(1)
  ctx.strokeRect(40, 40, W - 80, H - 80)

  ctx.setTextAlign('left')
  ctx.setFillStyle(COLORS.ink3)
  ctx.setFontSize(15)
  ctx.fillText('L E T T E R   ·   F R O M   T H E   M A S T E R', 64, 96)
  ctx.setFillStyle(COLORS.vermilionDeep)
  ctx.fillText('EPILOGUE', W - 64 - 64, 96)

  ctx.setFillStyle(COLORS.ink)
  ctx.setFontSize(42)
  boldText(ctx, title, 64, 168)
  ctx.setFillStyle(COLORS.vermilion)
  ctx.fillRect(64, 184, 48, 4)

  ctx.setTextAlign('right')
  ctx.setFillStyle(COLORS.watermark)
  ctx.setFontSize(120)
  boldText(ctx, '1504', W - 58, 720)
  ctx.setTextAlign('left')

  ctx.setFillStyle(COLORS.ink)
  ctx.setFontSize(24)
  boldText(ctx, salutation, 64, 240)

  ctx.setFillStyle(COLORS.ink)
  ctx.setFontSize(21)
  const maxWidth = W - 128
  let y = 288
  let stopped = false
  for (const para of paragraphs) {
    const lines = wrapLines(para, 21, maxWidth)
    for (const line of lines) {
      if (y > 900) {
        stopped = true
        break
      }
      ctx.fillText(line, 64, y)
      y += 36
    }
    if (stopped) break
    y += 14
  }

  ctx.setStrokeStyle(COLORS.lineStrong)
  ctx.setLineWidth(1)
  ctx.beginPath()
  ctx.moveTo(64, 956)
  ctx.lineTo(W - 64, 956)
  ctx.stroke()

  ctx.setFillStyle(COLORS.ink)
  ctx.setFontSize(22)
  boldText(ctx, signoff, 64, 1004)
  if (dateText) {
    ctx.setFillStyle(COLORS.ink2)
    ctx.setFontSize(15)
    ctx.fillText(dateText, 64, 1036)
  }

  drawSeal(ctx, W - 106, 1004, 36, sealChar, COLORS.vermilion, COLORS.card, 28)
}

export function renderEpiloguePoster(canvasId, componentInstance, payload) {
  return new Promise((resolve, reject) => {
    try {
      const ctx = uni.createCanvasContext(canvasId, componentInstance)
      drawEpiloguePoster(ctx, payload)
      ctx.draw(false, () => {
        setTimeout(() => {
          uni.canvasToTempFilePath(
            {
              canvasId,
              x: 0,
              y: 0,
              width: EPILOGUE_WIDTH,
              height: EPILOGUE_HEIGHT,
              destWidth: EPILOGUE_WIDTH * 2,
              destHeight: EPILOGUE_HEIGHT * 2,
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
