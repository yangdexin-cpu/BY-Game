<template>
  <div class="playing-screen">
    <div class="game-header">
      <div class="left-info">
        <div class="timer">
          <span>⏱️</span>
          <span class="time-value">{{ timeLeft }}秒</span>
        </div>
        <div class="lives">
          <span v-for="(life, index) in maxLives" :key="index" class="life">
            {{ index < lives ? '❤️' : '🖤' }}
          </span>
        </div>
      </div>
      
      <div class="center-info">
        <div class="combo" v-if="combo > 1">
          <span class="combo-value">{{ combo }}连击!</span>
          <span class="multiplier">x{{ multiplier.toFixed(1) }}</span>
        </div>
      </div>
      
      <div class="right-info">
        <div class="score">
          <span>分数：</span>
          <span class="score-value">{{ score }}</span>
        </div>
        <div v-if="gameMode === 'level'" class="level-info-playing">
          <span>关卡 {{ currentLevel }}</span>
          <span>目标：{{ levelTarget }}</span>
        </div>
      </div>
    </div>
    
    <div class="game-grid" :class="{ 'shake': isShaking }">
      <div 
        v-for="(cell, index) in grid" 
        :key="index"
        class="grid-cell"
        :class="{
          'black-block': cell === 'black',
          'white-block': cell === 'white',
          'clicked': clickedCells.includes(index),
          'correct-flash': correctFlash === index,
          'wrong-flash': wrongFlash === index
        }"
        @click="$emit('cellClick', index)"
      >
        <span class="cell-icon">
          {{ cell === 'black' ? '●' : cell === 'white' ? '○' : '' }}
        </span>
      </div>
    </div>
    
    <div class="game-controls">
      <button class="pause-btn" @click="$emit('pause')">
        ⏸️ 暂停
      </button>
      <button class="quit-btn" @click="$emit('quit')">
        🚪 退出
      </button>
    </div>
    
    <div class="game-tips">
      <p>点击 <span class="black-tip">黑色方块</span> 得分</p>
      <p>避开 <span class="white-tip">白色方块</span></p>
      <p>连续正确获得 <span class="combo-tip">连击加成</span></p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  timeLeft: {
    type: Number,
    default: 30
  },
  lives: {
    type: Number,
    default: 3
  },
  maxLives: {
    type: Number,
    default: 3
  },
  score: {
    type: Number,
    default: 0
  },
  combo: {
    type: Number,
    default: 0
  },
  multiplier: {
    type: Number,
    default: 1
  },
  grid: {
    type: Array,
    default: () => Array(49).fill(null)
  },
  clickedCells: {
    type: Array,
    default: () => []
  },
  isShaking: {
    type: Boolean,
    default: false
  },
  correctFlash: {
    type: Number,
    default: null
  },
  wrongFlash: {
    type: Number,
    default: null
  },
  gameMode: {
    type: String,
    default: 'classic'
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

defineEmits(['cellClick', 'pause', 'quit'])
</script>

<style scoped>
.playing-screen {
  text-align: center;
  position: relative;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 10px;
  flex-wrap: wrap;
  gap: 10px;
}

.left-info,
.right-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.center-info {
  flex: 1;
  display: flex;
  justify-content: center;
}

.timer,
.score,
.level-info-playing {
  font-size: 1rem;
  color: #333;
  display: flex;
  align-items: center;
  gap: 5px;
}

.time-value {
  color: #e74c3c;
  font-weight: bold;
  font-size: 1.3rem;
}

.score-value {
  color: #27ae60;
  font-weight: bold;
  font-size: 1.3rem;
}

.lives {
  display: flex;
  gap: 3px;
  font-size: 1.2rem;
}

.combo {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 15px;
  background: linear-gradient(135deg, #ff6b6b, #ffd93d);
  border-radius: 20px;
  animation: pulse 0.5s ease-in-out infinite alternate;
}

.combo-value {
  color: white;
  font-weight: bold;
  font-size: 1.1rem;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}

.multiplier {
  color: #fff9c4;
  font-size: 0.9rem;
}

@keyframes pulse {
  from { transform: scale(1); }
  to { transform: scale(1.05); }
}

.game-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  margin-bottom: 15px;
  aspect-ratio: 1;
}

.game-grid.shake {
  animation: shake 0.3s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-5px); }
  40%, 80% { transform: translateX(5px); }
}

.grid-cell {
  background: #e9ecef;
  border: 2px solid #dee2e6;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
  aspect-ratio: 1;
  position: relative;
  overflow: hidden;
}

.grid-cell:hover {
  transform: scale(1.02);
}

.cell-icon {
  font-size: 1.5rem;
}

.black-block {
  background: #333;
  border-color: #222;
}

.black-block .cell-icon {
  color: white;
}

.white-block {
  background: white;
  border-color: #333;
}

.white-block .cell-icon {
  color: #333;
}

.clicked {
  opacity: 0.4;
  pointer-events: none;
}

.correct-flash {
  animation: correctFlash 0.2s ease;
}

.wrong-flash {
  animation: wrongFlash 0.2s ease;
}

@keyframes correctFlash {
  0% { background: #333; }
  50% { background: #4ade80; }
  100% { background: #333; }
}

@keyframes wrongFlash {
  0% { background: white; }
  50% { background: #ef4444; }
  100% { background: white; }
}

.game-controls {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-bottom: 15px;
}

.pause-btn,
.quit-btn {
  padding: 8px 20px;
  border: none;
  border-radius: 20px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.pause-btn {
  background: #667eea;
  color: white;
}

.quit-btn {
  background: #6c757d;
  color: white;
}

.pause-btn:hover,
.quit-btn:hover {
  transform: translateY(-2px);
}

.game-tips {
  display: flex;
  justify-content: space-around;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 10px;
  flex-wrap: wrap;
  gap: 8px;
}

.game-tips p {
  margin: 0;
  color: #666;
  font-size: 0.85rem;
}

.black-tip {
  color: #333;
  font-weight: bold;
}

.white-tip {
  color: #e74c3c;
  font-weight: bold;
}

.combo-tip {
  color: #f39c12;
  font-weight: bold;
}

@media (max-width: 480px) {
  .game-header {
    padding: 8px;
  }
  
  .timer,
  .score {
    font-size: 0.9rem;
  }
  
  .time-value,
  .score-value {
    font-size: 1.1rem;
  }
}
</style>
