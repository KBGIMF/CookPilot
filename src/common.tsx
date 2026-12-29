import { useEffect, useRef, type ReactNode } from 'react'
import {
  Minus,
  Plus,
  X,
  UsersRound,
  Clock3,
  SlidersHorizontal,
  Flame,
  CookingPot,
  Utensils,
  ArrowRight,
  ShoppingBasket,
} from 'lucide-react'
import { dish, dishes } from './recipes'
import { issues, stamp, type Menu, type Plan } from './engine'
import { realNow } from './session'

export const days = (n: number) => new Date(n * 1000).toDateString()
export const when = (t: number, start: number) =>
  (days(t) !== days(start) ? '次日 ' : '') + stamp(t)
export const mins = (n: number) => Math.ceil(n / 60) + ' 分钟'
export function Photo({ id }: { id: string }) {
  const i = dishes.indexOf(dish(id))
  return (
    <div aria-hidden className="photo">
      <span style={{ backgroundPosition: (i % 3) * 50 + '% ' + Math.floor(i / 3) * 50 + '%' }} />
    </div>
  )
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <section>
        <div className="row spread">
          <h2>{title}</h2>
          <button className="icon" aria-label="关闭" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  )
}
export function Counter({
  value,
  onChange,
  min,
  max,
  label,
}: {
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  label: string
}) {
  return (
    <div className="row counter">
      <button
        aria-label={'减少' + label}
        disabled={value === min}
        onClick={() => onChange(value - 1)}
      >
        <Minus />
      </button>
      <b>
        {value}
        {label === '份量' ? ' 人' : ''}
      </b>
      <button
        aria-label={'增加' + label}
        disabled={value === max}
        onClick={() => onChange(value + 1)}
      >
        <Plus />
      </button>
    </div>
  )
}
export function Devices({ menu, update }: { menu: Menu; update: (m: Partial<Menu>) => void }) {
  return (
    <>
      <p>按可以同时使用的数量设置。默认由一个人掌勺。</p>
      <div className="field">
        <span>
          <CookingPot /> 炒锅
        </span>
        <Counter
          label="炒锅"
          value={menu.woks}
          min={0}
          max={3}
          onChange={(woks) => update({ woks })}
        />
      </div>
      <div className="field">
        <span>
          <Flame /> 灶眼
        </span>
        <Counter
          label="灶眼"
          value={menu.burners}
          min={0}
          max={3}
          onChange={(burners) => update({ burners })}
        />
      </div>
      <label className="field">
        <span>
          <Utensils /> 独立电饭煲
        </span>
        <input
          type="checkbox"
          checked={menu.cooker}
          onChange={(e) => update({ cooker: e.target.checked })}
        />
      </label>
      <p>米饭按 25 分钟快煮、自动保温估算。请按实际程序调整计时。多口锅按通用炒锅处理。</p>
    </>
  )
}

export function Summary({
  menu,
  plan,
  update,
  devices,
  generate,
  toggle,
}: {
  menu: Menu
  plan: Plan
  update: (m: Partial<Menu>) => void
  devices: () => void
  generate: () => void
  toggle: (id: string) => void
}) {
  const errors = issues(menu)
  return (
    <div className="summary">
      <div className="row spread">
        <h2 className="row">
          <ShoppingBasket />
          今晚菜单 <small>{menu.ids.length}</small>
        </h2>
        <button
          className="link muted"
          disabled={!menu.ids.length}
          onClick={() => update({ ids: [] })}
        >
          清空
        </button>
      </div>
      <div className="picked">
        {menu.ids.map((id) => (
          <div key={id} className="row">
            <Photo id={id} />
            {dish(id).name}
            <button className="icon" aria-label={'移除' + dish(id).name} onClick={() => toggle(id)}>
              <X />
            </button>
          </div>
        ))}
        {!menu.ids.length && <p>挑几道爱吃的菜，放进今晚的菜单吧。</p>}
      </div>
      <div className="field">
        <span>
          <UsersRound />
          用餐人数
        </span>
        <Counter
          label="份量"
          value={menu.people}
          min={1}
          max={4}
          onChange={(people) => update({ people })}
        />
      </div>
      <div className="field">
        <span>
          <Clock3 />
          开饭时间
        </span>
        {menu.immediate ? (
          <b>现在开始</b>
        ) : (
          <label className="row time">
            {menu.time <= stamp(realNow()) && <small>明天</small>}
            <b>{menu.time}</b>
            <Clock3 />
            <input
              type="time"
              aria-label="开饭时间"
              value={menu.time}
              onChange={(e) => e.target.value && update({ time: e.target.value })}
            />
          </label>
        )}
      </div>
      <button className="link switchTime" onClick={() => update({ immediate: !menu.immediate })}>
        {menu.immediate ? '改为指定时间' : '改为现在开始'}
      </button>
      <button className="field equip" onClick={devices}>
        <span>
          <CookingPot />
          厨房设备
        </span>
        <span className="textlink">
          <SlidersHorizontal />
          调整
        </span>
      </button>
      <div className="tags">
        <span>炒锅 × {menu.woks}</span>
        <span>灶眼 × {menu.burners}</span>
        {menu.cooker && <span>电饭煲 × 1</span>}
      </div>
      {menu.people > 2 && <p>快炒菜将分两批制作。请确认锅具容量。</p>}
      {errors.map((t) => (
        <p key={t} className="warn">
          {t}
        </p>
      ))}
      {!errors.length && (
        <div className="est">
          预计 {mins(plan.end - plan.start)} <i /> 动手 {mins(plan.active)}
        </div>
      )}
      <button className="primary" disabled={!!errors.length} onClick={generate}>
        生成做饭计划 <ArrowRight />
      </button>
    </div>
  )
}
