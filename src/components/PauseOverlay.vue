<template>
  <div class="pause-overlay">
    <div class="pause-panel">
      <h2>游戏暂停</h2>
      <div class="pause-buttons">
        <button class="resume-btn" @click="$emit('resume')">
          ▶️ 继续游戏
        </button>
        <button class="quit-pause-btn" @click="$emit('quit')">
          🚪 退出游戏
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineEmits(['resume', 'quit'])
</script>

<style scoped>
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
</style>
