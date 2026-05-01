import type { ExecutionPlan } from '@/types/ExecutionPlan'
import type { VulnerabilityScript } from '@/types/VulnerabilityScript'

export function calculateExecutionPlan(scripts: VulnerabilityScript[]): ExecutionPlan {
  const warnings: string[] = []
  const waves: number[][] = []
  const processed = new Set<number>()
  const allIds = new Set(scripts.map((s) => s.scriptId))

  // 1. Preliminary analysis: identifying references to non-existent scripts or duplicated ids
  const scriptsWithMissingDeps = scripts.filter((s) =>
    s.dependencies.some((depId) => !allIds.has(depId)),
  )

  scriptsWithMissingDeps.forEach((s) => {
    const missing = s.dependencies.filter((depId) => !allIds.has(depId))
    missing.forEach((missingId) => {
      warnings.push(`Warning: Script ${s.scriptId} depends on missing script ${missingId}`)
    })
  })

  const existing = new Set<number>()
  const scriptsWithDuplicatedId = new Set<number>()

  scripts.forEach((s) => {
    if (existing.has(s.scriptId) && !scriptsWithDuplicatedId.has(s.scriptId)) {
      scriptsWithDuplicatedId.add(s.scriptId)
      warnings.push(`Warning: Script ${s.scriptId} duplicatied`)
    } else {
      existing.add(s.scriptId)
    }
  })

  // Filter only scripts whose dependencies exist in the current set
  const validScripts = scripts.filter(
    (s) =>
      !scriptsWithDuplicatedId.has(s.scriptId) &&
      s.dependencies.every((depId) => allIds.has(depId)),
  )

  // 2. Preparation for Topological Sorting (Kahn's Algorithm)

  // Adjacency list: maps each script to a list of scripts that depend on it ("children")
  const adj = new Map<number, number[]>()

  // In-degree counter: tracks how many dependencies each script is still waiting for
  const inDegree = new Map<number, number>()

  validScripts.forEach((s) => {
    inDegree.set(s.scriptId, s.dependencies.length)
    s.dependencies.forEach((depId) => {
      const dependents = adj.get(depId) || []
      dependents.push(s.scriptId)
      adj.set(depId, dependents)
    })
  })

  //Initialize the first wave: scripts with zero dependencies (inDegree === 0)
  let queue = validScripts
    .filter((s) => (inDegree.get(s.scriptId) || 0) === 0)
    .map((s) => s.scriptId)

  // 3. Execution wave formation process
  const maxScriptInWave = 3

  while (queue.length > 0) {
    const tempQueue = [...queue]

    // Divide the wave into a maximum of 3 scripts each
    while (tempQueue.length > 0) {
      waves.push(tempQueue.splice(0, maxScriptInWave))
    }

    const nextQueue: number[] = []

    // Process each script in the current wave
    for (const currentId of queue) {
      processed.add(currentId) // Mark as executed

      // Retrieve the list of dependent scripts
      const dependents = adj.get(currentId) || []
      for (const dep of dependents) {
        // Decrease the in-degree counter for each dependent script
        const count = inDegree.get(dep)! - 1
        inDegree.set(dep, count)

        // If all dependencies are satisfied, add the script to the next wave
        if (count === 0) nextQueue.push(dep)
      }
    }
    queue = nextQueue
  }

  // 4. Post-processing: checking for circular dependencies
  validScripts.forEach((s) => {
    if (!processed.has(s.scriptId)) {
      warnings.push(`Script ${s.scriptId} was skipped due to circular or broken dependency chain`)
    }
  })

  // Efficiency calculation: based on the total number of execution waves
  const efficiency = waves.length > 0 ? 1 / waves.length : 0

  return {
    waves,
    warnings,
    efficiency: Number(efficiency.toFixed(2)),
  }
}
