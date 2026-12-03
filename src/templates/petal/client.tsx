'use client'

import { pick } from '@/lib/i18n'
import { useEffect, useRef, useState } from 'react'

/*
 * Линза первого экрана: блик на стекле капли идёт за курсором, фото чуть смещается навстречу —
 * как лупа над лепестком. Без мыши (телефон) блик медленно плывёт сам. Только transform и
 * custom properties, без перерисовки; при reduced-motion — неподвижно.
 */
export function LensGlint({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let tx = 0.35, ty = 0.3, x = tx, y = ty, raf = 0, t0 = performance.now(), mouse = false
    const tick = (t: number) => {
      if (!mouse) {
        const k = (t - t0) / 1000
        tx = 0.5 + Math.cos(k * 0.35) * 0.18
        ty = 0.4 + Math.sin(k * 0.27) * 0.14
      }
      x += (tx - x) * 0.08
      y += (ty - y) * 0.08
      el.style.setProperty('--gx', `${(x * 100).toFixed(2)}%`)
      el.style.setProperty('--gy', `${(y * 100).toFixed(2)}%`)
      el.style.setProperty('--px', `${((0.5 - x) * 14).toFixed(2)}px`)
      el.style.setProperty('--py', `${((0.5 - y) * 14).toFixed(2)}px`)
      raf = requestAnimationFrame(tick)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect()
      mouse = true
      tx = Math.min(1.1, Math.max(-0.1, (e.clientX - r.left) / r.width))
      ty = Math.min(1.1, Math.max(-0.1, (e.clientY - r.top) / r.height))
    }
    // кадры только пока линза на экране
    const io = new IntersectionObserver(([en]) => {
      cancelAnimationFrame(raf)
      if (en.isIntersecting) raf = requestAnimationFrame(tick)
    })
    io.observe(el)
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
    }
  }, [])
  return (
    <figure ref={ref} className="bl-lens" aria-hidden="true">
      <div className="bl-lens__glass">{children}</div>
      <i className="bl-lens__glint" />
    </figure>
  )
}

/** Шапка: прозрачная над каплями, дальше — молочная с тонкой линией. */
export function PetalHeader({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current!
    const on = () => el.classList.toggle('is-solid', window.scrollY > 30)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header ref={ref} className="petal-header">
      {children}
    </header>
  )
}

/** До/после: ползунок поверх двух слоёв. Работает и пальцем, и клавиатурой (обычный range). */
export function BeforeAfter({ before, after, label, lang = 'ru' }: { before: React.ReactNode; after: React.ReactNode; label: string; lang?: string }) {
  const [v, setV] = useState(50)
  return (
    <div className="petal-ba" style={{ ['--ba' as string]: `${v}%` }}>
      <div className="petal-ba__layer petal-ba__layer--before">{before}</div>
      <div className="petal-ba__layer petal-ba__layer--after">{after}</div>
      <span className="petal-ba__tag petal-ba__tag--l">{pick(lang, { ru: 'до', uz: 'oldin', en: 'before' })}</span>
      <span className="petal-ba__tag petal-ba__tag--r">{pick(lang, { ru: 'после', uz: 'keyin', en: 'after' })}</span>
      <span className="petal-ba__handle" aria-hidden="true" />
      <input type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} aria-label={`${pick(lang, { ru: 'Сравнить до и после', uz: 'Oldin va keyinni solishtirish', en: 'Compare before and after' })}: ${label}`} />
    </div>
  )
}
