<template>
  <div class="game-wrapper" :class="`theme-${currentTheme}`">
    <StartScreen 
      v-if="gameState === 'start'"
      v-model:gameMode="gameMode"
      v-model:difficulty="difficulty"
      v-model:currentTheme="currentTheme"
      :currentLevel="currentLevel"
      :themes="themes"
      :historyRecords="historyRecords"
      :leaderboard="leaderboard"
      :isLevelUnlocked="isLevelUnlocked"
      :getLevelStars="getLevelStars"
      :getLevelTarget="getLevelTarget"
      :formatDate="formatDate"
      @selectLevel="selectLevel"
      @start="startGame"
    />

    <div v-else-if="gameState === 'playing' || gameState === 'paused'" class="playing-container">
      <PlayingScreen
        :timeLeft="timeLeft"
        :lives="lives"
        :maxLives="maxLives"
        :score="score"
        :combo="combo"
        :multiplier="multiplier"
        :grid="grid"
        :clickedCells="clickedCells"
        :isShaking="isShaking"
        :correctFlash="correctFlash"
        :wrongFlash="wrongFlash"
        :gameMode="gameMode"
        :currentLevel="currentLevel"
        :levelTarget="levelTarget"
        @cellClick="handleCellClick"
        @pause="pauseGame"
        @quit="confirmQuit"
      />
      
      <PauseOverlay 
        v-if="gameState === 'paused'"
        @resume="resumeGame"
        @quit="confirmQuit"
      />
    </div>

    <EndScreen 
      v-else-if="gameState === 'end'"
      :score="score"
      :maxCombo="maxCombo"
      :correctClicks="correctClicks"
      :wrongClicks="wrongClicks"
      :missedBlocks="missedBlocks"
      :gameMode="gameMode"
      :levelPassed="levelPassed"
      :earnedStars="earnedStars"
      :currentLevel="currentLevel"
      :levelTarget="levelTarget"
      @playAgain="playAgain"
      @nextLevel="nextLevel"
      @exit="exitGame"
    />
  </div>
</template>

<script setup>
import StartScreen from './StartScreen.vue'
import PlayingScreen from './PlayingScreen.vue'
import PauseOverlay from './PauseOverlay.vue'
import EndScreen from './EndScreen.vue'
import { useGameEngine, themes } from '../composables/useGameEngine'

const {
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
  
  isLevelUnlocked,
  getLevelStars,
  getLevelTarget,
  selectLevel,
  formatDate,
  startGame,
  pauseGame,
  resumeGame,
  confirmQuit,
  playAgain,
  nextLevel,
  exitGame,
  handleCellClick
} = useGameEngine()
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

.playing-container {
  position: relative;
}

@media (max-width: 480px) {
  .game-wrapper {
    padding: 15px;
  }
}
</style>
