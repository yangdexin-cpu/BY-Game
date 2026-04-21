<template>
  <div class="end-screen">
    <h2 class="end-title">
      {{ gameMode === 'level' ? (levelPassed ? '🎉 关卡通过!' : '😢 关卡失败') : '游戏结束!' }}
    </h2>
    
    <div class="result-display">
      <p class="final-score-label">最终得分</p>
      <p class="final-score-value">{{ score }}</p>
      <div v-if="maxCombo > 1" class="max-combo">
        最高连击：<span class="combo-highlight">{{ maxCombo }}x</span>
      </div>
      <div v-if="gameMode === 'level' && levelPassed" class="level-stars">
        {{ '★'.repeat(earnedStars) }}{{ '☆'.repeat(3 - earnedStars) }}
      </div>
    </div>
    
    <div class="result-stats">
      <p>✅ 正确点击：{{ correctClicks }} 次</p>
      <p>❌ 错误点击：{{ wrongClicks }} 次</p>
      <p>💨 漏掉方块：{{ missedBlocks }} 个</p>
      <p>🔥 最高连击：{{ maxCombo }} 连击</p>
      <p v-if="gameMode === 'level'">🎯 目标分数：{{ levelTarget }}</p>
    </div>
    
    <div v-if="gameMode === 'level' && levelPassed" class="unlock-info">
      <p v-if="currentLevel < 10">🔓 已解锁关卡 {{ currentLevel + 1 }}</p>
    </div>
    
    <div class="end-buttons">
      <button class="play-again-btn" @click="$emit('playAgain')">
        🔄 再来一次
      </button>
      <button v-if="showNextLevel" class="next-level-btn" @click="$emit('nextLevel')">
        ➡️ 下一关
      </button>
      <button class="exit-btn" @click="$emit('exit')">
        🏠 返回主页
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  score: {
    type: Number,
    default: 0
  },
  maxCombo: {
    type: Number,
    default: 0
  },
  correctClicks: {
    type: Number,
    default: 0
  },
  wrongClicks: {
    type: Number,
    default: 0
  },
  missedBlocks: {
    type: Number,
    default: 0
  },
  gameMode: {
    type: String,
    default: 'classic'
  },
  levelPassed: {
    type: Boolean,
    default: false
  },
  earnedStars: {
    type: Number,
    default: 0
  },
  currentLevel: {
    type: Number,
    default: 1
  },
  levelTarget: {
    type: Number,
    default: 0
  }
})

const showNextLevel = computed(() => {
  return props.gameMode === 'level' && props.levelPassed && props.currentLevel < 10
})

defineEmits(['playAgain', 'nextLevel', 'exit'])
</script>

<style scoped>
.end-screen {
  text-align: center;
}

.end-title {
  font-size: 1.8rem;
  color: #333;
  margin-bottom: 20px;
}

.result-display {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 25px;
  border-radius: 15px;
  margin-bottom: 20px;
}

.final-score-label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1rem;
  margin-bottom: 8px;
}

.final-score-value {
  color: white;
  font-size: 3.5rem;
  font-weight: bold;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.max-combo {
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.95rem;
  margin-top: 10px;
}

.combo-highlight {
  color: #ffd93d;
  font-weight: bold;
}

.level-stars {
  color: #ffd93d;
  font-size: 2rem;
  margin-top: 10px;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}

.result-stats {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 15px;
}

.result-stats p {
  margin: 8px 0;
  color: #666;
  font-size: 0.95rem;
}

.unlock-info {
  margin-bottom: 15px;
  padding: 10px;
  background: #d4edda;
  border-radius: 8px;
  color: #155724;
  font-size: 0.95rem;
}

.end-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.play-again-btn,
.next-level-btn,
.exit-btn {
  padding: 12px 25px;
  border: none;
  border-radius: 25px;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.play-again-btn,
.next-level-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.exit-btn {
  background: #6c757d;
  color: white;
}

.play-again-btn:hover,
.next-level-btn:hover,
.exit-btn:hover {
  transform: translateY(-2px);
}

@media (max-width: 480px) {
  .final-score-value {
    font-size: 2.5rem;
  }
}
</style>
