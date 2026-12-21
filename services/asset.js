/**
 * 资源解析：关键首屏资源走本地 static，其余才拼接云端基准地址。
 * 外部地址仅作为增强来源，页面必须对加载失败做降级。
 */
import env from '../config/env.js'

export const LOCAL_ASSETS = {
  workshop: '/static/images/workshop-paper.jpg',
  onboarding: '/static/images/onboarding.jpg',
  paperGrain: '/static/images/paper-grain.png'
}

export function resolveAsset(path) {
  if (!path) return ''
  if (/^(https?:)?\/\//.test(path) || path.indexOf('/static/') === 0) return path
  const base = env.ASSET_URL_BASE || ''
  if (!base) return path
  return base.replace(/\/?$/, '/') + String(path).replace(/^\//, '')
}
