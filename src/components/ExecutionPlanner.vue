<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useExecutionPlanner } from '../composables/useExecutionPlanner'
import testData from '../test.json'

const { plan, generatePlan, setScripts } = useExecutionPlanner()
const jsonInput = ref('')
const error = ref('')

const handleInput = () => {
  error.value = ''
  try {
    const data = JSON.parse(jsonInput.value)
    setScripts(data)
    generatePlan()
  } catch {
    error.value = 'Invalid JSON format'
  }
}

const loadSample = () => {
  jsonInput.value = JSON.stringify(testData, null, 2)
  handleInput()
}

onMounted(() => {
  loadSample()
})
</script>

<template>
  <div class="planner-container">
    <header>
      <h1>Script Execution Planner</h1>
      <button @click="loadSample" class="btn-secondary">Load Sample Data</button>
    </header>

    <main class="content">
      <section class="input-section">
        <label for="json-input">Input Scripts (JSON):</label>
        <textarea
          id="json-input"
          v-model="jsonInput"
          @input="handleInput"
          placeholder='[{"scriptId": 1, "dependencies": []}, ...]'
          :class="{ 'border-error': error }"
        ></textarea>
        <p v-if="error" class="text-error">{{ error }}</p>
      </section>

      <section class="results-section" v-if="plan">
        <div class="stats-card">
          <h3>Statistics</h3>
          <div class="stats-grid">
            <div class="stat-item">
              <span class="stat-label">Total Waves:</span>
              <span class="stat-value">{{ plan.waves.length }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Efficiency:</span>
              <span class="stat-value">{{ plan.efficiency }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Total Scripts:</span>
              <span class="stat-value">{{ plan.waves.flat().length }}</span>
            </div>
          </div>
        </div>

        <div v-if="plan.warnings.length > 0" class="warnings-box">
          <h4>Warnings ({{ plan.warnings.length }})</h4>
          <ul>
            <li v-for="(warning, index) in plan.warnings" :key="index" class="text-warning">
              {{ warning }}
            </li>
          </ul>
        </div>
      </section>

      <section class="empty-state" v-else>
        <p>Enter valid script JSON to see the execution plan.</p>
      </section>

      <div class="waves-container" v-if="plan">
        <h4>Execution Waves</h4>
        <div class="waves-grid">
          <div v-for="(wave, i) in plan.waves" :key="i" class="wave-card">
            <div class="wave-header">
              <span class="wave-title">Wave {{ i + 1 }}</span>
              <span class="wave-count">{{ wave.length }} scripts</span>
            </div>
            <div class="wave-scripts">
              <span v-for="id in wave" :key="id" class="script-badge">{{ id }}</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.planner-container {
  max-width: 1200px;
  height: 100vh;
  margin: 0 auto;
  padding: 1rem 2rem;
  overflow-y: auto;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  border-bottom: 2px solid #eee;
  padding-bottom: 1rem;
}

h1 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.5rem;
}

.content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

@media (max-width: 768px) {
  .content {
    grid-template-columns: 1fr;
  }
}
.input-section {
  display: flex;
  flex-direction: column;
  max-height: 450px;
}
.input-section label {
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #2c3e50;
}

textarea {
  height: 450px;
  padding: 1rem;
  border: 1px solid #ccc;
  border-radius: 8px;
  resize: none;
  background-color: #f8f9fa;
  overflow-y: auto;
}

textarea:focus {
  outline: none;
  border-color: #42b883;
  box-shadow: 0 0 0 2px rgba(66, 184, 131, 0.1);
}

.border-error {
  border-color: #e74c3c;
}

.text-error {
  color: #e74c3c;
  font-size: 0.85rem;
  margin-top: 0.5rem;
}

.btn-secondary {
  background-color: #42b883;
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: background-color 0.2s;
}

.btn-secondary:hover {
  background-color: #3aa876;
}

.results-section {
  margin-top: 2rem;
}

.stats-card {
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}
.stats-card h3 {
  margin: 0;
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-top: 1rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 0.8rem;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #2c3e50;
}

.warnings-box {
  background-color: #fff9f0;
  border-left: 4px solid #f39c12;
  padding: 1rem;
  margin-bottom: 1.5rem;
  border-radius: 0 8px 8px 0;
  max-height: 260px;
  overflow-y: auto;
}

.warnings-box h4 {
  margin-top: 0.5rem;
  color: #d35400;
}

.warnings-box ul {
  margin: 0;
  padding-left: 1rem;
}

.text-warning {
  color: #856404;
  font-size: 0.9rem;
  margin-bottom: 0.25rem;
}

.waves-container {
  grid-column: 1 / -1;
  border-top: 1px solid #eee;
}

.waves-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-top: 1rem;
}

.wave-card {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1rem;
  height: fit-content;
}

.wave-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.wave-title {
  font-weight: 700;
  color: #2c3e50;
}

.wave-count {
  font-size: 0.8rem;
  color: #6c757d;
  background: #e9ecef;
  padding: 0.2rem 0.5rem;
  border-radius: 10px;
}

.wave-scripts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.script-badge {
  background-color: #42b883;
  color: white;
  padding: 0.3rem 0.8rem;
  border-radius: 4px;
  font-size: 0.9rem;
  font-weight: 500;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
  border: 2px dashed #ddd;
  border-radius: 12px;
  color: #999;
}
</style>
