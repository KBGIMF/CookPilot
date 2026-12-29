import { dish, extra, prepExtra, type Action } from './recipes'

export interface Menu {
  ids: string[]
  people: number
  woks: number
  burners: number
  cooker: boolean
  time: string
  immediate: boolean
}
export const sample: Menu = {
  ids: ['ribs', 'egg', 'greens', 'rice'],
  people: 2,
  woks: 1,
  burners: 1,
  cooker: true,
  time: '18:30',
  immediate: false,
}
export const minute = 60
export type Actual = { start: number; due: number; done?: number }
export type Ledger = Record<string, Actual>
type Tool = 'wok' | 'rice' | 'none'
export interface Step {
  id: string
  food: string
  title: string
  detail: string
  seconds: number
  passive: boolean
  critical: boolean
  deps: string[]
}
type Block = { key: string; tool: Tool; steps: Step[]; tail: boolean }
export interface Slot extends Step {
  start: number
  end: number
  resources: string[]
  group: string
}
export interface Hold {
  key: string
  start: number
  end: number
  resource: string
}
export interface Plan {
  slots: Slot[]
  holds: Hold[]
  start: number
  end: number
  earliest: number
  active: number
  target: number | null
  problems: string[]
}

export function issues(m: Menu) {
  const errors: string[] = []
  if (!m.ids.length) errors.push('先选一道想做的菜')
  if (m.ids.includes('rice') && !m.cooker) errors.push('煮米饭需要电饭煲，请更改设备或移除米饭')
  if (m.ids.some((i) => !dish(i).tool)) {
    if (!m.woks) errors.push('需要至少 1 口炒锅')
    if (!m.burners) errors.push('需要至少 1 个灶眼')
  }
  return errors
}

export function checkGraph(steps: Step[]) {
  const byId = new Map(steps.map((s) => [s.id, s]))
  const seen = new Set<string>(),
    path = new Set<string>()
  function visit(id: string) {
    if (seen.has(id)) return
    if (path.has(id)) throw Error('依赖环 ' + id)
    const s = byId.get(id)
    if (!s || s.seconds <= 0) throw Error('步骤缺失或用时无效 ' + id)
    path.add(id)
    s.deps.forEach(visit)
    path.delete(id)
    seen.add(id)
  }
  if (byId.size !== steps.length) throw Error('步骤重复')
  steps.forEach((s) => visit(s.id))
}

// Each block reserves its equipment continuously, including unattended intervals.
function blocks(m: Menu, variant: number): Block[] {
  const rows: Block[] = []
  const foods = m.ids.map(dish).sort((a, b) => b.hold - a.hold)
  const hot = foods.filter((d) => !d.tool && d.id !== 'ribs')
  const tails = foods.filter((d) => d.id !== 'ribs' && d.id !== 'rice')
  const last = hot.at(-1)
  function add(food: string, key: string, tool: Tool = 'none', tail = false) {
    const steps: Step[] = []
    rows.push({ key: food + '.' + key, tool, steps, tail })
    return (part: string, action: Action, passive = false, critical = false, dep?: string) => {
      const id = food + '.' + part
      const prev = dep ?? steps.at(-1)?.id
      steps.push({
        food,
        id,
        title: action[0],
        seconds: 60 * action[1],
        detail: action[2],
        passive,
        critical,
        deps: prev ? [prev] : [],
      })
    }
  }
  const prep = (id: string): Action => {
    const d = dish(id)
    return [d.prep[0], d.prep[1] + prepExtra(d, m.people), d.prep[2]]
  }
  if (m.ids.includes('ribs')) {
    add('ribs', 'prep')('prep', prep('ribs'))
    const r = add('ribs', 'heat', 'wok')
    r(
      'fry',
      [
        '煎炒排骨，加水调味',
        6,
        '热油放姜，下排骨翻炒至表面变色。加入生抽和糖，加热水没过排骨。烧开后转小火，确认开始炖煮。',
      ],
      false,
      true,
      'ribs.prep',
    )
    r('first', ['小火炖排骨', 18, '保持小火，留意汤汁，勿离开厨房。'], true)
    r(
      'check',
      ['检查排骨水量和火力', 1, '小心蒸汽，轻翻排骨，汤汁过少时补热水。确认继续小火炖煮。'],
      false,
      true,
    )
    r(
      'second',
      ['继续炖排骨', 17, '检查排骨是否熟透和软烂，汤汁不足先补热水。仍需炖煮可直接加时。'],
      true,
    )
    r('finish', dish('ribs').finish, false, true)
    if (hot.length)
      r('wash', ['清洁炒锅', 2, '确认关火并已盛出，待锅温合适再清洗，擦干备用。'], false, true)
    add('ribs', 'clean')(
      'clean',
      ['清洗双手和刀具', 2, '清洗接触生肉的双手、刀具及砧板，备菜时注意生熟分开。'],
      false,
      false,
      'ribs.fry',
    )
  }
  if (m.ids.includes('rice')) {
    const r = add('rice', 'rice', 'rice')
    r('prep', prep('rice'))
    r('steam', ['电饭煲煮饭', 25, '以设备实际程序为准，未煮好请延时。'], true)
    r('finish', dish('rice').finish, false, true)
  }
  const preps = [...tails].sort((a, b) => Number(b.id === 'pork') - Number(a.id === 'pork'))
  if (variant === 1) preps.reverse()
  for (const d of preps) {
    const r = add(d.id, 'prep')
    r('prep', prep(d.id))
    if (d.id === 'pork') r('rest', ['冷藏腌制肉丝', 5, '肉丝冷藏入味，等待后再下锅。'], true)
  }
  for (const d of tails) {
    const r = add(d.id, 'heat', d.tool ? 'none' : 'wok', true)
    const two = extra(d, m.people) > 0
    const [name, len, tip] = d.finish
    r(
      two ? 'batch' : 'finish',
      [two ? name + ' · 第 1 批' : name, len, two ? '分两批，每批用一半食材。' + tip : tip],
      false,
      !d.tool,
      d.id + (d.id === 'pork' ? '.rest' : '.prep'),
    )
    if (two) r('finish', [name + ' · 第 2 批', len, tip], false, true)
    if (!d.tool && d !== last)
      r('wash', ['清理炒锅', 1, '确认离火，待温度合适后清理锅内残留并擦干。'], false, true)
  }
  return rows
}

