'use client'

import { useEffect, useRef } from 'react'

/** Шапка: над первым экраном прозрачная, при прокрутке — плотная полоса с тенью-линией. */
export function RoastHeader({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current!
    const on = () => el.classList.toggle('is-solid', window.scrollY > 30)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header ref={ref} className="rs-header">
      {children}
    </header>
  )
}

/** Пачка наклоняется за курсором — как будто её взяли с полки. */
export function TiltShelf({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches || document.documentElement.classList.contains('reduce-motion')) return
    const root = ref.current!
    const move = (e: PointerEvent) => {
      const bag = (e.target as HTMLElement).closest<HTMLElement>('.rs-bag')
      if (!bag) return
      const r = bag.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      bag.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`)
      bag.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`)
    }
    const leave = (e: PointerEvent) => {
      const bag = (e.target as HTMLElement).closest<HTMLElement>('.rs-bag')
      if (bag && !bag.contains(e.relatedTarget as Node)) {
        bag.style.setProperty('--rx', '0deg')
        bag.style.setProperty('--ry', '0deg')
      }
    }
    root.addEventListener('pointermove', move)
    root.addEventListener('pointerout', leave)
    return () => {
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerout', leave)
    }
  }, [])
  return (
    <div ref={ref} className="rs-shelf">
      {children}
    </div>
  )
}
