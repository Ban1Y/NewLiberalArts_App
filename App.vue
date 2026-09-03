<script>
/**
 * 《西方文明史》数字研学系统 - 全局生命周期
 */
export default {
  onLaunch: function() {
    console.log('Renaissance Study System Launched');
    // 初始化时可进行权限检查或版本校验
  },
  onShow: function() {
    console.log('App Show');
  },
  onHide: function() {
    console.log('App Hide');
  },
  // 全局共享数据与跨专业协作接口预留
  globalData: {
    // 网安专业：云存储基准 URL
    ASSET_URL_BASE: 'https://coresg-normal.trae.ai/api/ide/v1/renaissance/', 
    // 协作标识
    IS_AI_ENABLED: false 
  }
}
</script>

<style lang="scss">
/* 每个页面公共css */
@import "@/uni.scss";

// 全局高奢大片感容器
.rn-container {
  padding: $rn-page-padding;
  flex: 1;
  display: flex;
  flex-direction: column;
}

// 玻璃拟态卡片基准
.rn-card {
  background: $rn-glass-bg;
  backdrop-filter: blur($rn-glass-blur);
  border: 1px solid $rn-glass-border;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.7);
}

// 核心金边按钮
.rn-btn-gold {
  background: transparent;
  border: 1px solid $rn-gold;
  color: $rn-gold;
  border-radius: 4px;
  padding: 10px 24px;
  font-size: 16px;
  letter-spacing: 0.1em;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  text-align: center;
  
  &:active {
    transform: scale(0.98);
    background: rgba(212, 175, 55, 0.1);
    box-shadow: 0 0 15px rgba(212, 175, 55, 0.3);
  }
}

// 渐入动画
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fadeIn 0.8s ease-out forwards;
}
</style>
