import { ref, onUnmounted } from 'vue'

export const difficultySettings = {
  easy: { baseInterval: 1000, blockLifetime: 2500 },
  medium: { baseInterval: 500, blockLifetime: 2000 },
  hard: { baseInterval: 300, blockLifetime: 1500 }
}

export const levelConfigs = [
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

export const themes = [
  { id: 'default', name: '经典', preview: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { id: 'ocean', name: '海洋', preview: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
  { id: 'sunset', name: '日落', preview: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' },
  { id: 'forest', name: '森林', preview: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' },
  { id: 'dark', name: '暗夜', preview: 'linear-gradient(135deg, #434343 0%, #000000 100%)' }
]

export function useGameEngine() {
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

  const gameProgress = ref(JSON.parse(localStorage.getItem('dontStepWhiteBlock_progress') || '{}'))
  const historyRecords = ref(JSON.parse(localStorage.getItem('dontStepWhiteBlock_history') || '[]'))
  const leaderboard = ref(JSON.parse(localStorage.getItem('dontStepWhiteBlock_leaderboard') || '[]'))

  const audioContext = ref(null)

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

  const triggerShake = () => {
    isShaking.value = true
    setTimeout(() => {
      isShaking.value = false
    }, 300)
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

  const startBlockGeneration = () => {
    const config = getCurrentConfig()
    currentInterval = config.baseInterval
    
    blockTimer = setInterval(() => {
      generateBlock()
    }, currentInterval)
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

  const cleanup = () => {
    clearInterval(gameTimer)
    clearInterval(blockTimer)
    blockTimeouts.forEach(timeout => clearTimeout(timeout))
  }

  onUnmounted(() => {
    cleanup()
  })

  return {
    gameState,
    gameMode,
    difficulty,
    currentLevel,
    currentTheme,
    score,
    timeLeft,
    lives,
    maxLives,
    combo,
    maxCombo,
    multiplier,
    grid,
    clickedCells,
    correctClicks,
    wrongClicks,
    missedBlocks,
    isShaking,
    correctFlash,
    wrongFlash,
    levelTarget,
    levelPassed,
    earnedStars,
    historyRecords,
    leaderboard,
    themes,
    
    isLevelUnlocked,
    getLevelStars,
    getLevelTarget,
    selectLevel,
    formatDate,
    startGame,
    pauseGame,
    resumeGame,
    confirmQuit,
    endGame,
    playAgain,
    nextLevel,
    exitGame,
    handleCellClick,
    cleanup
  }
}
