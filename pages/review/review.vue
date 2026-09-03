<template>
  <view class="rn-container review-page">
    <!-- 顶部装饰与标题 -->
    <view class="review-header animate-fade-in">
      <view class="header-tag">HISTORICAL ANALYSIS</view>
      <view class="header-title">历史回响与抉择复盘</view>
      <view class="header-divider"></view>
    </view>

    <!-- 核心对比区 -->
    <scroll-view scroll-y class="review-content animate-fade-in">
      <view class="analysis-section">
        <view class="section-title">人格倾向 vs 实际抉择</view>
        
        <!-- 动态生成的对比卡片 -->
        <view v-for="(item, index) in analysisResults" :key="index" class="rn-card comparison-card">
          <view class="comparison-header">
            <text class="dimension-name">{{ item.dimension }}</text>
            <text class="status-tag" :class="item.type">{{ item.status }}</text>
          </view>
          
          <view class="comparison-body">
            <view class="compare-item">
              <text class="compare-label">预设倾向</text>
              <text class="compare-value">{{ item.tendency }}</text>
            </view>
            <view class="compare-arrow">vs</view>
            <view class="compare-item">
              <text class="compare-label">实际抉择</text>
              <text class="compare-value">{{ item.decision }}</text>
            </view>
          </view>
          
          <view class="analysis-comment">
            <text class="comment-icon">“</text>
            <text class="comment-text">{{ item.comment }}</text>
          </view>
        </view>
      </view>

      <!-- 历史延伸语 -->
      <view class="extension-section rn-card">
        <view class="extension-title">文明的裂缝</view>
        <view class="extension-text">
          文艺复兴不仅是艺术的复苏，更是人类灵魂在传统枷锁与自由意志之间的博弈。
          你在这些关键时刻所做的每一个选择，都构成了通向现代文明的一块砖石。
        </view>
      </view>
    </scroll-view>

    <!-- 底部操作 -->
    <view class="footer-section">
      <button class="rn-btn-gold btn-summary" @click="goSummary">
        生成我的研学卡牌
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const analysisResults = ref([])

onMounted(() => {
  const tendency = uni.getStorageSync('user_tendency') || {}
  const doors = uni.getStorageSync('doors_data') || {}
  
  const results = []
  
  // 逻辑判定 1：权威与生存 (暗门 A)
  if (doors['A']) {
    const isConsistent = (tendency.authorityTendency === '顺从者' && doors['A'] === '撤回') || 
                       (tendency.authorityTendency === '反抗者' && doors['A'] === '辩护')
    
    let comment = ''
    if (tendency.authorityTendency === '顺从者' && doors['A'] === '辩护') {
      comment = '在真实的压迫面前，你内心潜藏的反叛意志被唤醒了。'
    } else if (tendency.authorityTendency === '反抗者' && doors['A'] === '撤回') {
      comment = '你学会了在现实中审时度势，明白有时退让是更深沉的坚持。'
    } else {
      comment = isConsistent ? '你的言行高度统一，展现了极强的性格稳定性。' : '你在生存与真理之间寻找着微妙的平衡。'
    }

    results.push({
      dimension: '权威与真理',
      status: isConsistent ? '始终如一' : '抉择偏移',
      type: isConsistent ? 'success' : 'warning',
      tendency: tendency.authorityTendency || '未设定',
      decision: doors['A'],
      comment: comment
    })
  }

  // 逻辑判定 2：知识与禁忌 (暗门 C)
  if (doors['C']) {
    const isConsistent = (tendency.tabooTendency === '守密者' && doors['C'] === '科学') ||
                       (tendency.tabooTendency === '公开者' && doors['C'] === '思想')
    
    let comment = ''
    if (tendency.tabooTendency === '守密者' && doors['C'] === '思想') {
      comment = '你对思想的渴求超越了对安全感的追求。'
    } else if (tendency.tabooTendency === '公开者' && doors['C'] === '科学') {
      comment = '在危机时刻，你更倾向于守护客观的实证知识。'
    } else {
      comment = isConsistent ? '你对知识的守护方式完全符合你的本心。' : '你对知识的价值有着独特的衡量标准。'
    }

    results.push({
      dimension: '知识与禁忌',
      status: isConsistent ? '知行合一' : '动态调整',
      type: isConsistent ? 'success' : 'info',
      tendency: tendency.tabooTendency || '未设定',
      decision: doors['C'],
      comment: comment
    })
  }

  // 如果没有做对应的暗门，给出通用对比
  if (results.length === 0) {
    results.push({
      dimension: '性格概览',
      status: '初步画像',
      type: 'info',
      tendency: tendency.apprenticeType || '初级学徒',
      decision: '探索中',
      comment: '你的研学之旅才刚刚开始，历史的厚重正等待你去发掘。'
    })
  }
  
  analysisResults.value = results
})

const goSummary = () => {
  uni.vibrateShort()
  uni.navigateTo({ url: '/pages/summary/summary' })
}
</script>

<style lang="scss" scoped>
.review-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.review-header {
  padding-top: 40px;
  text-align: center;
  margin-bottom: 20px;
  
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

.review-content {
  flex: 1;
  overflow: hidden;
}

.analysis-section {
  padding: 0 20px;
  
  .section-title {
    font-size: 14px;
    color: $rn-gold;
    margin-bottom: 20px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }
}

.comparison-card {
  margin-bottom: 20px;
  padding: 20px;
  
  .comparison-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    
    .dimension-name {
      font-size: 16px;
      font-weight: 600;
      color: $rn-text-primary;
    }
    
    .status-tag {
      font-size: 10px;
      padding: 2px 8px;
      border-radius: 2px;
      border: 1px solid;
      
      &.success { color: #4CD964; border-color: rgba(76, 217, 100, 0.3); }
      &.warning { color: #FFCC00; border-color: rgba(255, 204, 0, 0.3); }
      &.info { color: $rn-gold; border-color: rgba(212, 175, 55, 0.3); }
    }
  }
  
  .comparison-body {
    display: flex;
    align-items: center;
    justify-content: space-around;
    padding: 12px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.05);
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    
    .compare-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      
      .compare-label {
        font-size: 10px;
        color: $rn-text-secondary;
        margin-bottom: 4px;
      }
      
      .compare-value {
        font-size: 14px;
        color: $rn-text-primary;
        font-weight: 500;
      }
    }
    
    .compare-arrow {
      font-size: 12px;
      color: $rn-gold;
      opacity: 0.4;
      font-style: italic;
    }
  }
  
  .analysis-comment {
    margin-top: 16px;
    display: flex;
    
    .comment-icon {
      font-size: 24px;
      color: $rn-gold;
      line-height: 1;
      margin-right: 8px;
      opacity: 0.3;
    }
    
    .comment-text {
      font-size: 13px;
      color: $rn-text-secondary;
      line-height: 1.6;
      font-style: italic;
    }
  }
}

.extension-section {
  margin: 20px;
  padding: 20px;
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.05), transparent);
  
  .extension-title {
    font-size: 16px;
    color: $rn-gold;
    margin-bottom: 12px;
    font-weight: 600;
  }
  
  .extension-text {
    font-size: 13px;
    color: $rn-text-secondary;
    line-height: 1.8;
  }
}

.footer-section {
  padding: 20px;
  
  .btn-summary {
    width: 100%;
    font-weight: bold;
  }
}
</style>
