<template>
  <view class="rn-container index-hero">
    <!-- 背景层：高奢质感纹理 -->
    <view class="hero-bg" :style="{ backgroundImage: `url(${bgUrl})` }"></view>
    <view class="hero-overlay"></view>

    <!-- 内容层 -->
    <view class="hero-content animate-fade-in">
      <view class="header-section">
        <text class="title-en">History of Western Civilization</text>
        <view class="title-main">西方文明史</view>
        <view class="title-sub">数字研学系统</view>
        <view class="divider"></view>
      </view>

      <view class="rn-card intro-card">
        <text class="intro-text">
          踏入佛罗伦萨的晨曦，揭开历史深处的暗门。
          在这里，你不仅是历史的旁观者，更是文艺复兴辉煌时刻的决策者。
        </text>
      </view>

      <view class="action-section">
        <button class="rn-btn-gold btn-start" @click="startJourney">
          开启研学之旅
          <text class="btn-arrow"> → </text>
        </button>
        <text class="footer-hint">Renaissance Pilot Unit · Florence</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'

// 资源基准地址
const assetBase = getApp().globalData.ASSET_URL_BASE
// 采用高奢质感背景图
const bgUrl = ref(assetBase + 'images/renaissance-bg-dark.jpg')

const startJourney = () => {
  // 触感反馈
  uni.vibrateShort()
  
  uni.navigateTo({
    url: '/pages/test/test',
    success: () => {
      console.log('Navigating to Test Page')
    }
  })
}

onMounted(() => {
  console.log('Index Page Mounted')
})
</script>

<style lang="scss" scoped>
.index-hero {
  position: relative;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.hero-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  filter: brightness(0.4) contrast(1.1);
  transform: scale(1.1); // 微弱的放大效果增加沉浸感
}

.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at center, transparent 0%, rgba(10, 10, 11, 0.8) 100%);
}

.hero-content {
  position: relative;
  z-index: 10;
  width: 85%;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.header-section {
  margin-bottom: 40px;
  
  .title-en {
    display: block;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.3em;
    color: $rn-gold;
    margin-bottom: 8px;
    opacity: 0.8;
  }
  
  .title-main {
    font-size: 42px;
    font-weight: 700;
    letter-spacing: 0.15em;
    color: $rn-text-primary;
    text-shadow: 0 4px 10px rgba(0, 0, 0, 0.5);
  }
  
  .title-sub {
    font-size: 18px;
    letter-spacing: 0.4em;
    color: $rn-text-secondary;
    margin-top: 4px;
    font-weight: 300;
  }
  
  .divider {
    width: 40px;
    height: 2px;
    background: $rn-gold;
    margin: 24px auto 0;
    opacity: 0.6;
  }
}

.intro-card {
  margin-bottom: 50px;
  border-radius: 4px; // 采用 style-guide 推荐的硬朗圆角
  
  .intro-text {
    font-size: 14px;
    line-height: 1.8;
    color: $rn-text-primary;
    opacity: 0.9;
    font-style: italic;
  }
}

.action-section {
  width: 100%;
  
  .btn-start {
    width: 220px;
    margin: 0 auto;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 0 20px rgba(212, 175, 55, 0.1);
    
    .btn-arrow {
      margin-left: 10px;
      font-size: 18px;
      transition: transform 0.3s ease;
    }
    
    &:active .btn-arrow {
      transform: translateX(5px);
    }
  }
  
  .footer-hint {
    display: block;
    margin-top: 20px;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.2em;
    color: $rn-text-secondary;
    opacity: 0.5;
  }
}
</style>
