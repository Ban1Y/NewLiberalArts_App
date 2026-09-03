<template>
  <view class="rn-container door-page">
    <!-- 顶部标题与背景装饰 -->
    <view class="door-header animate-fade-in">
      <view class="door-id-tag">SECRET DOOR {{ doorId }}</view>
      <view class="door-title">{{ currentDoor.title }}</view>
      <view class="door-divider"></view>
    </view>

    <!-- 动态场景描述区 -->
    <view class="scene-section animate-fade-in">
      <view class="rn-card scene-card">
        <text class="scene-text">{{ currentDoor.scene }}</text>
      </view>
    </view>

    <!-- 交互表单区 -->
    <view class="interaction-section animate-fade-in">
      <view class="question-label">{{ currentDoor.question }}</view>
      
      <radio-group @change="onChoiceChange" class="choice-group">
        <label 
          v-for="(option, index) in currentDoor.options" 
          :key="index"
          class="choice-item"
          :class="{ 'is-active': selectedChoice === option.value }"
        >
          <view class="choice-radio">
            <radio :value="option.value" :checked="selectedChoice === option.value" color="#D4AF37" />
          </view>
          <view class="choice-content">
            <text class="choice-text">{{ option.label }}</text>
          </view>
        </label>
      </radio-group>
    </view>

    <!-- AI 占位接口预留区 -->
    <view class="ai-placeholder animate-fade-in" v-if="showAI">
      <view class="ai-box">
        <text class="ai-icon">✨</text>
        <text class="ai-text">正在同步智能专业决策建议...</text>
      </view>
    </view>

    <!-- 底部提交 -->
    <view class="footer-section">
      <button 
        class="rn-btn-gold btn-submit" 
        :disabled="!selectedChoice"
        @click="confirmDecision"
      >
        确认最终抉择
      </button>
      <text class="decision-hint">抉择一旦做出，历史轨迹将无法更改。</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const doorId = ref('A')
const selectedChoice = ref('')
const showAI = ref(true)

// 暗门配置数据
const doorConfigs = {
  'A': {
    title: '审判天平',
    scene: '你站在宗教裁判所的阴影下。厚重的羊皮纸卷宗记录着你对宇宙运行轨迹的研究。主教的目光如炬，他要求你公开撤回那些关于“地球并非中心”的言论。',
    question: '在真理与生存的边缘，你选择：',
    options: [
      { label: '公开辩护：真理高于生命，即便面对烈火。', value: '辩护' },
      { label: '违心撤回：暂时的退让是为了火种的延续。', value: '撤回' }
    ]
  },
  'B': {
    title: '赞助合同',
    scene: '美第奇家族的使者带来了丰厚的赞助。但合同中有一条隐秘的条款：你的艺术创作必须完全服务于家族的政治宣传，甚至需要修改历史真相。',
    question: '面对权力的橄榄枝与艺术的纯粹，你选择：',
    options: [
      { label: '签署合同：在权力的荫蔽下完成更伟大的作品。', value: '签署' },
      { label: '婉言拒绝：艺术不应成为权力的附庸。', value: '拒绝' }
    ]
  },
  'C': {
    title: '禁书抉择',
    scene: '深夜的图书馆起火了。你只能带走一份被教会列为禁书的手稿。一份是解剖学的精密图谱，另一份是关于人文主义思想的哲学论述。',
    question: '在文明的灰烬中，你决定拯救：',
    options: [
      { label: '科学之种：解剖学图谱（开启医学未来）。', value: '科学' },
      { label: '思想之魂：哲学论述（唤醒人类尊严）。', value: '思想' }
    ]
  },
  'D': {
    title: '美的标准',
    scene: '你正在创作圣母像。传统的画法要求神性与庄严，但你看到市井中母亲对孩子的眼神，充满了最真实的世俗之爱。',
    question: '你笔下的线条将投向何方：',
    options: [
      { label: '神性永恒：遵循古典的比例与神圣的宁静。', value: '神性' },
      { label: '人性真实：描绘世俗的温情与情感的流露。', value: '人性' }
    ]
  }
}

