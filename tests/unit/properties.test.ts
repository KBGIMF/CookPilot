import fc from 'fast-check'
import { test, expect } from 'vitest'
import { sample, schedule, validate } from '../../src/engine'
import { dishes } from '../../src/recipes'
test('1000 组菜单资源、依赖、时长及确定性', () => {
  fc.assert(
    fc.property(
      fc.shuffledSubarray(
        dishes.map((d) => d.id),
        { minLength: 1 },
      ),
      fc.integer({ min: 1, max: 4 }),
      fc.integer({ min: 1, max: 2 }),
      fc.integer({ min: 1, max: 2 }),
      fc.integer({ min: 1, max: 12000 }),
      (ids, people, woks, burners, t) => {
        const m = { ...sample, ids, people, woks, burners }
        const p = schedule(m, 0, t)
        validate(p, m)
        expect(p.slots.every((s) => s.end - s.start === s.seconds)).toBe(true)
        expect(p.slots.filter((s) => s.id.endsWith('.finish'))).toHaveLength(ids.length)
        expect(schedule(m, 0, t).end).toBe(p.end)
      },
    ),
    { seed: 2026, numRuns: 1000 },
  )
})
