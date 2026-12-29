import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Bell,
  BellOff,
  Check,
  Clock3,
  Pause,
  Undo2,
  SkipForward,
  Timer,
  Sun,
  RotateCcw,
} from 'lucide-react'
import { type Plan, stamp } from './engine'
import { changes, clockSkew, focus, operate, realNow, type Session, type Event } from './session'
import { amounts, dish } from './recipes'
import { mins, when, Photo, Modal } from './common'

function countdown(sec: number) {
  return (
    (sec < 0 ? '已超时 ' : '') +
    [Math.floor(Math.abs(sec) / 60), Math.abs(sec) % 60]
      .map((v) => String(v).padStart(2, '0'))
      .join(':')
  )
}
interface Props {
  s: Session
  persist: (s: Session) => void
  back: () => void
  again: () => void
  exit: () => void
  end: () => void
}
export default function CookPage({ s, persist, back, again, exit, end }: Props) {
  const [now, setNow] = useState(s.demo ? s.clock : realNow)
  const [delta, diff] = useState<{ old: Plan; min: number } | null>(null)
  const [delayId, delay] = useState('')
  const [extra, setExtra] = useState(8)
  const [skew, setSkew] = useState(!s.demo && realNow() < s.clock - 30)
  const [stale, review] = useState(
    !s.demo && realNow() - s.clock > 7200 && Object.keys(s.log).length > 0,
  )
  const [awake, wake] = useState('')
  const [quit, askQuit] = useState(false)
  const [error, fail] = useState('')
  const last = useRef(-1000)
  const latest = useRef(now)
  const wakeRef = useRef<WakeLockSentinel | null>(null)
  const { current: x, next, timers, left } = focus(s, now)
  const rec = x && s.log[x.id]
  const { plan: p, demo } = s
  useEffect(() => {
    let wall = realNow(),
      mono = performance.now()
    const tick = () => {
      const t = realNow()
      if (!demo && clockSkew(t - wall, (performance.now() - mono) / 1000)) setSkew(true)
      const v = demo ? Math.floor(s.clock + (t - wall) * s.speed) : t
      latest.current = v
      setNow(v)
      if (!demo) {
        wall = t
        mono = performance.now()
      }
    }
    tick()
    const id = setInterval(tick, 300)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [s, demo])
  useEffect(
    () => () => {
      void wakeRef.current?.release()
    },
    [],
  )
  const alarm = timers.find((t) => s.log[t.id].due <= now)
  const signal = alarm?.id + '-' + (alarm && s.log[alarm.id].due)
  useEffect(() => {
    if (!s.muted && alarm && !s.interrupted) navigator.vibrate?.([180, 100, 180])
  }, [signal, s.muted, s.interrupted])
  async function toggleWake() {
    if (wakeRef.current) {
      await wakeRef.current.release()
      return
    }
    try {
      const lock = await navigator.wakeLock.request('screen')
      wakeRef.current = lock
      wake('已常亮')
      lock.onrelease = () => {
        wakeRef.current = null
        wake('常亮已释放')
      }
    } catch {
      wake('无法常亮')
    }
  }
  function act(e: Event) {
    const t = performance.now()
    if (t - last.current < 360) return
    last.current = t
    try {
      const at = demo ? latest.current : realNow()
      const val = operate(s, e, at)
      if (val === s) return
      fail('')
      persist(val)
      latest.current = val.clock
      setNow(val.clock)
      if (e.kind === 'delay') {
        delay('')
        diff({ old: p, min: e.minutes! })
      } else diff(null)
    } catch {
      fail('当前时间或设备占用有冲突，未更改进度。请核对现场状态和设备时间。')
    }
  }
  function patch(v: Partial<Session>) {
    persist({ ...s, clock: latest.current, ...v })
  }
  if (!left.length)
    return (
      <main className="narrow center panel done">
        <Check size={44} />
        <h1>{demo ? '演示完成' : '开饭啦！'}</h1>
        <p>请确认已关火，妥善处理正在保温的设备。</p>
        <h2>
          {stamp(p.end)} 完成 · 用时 {mins(p.end - p.start)}
        </h2>
        <div className="row finalPics">
          {s.menu.ids.map((id) => (
            <Photo id={id} key={id} />
          ))}
        </div>
        <button className="primary" onClick={again}>
          <RotateCcw />
          {demo ? '重开演示' : '再做一次'}
        </button>
        <button className="link" onClick={exit}>
          返回菜单
        </button>
        {s.undo && (
          <button className="link" onClick={() => act({ kind: 'undo' })}>
            撤销最后一步
          </button>
        )}
      </main>
    )
  const overdue = rec && rec.due <= now
  const future = timers.filter((t) => t !== x)
  const paused = s.interrupted !== undefined || stale
  return (
    <main className="narrow cook">
      <div className="row spread">
        <button className="link" onClick={back}>
          <ArrowLeft />
          查看计划
        </button>
        <b>
          预计 {when(p.end, p.start)} 开饭
          {alarm && now - s.log[alarm.id].due >= 60 ? ' · 待校正' : ''}
        </b>
      </div>
      <progress max={p.slots.length} value={p.slots.length - left.length} />
      {demo && (
        <div className="sim">
          <b>演示 {stamp(now)}</b>
          <select
            aria-label="演示速度"
            value={s.speed}
            onChange={(e) => patch({ speed: +e.target.value })}
          >
            {[0, 1, 10, 60, 300].map((v) => (
              <option value={v} key={v}>
                {v ? v + '×' : '暂停'}
              </option>
            ))}
          </select>
          <button disabled={!!overdue} onClick={() => act({ kind: 'jump' })}>
            <SkipForward />
            {x && !rec ? '开始' : '快进'}
          </button>
          <button onClick={() => act({ kind: 'incident' })}>跳到排骨延时</button>
        </div>
      )}
      {skew && (
        <div className="notice warn">
          设备时间有变化，请先核对锅中状态和计时。
          <button className="link" onClick={() => setSkew(false)}>
            已核对
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="warn">
          {error}
        </p>
      )}
      {paused ? (
        <div className="panel action">
          <h2>{stale ? '距离上次操作已超过两小时' : '烹饪已中断'}</h2>
          <p>
            应用无法关火。请确认炉灶、设备和食品安全。所有计时仍按实际时间经过，到期不会自动完成。
          </p>
          <p>
            如果曾停止加热，请按实际情况补足时间，确认熟度。无法确认食材是否安全时请结束本次烹饪。
          </p>
          <button
            className="primary"
            onClick={() => {
              act({ kind: 'resume' })
              review(false)
            }}
          >
            已检查现场，重新安排
          </button>
        </div>
      ) : (
        <section className="panel action">
          {x ? (
            <>
              <div className="row spread">
                <strong>
                  {dish(x.food).name} · {x.resources.join(' / ')}
                </strong>
                <Photo id={x.food} />
              </div>
              <h1>{x.title}</h1>
              <div className={'timer ' + (overdue ? 'urgent' : '')}>
                {rec
                  ? overdue
                    ? '到点了，请检查' + (now > rec.due ? ' · ' + countdown(rec.due - now) : '')
                    : countdown(rec.due - now)
                  : '约 ' + mins(x.seconds)}
              </div>
              <p>{x.detail}</p>
              <div className="dose">{amounts(x.food, s.menu.people)}</div>
              <div className="actButtons">
                {rec && (
                  <button className="outline" onClick={() => delay(x.id)}>
                    延时
                  </button>
                )}
                {rec && x.id === 'ribs.second' && (
                  <button
                    className="orange"
                    onClick={() => act({ kind: 'delay', id: x.id, minutes: 8 })}
                  >
                    再炖 8 分钟
                  </button>
                )}
                <button
                  className="primary"
                  onClick={() => act({ kind: rec ? 'done' : 'start', id: x.id })}
                >
                  {rec ? <Check /> : <Clock3 />}
                  {!rec
                    ? '开始这一步'
                    : x.passive
                      ? '已检查'
                      : x.critical
                        ? '已确认完成'
                        : '我完成了'}
                </button>
              </div>
            </>
          ) : (
            <>
              <Timer />
              <h2>{!timers.length ? '等待开始' : '暂时不用动手'}</h2>
              <p>
                下一项操作或检查在{' '}
                {stamp(Math.min(...timers.map((t) => s.log[t.id].due), next?.start ?? Infinity))}
                。有火时请留在厨房。
              </p>
            </>
          )}
        </section>
      )}
      {future.length > 0 && (
        <section className="panel timers">
          <strong>同步进行中</strong>
          {future.map((t) => (
            <div className="row spread" key={t.id}>
              <span>{t.title}</span>
              <b>{countdown(s.log[t.id].due - now)}</b>
              <button className="link" disabled={paused} onClick={() => delay(t.id)}>
                延时
              </button>
            </div>
          ))}
        </section>
      )}
      {next && (
        <div className="notice">
          <span>
            下一步　{stamp(next.start)}　{next.title}
          </span>
        </div>
      )}
      <div className="controls">
        <button onClick={() => patch({ muted: !s.muted })}>
          {s.muted ? <BellOff /> : <Bell />}
          {s.muted ? '恢复提示' : '暂停提示'}
        </button>
        <button disabled={!s.undo || paused} onClick={() => act({ kind: 'undo' })}>
          <Undo2 />
          撤销上一步
        </button>
        <button onClick={toggleWake}>
          <Sun />
          {awake || '屏幕常亮'}
        </button>
        {!paused && (
          <button onClick={() => act({ kind: 'interrupt' })}>
            <Pause />
            临时中断
          </button>
        )}
      </div>
      <p className="foot">
        {s.muted ? '振动已暂停，计时和加热仍继续。' : ''}
        到点请手动确认。支持时在前台振动，锁屏、后台或浏览器关闭时可能无法提醒，重要计时请同时设置系统闹钟。
      </p>
      <div className="row spread">
        <button className="link" onClick={exit}>
          {demo ? '退出演示' : '保存并返回选菜'}
        </button>
        <button className="link muted" onClick={() => askQuit(true)}>
          结束本次烹饪
        </button>
      </div>
      {quit && (
        <Modal title="结束本次烹饪？" close={() => askQuit(false)}>
          <p>请先安全关火。结束后将清除这次未完成的进度。</p>
          <button className="primary" onClick={end}>
            确认结束
          </button>
        </Modal>
      )}
      {delayId && (
        <Modal title="还需要多久？" close={() => delay('')}>
          <p>{p.slots.find((t) => t.id === delayId)?.title} · 从剩余时间或当前时刻延长</p>
          <div className="row">
            {[3, 5, 8, 10].map((n) => (
              <button
                className="outline"
                key={n}
                onClick={() => act({ kind: 'delay', id: delayId, minutes: n })}
              >
                +{n} 分
              </button>
            ))}
          </div>
          <label className="field">
            自定义分钟
            <input
              className="number"
              type="number"
              min="1"
              max="180"
              value={extra || ''}
              onChange={(e) => setExtra(+e.target.value)}
            />
          </label>
          <button
            className="primary"
            disabled={!Number.isInteger(extra) || extra < 1 || extra > 180}
            onClick={() => act({ kind: 'delay', id: delayId, minutes: extra })}
          >
            确认延时
          </button>
        </Modal>
      )}
      {delta && (
        <Modal title={'已延长 ' + delta.min + ' 分钟'} close={() => diff(null)}>
          <h1>预计 {when(p.end, p.start)} 开饭</h1>
          <p>
            {p.target
              ? p.end > p.target
                ? '比原定 ' + stamp(p.target) + ' 晚 ' + mins(p.end - p.target)
                : '仍可按时开饭'
              : '已更新剩余计划'}
            。当前最早 {when(p.earliest, p.start)} 开饭。
          </p>
          <p>
            利用了{' '}
            {mins(
              Math.max(
                0,
                Math.min(delta.min * 60, delta.old.end - delta.old.earliest - (p.end - p.earliest)),
              ),
            )}{' '}
            余量。已完成的步骤保持不变。
          </p>
          {changes(delta.old, p)
            .filter(({ slot }) => !s.log[slot.id])
            .map(({ slot, before }) => (
              <div className="field" key={slot.id}>
                {slot.id.endsWith('.finish') ? dish(slot.food).name : slot.title}
                <b>
                  {stamp(before)} → {stamp(slot.start)}
                </b>
              </div>
            ))}
          <button className="primary" onClick={() => diff(null)}>
            继续做饭
          </button>
          <button className="link" onClick={() => act({ kind: 'undo' })}>
            撤销本次延时
          </button>
        </Modal>
      )}
    </main>
  )
}
