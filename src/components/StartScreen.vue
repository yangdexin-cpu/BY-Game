<template>
  <div class="start-screen">
    <h1 class="game-title">别踩白块</h1>
    <p class="game-description">点击黑色方块得分，避免点击白色方块！</p>
    
    <div class="mode-selector">
      <h3>选择模式：</h3>
      <div class="mode-buttons">
        <button 
          class="mode-btn" 
          :class="{ active: gameMode === 'classic' }"
          @click="$emit('update:gameMode', 'classic')"
        >
          经典模式
        </button>
        <button 
          class="mode-btn" 
          :class="{ active: gameMode === 'level' }"
          @click="$emit('update:gameMode', 'level')"
        >
          关卡模式
        </button>
      </div>
    </div>
    
    <div v-if="gameMode === 'classic'" class="difficulty-selector">
      <h3>选择难度：</h3>
      <div class="difficulty-buttons">
        <button 
          class="difficulty-btn" 
          :class="{ active: difficulty === 'easy' }"
          @click="$emit('update:difficulty', 'easy')"
        >
          简单 (1秒)
        </button>
        <button 
          class="difficulty-btn" 
          :class="{ active: difficulty === 'medium' }"
          @click="$emit('update:difficulty', 'medium')"
        >
          中等 (0.5秒)
        </button>
        <button 
          class="difficulty-btn" 
          :class="{ active: difficulty === 'hard' }"
          @click="$emit('update:difficulty', 'hard')"
        >
          困难 (0.3秒)
        </button>
      </div>
    </div>
    
    <div v-if="gameMode === 'level'" class="level-selector">
      <h3>选择关卡：</h3>
      <div class="level-buttons">
        <button 
          v-for="lvl in 10" 
          :key="lvl"
          class="level-btn" 
          :class="{ 
            active: currentLevel === lvl,
            unlocked: isLevelUnlocked(lvl),
            locked: !isLevelUnlocked(lvl)
          }"
          @click="$emit('selectLevel', lvl)"
          :disabled="!isLevelUnlocked(lvl)"
        >
          {{ lvl }}
          <span v-if="getLevelStars(lvl) > 0" class="stars">
            {{ '★'.repeat(getLevelStars(lvl)) }}
          </span>
        </button>
      </div>
      <p class="level-info">当前关卡目标：{{ getLevelTarget(currentLevel) }} 分</p>
    </div>
    
    <div class="theme-selector">
      <h3>选择主题：</h3>
      <div class="theme-buttons">
        <button 
          v-for="theme in themes" 
          :key="theme.id"
          class="theme-btn" 
          :class="{ active: currentTheme === theme.id }"
          :style="{ background: theme.preview }"
          @click="$emit('update:currentTheme', theme.id)"
        >
          {{ theme.name }}
        </button>
      </div>
    </div>
    
    <button class="start-btn" @click="$emit('start')">
      开始游戏
    </button>
    
    <div v-if="historyRecords.length > 0" class="history-section">
      <h3>历史记录</h3>
      <div class="history-list">
        <div v-for="(record, index) in historyRecords.slice(0, 5)" :key="index" class="history-item">
          <span class="history-score">{{ record.score }}分</span>
          <span class="history-mode">{{ record.mode === 'classic' ? '经典' : '关卡' }}</span>
          <span class="history-date">{{ formatDate(record.date) }}</span>
        </div>
      </div>
    </div>
    
    <div v-if="leaderboard.length > 0" class="leaderboard-section">
      <h3>排行榜</h3>
      <div class="leaderboard-list">
        <div v-for="(record, index) in leaderboard.slice(0, 5)" :key="index" class="leaderboard-item">
          <span class="rank" :class="`rank-${index + 1}`">{{ index + 1 }}</span>
          <span class="leaderboard-score">{{ record.score }}分</span>
          <span class="leaderboard-date">{{ formatDate(record.date) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  gameMode: {
    type: String,
    default: 'classic'
  },
  difficulty: {
    type: String,
    default: 'easy'
  },
  currentLevel: {
    type: Number,
    default: 1
  },
  currentTheme: {
    type: String,
    default: 'default'
  },
  themes: {
    type: Array,
    default: () => []
  },
  historyRecords: {
    type: Array,
    default: () => []
  },
  leaderboard: {
    type: Array,
    default: () => []
  },
  isLevelUnlocked: {
    type: Function,
    default: () => true
  },
  getLevelStars: {
    type: Function,
    default: () => 0
  },
  getLevelTarget: {
    type: Function,
    default: () => 0
  },
  formatDate: {
    type: Function,
    default: (d) => d
  }
})

defineEmits(['update:gameMode', 'update:difficulty', 'update:currentTheme', 'selectLevel', 'start'])
</script>

<style scoped>
.start-screen {
  text-align: center;
}

.game-title {
  font-size: 2.5rem;
  color: #333;
  margin-bottom: 10px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
}

.game-description {
  color: #666;
  margin-bottom: 20px;
  font-size: 1.1rem;
}

.mode-selector,
.difficulty-selector,
.level-selector,
.theme-selector {
  margin-bottom: 20px;
}

.mode-selector h3,
.difficulty-selector h3,
.level-selector h3,
.theme-selector h3,
.history-section h3,
.leaderboard-section h3 {
  color: #333;
  margin-bottom: 12px;
  font-size: 1rem;
}

.mode-buttons,
.difficulty-buttons,
.theme-buttons {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}

.level-buttons {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
  max-width: 300px;
  margin: 0 auto 10px;
}

.mode-btn,
.difficulty-btn,
.theme-btn,
.level-btn {
  padding: 10px 18px;
  border: 2px solid #667eea;
  background: white;
  color: #667eea;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s ease;
}

.level-btn {
  padding: 12px 8px;
  font-size: 1rem;
  position: relative;
}

.level-btn.locked {
  opacity: 0.5;
  cursor: not-allowed;
  border-color: #ccc;
  color: #ccc;
}

.level-btn .stars {
  display: block;
  font-size: 0.7rem;
  margin-top: 2px;
  color: #ffc107;
}

.mode-btn:hover,
.difficulty-btn:hover,
.theme-btn:hover,
.level-btn:hover:not(.locked) {
  background: #f0f2ff;
  transform: translateY(-2px);
}

.mode-btn.active,
.difficulty-btn.active,
.theme-btn.active,
.level-btn.active {
  background: #667eea;
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.level-info {
  font-size: 0.9rem;
  color: #666;
  margin-top: 5px;
}

.start-btn {
  padding: 15px 50px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 30px;
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  margin-bottom: 20px;
}

.start-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.history-section,
.leaderboard-section {
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #e0e0e0;
}

.history-list,
.leaderboard-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.history-item,
.leaderboard-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #f8f9fa;
  border-radius: 6px;
  font-size: 0.9rem;
}

.history-score,
.leaderboard-score {
  font-weight: bold;
  color: #667eea;
}

.history-mode,
.leaderboard-date,
.history-date {
  color: #999;
  font-size: 0.8rem;
}

.rank {
  font-weight: bold;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 0.8rem;
}

.rank-1 {
  background: gold;
  color: #333;
}

.rank-2 {
  background: silver;
  color: #333;
}

.rank-3 {
  background: #cd7f32;
  color: white;
}

@media (max-width: 480px) {
  .mode-buttons,
  .difficulty-buttons {
    flex-direction: column;
    align-items: center;
  }
  
  .mode-btn,
  .difficulty-btn {
    width: 200px;
  }
}
</style>
