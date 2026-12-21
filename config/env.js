/**
 * 全局环境配置
 * 资源基址、AI 与云服务开关统一收口，便于跨专业协作与无依赖降级。
 */
export default {
  APP_NAME: '《西方文明史》数字研学系统',
  APP_VERSION: '2.0.0',

  // 云端资源基准地址（由网安专业维护，仅作为非关键资源的增强来源）
  ASSET_URL_BASE: 'https://coresg-normal.trae.ai/api/ide/v1/renaissance/',

  // 工坊模式：panorama（自研拖拽 / 陀螺仪全景）| static（静态图 + 卡片列表）
  VR_MODE: 'panorama',

  // 智能专业接口：关闭时页面不渲染任何 AI 占位区域
  AI_ENABLED: false,
  AI_PROVIDER: 'mock', // mock | remote
  AI_ENDPOINT: '',
  AI_TIMEOUT: 6000,

  // 云同步预留开关（第三阶段）
  CLOUD_ENABLED: false,

  // 进入历史复盘所需的最少暗门数
  MIN_DOORS_FOR_REVIEW: 2
}
