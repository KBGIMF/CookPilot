import { schedule, sample, stamp, type Ledger } from '../src/engine'
const at = (h: number, m: number) => new Date(2026, 0, 1, h, m).getTime() / 1000
let p = schedule(sample, at(17, 0), at(18, 30))
if (process.argv.includes('delay')) {
  const log: Ledger = {}
  for (const s of p.slots)
    if (s.end <= at(18, 10)) log[s.id] = { start: s.start, due: s.end, done: s.end }
  log['ribs.second'] = { start: log['ribs.second'].start, due: at(18, 18) }
  p = schedule(sample, at(18, 10), p.target, log, p)
}
console.table(
  p.slots.map((s) => [stamp(s.start) + '–' + stamp(s.end), s.title, s.resources.join(' ')]),
)
console.log(stamp(p.end), p.active / 60)
