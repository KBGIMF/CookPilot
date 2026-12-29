import { test, expect } from 'vitest'
import { schedule, sample, checkGraph, atTime, stamp } from '../../src/engine'
test('一锅三菜一饭，倒排预留三分钟', () => {
  const p = schedule(sample, 0, 5400)
  expect([p.start, p.end, p.active, p.earliest]).toEqual([1200, 5400, 3060, 5220])
  expect(p.holds.find((r) => r.key === 'ribs.heat' && r.resource === '炒锅1')).toMatchObject({
    start: 1680,
    end: 4560,
  })
  expect(p.slots.find((s) => s.id === 'egg.finish')!.start).toBe(4740)
  expect(p.slots.find((s) => s.id === 'greens.finish')!.start).toBe(5160)
  expect(p.slots.find((s) => s.id === 'rice.steam')!.start).toBe(2400)
  expect(() => checkGraph([{ ...p.slots[0], deps: [p.slots[0].id] }])).toThrow(/环/)
})
test('立即开始、迟到、跨天和设备缺失', () => {
  expect(schedule(sample, 0, null).end).toBe(4020)
  expect(schedule(sample, 0, 3000).end).toBe(4020)
  for (const m of [{ cooker: false }, { burners: 0 }, { woks: 0 }])
    expect(schedule({ ...sample, ...m }, 0, null).problems.length).toBeGreaterThan(0)
  const now = atTime(1, '23:45')
  expect(stamp(atTime(now, '00:15'))).toBe('00:15')
  expect(atTime(now, '00:15') - now).toBe(1800)
})
test('双灶双锅可趁炖煮炒菜，单灶不可', () => {
  for (const [woks, burners] of [
    [1, 1],
    [1, 2],
    [2, 1],
    [2, 2],
  ]) {
    const p = schedule({ ...sample, woks, burners }, 0, null)
    const start = p.slots.find((x) => x.id === 'egg.finish')!.start
    expect(start < 3360).toBe(woks === 2 && burners === 2)
  }
})
