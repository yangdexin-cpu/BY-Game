<template>
  <div class="game-wrapper" :class="`theme-${currentTheme}`">
    <div v-if="gameState === 'start'" class="start-screen">
      <h1 class="game-title">别踩白块</h1>
      <p class="game-description">点击黑色方块得分，避免点击白色方块！</p>
      
      <div class="mode-selector">
        <h3>选择模式：</h3>
        <div class="mode-buttons">
          <button 
            class="mode-btn" 
            :class="{ active: gameMode === 'classic' }"
            @click="gameMode = 'classic'"
          >
            经典模式
          </button>
          <button 
            class="mode-btn" 
            :class="{ active: gameMode === 'level' }"
            @click="gameMode = 'level'"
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
            @click="selectLevel(lvl)"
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
            @click="currentTheme = theme.id"
          >
            {{ theme.name }}
          </button>
        </div>
      </div>
      
      <button class="start-btn" @click="startGame">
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

    <div v-else-if="gameState === 'playing' || gameState === 'paused'" class="playing-screen">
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
          @click="handleCellClick(index)"
        >
          <span class="cell-icon">
            {{ cell === 'black' ? '●' : cell === 'white' ? '○' : '' }}
          </span>
        </div>
      </div>
      
      <div class="game-controls">
        <button class="pause-btn" @click="gameState === 'paused' ? resumeGame() : pauseGame()">
          {{ gameState === 'paused' ? '▶️ 继续' : '⏸️ 暂停' }}
        </button>
        <button class="quit-btn" @click="confirmQuit">
          🚪 退出
        </button>
      </div>
      
      <div class="game-tips">
        <p>点击 <span class="black-tip">黑色方块</span> 得分</p>
        <p>避开 <span class="white-tip">白色方块</span></p>
        <p>连续正确获得 <span class="combo-tip">连击加成</span></p>
      </div>
      
      <div v-if="gameState === 'paused'" class="pause-overlay">
        <div class="pause-panel">
          <h2>游戏暂停</h2>
          <div class="pause-buttons">
            <button class="resume-btn" @click="resumeGame">
              ▶️ 继续游戏
            </button>
            <button class="quit-pause-btn" @click="confirmQuit">
              🚪 退出游戏
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="gameState === 'end'" class="end-screen">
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
        <button class="play-again-btn" @click="playAgain">
          🔄 再来一次
        </button>
        <button v-if="gameMode === 'level' && levelPassed && currentLevel < 10" class="next-level-btn" @click="nextLevel">
          ➡️ 下一关
        </button>
        <button class="exit-btn" @click="exitGame">
          🏠 返回主页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted, watch } from 'vue'

const gameState = ref('start')
const gameMode = ref('classic')
const difficulty = ref('easy')
const currentLevel = ref(1)
const currentTheme = ref('default')

const score = ref(0)
const timeLeft = ref(30)
const lives = ref(3)
const maxLives = ref(3)
const combo = ref(0)
const maxCombo = ref(0)
const multiplier = ref(1)

const grid = ref(Array(49).fill(null))
const clickedCells = ref([])

const correctClicks = ref(0)
const wrongClicks = ref(0)
const missedBlocks = ref(0)

const isShaking = ref(false)
const correctFlash = ref(null)
const wrongFlash = ref(null)

const levelTarget = ref(0)
const levelPassed = ref(false)
const earnedStars = ref(0)

let gameTimer = null
let blockTimer = null
let currentInterval = 1000
let elapsedTime = 0
let blockTimeouts = []

const difficultySettings = {
  easy: { baseInterval: 1000, blockLifetime: 2500 },
  medium: { baseInterval: 500, blockLifetime: 2000 },
  hard: { baseInterval: 300, blockLifetime: 1500 }
}

const levelConfigs = [
  { target: 10, baseInterval: 1000, blockLifetime: 2500, time: 30 },
  { target: 15, baseInterval: 900, blockLifetime: 2400, time: 30 },
  { target: 20, baseInterval: 800, blockLifetime: 2300, time: 30 },
  { target: 25, baseInterval: 700, blockLifetime: 2200, time: 30 },
  { target: 30, baseInterval: 600, blockLifetime: 2100, time: 30 },
  { target: 40, baseInterval: 500, blockLifetime: 2000, time: 30 },
  { target: 50, baseInterval: 450, blockLifetime: 1900, time: 30 },
  { target: 60, baseInterval: 400, blockLifetime: 1800, time: 30 },
  { target: 75, baseInterval: 350, blockLifetime: 1700, time: 30 },
  { target: 100, baseInterval: 300, blockLifetime: 1500, time: 30 }
]