const clashes = (a: number, b: number, c: number, d: number) => a < d && c < b
export function validate(p: Plan, m: Menu) {
  const byId = new Map(p.slots.map((s) => [s.id, s]))
  checkGraph(p.slots)
  for (const s of p.slots) {
    if (s.start > s.end || s.deps.some((id) => byId.get(id)!.end > s.start))
      throw Error('依赖冲突 ' + s.id)
    for (const res of s.resources)
      if (
        s.end > s.start &&
        !p.holds.some(
          (h) =>
            h.resource === res &&
            h.start <= s.start &&
            h.end >= s.end &&
            h.key === (res === '人工' ? s.id : s.group),
        )
      )
        throw Error('资源未锁定 ' + s.id)
  }
  for (const [i, h] of p.holds.entries()) {
    if (
      (h.resource.startsWith('炒锅') && +h.resource.slice(2) > m.woks) ||
      (h.resource.startsWith('灶眼') && +h.resource.slice(2) > m.burners) ||
      (h.resource === '电饭煲' && !m.cooker)
    )
      throw Error('设备缺失')
    if (
      p.holds
        .slice(i + 1)
        .some((k) => k.resource === h.resource && clashes(h.start, h.end, k.start, k.end))
    )
      throw Error('资源冲突 ' + h.resource)
  }
}

function layout(
  rows: Block[],
  now: number,
  lanes: number,
  log: Ledger,
  tailFloor: number,
  previous?: Plan,
) {
  const holds: Hold[] = [],
    slots: Slot[] = []
  const byId = new Map<string, Slot>()
  const open = (key: string) => log[key] && log[key].done === undefined
  const live = (b: Block) =>
    b.steps.some((s) => open(s.id) && !s.passive) ? 0 : b.steps.some((s) => log[s.id]) ? 1 : 2
  const hand = (t: number, len: number) => {
    for (const h of holds.filter((h) => h.resource === '人工').sort((a, b) => a.start - b.start))
      if (clashes(t, t + len, h.start, h.end)) t = h.end
    return t
  }
  // Reuse physical assignments for started blocks. Finished work is immutable.
  const remaining = [...rows].sort((a, b) => live(a) - live(b))
  let tailAt = tailFloor
  while (remaining.length) {
    const index = remaining.findIndex((b) => b.steps[0].deps.every((id) => byId.has(id)))
    if (index < 0) throw Error('无法解析步骤依赖')
    const [block] = remaining.splice(index, 1)
    const locked = live(block) < 2
    const prior = previous?.slots.find((s) => s.group === block.key)
    const choices =
      block.tool === 'wok'
        ? Array.from({ length: lanes }, (_, i) => ['炒锅' + (i + 1), '灶眼' + (i + 1)])
        : [block.tool === 'rice' ? ['电饭煲'] : []]
    const options = choices.filter(
      (rs) => !locked || !prior || rs.every((r) => prior.resources.includes(r)),
    )
    const candidates = options.map((rs) => {
      const occupied = holds.filter((h) => rs.includes(h.resource))
      const list: Slot[] = []
      let t = Math.max(
        now,
        ...block.steps[0].deps.map((id) => byId.get(id)!.end),
        block.tail && !locked ? tailAt : now,
        ...occupied.map((h) => h.end),
      )
      for (const s of block.steps) {
        const rec = log[s.id]
        // Do not put down the knife at the exact second a simmer needs checking.
        const margin = s.id.endsWith('.prep') && block.tool === 'none' ? 1 : 0
        const start = rec?.start ?? (s.passive ? t : hand(t, s.seconds + margin))
        const end = rec ? (rec.done ?? Math.max(rec.due, now)) : start + s.seconds
        list.push({
          ...s,
          group: block.key,
          start,
          end,
          resources: s.passive ? rs : ['人工', ...rs],
        })
        t = Math.max(end, now)
      }
      return { rs, list }
    })
    const { rs, list } = candidates.sort((a, b) => a.list.at(-1)!.end - b.list.at(-1)!.end)[0]
    for (const s of list) {
      slots.push(s)
      byId.set(s.id, s)
      if (!s.passive && s.end > s.start)
        holds.push({ key: s.id, start: s.start, end: s.end, resource: '人工' })
    }
    for (const resource of rs)
      holds.push({ key: block.key, resource, start: list[0].start, end: list.at(-1)!.end })
    if (block.tail) tailAt = Math.max(tailAt, list.at(-1)!.end)
  }
  slots.sort((a, b) => a.start - b.start || Number(a.passive) - Number(b.passive))
  const end = Math.max(...slots.map((s) => s.end))
  return {
    slots,
    holds,
    end,
    start: slots[0].start,
    active: slots.reduce((a, s) => a + (s.passive ? 0 : s.end - s.start), 0),
    earliest: end,
    problems: [] as string[],
    target: null as number | null,
  }
}

