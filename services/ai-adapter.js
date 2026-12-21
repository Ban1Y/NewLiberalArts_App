/**
 * 智能专业接口适配器
 * 页面只调用 available() / getAdvice()；未启用或失败时返回空文本，页面不渲染 AI 区块。
 * 接口契约：
 *   getAdvice({ doorId, optionValue, tendency }) =>
 *     Promise<{ text: string, provider: 'mock'|'remote'|'none', latencyMs: number }>
 */
import env from '../config/env.js'
import { getDoorById } from '../data/doors.js'

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const aiAdapter = {
  available() {
    if (!env.AI_ENABLED) return false
    if (env.AI_PROVIDER === 'mock') return true
    return !!env.AI_ENDPOINT
  },

  provider() {
    return this.available() ? env.AI_PROVIDER : 'none'
  },

  async getAdvice(context = {}) {
    const start = Date.now()
    if (!this.available()) {
      return { text: '', provider: 'none', latencyMs: 0 }
    }

    if (env.AI_PROVIDER !== 'remote' || !env.AI_ENDPOINT) {
      const door = getDoorById(context.doorId)
      await wait(280)
      return {
        text: door && door.aiHint ? door.aiHint : '先倾听你内心真正看重的东西，再做决定。',
        provider: 'mock',
        latencyMs: Date.now() - start
      }
    }

    return new Promise((resolve) => {
      let settled = false
      const finish = (text, provider) => {
        if (settled) return
        settled = true
        resolve({ text: text || '', provider, latencyMs: Date.now() - start })
      }
      try {
        uni.request({
          url: env.AI_ENDPOINT,
          method: 'POST',
          timeout: env.AI_TIMEOUT,
          header: { 'content-type': 'application/json' },
          data: {
            doorId: context.doorId || '',
            optionValue: context.optionValue || '',
            tendency: context.tendency || {}
          },
          success: (res) => {
            const body = res && res.data
            let text = ''
            if (typeof body === 'string') text = body
            else if (body && typeof body === 'object') text = body.text || (body.data && body.data.text) || ''
            finish(text, text ? 'remote' : 'none')
          },
          fail: () => finish('', 'none')
        })
      } catch (e) {
        finish('', 'none')
      }
      // 双重保险：即便 request 未回调也不阻塞页面
      setTimeout(() => finish('', 'none'), env.AI_TIMEOUT + 600)
    })
  }
}
