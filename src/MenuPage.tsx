import { useMemo, useState } from 'react'
import { ArrowRight, Check, Clock3, Play, Plus, Search, ShoppingBasket, X } from 'lucide-react'
import { dish, dishes, duration } from './recipes'
import { Modal, Photo, Summary } from './common'
import { begin, realNow } from './session'
import type { Menu } from './engine'

interface Props {
  menu: Menu
  update: (m: Partial<Menu>) => void
  devices: () => void
  generate: () => void
  demo: () => void
  resume?: () => void
}
export default function MenuPage({ menu, update, devices, generate, demo, resume }: Props) {
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('全部')
  const [sheet, show] = useState(false)
  const selected = menu.ids
  const toggle = (id: string) =>
    update({ ids: selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id] })
  const plan = useMemo(() => begin(menu, realNow()).plan, [menu])
  const list = dishes.filter(
    (d) =>
      (category === '全部' || d.category === category) &&
      (d.name + d.ingredients.map((i) => i[0]).join(' ')).includes(q.trim()),
  )
  const summary = (
    <Summary
      {...{ menu, plan, update, generate, toggle }}
      devices={() => {
        show(false)
        devices()
      }}
    />
  )
  return (
    <main>
      {resume && (
        <button className="resume row" onClick={resume}>
          有一餐还在进行中，继续做饭 <ArrowRight />
        </button>
      )}
      <div className="intro row spread">
        <h1>
          今晚吃什么？
          <svg width="34" height="34" viewBox="0 0 34 34" fill="none">
            <path
              d="M5 12 7 3M13 17 24 7M17 25 29 23"
              stroke="#e99337"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </h1>
        <button className="demo" onClick={demo}>
          <Play fill="currentColor" />
          体验演示
        </button>
      </div>
      <div className="layout">
        <section>
          <label className="search row">
            <Search />
            <input
              aria-label="搜索菜名或食材"
              placeholder="搜索菜名或食材，如番茄、鸡蛋"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {q && (
              <button className="icon" aria-label="清除搜索" onClick={() => setQ('')}>
                <X />
              </button>
            )}
          </label>
          <div className="filters">
            {['全部', '荤菜', '素菜', '凉菜', '汤羹', '主食'].map((x) => (
              <button key={x} aria-pressed={category === x} onClick={() => setCategory(x)}>
                {x}
              </button>
            ))}
          </div>
          <div className="cards">
            {list.map((d) => {
              const on = selected.includes(d.id)
              return (
                <button
                  className="card"
                  key={d.id}
                  aria-label={d.name}
                  aria-pressed={on}
                  onClick={() => toggle(d.id)}
                >
                  <Photo id={d.id} />
                  <div className="cardBody">
                    <strong>{d.name}</strong>
                    <span className="meta row">
                      <Clock3 />
                      {duration(d, menu.people)} 分钟 <i />
                      {d.category}
                    </span>
                    <span className="pick">{on ? <Check /> : <Plus />}</span>
                  </div>
                </button>
              )
            })}
          </div>
          {!list.length && (
            <div className="empty">
              没有找到匹配的菜品。
              <button
                className="link"
                onClick={() => {
                  setQ('')
                  setCategory('全部')
                }}
              >
                查看全部
              </button>
            </div>
          )}
        </section>
        <aside className="panel desktop">{summary}</aside>
      </div>
      <div className="dock">
        <button onClick={() => show(true)} className="row">
          <ShoppingBasket />
          <b>{selected.length} 道菜</b>
          <span>
            {menu.people} 人 · {menu.immediate ? '现在开始' : menu.time}
          </span>
        </button>
        <button className="primary" onClick={() => show(true)}>
          查看菜单 <ArrowRight />
        </button>
      </div>
      {sheet && (
        <Modal title="安排晚饭" close={() => show(false)}>
          {summary}
        </Modal>
      )}
    </main>
  )
}
export const names = (m: Menu) => m.ids.map((i) => dish(i).name).join('、')
