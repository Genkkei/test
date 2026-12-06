'use client'

import { useEffect, useRef, useState } from 'react'

/** Режим игры в HUD: слова первого экрана переключаются с глитчем. Первое есть в HTML. */
export function ModeTicker({ words }: { words: string[] }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (words.length < 2 || document.documentElement.classList.contains('reduce-motion')) return
    const id = setInterval(() => setI((x) => (x + 1) % words.length), 1700)
    return () => clearInterval(id)
  }, [words.length])
  return (
    <span key={i} className="arcade-mode" data-text={words[i]}>
      {words[i]}
    </span>
  )
}

/**
 * «Онлайн сейчас»: свободные места по часу суток (днём занято меньше, ночью — больше),
 * плавно гуляет на ±2. Пока не смонтирован — прочерк, чтобы сервер и браузер совпали.
 */
export function Online({ total, labels }: { total: number; labels: { free: string; busy: string } }) {
  const [busy, setBusy] = useState<number | null>(null)
  useEffect(() => {
    const base = () => {
      const h = new Date(Date.now() + (5 * 60 + new Date().getTimezoneOffset()) * 60000).getHours()
      const load = h >= 18 || h < 2 ? 0.82 : h >= 12 ? 0.55 : 0.3
      return Math.round(total * load)
    }
    setBusy(base())
    const id = setInterval(() => setBusy(Math.max(0, Math.min(total, base() + Math.round(Math.random() * 4 - 2)))), 4000)
    return () => clearInterval(id)
  }, [total])
  const pct = busy === null ? 0 : busy / total
  return (
    <div className="arcade-online">
      <div className="arcade-online__row">
        <span>
          <i aria-hidden="true" /> {labels.busy}
        </span>
        <b suppressHydrationWarning>{busy === null ? '—' : busy}</b>
      </div>
      <div className="arcade-online__bar" aria-hidden="true">
        {Array.from({ length: 20 }, (_, k) => (
          <span key={k} className={k / 20 < pct ? 'is-on' : ''} />
        ))}
      </div>
      <div className="arcade-online__row arcade-online__row--free">
        <span>{labels.free}</span>
        <b suppressHydrationWarning>{busy === null ? '—' : total - busy}</b>
      </div>
    </div>
  )
}

/** Прицел за курсором внутри первого экрана. */
export function Crosshair() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current!
    const host = el.parentElement!
    if (!window.matchMedia('(hover: hover)').matches) return
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0
    const move = (e: PointerEvent) => {
      const b = host.getBoundingClientRect()
      x = e.clientX - b.left
      y = e.clientY - b.top
      el.style.opacity = '1'
    }
    const leave = () => (el.style.opacity = '0')
    const loop = () => {
      cx += (x - cx) * 0.25
      cy += (y - cy) * 0.25
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
    }
  }, [])
  return <span ref={ref} className="arcade-cross" aria-hidden="true" />
}

type Zone = { title: string; text: string; price?: string }

/** Карта мест: зоны — вкладки, места — клетки; занятые меняются, как в живом зале. */
export function SeatMap({ zones, lang = 'ru', href = '#contact' }: { zones: Zone[]; lang?: string; href?: string }) {
  const list = zones.slice(0, 3).map((z, i) => ({ ...z, seats: Math.min(40, Number((z.text.match(/\d+/) || [])[0]) || [40, 15, 5][i] || 10) }))
  const [zi, setZi] = useState(0)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (document.documentElement.classList.contains('reduce-motion')) return
    const id = setInterval(() => setTick((t) => t + 1), 2600)
    return () => clearInterval(id)
  }, [])
  const z = list[zi]
  if (!z) return null
  const busy = (k: number) => ((k * 7 + zi * 3 + (k % 5 === tick % 5 ? 1 : 0)) % 3) !== 0
  const free = Array.from({ length: z.seats }, (_, k) => k).filter((k) => !busy(k)).length
  const L = (ru: string, uz: string, en: string) => (lang === 'uz' ? uz : lang === 'en' ? en : ru)
  return (
    <div className="rp-map">
      <p className="rp-map__head">
        <span>
          <i aria-hidden="true" />
          {L('Свободные места', 'Bo‘sh joylar', 'Free seats')}
        </span>
        <b suppressHydrationWarning>
          {free}/{z.seats}
        </b>
      </p>
      <div className="rp-map__tabs" role="tablist">
        {list.map((x, k) => (
          <button key={x.title} type="button" role="tab" aria-selected={k === zi} className={k === zi ? 'is-on' : ''} onClick={() => setZi(k)}>
            {x.title}
          </button>
        ))}
      </div>
      <div className="rp-map__grid" key={zi} style={{ ['--cols' as string]: String(z.seats > 20 ? 10 : 5) }} suppressHydrationWarning>
        {Array.from({ length: z.seats }, (_, k) => (
          <span key={k} className={busy(k) ? 'is-busy' : ''} style={{ ['--k' as string]: String(k) }} />
        ))}
      </div>
      <a className="rp-map__foot" href={href}>
        <span>{z.price}</span>
        <b>{L('Занять место →', 'Joy olish →', 'Grab a seat →')}</b>
      </a>
    </div>
  )
}
