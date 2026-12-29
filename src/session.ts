import { sample, schedule, atTime, type Menu, type Ledger, type Plan, type Slot } from './engine'

export interface Session {
  menu: Menu
  plan: Plan
  log: Ledger
  demo: boolean
  clock: number
  speed: number
  undo?: { log: Ledger; plan: Plan; clock: number }
  interrupted?: number
  muted?: boolean
  checked: string[]
  version: number
}
export function begin(menu: Menu, now: number, demo = false): Session {
  const at = demo ? atTime(now - 86400, '17:20') : now
  const m = demo ? sample : menu
  const plan = schedule(m, at, m.immediate ? null : atTime(at, m.time))
  return { menu: m, plan, log: {}, demo, clock: at, speed: 1, checked: [], version: 0 }
}
export const realNow = () => Math.floor(Date.now() / 1000)
export function focus(s: Session, now: number) {
  const left = s.plan.slots.filter((x) => s.log[x.id]?.done === undefined)
  const timers = left.filter((x) => s.log[x.id]).sort((a, b) => s.log[a.id].due - s.log[b.id].due)
  const running = timers.find((x) => !x.passive)
  const ready = left.filter(
    (x) => !s.log[x.id] && !x.passive && x.deps.every((d) => s.log[d]?.done !== undefined),
  )
  const current =
    timers.find((x) => x.passive && s.log[x.id].due <= now) ??
    running ??
    (ready[0]?.start <= now ? ready[0] : undefined)
  return {
    left,
    timers,
    current,
    next: left.find((x) => x !== current && !s.log[x.id] && !x.passive),
  }
}
export type Event =
  | { kind: 'start' | 'done' | 'delay'; id: string; minutes?: number }
  | { kind: 'undo' | 'resume' | 'interrupt' | 'jump' | 'incident' }
function reflow(s: Session, now: number) {
  s.plan = schedule(s.menu, now, s.plan.target, s.log, s.plan)
}
export function operate(prev: Session, e: Event, now: number): Session {
  const s: Session = {
    ...prev,
    version: prev.version + 1,
    clock: now,
    log: structuredClone(prev.log),
  }
  if (e.kind === 'interrupt') return { ...s, interrupted: now }
  if (e.kind === 'resume') {
    // Heating and timers keep running. Never infer completion from absence.
    delete s.interrupted
    reflow(s, now)
    return s
  }
  if (s.interrupted) return prev
  if (e.kind === 'undo') {
    if (!s.undo) return prev
    const restored = { ...s, ...s.undo, undo: undefined }
    if (!s.demo) {
      restored.clock = now
      reflow(restored, now)
    }
    return restored
  }
  if (e.kind === 'incident' && s.demo) {
    const fresh = begin(sample, now, true)
    const check = fresh.plan.slots.find((t) => t.id === 'ribs.second')!.end
    for (const x of fresh.plan.slots)
      if (x.end <= check) fresh.log[x.id] = { start: x.start, due: x.end, done: x.end }
    delete fresh.log['ribs.second'].done
    return { ...fresh, clock: check, speed: 0, version: s.version }
  }
  const f = focus(prev, now)
  if (e.kind === 'jump' && s.demo) {
    const x = f.current
    if (x && !s.log[x.id]) return operate(prev, { kind: 'start', id: x.id }, now)
    const at = Math.min(
      ...f.timers.map((t) => s.log[t.id].due),
      ...f.left.filter((t) => !s.log[t.id] && t.start > now).map((t) => t.start),
    )
    return Number.isFinite(at) && at > now ? { ...s, clock: at, speed: 0 } : prev
  }
  if (!('id' in e)) return prev
  const x = f.left.find((t) => t.id === e.id)
  if (!x) return prev
  s.undo = { log: prev.log, plan: prev.plan, clock: now }
  const rec = s.log[x.id]
  if (e.kind === 'start') {
    if (x !== f.current || rec || x.passive) return prev
    s.log[x.id] = { start: now, due: now + x.seconds }
  } else if (e.kind === 'delay') {
    if (!rec || !e.minutes || e.minutes < 1 || e.minutes > 180) return prev
    rec.due = Math.max(now, rec.due) + 60 * e.minutes
  } else {
    if (!rec || now < rec.start || (x.passive && now < rec.due)) return prev
    rec.done = now
    for (const timer of f.left.filter((t) => t.passive && t.deps.includes(x.id) && !s.log[t.id])) {
      s.log[timer.id] = { start: now, due: now + timer.seconds }
    }
  }
  reflow(s, now)
  return s
}
export function changes(old: Plan, p: Plan) {
  const result: { slot: Slot; before: number }[] = []
  for (const slot of p.slots) {
    const before = old.slots.find((x) => x.id === slot.id)?.start
    if (before !== undefined && before !== slot.start) result.push({ slot, before })
  }
  return result
}
export function clockSkew(wall: number, elapsed: number) {
  return wall < 0 || Math.abs(wall - elapsed) > 30
}
