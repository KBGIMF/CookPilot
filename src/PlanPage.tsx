import { useState } from 'react'
import { ArrowLeft, ArrowRight, ClipboardList, Play, Lightbulb, Check, Timer } from 'lucide-react'
import { ingredients, dish } from './recipes'
import { days, mins, Modal, when } from './common'
import { stamp } from './engine'
import { realNow, type Session } from './session'

export default function PlanPage({
  s,
  back,
  start,
  check,
  live,
  nowMode,
}: {
  s: Session
  back: () => void
  start: () => void
  check: (v: string[]) => void
  live: boolean
  nowMode: () => void
}) {
  const [tools, showTools] = useState(false)
  const [list, open] = useState(false)
  const { plan: p, menu: m, log } = s
  const late = p.target && p.end > p.target ? p.end - p.target : 0
  const checked = s.checked
  const items = ingredients(m.ids, m.people)
  const future = p.slots.filter((t) => !log[t.id]?.done)
  const resources = [...new Set(p.holds.map((h) => h.resource))]
  const over = p.slots.filter(
    (x) => x.id.endsWith('.finish') && p.end - x.end > dish(x.food).hold * 60,
  )
  return (
    <main className="narrow">
      <div className="row spread">
        <button className="link" onClick={back}>
          <ArrowLeft />
          {s.demo ? '退出演示' : '返回选菜'}
        </button>
        <button className="outline" onClick={() => open(true)}>
          <ClipboardList />
          备料清单 {checked.length}/{items.length}
        </button>
      </div>
      <div className="hero panel">
        <div className="row spread">
          <h2>{s.demo ? '演示 · 三菜一饭' : '这顿饭的安排'}</h2>
          <span>
            {m.people} 人 · {m.ids.length} 道菜
          </span>
        </div>
        <div className="times">
          <div>
            <b>{stamp(p.start)}</b>
            {!s.demo && p.start > realNow() && days(p.start) !== days(realNow()) ? '明天' : ''}
            开始准备
          </div>
          <ArrowRight />
          <div>
            <b>{when(p.end, p.start)}</b>预计开饭
          </div>
        </div>
        <div className="row">
          总计 {mins(p.end - p.start)} <i /> 动手 {mins(p.active)} <i /> 余量{' '}
          {mins(p.end - p.earliest)}
        </div>
      </div>
      {late > 0 ? (
        <div className="notice warn">
          原定 {stamp(p.target!)} 已赶不上，当前方案最早 {when(p.earliest, p.start)}{' '}
          开饭。可换一道快手菜，或减少热菜后重新排程。
        </div>
      ) : (
        <div className="notice">
          <Lightbulb />
          {m.ids.includes('ribs')
            ? '排骨需要持续占锅，炖煮时双手可以备菜。'
            : '按用时和锅具安排先后，让不耐放的菜尽量晚出锅。'}
          {m.ids.includes('rice') && '电饭煲可独立运行。'}
          {p.end > p.earliest && '已给最后几道菜留出调整时间。'}
        </div>
      )}
      {over.length > 0 && (
        <p className="warn">
          {over.map((x) => dish(x.food).name).join('、')}需要等待较久，注意保温和安全存放。
        </p>
      )}
      <div className="row spread planActions">
        <button className="primary" onClick={start}>
          <Play fill="currentColor" />
          {live ? '继续做饭' : s.demo ? '开始模拟烹饪' : '开始做饭'}
        </button>
        {!live && !m.immediate && (
          <button className="outline" onClick={nowMode}>
            从现在开始
          </button>
        )}
      </div>
      <section className="panel timeline">
        <div className="tabs">
          <button aria-pressed={!tools} onClick={() => showTools(false)}>
            操作时间线
          </button>
          <button aria-pressed={tools} onClick={() => showTools(true)}>
            设备占用
          </button>
        </div>
        {tools
          ? resources.map((r) => (
              <div key={r} className="lane">
                <b>{r}</b>
                <div className="track">
                  {p.holds
                    .filter((h) => h.resource === r)
                    .map((h) => (
                      <em
                        key={h.key}
                        title={h.key + ' ' + stamp(h.start) + '–' + stamp(h.end)}
                        style={{
                          left: (100 * (h.start - p.start)) / (p.end - p.start) + '%',
                          width: (100 * (h.end - h.start)) / (p.end - p.start) + '%',
                        }}
                      />
                    ))}
                </div>
                {p.holds
                  .filter((h) => h.resource === r)
                  .sort((a, b) => a.start - b.start)
                  .map((h) => (
                    <div key={h.key}>
                      {stamp(h.start)} – {stamp(h.end)}　{dish(h.key.split('.')[0]).name}{' '}
                      {r === '人工' && p.slots.find((x) => x.id === h.key)?.title}
                    </div>
                  ))}
              </div>
            ))
          : p.slots.map((x) => (
              <div
                className={'step ' + (log[x.id]?.done !== undefined ? 'completed' : '')}
                key={x.id}
              >
                <b>{when(x.start, p.start)}</b>
                <span>
                  {log[x.id]?.done !== undefined ? <Check /> : x.passive ? <Timer /> : null}
                </span>
                <details>
                  <summary>
                    {x.title}
                    <small>
                      {dish(x.food).name} · {mins(x.end - x.start)} · {x.resources.join('、')}
                    </small>
                  </summary>
                  <p>{x.detail}</p>
                </details>
              </div>
            ))}
        <h3>
          {when(p.end, p.start)}　{future.length ? '预计开饭' : '已完成'}
        </h3>
      </section>
      {list && (
        <Modal title="备料清单" close={() => open(false)}>
          <p>{m.people} 人份，调味用量可按口味调整。</p>
          {items.map(([name, n, unit]) => (
            <label className="field" key={name}>
              <span>
                <input
                  type="checkbox"
                  checked={checked.includes(name)}
                  onChange={(e) =>
                    check(e.target.checked ? [...checked, name] : checked.filter((v) => v !== name))
                  }
                />
                {name}
              </span>
              {n} {unit}
            </label>
          ))}
          <button className="primary" onClick={() => open(false)}>
            返回计划
          </button>
        </Modal>
      )}
    </main>
  )
}
