import { describe, it, expect } from 'vitest'
import { calculateExecutionPlan } from '../composables/plannerLogic'
import type { VulnerabilityScript } from '../types/VulnerabilityScript'

describe('plannerLogic', () => {
  it('should handle basic linear dependencies', () => {
    const scripts: VulnerabilityScript[] = [
      { scriptId: 1, dependencies: [] },
      { scriptId: 2, dependencies: [1] },
      { scriptId: 3, dependencies: [2] },
    ]
    const plan = calculateExecutionPlan(scripts)
    expect(plan.waves).toEqual([[1], [2], [3]])
    expect(plan.efficiency).toBe(0.33)
    expect(plan.warnings).toHaveLength(0)
  })

  it('should handle parallel execution', () => {
    const scripts: VulnerabilityScript[] = [
      { scriptId: 1, dependencies: [] },
      { scriptId: 2, dependencies: [] },
      { scriptId: 3, dependencies: [1, 2] },
    ]
    const plan = calculateExecutionPlan(scripts)
    expect(plan.waves).toEqual([[1, 2], [3]])
    expect(plan.efficiency).toBe(0.5)
  })

  it('should handle missing dependencies and provide specific warnings', () => {
    const scripts: VulnerabilityScript[] = [
      { scriptId: 1, dependencies: [] },
      { scriptId: 2, dependencies: [1] },
      { scriptId: 3, dependencies: [1, 2] },
      { scriptId: 4, dependencies: [99] },
    ]
    const plan = calculateExecutionPlan(scripts)
    // Script 4 depends on 99 (missing), so it is SKIPPED
    expect(plan.waves).toEqual([[1], [2], [3]])
    expect(plan.warnings).toContain('Warning: Script 4 depends on missing script 99')
    expect(plan.efficiency).toBe(0.33) // 1 / 3 waves
  })

  it('should detect circular dependencies', () => {
    const scripts: VulnerabilityScript[] = [
      { scriptId: 1, dependencies: [2] },
      { scriptId: 2, dependencies: [1] },
    ]
    const plan = calculateExecutionPlan(scripts)
    expect(plan.waves).toEqual([])
    expect(plan.warnings).toContain(
      'Script 1 was skipped due to circular or broken dependency chain',
    )
    expect(plan.warnings).toContain(
      'Script 2 was skipped due to circular or broken dependency chain',
    )
    expect(plan.efficiency).toBe(0)
  })

  it('should handle empty input', () => {
    const plan = calculateExecutionPlan([])
    expect(plan.waves).toEqual([])
    expect(plan.efficiency).toBe(0)
    expect(plan.warnings).toEqual([])
  })

  it('should handle complex mixed graphs', () => {
    const scripts: VulnerabilityScript[] = [
      { scriptId: 1, dependencies: [] },
      { scriptId: 2, dependencies: [1] },
      { scriptId: 3, dependencies: [1] },
      { scriptId: 4, dependencies: [2, 3] },
      { scriptId: 5, dependencies: [] },
      { scriptId: 6, dependencies: [5, 99] }, // Missing 99 -> SKIPPED
    ]
    const plan = calculateExecutionPlan(scripts)
    // Wave 1: [1, 5]
    // Wave 2: [2, 3]
    // Wave 3: [4]
    expect(plan.waves).toHaveLength(3)
    expect(plan.waves[0]).toContain(1)
    expect(plan.waves[0]).toContain(5)
    expect(plan.waves[1]).toContain(2)
    expect(plan.waves[1]).toContain(3)
    expect(plan.waves[1]).not.toContain(6)
    expect(plan.waves[2]).toEqual([4])
    expect(plan.warnings).toContain('Warning: Script 6 depends on missing script 99')
  })

  it('check for duplicated script ids', () => {
    const scripts: VulnerabilityScript[] = [
      { scriptId: 1, dependencies: [] },
      { scriptId: 1, dependencies: [] },
    ]
    const plan = calculateExecutionPlan(scripts)
    expect(plan.warnings).toContain('Warning: Script 1 duplicatied')
  })

  it('wave should have 3 scripts max', () => {
    const scripts: VulnerabilityScript[] = [
      { scriptId: 1, dependencies: [] },
      { scriptId: 2, dependencies: [] },
      { scriptId: 3, dependencies: [] },
      { scriptId: 4, dependencies: [] },
      { scriptId: 5, dependencies: [1] },
      { scriptId: 6, dependencies: [2] },
    ]
    const plan = calculateExecutionPlan(scripts)
    expect(plan.waves).toEqual([[1, 2, 3], [4], [5, 6]])
    expect(plan.efficiency).toBe(0.33)
    expect(plan.warnings).toHaveLength(0)
  })
})
