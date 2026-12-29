import { test, expect } from 'vitest'
import { sample, stamp } from '../../src/engine'
import { begin, operate, focus, clockSkew } from '../../src/session'
test('到期仍占锅，延时8分钟，撤销恢复', () => {
  let s = operate(begin(sample, 100000, true), { kind: 'incident' }, 100000)
  const id = 'ribs.second'
  expect(focus(s, s.clock).current?.id).toBe(id)
  expect(s.log[id].done).toBeUndefined()
  const old = s.log
  s = operate(s, { kind: 'delay', id, minutes: 8 }, s.clock)
  expect(stamp(s.plan.end)).toBe('18:35')
  expect(stamp(s.plan.slots.find((x) => x.id === 'egg.finish')!.start)).toBe('18:24')
  expect(s.log['rice.finish']).toEqual(old['rice.finish'])
  s = operate(s, { kind: 'undo' }, s.clock)
  expect(stamp(s.plan.end)).toBe('18:30')
})
test('遍历整餐，重复确认无效，真实状态可恢复', () => {
  let s = begin(sample, 100000, true)
  let parallel = false
  for (let i = 0; i < 100; i++) {
    const f = focus(s, s.clock)
    if (f.timers.length === 2) parallel = true
    if (!f.left.length) break
    const x = f.current
    if (!x) {
      s = operate(s, { kind: 'jump' }, s.clock)
      continue
    }
    if (!s.log[x.id]) s = operate(s, { kind: 'start', id: x.id }, s.clock)
    const due = s.log[x.id].due
    s = operate(JSON.parse(JSON.stringify(s)), { kind: 'done', id: x.id }, due)
    expect(operate(s, { kind: 'done', id: x.id }, due)).toBe(s)
  }
  expect(focus(s, s.clock).left).toHaveLength(0)
  expect(parallel).toBe(true)
  expect(stamp(s.clock)).toBe('18:30')
})
test('提前完成、临时中断、时钟变化', () => {
  let s = begin({ ...sample, immediate: true }, 100)
  s = operate(s, { kind: 'start', id: 'ribs.prep' }, 100)
  s = operate(s, { kind: 'done', id: 'ribs.prep' }, 150)
  expect(s.plan.end).toBeLessThan(4120)
  s = operate(s, { kind: 'interrupt' }, 160)
  expect(operate(s, { kind: 'start', id: 'ribs.fry' }, 175)).toBe(s)
  expect(operate(s, { kind: 'resume' }, 300).interrupted).toBeUndefined()
  expect(clockSkew(-30, 20)).toBe(true)
})
