<script setup lang="ts">
import ExecutionPlanner from './components/ExecutionPlanner.vue'
</script>

<template>
  <ExecutionPlanner />
</template>

<style>
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  width: 100%;
  overflow: hidden;
  background-color: #f0f2f5;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}

#app {
  height: 100%;
  width: 100%;
}

* {
  box-sizing: border-box;
}
</style>