// Seconds since epoch. A target is optional. Search two prep orders and
// back-time the delicate final dishes using the free interval before service.
export function schedule(
  m: Menu,
  now: number,
  target: number | null,
  log: Ledger = {},
  previous?: Plan,
): Plan {
  const problems = issues(m)
  if (problems.length)
    return {
      slots: [],
      holds: [],
      start: now,
      end: now,
      earliest: now,
      active: 0,
      target,
      problems,
    }
  const fresh = !Object.keys(log).length
  const choices = [0, 1].map((v) => {
    const rows = blocks(m, v)
    checkGraph(rows.flatMap((b) => b.steps))
    const run = (at: number, floor = at) =>
      layout(rows, at, Math.min(m.woks, m.burners), log, floor, previous)
    const forward = run(now)
    const tail = rows
      .filter((b) => b.tail && !b.steps.some((s) => log[s.id]))
      .flatMap((b) => b.steps)
    const tailLen = tail.reduce((n, s) => n + s.seconds, 0)
    const buffer = tailLen && m.ids.includes('ribs') ? 180 : 0
    const start = target && fresh ? Math.max(now, now + target - forward.end - buffer) : now
    const base = start === now ? forward : run(start)
    let p = base
    if (target && tailLen && target >= base.end) {
      // Find the latest viable start for stir-fries. A second burner may be
      // available during simmering but a human check can split that window.
      let hi = target - tailLen
      const late = run(start, hi)
      if (late.end <= target) p = late
      else {
        let lo = start
        for (let i = 0; i < 10 && lo + 60 <= hi; i++) {
          const mid = lo + 60 * Math.ceil((hi - lo) / 120)
          const trial = run(start, mid)
          if (trial.end <= target) {
            p = trial
            lo = mid
          } else hi = mid - 1
        }
      }
    }
    p.earliest = base.end
    p.target = target
    return p
  })
  const penalty = (p: Plan) =>
    p.slots
      .filter((s) => s.id.endsWith('.finish'))
      .reduce((v, s) => v + Math.max(0, p.end - s.end - dish(s.food).hold * 60), 0)
  const moves = (p: Plan) =>
    previous
      ? p.slots.filter(
          (s) => !log[s.id] && previous.slots.find((x) => x.id === s.id)?.start !== s.start,
        ).length
      : 0
  const p = choices.sort(
    (a, b) => a.end - b.end || penalty(a) - penalty(b) || moves(a) - moves(b) || b.start - a.start,
  )[0]
  validate(p, m)
  return p
}
export function stamp(t: number) {
  const d = new Date(t * 1000)
  return [d.getHours(), d.getMinutes()].map((x) => String(x).padStart(2, '0')).join(':')
}
export function atTime(now: number, hour: string) {
  const t = new Date(now * 1000)
  const [h, m] = hour.split(':').map(Number)
  t.setHours(h, m, 0, 0)
  if (t.getTime() / 1000 < now) t.setDate(t.getDate() + 1)
  return t.getTime() / 1000
}
