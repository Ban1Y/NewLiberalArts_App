<script>
import env from './config/env.js'
import { loadState } from './services/storage.js'

/**
 * 《佛罗伦萨手记》—— 西方文明史数字研学
 * 视觉语言：Paper Almanac（纸本图录）
 */
export default {
  onLaunch: function () {
    // 启动时即触发一次读取，完成旧版本数据（v1/v2）到 v3 的自动迁移
    try {
      loadState()
    } catch (e) {
      // 迁移失败不应阻塞启动
    }
  },
  onShow: function () {},
  onHide: function () {},
  globalData: {
    // 网安专业：云存储基准 URL（统一由 config/env.js 管理）
    ASSET_URL_BASE: env.ASSET_URL_BASE,
    // 协作标识：智能专业接口总开关
    IS_AI_ENABLED: env.AI_ENABLED
  }
}
</script>

<style lang="scss">
@import "./styles/paper.scss";

// 隐藏滚动条（全局样式放在这里，不放进 uni.scss，避免被注入到每个样式块）
::-webkit-scrollbar {
  display: none;
  width: 0 !important;
  height: 0 !important;
  -webkit-appearance: none;
  background: transparent;
}

page {
  background-color: $pa-paper;
  color: $pa-ink;
  font-family: $pa-font-ui;
  font-size: $pa-fs-body;
  line-height: 1.75;
  min-height: 100%;
}

view,
text,
image,
scroll-view,
button,
input,
textarea {
  box-sizing: border-box;
}

button {
  margin: 0;
  padding: 0;
  background: transparent;
  line-height: inherit;
  font-size: inherit;
  color: inherit;
  border-radius: 0;

  &::after {
    border: none;
  }
}

image {
  display: block;
}
</style>
