<template>
  <view class="rn-container test-page">
    <!-- 进度指示器 -->
    <view class="progress-section">
      <view class="progress-bar">
        <view class="progress-inner" :style="{ width: `${(currentStep + 1) * 25}%` }"></view>
      </view>
      <text class="progress-text">Step {{ currentStep + 1 }} / 4</text>
    </view>

    <!-- 题目内容区 -->
    <view class="question-content animate-fade-in" :key="currentStep">
      <view class="header-section">
        <text class="step-tag">Q{{ currentStep + 1 }}</text>
        <view class="question-title">{{ questions[currentStep].title }}</view>
        <view class="question-desc">{{ questions[currentStep].desc }}</view>
      </view>

      <radio-group @change="onRadioChange" class="options-group">
        <label 
          v-for="(option, index) in questions[currentStep].options" 
          :key="index"
          class="option-item"
          :class="{ 'is-active': selectedValue === option.value }"
        >
          <view class="option-radio-wrapper">
            <radio :value="option.value" :checked="selectedValue === option.value" color="#D4AF37" style="transform:scale(0.8)" />
          </view>
          <view class="option-content">
            <text class="option-label">{{ option.label }}</text>
            <text class="option-sub">{{ option.sub }}</text>
          </view>
        </label>
      </radio-group>
    </view>

    <!-- 底部操作区 -->
    <view class="footer-section">
      <button 
        class="rn-btn-gold btn-next" 
        :disabled="!selectedValue"
        @click="nextStep"
      >
        {{ currentStep === 3 ? '完成学徒登记' : '继续探索' }}
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'

const currentStep = ref(0)
const selectedValue = ref('')
const answers = reactive({ q1: '', q2: '', q3: '', q4: '' })

const questions = [
  {
    title: '工坊的晨曦',
    desc: '当第一缕阳光照射在未完成的草稿上，你更倾向于：',
    options: [
      { label: '构思宏大的画卷', sub: '追求视觉的极致和谐与神性', value: 'A' },
      { label: '雕琢大理石的肌理', sub: '追求力量的释放与人性的张力', value: 'B' },
      { label: '整理繁杂的账目', sub: '追求秩序的严谨与家族的荣耀', value: 'C' },
      { label: '潜入午夜的巷弄', sub: '追求未知的真相与权力的边缘', value: 'D' }
    ]
  },
  {
    title: '教廷的旨意',
    desc: '主教要求你修改画作中不符合教义的部分，你会：',
    options: [
      { label: '全盘接受', sub: '顺从是生存的艺术', value: '顺从者' },
      { label: '巧妙周旋', sub: '在妥协中保留核心的隐喻', value: '协商者' },
      { label: '公开反抗', sub: '艺术的真实不容亵渎', value: '反抗者' },
      { label: '自由创作', sub: '在更隐秘的地方继续你的追求', value: '自由者' }
    ]
  },
  {
    title: '禁忌的知识',
    desc: '你偶然发现了一份被禁止流传的科学手稿，你会：',
    options: [
      { label: '立即销毁', sub: '危险的知识只会带来灾难', value: '销毁者' },
      { label: '私自秘藏', sub: '这是属于少数人的真理', value: '守密者' },
      { label: '暗中传播', sub: '让火种在黑暗中悄悄蔓延', value: '传播者' },
      { label: '公之于众', sub: '真理应当照亮所有人', value: '公开者' }
    ]
  },
  {
    title: '美的终点',
    desc: '你认为艺术的终极使命是：',
    options: [
      { label: '重现古典的完美', sub: '对古希腊精神的致敬', value: '古典派' },
      { label: '揭露现实的残酷', sub: '对人类苦难的深切同情', value: '写实派' },
      { label: '编织永恒的史诗', sub: '对神圣叙事的视觉重构', value: '叙事派' },
      { label: '探索自我的边界', sub: '对个体灵魂的极致挖掘', value: '自由派' }
    ]
  }
]

const onRadioChange = (e) => {
  selectedValue.value = e.detail.value
}

const nextStep = () => {
  // 触感反馈
  uni.vibrateShort()
  
  // 记录答案
  answers[`q${currentStep.value + 1}`] = selectedValue.value
  
  if (currentStep.value < 3) {
    currentStep.value++
    selectedValue.value = '' // 重置选择
  } else {
    submitTest()
  }
}

const submitTest = () => {
  // 映射性格倾向逻辑 (根据 PRD 规则)
  const userTendency = {
    apprenticeType: answers.q1 === 'A' ? '画布' : (answers.q1 === 'B' ? '雕塑' : (answers.q1 === 'C' ? '管家' : '探子')),
    authorityTendency: answers.q2,
    tabooTendency: answers.q3,
    aestheticTendency: answers.q4
  }
  
  // 写入本地缓存
  uni.setStorageSync('user_tendency', userTendency)
  
  uni.showToast({
    title: '学徒登记成功',
    icon: 'success',
    duration: 1500,
    complete: () => {
      setTimeout(() => {
        uni.navigateTo({ url: '/pages/workshop/workshop' })
      }, 1500)
    }
  })
}
</script>

<style lang="scss" scoped>
.test-page {
  padding-top: 60px; // 为进度条留出空间
}

.progress-section {
  position: fixed;
  top: 40px;
  left: 0;
  width: 100%;
  padding: 0 30px;
  box-sizing: border-box;
  z-index: 100;
  
  .progress-bar {
    height: 4px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 2px;
    overflow: hidden;
    
    .progress-inner {
      height: 100%;
      background: $rn-gold;
      transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
    }
  }
  
  .progress-text {
    display: block;
    font-size: 10px;
    color: $rn-gold;
    text-align: right;
    margin-top: 8px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }
}

.question-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.header-section {
  margin-bottom: 30px;
  
  .step-tag {
    font-size: 12px;
    color: $rn-gold;
    border: 1px solid rgba(212, 175, 55, 0.4);
    padding: 2px 8px;
    border-radius: 2px;
  }
  
  .question-title {
    font-size: 28px;
    font-weight: 700;
    color: $rn-text-primary;
    margin: 16px 0 8px;
    letter-spacing: 0.05em;
  }
  
  .question-desc {
    font-size: 14px;
    color: $rn-text-secondary;
    line-height: 1.6;
    font-style: italic;
  }
}

.options-group {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.option-item {
  display: flex;
  align-items: flex-start;
  padding: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  transition: all 0.3s ease;
  
  &.is-active {
    background: rgba(212, 175, 55, 0.08);
    border-color: rgba(212, 175, 55, 0.3);
    transform: translateX(4px);
  }
  
  .option-radio-wrapper {
    margin-right: 12px;
    margin-top: 2px;
  }
  
  .option-content {
    display: flex;
    flex-direction: column;
    
    .option-label {
      font-size: 16px;
      color: $rn-text-primary;
      margin-bottom: 4px;
      font-weight: 500;
    }
    
    .option-sub {
      font-size: 12px;
      color: $rn-text-secondary;
      line-height: 1.4;
    }
  }
}

.footer-section {
  padding: 40px 0;
  
  .btn-next {
    width: 100%;
    font-weight: bold;
    
    &[disabled] {
      opacity: 0.3;
      border-color: rgba(255, 255, 255, 0.2);
      color: rgba(255, 255, 255, 0.4);
    }
  }
}
</style>
