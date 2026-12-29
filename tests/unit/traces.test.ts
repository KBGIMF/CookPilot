import fc from 'fast-check'
import { test, expect } from 'vitest'
import { sample } from '../../src/engine'
import { dishes } from '../../src/recipes'
import { begin, focus, operate } from '../../src/session'
test('复杂菜单从头执行到结束，包括延迟确认', () => {
  fc.assert(
    fc.property(
      fc.shuffledSubarray(
        dishes.map((d) => d.id),
        { minLength: 1 },
      ),
      fc.integer({ min: 1, max: 2 }),
      fc.integer({ min: 1, max: 4 }),
      fc.integer({ min: 0, max: 40 }),
      (ids, n, people, late) => {
        let s = begin({ ...sample, ids, people, woks: n, burners: n, immediate: true }, 1000)
        let t = 1000
        for (let i = 0; i < 130; i++) {
          const { left, timers, current: x } = focus(s, t)
          if (!left.length) break
          if (!x) {
            t = Math.min(
              ...timers.map((y) => s.log[y.id].due),
              ...left.filter((y) => y.start > t).map((y) => y.start),
            )
            continue
          }
          const r = s.log[x.id]
          if (!r) s = operate(s, { kind: 'start', id: x.id }, t)
          else {
            t = Math.max(t, r.due) + late
            s = operate(s, { kind: 'done', id: x.id }, t)
          }
        }
        expect(focus(s, t).left).toHaveLength(0)
      },
    ),
    { numRuns: 200, seed: 2027 },
  )
}, 20000)
