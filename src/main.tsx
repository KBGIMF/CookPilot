import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { History, Settings, Check, Trash2, WifiOff } from 'lucide-react'
import { registerSW } from 'virtual:pwa-register'
import MenuPage, { names } from './MenuPage'
import PlanPage from './PlanPage'
import CookPage from './CookPage'
import { Devices, Modal } from './common'
import { useKitchen, reset, save } from './storage'
import { begin, realNow, focus, type Session } from './session'
import { sample, type Menu } from './engine'
import './style.css'
const go = (path: string) => {
  location.hash = path
  window.scrollTo(0, 0)
}
const unfinished = (v?: Session) => !!v && focus(v, v.clock).left.length > 0
function App() {
  const { data, ready, warning } = useKitchen()
  const { real, demo, config, recent } = data
  const [path, route] = useState(location.hash.slice(1))
  const [popup, show] = useState('')
  const [offline, setOffline] = useState(false)
  const [online, on] = useState(navigator.onLine)
  const [draft, setDraft] = useState<Session>()
  useEffect(() => {
    const change = () => {
      route(location.hash.slice(1))
      show('')
      window.scrollTo(0, 0)
    }
    const network = () => on(navigator.onLine)
    window.addEventListener('hashchange', change)
    window.addEventListener('offline', network)
    window.addEventListener('online', network)
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      registerSW({
        onOfflineReady() {
          setOffline(true)
        },
      })
      navigator.serviceWorker.ready.then(() => setOffline(true))
    }
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('offline', network)
      window.removeEventListener('online', network)
    }
  }, [])
  const close = () => show('')
  function update(v: Partial<Menu>) {
    save({ config: { ...config, ...v } })
  }
  function persist(s: Session) {
    if (s.demo) save({ demo: s })
    else
      save({
        real: s,
        recent: [s.menu, ...recent.filter((m) => names(m) !== names(s.menu))].slice(0, 6),
      })
  }
  function preview(m: Menu) {
    const v = begin(m, realNow())
    if (v.plan.problems.length) {
      go('menu')
      return
    }
    setDraft(v)
    go('plan')
  }
  function launch() {
    if (!draft) return
    const v = begin(draft.menu, realNow())
    if (v.plan.target !== draft.plan.target) {
      setDraft(v)
      close()
      return
    }
    persist({ ...v, checked: draft.checked })
    close()
    go('cook')
  }
  function startDemo() {
    close()
    save({ demo: begin(sample, realNow(), true) })
    go('demo-plan')
  }
  const session = path.startsWith('demo') ? demo : path === 'plan' ? draft : real
  const cook = (path === 'cook' || path === 'demo') && !!session
  const plan = path.endsWith('plan') && !!session
  const step = cook ? 2 : plan ? 1 : 0
  const live = path === 'live-plan' || (path === 'demo-plan' && !!demo?.version)
  const home = () => go('menu')
  if (!ready) return <div className="empty">正在整理厨房…</div>
  return (
    <>
      <header>
        <nav>
          <button className="brand" onClick={home}>
            <img src={import.meta.env.BASE_URL + 'icon.svg'} alt="" />
            CookPilot
          </button>
          <div className="progress">
            {['挑选菜单', '查看计划', '烹饪导航'].map((name, i) => (
              <button
                key={name}
                className={i === step ? 'here' : i < step ? 'past' : ''}
                disabled={i >= step}
                onClick={() => (i === 0 ? home() : go(session?.demo ? 'demo-plan' : 'live-plan'))}
              >
                <span>{i < step ? <Check /> : i + 1}</span>
                {name}
              </button>
            ))}
          </div>
          <div className="navRight">
            <button onClick={() => show('history')} aria-label="最近菜单">
              <History />
              <span>最近菜单</span>
            </button>
            <button aria-label="设置" onClick={() => show('settings')}>
              <Settings />
            </button>
          </div>
        </nav>
      </header>
      {warning && (
        <div role="alert" className="warn notice">
          {warning}
        </div>
      )}
      {!online && (
        <div className="notice">
          <WifiOff />
          正在离线使用
        </div>
      )}
      {cook && session ? (
        <CookPage
          key={path}
          s={session}
          persist={persist}
          exit={home}
          end={() => {
            save(session.demo ? { demo: undefined } : { real: undefined })
            home()
          }}
          again={() => {
            if (session.demo) startDemo()
            else {
              update({ ...session.menu, immediate: true })
              home()
            }
          }}
          back={() => go(session.demo ? 'demo-plan' : 'live-plan')}
        />
      ) : plan && session ? (
        <PlanPage
          s={session}
          back={home}
          live={live}
          check={(checked) => {
            const s = { ...session, checked }
            if (path === 'plan') setDraft(s)
            else persist(s)
          }}
          nowMode={() => {
            const m = { ...session.menu, immediate: true }
            update(m)
            preview(m)
          }}
          start={() => {
            if (session.demo) go('demo')
            else if (live) go('cook')
            else if (unfinished(real)) show('replace')
            else launch()
          }}
        />
      ) : (
        <MenuPage
          {...{ menu: config, update }}
          devices={() => show('devices')}
          generate={() => preview(config)}
          demo={startDemo}
          resume={unfinished(real) ? () => go('cook') : undefined}
        />
      )}
      {popup && (
        <Modal
          title={
            {
              history: '最近菜单',
              settings: '设置',
              devices: '我的厨房',
              reset: '清除本地数据？',
              replace: '已有一餐正在进行',
            }[popup] ?? ''
          }
          close={close}
        >
          {popup === 'history' && (
            <>
              {unfinished(real) && (
                <button
                  className="primary"
                  onClick={() => {
                    close()
                    go('cook')
                  }}
                >
                  继续未完成的一餐
                </button>
              )}
              {unfinished(demo) && (
                <button
                  className="link"
                  onClick={() => {
                    close()
                    go('demo')
                  }}
                >
                  继续上次演示
                </button>
              )}
              {!recent.length && (
                <p>还没有真实烹饪记录。开始做饭后，最近的菜单会保存在这台设备上。</p>
              )}
              {recent.map((m) => (
                <button
                  key={names(m)}
                  className="history"
                  onClick={() => {
                    update({ ...m, immediate: true })
                    close()
                    home()
                  }}
                >
                  <b>{names(m)}</b>
                  <span>{m.people} 人份 · 再做一次 →</span>
                </button>
              ))}
            </>
          )}
          {popup === 'devices' && (
            <>
              <Devices menu={config} update={update} />
              <button className="primary" onClick={close}>
                完成设置
              </button>
            </>
          )}
          {popup === 'settings' && (
            <>
              <button className="field" onClick={() => show('devices')}>
                厨房设备 <b>调整 →</b>
              </button>
              <h3>离线使用</h3>
              <p>
                {offline ? '离线资源已准备好。' : '首次使用需联网，生产版本缓存好后可离线打开。'}
                浏览器可能清理本地数据，锁屏后无法保证准时提醒。
              </p>
              <h3>CookPilot · v0.5</h3>
              <p>
                菜单和烹饪进度仅存于当前浏览器，无需账户。菜品图为生成示意图。用时为估算，请自行确认火候、熟度和用电用火安全。
              </p>
              <button className="link danger" onClick={() => show('reset')}>
                <Trash2 />
                清除本地数据
              </button>
            </>
          )}
          {popup === 'reset' && (
            <>
              <p>将清除当前进度、最近菜单和厨房设置。请先确认安全关火。已缓存的离线资源会保留。</p>
              <button
                className="primary"
                onClick={() => {
                  reset()
                  setDraft(undefined)
                  close()
                  home()
                }}
              >
                确认清除
              </button>
            </>
          )}
          {popup === 'replace' && (
            <>
              <p>开始新的一餐会替换上次未完成的进度。请先检查正在使用的设备。</p>
              <button
                className="primary"
                onClick={() => {
                  close()
                  go('cook')
                }}
              >
                继续上次烹饪
              </button>
              <button className="link danger" onClick={launch}>
                替换进度，开始新的一餐
              </button>
            </>
          )}
        </Modal>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
