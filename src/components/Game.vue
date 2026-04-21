<template>
  <div class="game-wrapper">
    <!-- 开始界面 -->
    <div v-if="gameState === 'start'" class="start-screen">
      <h1 class="game-title">别踩白块</h1>
      <p class="game-description">点击黑色方块得分，避免点击白色方块！</p>
      
      <div class="difficulty-selector">
        <h3>选择难度：</h3>
        <div class="difficulty-buttons">
          <button 
            class="difficulty-btn" 
            :class="{ active: difficulty === 'easy' }"
            @click="difficulty = 'easy'"
          >
            简单 (1秒)
          </button>
          <button 
            class="difficulty-btn" 
            :class="{ active: difficulty === 'medium' }"
            @click="difficulty = 'medium'"
          >
            中等 (0.5秒)
          </button>
          <button 
            class="difficulty-btn" 
            :class="{ active: difficulty === 'hard' }"
            @click="difficulty = 'hard'"
          >
            困难 (0.3秒)
          </button>
        </div>
      </div>
      
      <button class="start-btn" @click="startGame">
        开始游戏
      </button>
    </div>

    <!-- 游戏界面 -->
    <div v-else-if="gameState === 'playing'" class="playing-screen">
      <div class="game-header">
        <div class="timer">
          <span>时间：</span>
          <span class="time-value">{{ timeLeft }}秒</span>
        </div>
        <div class="score">
          <span>分数：</span>
          <span class="score-value">{{ score }}</span>
        </div>
      </div>
      
      <div class="game-grid">
        <div 
          v-for="(cell, index) in grid" 
          :key="index"
          class="grid-cell"
          :class="{
            'black-block': cell === 'black',
            'white-block': cell === 'white',
            'clicked': clickedCells.includes(index)
          }"
          @click="handleCellClick(index)"
        >
          {{ cell === 'black' ? '●' : cell === 'white' ? '○' : '' }}
        </div>
      </div>
      
      <div class="game-tips">
        <p>点击 <span class="black-tip">黑色方块</span> 得分</p>
        <p>避开 <span class="white-tip">白色方块</span></p>
      </div>
    </div>

    <!-- 结束界面 -->
    <div v-else-if="gameState === 'end'" class="end-screen">
      <h2 class="end-title">游戏结束！</h2>
      
      <div class="result-display">
        <p class="final-score-label">最终得分</p>
        <p class="final-score-value">{{ score }}</p>
      </div>
      
      <div class="result-stats">
        <p>正确点击：{{ correctClicks }} 次</p>
        <p>错误点击：{{ wrongClicks }} 次</p>
        <p>漏掉方块：{{ missedBlocks }} 个</p>
      </div>
      
      <div class="end-buttons">
        <button class="play-again-btn" @click="playAgain">
          再来一次
        </button>
        <button class="exit-btn" @click="exitGame">
          退出游戏
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'

const gameState = ref('start')
const difficulty = ref('easy')
const score = ref(0)
const timeLeft = ref(30)
const grid = ref(Array(49).fill(null))
const clickedCells = ref([])

const correctClicks = ref(0)
const wrongClicks = ref(0)
const missedBlocks = ref(0)

let gameTimer = null
let blockTimer = null

const difficultySettings = {
  easy: 1000,
  medium: 500,
  hard: 300
}

const startGame = () => {
  score.value = 0
  timeLeft.value = 30
  grid.value = Array(49).fill(null)
  clickedCells.value = []
  correctClicks.value = 0
  wrongClicks.value = 0
  missedBlocks.value = 0
  
  gameState.value = 'playing'
  
  gameTimer = setInterval(() => {
    timeLeft.value--
    if (timeLeft.value <= 0) {
      endGame()
    }
  }, 1000)
  
  startBlockGeneration()
}

const startBlockGeneration = () => {
  const interval = difficultySettings[difficulty.value]
  
  blockTimer = setInterval(() => {
    generateBlock()
  }, interval)
}

