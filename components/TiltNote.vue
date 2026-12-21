<template>
  <view class="tilt-note" :class="'tone-' + tone" :style="noteStyle">
    <view class="note-bar"></view>
    <view class="note-body">
      <text v-if="label" class="note-label">{{ label }}</text>
      <text class="note-text">{{ text }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  tone: { type: String, default: 'prussian' }, // prussian | vermilion | sage | ochre
  tilt: { type: Number, default: 0 },
  label: { type: String, default: '' },
  text: { type: String, default: '' }
})

const noteStyle = computed(() => ({
  transform: props.tilt ? `rotate(${props.tilt}deg)` : 'none'
}))
</script>

<style lang="scss" scoped>
.tilt-note {
  display: flex;
  align-items: stretch;
  background-color: $pa-prussian-soft;
  border: 2rpx solid rgba(35, 66, 92, 0.28);
  border-radius: 8rpx;
  box-shadow: $pa-shadow-card;
  overflow: hidden;
}

.note-bar {
  width: 6rpx;
  flex-shrink: 0;
  background-color: $pa-prussian;
}

.note-body {
  flex: 1;
  min-width: 0;
  padding: 20rpx 24rpx 22rpx 20rpx;
  display: flex;
  flex-direction: column;
}

.note-label {
  @include pa-eyebrow;
  margin-bottom: 8rpx;
  color: $pa-prussian;
}

.note-text {
  font-size: $pa-fs-note;
  line-height: 1.75;
  color: $pa-ink;
}

.tone-vermilion {
  background-color: $pa-vermilion-soft;
  border-color: rgba(178, 58, 38, 0.3);

  .note-bar {
    background-color: $pa-vermilion;
  }

  .note-label {
    color: $pa-vermilion-deep;
  }
}

.tone-sage {
  background-color: $pa-sage-soft;
  border-color: rgba(79, 111, 93, 0.35);

  .note-bar {
    background-color: $pa-sage;
  }

  .note-label {
    color: $pa-sage;
  }
}

.tone-ochre {
  background-color: $pa-ochre-soft;
  border-color: $pa-ochre;

  .note-bar {
    background-color: $pa-ochre;
  }

  .note-label {
    color: $pa-ochre-text;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tilt-note {
    transform: none !important;
  }
}
</style>
