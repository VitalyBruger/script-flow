import { ref, computed } from 'vue'
import { calculateExecutionPlan } from './plannerLogic'
import type { VulnerabilityScript } from '@/types/VulnerabilityScript'
import type { ExecutionPlan } from '@/types/ExecutionPlan'

export function useExecutionPlanner() {
  const scripts = ref<VulnerabilityScript[]>([])
  const plan = ref<ExecutionPlan | null>(null)
  const isCalculating = ref(false)

  const setScripts = (newScripts: VulnerabilityScript[]) => {
    scripts.value = newScripts
  }

  const generatePlan = () => {
    isCalculating.value = true
    try {
      plan.value = calculateExecutionPlan(scripts.value)
    } finally {
      isCalculating.value = false
    }
  }

  return {
    scripts,
    plan,
    isCalculating,
    setScripts,
    generatePlan,
  }
}