const themes = [
  { id: 'default', name: '经典', preview: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { id: 'ocean', name: '海洋', preview: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
  { id: 'sunset', name: '日落', preview: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' },
  { id: 'forest', name: '森林', preview: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' },
  { id: 'dark', name: '暗夜', preview: 'linear-gradient(135deg, #434343 0%, #000000 100%)' }
]

const gameProgress = ref(JSON.parse(localStorage.getItem('dontStepWhiteBlock_progress') || '{}'))
const historyRecords = ref(JSON.parse(localStorage.getItem('dontStepWhiteBlock_history') || '[]'))
const leaderboard = ref(JSON.parse(localStorage.getItem('dontStepWhiteBlock_leaderboard') || '[]'))

const saveProgress = () => {
  localStorage.setItem('dontStepWhiteBlock_progress', JSON.stringify(gameProgress.value))
}

const saveHistory = (record) => {
  historyRecords.value.unshift(record)
  if (historyRecords.value.length > 20) {
    historyRecords.value = historyRecords.value.slice(0, 20)
  }
  localStorage.setItem('dontStepWhiteBlock_history', JSON.stringify(historyRecords.value))
}

const updateLeaderboard = (score) => {
  const newRecord = {
    score: score,
    date: new Date().toISOString()
  }
  leaderboard.value.push(newRecord)
  leaderboard.value.sort((a, b) => b.score - a.score)
  if (leaderboard.value.length > 10) {
    leaderboard.value = leaderboard.value.slice(0, 10)
  }
  localStorage.setItem('dontStepWhiteBlock_leaderboard', JSON.stringify(leaderboard.value))
}

const isLevelUnlocked = (level) => {
  if (level === 1) return true
  return gameProgress.value[level - 1]?.passed || false
}

const getLevelStars = (level) => {
  return gameProgress.value[level]?.stars || 0
}

const getLevelTarget = (level) => {
  return levelConfigs[level - 1]?.target || 0
}

const selectLevel = (level) => {
  if (isLevelUnlocked(level)) {
    currentLevel.value = level
  }
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

const audioContext = ref(null)

const playSound = (type) => {
  if (!audioContext.value) {
    audioContext.value = new (window.AudioContext || window.webkitAudioContext)()
  }
  
  const oscillator = audioContext.value.createOscillator()
  const gainNode = audioContext.value.createGain()
  
  oscillator.connect(gainNode)
  gainNode.connect(audioContext.value.destination)
  
  switch (type) {
    case 'correct':
      oscillator.frequency.value = 523.25
      oscillator.type = 'sine'
      gainNode.gain.setValueAtTime(0.3, audioContext.value.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.value.currentTime + 0.1)
      break
    case 'wrong':
      oscillator.frequency.value = 200
      oscillator.type = 'sawtooth'
      gainNode.gain.setValueAtTime(0.2, audioContext.value.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.value.currentTime + 0.2)
      break
    case 'combo':
      oscillator.frequency.value = 784
      oscillator.type = 'triangle'
      gainNode.gain.setValueAtTime(0.25, audioContext.value.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.value.currentTime + 0.15)
      break
    case 'gameover':
      oscillator.frequency.value = 150
      oscillator.type = 'sawtooth'
      gainNode.gain.setValueAtTime(0.3, audioContext.value.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.value.currentTime + 0.5)
      break
  }
  
  oscillator.start()
  oscillator.stop(audioContext.value.currentTime + 0.5)
}

const triggerVibration = (type) => {
  if (navigator.vibrate) {
    switch (type) {
      case 'correct':
        navigator.vibrate(50)
        break
      case 'wrong':
        navigator.vibrate([100, 50, 100])
        break
      case 'combo':
        navigator.vibrate([50, 30, 50, 30, 50])
        break
    }
  }
}

const updateMultiplier = () => {
  if (combo.value >= 20) {
    multiplier.value = 3
  } else if (combo.value >= 15) {
    multiplier.value = 2.5
  } else if (combo.value >= 10) {
    multiplier.value = 2
  } else if (combo.value >= 5) {
    multiplier.value = 1.5
  } else if (combo.value >= 3) {
    multiplier.value = 1.2
  } else {
    multiplier.value = 1
  }
}

const getCurrentConfig = () => {
  if (gameMode.value === 'level') {
    return levelConfigs[currentLevel.value - 1]
  }
  return difficultySettings[difficulty.value]
}

const calculateAcceleration = () => {
  const totalTime = gameMode.value === 'level' ? levelConfigs[currentLevel.value - 1].time : 30
  const progress = elapsedTime / totalTime
  
  const minMultiplier = 0.6
  const maxMultiplier = 1
  
  return minMultiplier + (maxMultiplier - minMultiplier) * (1 - progress)
}

const startGame = () => {
  score.value = 0
  combo.value = 0
  maxCombo.value = 0
  multiplier.value = 1
  lives.value = maxLives.value
  elapsedTime = 0
  
  const config = getCurrentConfig()
  currentInterval = config.baseInterval
  timeLeft.value = gameMode.value === 'level' ? config.time : 30
  
  if (gameMode.value === 'level') {
    levelTarget.value = config.target
  }
  
  grid.value = Array(49).fill(null)
  clickedCells.value = []
  correctClicks.value = 0
  wrongClicks.value = 0
  missedBlocks.value = 0
  levelPassed.value = false
  earnedStars.value = 0
  
  gameState.value = 'playing'
  
  gameTimer = setInterval(() => {
    timeLeft.value--
    elapsedTime++
    
    const acceleration = calculateAcceleration()
    updateBlockInterval(acceleration)
    
    if (timeLeft.value <= 0) {
      endGame()
    }
  }, 1000)
  
  startBlockGeneration()
}

const updateBlockInterval = (acceleration) => {
  const config = getCurrentConfig()
  const newInterval = Math.floor(config.baseInterval * acceleration)
  
  if (newInterval !== currentInterval && blockTimer) {
    clearInterval(blockTimer)
    currentInterval = newInterval
    blockTimer = setInterval(() => {
      generateBlock()
    }, currentInterval)
  }
}

const startBlockGeneration = () => {
  const config = getCurrentConfig()
  currentInterval = config.baseInterval
  
  blockTimer = setInterval(() => {
    generateBlock()
  }, currentInterval)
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
    const isBlack = Math.random() > 0.3
    
    grid.value[randomIndex] = isBlack ? 'black' : 'white'
    
    const config = getCurrentConfig()
    const lifetime = config.blockLifetime
    
    const timeout = setTimeout(() => {
      if (grid.value[randomIndex] === 'black' && !clickedCells.value.includes(randomIndex)) {
        missBlackBlock(randomIndex)
      } else if (grid.value[randomIndex] === 'white') {
        grid.value[randomIndex] = null
      }
    }, lifetime)
    
    blockTimeouts.push(timeout)
  }
}

const missBlackBlock = (index) => {
  score.value = Math.max(0, score.value - 1)
  missedBlocks.value++
  combo.value = 0
  multiplier.value = 1
  lives.value--
  grid.value[index] = null
  
  playSound('wrong')
  triggerVibration('wrong')
  triggerShake()
  
  if (lives.value <= 0) {
    endGame()
  }
}

const triggerShake = () => {
  isShaking.value = true
  setTimeout(() => {
    isShaking.value = false
  }, 300)
}

const handleCellClick = (index) => {
  if (clickedCells.value.includes(index) || gameState.value !== 'playing') return
  
  const cellValue = grid.value[index]
  
  if (cellValue === 'black') {
    combo.value++
    if (combo.value > maxCombo.value) {
      maxCombo.value = combo.value
    }
    updateMultiplier()
    
    const points = Math.floor(1 * multiplier.value)
    score.value += points
    correctClicks.value++
    
    correctFlash.value = index
    setTimeout(() => {
      correctFlash.value = null
    }, 200)
    
    clickedCells.value.push(index)
    grid.value[index] = null
    
    playSound('correct')
    triggerVibration('correct')
    
    if (combo.value > 0 && combo.value % 5 === 0) {
      playSound('combo')
      triggerVibration('combo')
    }
  } else if (cellValue === 'white') {
    score.value = Math.max(0, score.value - 1)
    wrongClicks.value++
    combo.value = 0
    multiplier.value = 1
    lives.value--
    
    wrongFlash.value = index
    setTimeout(() => {
      wrongFlash.value = null
    }, 200)
    
    clickedCells.value.push(index)
    grid.value[index] = null
    
    playSound('wrong')
    triggerVibration('wrong')
    triggerShake()
    
    if (lives.value <= 0) {
      endGame()
    }
  }
}

const pauseGame = () => {
  gameState.value = 'paused'
  clearInterval(gameTimer)
  clearInterval(blockTimer)
}

const resumeGame = () => {
  gameState.value = 'playing'
  
  gameTimer = setInterval(() => {
    timeLeft.value--
    elapsedTime++
    
    const acceleration = calculateAcceleration()
    updateBlockInterval(acceleration)
    
    if (timeLeft.value <= 0) {
      endGame()
    }
  }, 1000)
  
  startBlockGeneration()
}

const confirmQuit = () => {
  if (confirm('确定要退出游戏吗？当前进度将不会保存。')) {
    exitGame()
  }
}

const endGame = () => {
  clearInterval(gameTimer)
  clearInterval(blockTimer)
  blockTimeouts.forEach(timeout => clearTimeout(timeout))
  blockTimeouts = []
  
  if (gameMode.value === 'level') {
    levelPassed.value = score.value >= levelTarget.value
    
    if (levelPassed.value) {
      const ratio = score.value / levelTarget.value
      if (ratio >= 2) {
        earnedStars.value = 3
      } else if (ratio >= 1.5) {
        earnedStars.value = 2
      } else {
        earnedStars.value = 1
      }
      
      const currentStars = gameProgress.value[currentLevel.value]?.stars || 0
      if (earnedStars.value > currentStars) {
        gameProgress.value[currentLevel.value] = {
          passed: true,
          stars: earnedStars.value,
          bestScore: Math.max(gameProgress.value[currentLevel.value]?.bestScore || 0, score.value)
        }
      }
      
      if (currentLevel.value < 10 && !gameProgress.value[currentLevel.value + 1]) {
        gameProgress.value[currentLevel.value + 1] = {
          passed: false,
          stars: 0,
          bestScore: 0
        }
      }
      
      saveProgress()
    }
  }
  
  const record = {
    score: score.value,
    mode: gameMode.value,
    difficulty: difficulty.value,
    level: currentLevel.value,
    date: new Date().toISOString(),
    maxCombo: maxCombo.value
  }
  saveHistory(record)
  updateLeaderboard(score.value)
  
  playSound('gameover')
  
  gameState.value = 'end'
}

const playAgain = () => {
  startGame()
}

const nextLevel = () => {
  if (currentLevel.value < 10) {
    currentLevel.value++
    startGame()
  }
}

const exitGame = () => {
  clearInterval(gameTimer)
  clearInterval(blockTimer)
  blockTimeouts.forEach(timeout => clearTimeout(timeout))
  blockTimeouts = []
  
  gameState.value = 'start'
  score.value = 0
  timeLeft.value = 30
  grid.value = Array(49).fill(null)
  clickedCells.value = []
  correctClicks.value = 0
  wrongClicks.value = 0
  missedBlocks.value = 0
  combo.value = 0
  maxCombo.value = 0
  multiplier.value = 1
  lives.value = maxLives.value
}

onUnmounted(() => {
  clearInterval(gameTimer)
  clearInterval(blockTimer)
  blockTimeouts.forEach(timeout => clearTimeout(timeout))
})
</script>

<style scoped>
.game-wrapper {
  width: 100%;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  position: relative;
  max-height: 95vh;
  overflow-y: auto;
}

.game-wrapper::-webkit-scrollbar {
  width: 8px;
}

.game-wrapper::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 4px;
}

.game-wrapper::-webkit-scrollbar-thumb {
  background: rgba(102, 126, 234, 0.5);
  border-radius: 4px;
}

.theme-default {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.theme-ocean {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.theme-sunset {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.theme-forest {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.theme-dark {
  background: linear-gradient(135deg, #434343 0%, #000000 100%);
}

.theme-dark .game-wrapper {
  background: rgba(30, 30, 30, 0.95);
}

.theme-dark .game-title,
.theme-dark .game-description,
.theme-dark h3,
.theme-dark .result-stats p {
  color: #e0e0e0;
}

.theme-dark .final-score-label {
  color: rgba(255, 255, 255, 0.9);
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

.pause-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 20px;
  z-index: 10;
}

.pause-panel {
  background: white;
  padding: 40px;
  border-radius: 15px;
  text-align: center;
}

.pause-panel h2 {
  margin-bottom: 30px;
  color: #333;
}

.pause-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.resume-btn,
.quit-pause-btn {
  padding: 12px 30px;
  border: none;
  border-radius: 25px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.resume-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.quit-pause-btn {
  background: #6c757d;
  color: white;
}

.resume-btn:hover,
.quit-pause-btn:hover {
  transform: translateY(-2px);
}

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
  .game-wrapper {
    padding: 15px;
  }
  
  .game-title {
    font-size: 1.8rem;
  }
  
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
  
  .final-score-value {
    font-size: 2.5rem;
  }
  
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
