<template>
  <view class="rn-container summary-page">
    <!-- 顶部标题区 -->
    <view class="summary-header animate-fade-in">
      <view class="header-tag">RENAISSANCE LEGACY</view>
      <view class="header-title">研学成就卡</view>
      <view class="header-divider"></view>
    </view>

    <!-- 卡牌展示区 -->
    <view class="card-display-section animate-fade-in">
      <view class="achievement-card shadow" id="canvas-card">
        <view class="card-inner">
          <!-- 装饰背景 -->
          <view class="card-bg-texture"></view>
          
          <!-- 用户头衔与肖像占位 -->
          <view class="user-profile">
            <view class="portrait-box">
              <text class="portrait-placeholder">Renaissance</text>
            </view>
            <view class="identity-info">
              <text class="user-title">文艺复兴·{{ tendency.apprenticeType || '初级' }}学徒</text>
              <text class="user-date">Florence, 2026.06.02</text>
            </view>
          </view>

          <!-- 核心数据展示 -->
          <view class="data-grid">
            <view class="data-item">
              <text class="data-label">审美倾向</text>
              <text class="data-value">{{ tendency.aestheticTendency || '探索中' }}</text>
            </view>
            <view class="data-item">
              <text class="data-label">处世之道</text>
              <text class="data-value">{{ tendency.authorityTendency || '探索中' }}</text>
            </view>
          </view>

          <!-- 抉择轨迹 -->
          <view class="trajectory-section">
            <text class="section-label">历史抉择轨迹</text>
            <view class="trajectory-list">
              <view v-for="(val, key) in doors" :key="key" class="trajectory-item">
                <text class="door-tag">Door {{ key }}</text>
                <text class="decision-val">{{ val }}</text>
              </view>
            </view>
          </view>

          <!-- 评价文案 -->
          <view class="summary-quote">
            <text class="quote-text">“ 艺术是真理的呈现，而真理隐藏在每一次勇敢的抉择之中。 ”</text>
          </view>

          <!-- 底部装饰 -->
          <view class="card-footer">
            <text class="system-name">Western Civilization Digital Study System</text>
            <view class="qr-placeholder"></view>
          </view>
        </view>
      </view>
    </view>

    <!-- 操作按钮区 -->
    <view class="action-section animate-fade-in">
      <button class="rn-btn-gold btn-save" @click="saveCard">
        保存研学卡牌
      </button>
      <button class="btn-restart" @click="restartJourney">
        重新开启研学
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const tendency = ref({})
const doors = ref({})

onMounted(() => {
  tendency.value = uni.getStorageSync('user_tendency') || {}
  doors.value = uni.getStorageSync('doors_data') || {}
})

const saveCard = () => {
  uni.vibrateShort()
  uni.showToast({
    title: '卡牌已生成，请长按保存',
    icon: 'none'
  })
  // 实际项目中这里会调用 canvas 绘图逻辑
}

const restartJourney = () => {
  uni.vibrateShort()
  uni.showModal({
    title: '重新开启',
    content: '重新开启将清空本次研学的所有抉择数据，确定吗？',
    confirmColor: '#D4AF37',
    success: (res) => {
      if (res.confirm) {
        uni.clearStorageSync()
        uni.reLaunch({ url: '/pages/index/index' })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.summary-page {
  padding-bottom: 50px;
}

.summary-header {
  margin-top: 30px;
  text-align: center;
  margin-bottom: 30px;
  
  .header-tag {
    font-size: 10px;
    color: $rn-gold;
    letter-spacing: 0.3em;
    opacity: 0.6;
  }
  
  .header-title {
    font-size: 24px;
    font-weight: 700;
    color: $rn-text-primary;
    margin: 8px 0;
  }
  
  .header-divider {
    width: 40px;
    height: 1px;
    background: $rn-gold;
    margin: 0 auto;
    opacity: 0.4;
  }
}

.card-display-section {
  display: flex;
  justify-content: center;
  margin-bottom: 40px;
}

.achievement-card {
  width: 90%;
  aspect-ratio: 3/4.5;
  background: #1A1A1C;
  border: 1px solid rgba(212, 175, 55, 0.4);
  position: relative;
  overflow: hidden;
  border-radius: 4px;
  
  .card-inner {
    height: 100%;
    padding: 30px 24px;
    display: flex;
    flex-direction: column;
    position: relative;
    z-index: 2;
  }
  
  .card-bg-texture {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image: radial-gradient(circle at 10% 20%, rgba(212, 175, 55, 0.05) 0%, transparent 40%),
                      radial-gradient(circle at 90% 80%, rgba(212, 175, 55, 0.05) 0%, transparent 40%);
    opacity: 0.5;
  }
}

.user-profile {
  display: flex;
  align-items: center;
  margin-bottom: 30px;
  
  .portrait-box {
    width: 60px;
    height: 60px;
    border: 1px solid $rn-gold;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 16px;
    background: rgba(212, 175, 55, 0.05);
    
    .portrait-placeholder {
      font-size: 8px;
      color: $rn-gold;
      transform: rotate(-45deg);
      opacity: 0.5;
    }
  }
  
  .identity-info {
    .user-title {
      display: block;
      font-size: 18px;
      font-weight: 700;
      color: $rn-text-primary;
      margin-bottom: 4px;
    }
    
    .user-date {
      font-size: 10px;
      color: $rn-text-secondary;
      letter-spacing: 0.1em;
    }
  }
}

.data-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
  
  .data-item {
    border-bottom: 1px solid rgba(212, 175, 55, 0.2);
    padding-bottom: 8px;
    
    .data-label {
      display: block;
      font-size: 10px;
      color: $rn-gold;
      text-transform: uppercase;
      margin-bottom: 4px;
      opacity: 0.8;
    }
    
    .data-value {
      font-size: 15px;
      color: $rn-text-primary;
      font-weight: 600;
    }
  }
}

.trajectory-section {
  margin-bottom: 30px;
  
  .section-label {
    display: block;
    font-size: 10px;
    color: $rn-gold;
    margin-bottom: 12px;
    opacity: 0.8;
  }
  
  .trajectory-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  
  .trajectory-item {
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    padding: 6px 0;
    border-bottom: 1px dashed rgba(255, 255, 255, 0.05);
    
    .door-tag {
      color: $rn-text-secondary;
    }
    
    .decision-val {
      color: $rn-text-primary;
      font-style: italic;
    }
  }
}

.summary-quote {
  margin-top: auto;
  padding: 16px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 4px;
  
  .quote-text {
    font-size: 12px;
    color: $rn-text-secondary;
    font-style: italic;
    line-height: 1.6;
    text-align: center;
    display: block;
  }
}

.card-footer {
  margin-top: 30px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  
  .system-name {
    font-size: 8px;
    color: $rn-text-secondary;
    opacity: 0.4;
    max-width: 120px;
    line-height: 1.4;
  }
  
  .qr-placeholder {
    width: 40px;
    height: 40px;
    border: 1px solid rgba(212, 175, 55, 0.3);
    background: rgba(212, 175, 55, 0.05);
  }
}

.action-section {
  padding: 0 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  
  .btn-save {
    width: 100%;
    font-weight: bold;
  }
  
  .btn-restart {
    background: transparent;
    color: $rn-text-secondary;
    font-size: 14px;
    text-decoration: underline;
    border: none;
    
    &:active {
      color: $rn-gold;
    }
  }
}
</style>
