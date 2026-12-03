'use client'

import { useEffect, useRef, useState } from 'react'

/** Галочки закрытия месяца ставятся по одной, когда карточка в кадре; потом цикл начинается заново. */
export function Checklist({ items, done }: { items: string[]; done: string }) {
  const ref = useRef<HTMLOListElement>(null)
  const [n, setN] = useState(items.length)
  useEffect(() => {
    if (document.documentElement.classList.contains('reduce-motion')) return
    let id = 0
    let on = false
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting
    })
    io.observe(ref.current!)
    setN(0)
    id = window.setInterval(() => {
      if (!on) return
      setN((x) => (x > items.length + 2 ? 0 : x + 1))
    }, 900)
    return () => {
      clearInterval(id)
      io.disconnect()
    }
  }, [items.length])
  return (
    <>
      <ol ref={ref} className="audit-check">
        {items.map((it, i) => (
          <li key={i} className={i < n ? 'is-done' : ''}>
            <i aria-hidden="true" />
            <span>{it}</span>
          </li>
        ))}
      </ol>
      <p className={`audit-check__done${n >= items.length ? ' is-on' : ''}`}>{done}</p>
    </>
  )
}

/*
 * Глубина окна: рамка наклоняется за курсором (до 5°), снимок внутри смещается навстречу — как
 * картина за стеклом в глубокой нише. При прокрутке снимок уходит глубже и съезжает медленнее рамки.
 * Пишутся только custom properties; на телефоне — только прокрутка, при reduced-motion — ничего.
 */
export function DepthFrame({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let tx = 0, ty = 0, x = 0, y = 0, p = 0, tp = 0, raf = 0, on = true
    const tick = () => {
      x += (tx - x) * 0.08
      y += (ty - y) * 0.08
      p += (tp - p) * 0.12
      el.style.setProperty('--rx', `${(-y * 5).toFixed(3)}deg`)
      el.style.setProperty('--ry', `${(x * 5).toFixed(3)}deg`)
      el.style.setProperty('--ix', `${(-x * 18).toFixed(2)}px`)
      el.style.setProperty('--iy', `${(-y * 18).toFixed(2)}px`)
      el.style.setProperty('--p', p.toFixed(4))
      raf = on && (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tp - p) > 0.0005) ? requestAnimationFrame(tick) : 0
    }
    const kick = () => { if (!raf && on) raf = requestAnimationFrame(tick) }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = e.clientX / innerWidth - 0.5
      ty = e.clientY / innerHeight - 0.5
      kick()
    }
    const scroll = () => {
      tp = Math.min(1, Math.max(0, scrollY / Math.max(1, el.offsetHeight)))
      kick()
    }
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) kick() })
    io.observe(el)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('scroll', scroll, { passive: true })
    scroll()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      removeEventListener('pointermove', move)
      removeEventListener('scroll', scroll)
    }
  }, [])
  return (
    <div ref={ref} className="hs-stage">
      {children}
    </div>
  )
}
