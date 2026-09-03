<template>
  <view class="workshop-page">
    <!-- MVP 阶段：使用静态图片替代尚未到位的 VR 全景 -->
    <image class="vr-placeholder" :src="placeholderImg" mode="aspectFill"></image>
    <view class="overlay-vignette"></view>

    <!-- VR 全景容器：后期接入时取消注释 -->
    <!-- <web-view :src="vrUrl" @message="onMessage"></web-view> -->

    <!-- 
      交互层：在静态图/web-view 之上构建暗门入口
    -->
    <view class="interaction-layer animate-fade-in">
      <view class="workshop-header">
        <text class="location-tag">FLORENCE · 1504</text>
        <view class="workshop-title">达芬奇工坊</view>
        <view class="workshop-desc">在工坊的阴影中，藏着四扇通往未来的暗门。</view>
      </view>

      <view class="door-grid">
        <view class="door-card" @click="goToDoor('A')">
          <view class="door-icon">⚖️</view>
          <text class="door-name">暗门 A</text>
          <text class="door-label">审判天平</text>
        </view>
        <view class="door-card" @click="goToDoor('B')">
          <view class="door-icon">📜</view>
          <text class="door-name">暗门 B</text>
          <text class="door-label">赞助合同</text>
        </view>
        <view class="door-card" @click="goToDoor('C')">
          <view class="door-icon">📖</view>
          <text class="door-name">暗门 C</text>
          <text class="door-label">禁书抉择</text>
        </view>
        <view class="door-card" @click="goToDoor('D')">
          <view class="door-icon">🎨</view>
          <text class="door-name">暗门 D</text>
          <text class="door-label">美的标准</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const assetBase = getApp().globalData.ASSET_URL_BASE
// 静态占位图
const placeholderImg = ref(assetBase + 'images/workshop-static.jpg')
// VR 全景地址预留
const vrUrl = ref(`${assetBase}vr/index.html`)

const goToDoor = (doorId) => {
  uni.vibrateShort()
  uni.navigateTo({
    url: `/pages/door/door?id=${doorId}`,
    success: () => {
      console.log(`Navigating to Secret Door ${doorId}`)
    }
  })
}

onMounted(() => {
  const tendency = uni.getStorageSync('user_tendency')
  console.log('Current Apprentice Tendency:', tendency)
})
</script>

<style lang="scss" scoped>
.workshop-page {
  width: 100vw;
  height: 100vh;
  position: relative;
  background-color: $rn-bg-main;
}

.vr-placeholder {
  width: 100%;
  height: 100%;
  filter: brightness(0.4) blur(2px);
}

.overlay-vignette {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at center, transparent 20%, rgba(10, 10, 11, 0.9) 100%);
}

.interaction-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 10;
  display: flex;
  flex-direction: column;
  padding: 60px 24px;
  box-sizing: border-box;
}

.workshop-header {
  margin-bottom: 40px;
  text-align: center;
  
  .location-tag {
    font-size: 10px;
    letter-spacing: 0.3em;
    color: $rn-gold;
    opacity: 0.8;
  }
  
  .workshop-title {
    font-size: 32px;
    font-weight: 700;
    color: $rn-text-primary;
    margin: 12px 0;
    letter-spacing: 0.1em;
  }
  
  .workshop-desc {
    font-size: 14px;
    color: $rn-text-secondary;
    font-style: italic;
  }
}

.door-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.door-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(212, 175, 55, 0.2);
  backdrop-filter: blur(10px);
  padding: 24px 16px;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: all 0.3s ease;
  
  &:active {
    background: rgba(212, 175, 55, 0.1);
    border-color: $rn-gold;
    transform: scale(0.96);
  }
  
  .door-icon {
    font-size: 32px;
    margin-bottom: 12px;
  }
  
  .door-name {
    font-size: 12px;
    color: $rn-gold;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    margin-bottom: 4px;
  }
  
  .door-label {
    font-size: 16px;
    color: $rn-text-primary;
    font-weight: 600;
  }
}
</style>