const generateBlock = () => {
  const emptyCells = []
  for (let i = 0; i < 49; i++) {
    if (grid.value[i] === null && !clickedCells.value.includes(i)) {
      emptyCells.push(i)
    }
  }
  
  if (emptyCells.length > 0) {
    const randomIndex = emptyCells[Math.floor(Math.random() * emptyCells.length)]
    const isBlack = Math.random() > 0.5
    
    grid.value[randomIndex] = isBlack ? 'black' : 'white'
    
    setTimeout(() => {
      if (grid.value[randomIndex] === 'black' && !clickedCells.value.includes(randomIndex)) {
        score.value--
        missedBlocks.value++
        grid.value[randomIndex] = null
      } else if (grid.value[randomIndex] === 'white') {
        grid.value[randomIndex] = null
      }
    }, 2000)
  }
}

const handleCellClick = (index) => {
  if (clickedCells.value.includes(index)) return
  
  const cellValue = grid.value[index]
  
  if (cellValue === 'black') {
    score.value++
    correctClicks.value++
    clickedCells.value.push(index)
    grid.value[index] = null
  } else if (cellValue === 'white') {
    score.value--
    wrongClicks.value++
    clickedCells.value.push(index)
    grid.value[index] = null
  }
}

const endGame = () => {
  clearInterval(gameTimer)
  clearInterval(blockTimer)
  gameState.value = 'end'
}

const playAgain = () => {
  startGame()
}

const exitGame = () => {
  gameState.value = 'start'
  score.value = 0
  timeLeft.value = 30
  grid.value = Array(49).fill(null)
  clickedCells.value = []
  correctClicks.value = 0
  wrongClicks.value = 0
  missedBlocks.value = 0
}

onUnmounted(() => {
  clearInterval(gameTimer)
  clearInterval(blockTimer)
})
</script>

<style scoped>
.game-wrapper {
  width: 100%;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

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
  margin-bottom: 30px;
  font-size: 1.1rem;
}

.difficulty-selector {
  margin-bottom: 30px;
}

.difficulty-selector h3 {
  color: #333;
  margin-bottom: 15px;
}

.difficulty-buttons {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}

.difficulty-btn {
  padding: 12px 24px;
  border: 2px solid #667eea;
  background: white;
  color: #667eea;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.difficulty-btn:hover {
  background: #f0f2ff;
  transform: translateY(-2px);
}

.difficulty-btn.active {
  background: #667eea;
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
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
}

.start-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.playing-screen {
  text-align: center;
}

.game-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 10px;
}

.timer, .score {
  font-size: 1.2rem;
  color: #333;
}

.time-value {
  color: #e74c3c;
  font-weight: bold;
  font-size: 1.5rem;
}

.score-value {
  color: #27ae60;
  font-weight: bold;
  font-size: 1.5rem;
}

.game-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 5px;
  margin-bottom: 20px;
  aspect-ratio: 1;
}

.grid-cell {
  background: #e9ecef;
  border: 2px solid #dee2e6;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  cursor: pointer;
  transition: all 0.2s ease;
  aspect-ratio: 1;
}

.grid-cell:hover {
  transform: scale(1.05);
}

.black-block {
  background: #333;
  color: white;
  border-color: #222;
}

.white-block {
  background: white;
  color: #333;
  border-color: #333;
}

.clicked {
  opacity: 0.6;
  pointer-events: none;
}

.game-tips {
  display: flex;
  justify-content: space-around;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 10px;
}

.game-tips p {
  margin: 0;
  color: #666;
}

.black-tip {
  color: #333;
  font-weight: bold;
}

.white-tip {
  color: #e74c3c;
  font-weight: bold;
}

.end-screen {
  text-align: center;
}

.end-title {
  font-size: 2rem;
  color: #333;
  margin-bottom: 20px;
}

.result-display {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  border-radius: 15px;
  margin-bottom: 20px;
}

.final-score-label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.2rem;
  margin-bottom: 10px;
}

.final-score-value {
  color: white;
  font-size: 4rem;
  font-weight: bold;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.result-stats {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 20px;
}

.result-stats p {
  margin: 10px 0;
  color: #666;
}

.end-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.play-again-btn, .exit-btn {
  padding: 12px 30px;
  border: none;
  border-radius: 25px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.play-again-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.play-again-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.exit-btn {
  background: #6c757d;
  color: white;
}

.exit-btn:hover {
  background: #5a6268;
  transform: translateY(-2px);
}
</style>
