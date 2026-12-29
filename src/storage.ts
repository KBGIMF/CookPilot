import Dexie, { type Table } from 'dexie'
import { create } from 'zustand'
import { sample, type Menu } from './engine'
import type { Session } from './session'
interface Kitchen {
  config: Menu
  real?: Session
  demo?: Session
  recent: Menu[]
  revision: number
}
const defaults: Kitchen = { config: sample, recent: [], revision: 0 }
const db = new Dexie('CookPilot')
db.version(1).stores({ kitchen: 'id' })
const table: Table<Kitchen & { id: number }, number> = db.table('kitchen')
interface Store {
  data: Kitchen
  ready: boolean
  warning: string
}
export const useKitchen = create<Store>(() => ({ data: defaults, ready: false, warning: '' }))
const set = useKitchen.setState
const degraded = '本地存储不可用，刷新可能丢失进度。'
const channel =
  typeof BroadcastChannel === 'function' ? new BroadcastChannel('cookpilot-sync') : null
let queue = Promise.resolve()
// A refresh can abort an IndexedDB transaction. Keep a same-tab copy only
// until the write has committed, and never overwrite a newer revision.
const journal = 'cookpilot:pending'
function acknowledge(revision: number) {
  try {
    const v = sessionStorage.getItem(journal)
    if (v && JSON.parse(v).revision <= revision) sessionStorage.removeItem(journal)
  } catch {
    set({ warning: degraded })
  }
}
async function load() {
  try {
    const data = await db.transaction('rw', table, async () => {
      const stored = (await table.get(1)) ?? defaults
      const text = sessionStorage.getItem(journal)
      const pending: Kitchen | undefined = text ? JSON.parse(text) : undefined
      if (pending && pending.revision > stored.revision) {
        await table.put({ ...pending, id: 1 })
        return pending
      }
      return stored
    })
    acknowledge(data.revision)
    set({ data, ready: true })
  } catch {
    set({ ready: true, warning: degraded })
  }
}
if (channel)
  channel.onmessage = () => {
    queue = queue.then(load)
  }
void load()
export function save(change: Partial<Kitchen>) {
  const prev = useKitchen.getState().data
  const data = { ...prev, ...change, revision: prev.revision + 1 }
  try {
    sessionStorage.setItem(journal, JSON.stringify(data))
  } catch {
    set({ warning: degraded })
  }
  set({ data })
  queue = queue.then(async () => {
    try {
      const ok = await db.transaction('rw', table, async () => {
        const saved = await table.get(1)
        if ((saved?.revision ?? 0) !== prev.revision) return false
        await table.put({ ...data, id: 1 })
        return true
      })
      if (ok) {
        acknowledge(data.revision)
        channel?.postMessage(data.revision)
      } else {
        acknowledge(data.revision)
        await load()
        set({ warning: '另一页面已更新这顿饭，请核对进度后继续。' })
      }
    } catch {
      set({ warning: degraded })
    }
  })
}
export function reset() {
  save(defaults)
}