const currentDoor = computed(() => doorConfigs[doorId.value] || doorConfigs['A'])

onLoad((options) => {
  if (options.id) {
    doorId.value = options.id
  }
  // 初始化 AI 接口占位
  initAIChatAgent()
})

const onChoiceChange = (e) => {
  selectedChoice.value = e.detail.value
}

const confirmDecision = () => {
  uni.vibrateShort()
  
  // 读取并更新缓存
  const doorsData = uni.getStorageSync('doors_data') || {}
  doorsData[doorId.value] = selectedChoice.value
  uni.setStorageSync('doors_data', doorsData)
  
  // 4 选 2 逻辑判断
  const completedCount = Object.keys(doorsData).length
  
  uni.showLoading({ title: '记录历史抉择...' })
  
  setTimeout(() => {
    uni.hideLoading()
    if (completedCount >= 2) {
      uni.navigateTo({ url: '/pages/review/review' })
    } else {
      uni.navigateTo({ url: '/pages/workshop/workshop' })
    }
  }, 1000)
}

// [智能专业预留接口]
const initAIChatAgent = async () => {
  console.log('AI Agent 占位函数：正在为暗门', doorId.value, '初始化上下文')
  // 模拟异步加载
  setTimeout(() => {
    // 未来在这里接入智能专业提供的接口
  }, 1500)
}
</script>

<style lang="scss" scoped>
.door-page {
  padding-bottom: 40px;
}

.door-header {
  margin-top: 40px;
  text-align: center;
  
  .door-id-tag {
    font-size: 10px;
    color: $rn-gold;
    letter-spacing: 0.2em;
    opacity: 0.7;
  }
  
  .door-title {
    font-size: 32px;
    font-weight: 700;
    color: $rn-text-primary;
    margin: 12px 0;
    letter-spacing: 0.1em;
  }
  
  .door-divider {
    width: 60px;
    height: 1px;
    background: linear-gradient(90deg, transparent, $rn-gold, transparent);
    margin: 0 auto;
  }
}

.scene-section {
  margin: 30px 0;
  
  .scene-card {
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.02);
    border-left: 3px solid $rn-gold;
    
    .scene-text {
      font-size: 15px;
      line-height: 1.8;
      color: $rn-text-primary;
      opacity: 0.9;
      font-style: italic;
    }
  }
}

.interaction-section {
  margin-bottom: 40px;
  
  .question-label {
    font-size: 14px;
    color: $rn-gold;
    margin-bottom: 20px;
    font-weight: 600;
  }
  
  .choice-group {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  
  .choice-item {
    display: flex;
    align-items: center;
    padding: 20px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 8px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    
    &.is-active {
      background: rgba(212, 175, 55, 0.1);
      border-color: rgba(212, 175, 55, 0.5);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    }
    
    .choice-radio {
      margin-right: 12px;
      transform: scale(0.9);
    }
    
    .choice-text {
      font-size: 15px;
      color: $rn-text-primary;
      line-height: 1.4;
    }
  }
}

.ai-placeholder {
  margin-bottom: 40px;
  
  .ai-box {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 12px;
    background: rgba(212, 175, 55, 0.05);
    border: 1px dashed rgba(212, 175, 55, 0.3);
    border-radius: 4px;
    
    .ai-icon {
      font-size: 16px;
      margin-right: 8px;
    }
    
    .ai-text {
      font-size: 12px;
      color: $rn-gold;
      opacity: 0.8;
    }
  }
}

.footer-section {
  .btn-submit {
    width: 100%;
    font-weight: bold;
    height: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
    
    &[disabled] {
      opacity: 0.3;
      background: transparent;
      border-color: rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.3);
    }
  }
  
  .decision-hint {
    display: block;
    text-align: center;
    font-size: 10px;
    color: $rn-text-secondary;
    margin-top: 16px;
    opacity: 0.6;
    letter-spacing: 0.05em;
  }
}
</style>
