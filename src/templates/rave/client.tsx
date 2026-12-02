'use client'

import { useEffect, useRef, useState } from 'react'

/** Строка состояния в шапке: время Ташкента и «LIVE», если клуб сейчас открыт по часам. */
export function Live({ open, close }: { open: number; close: number }) {
  const [state, setState] = useState({ time: '--:--', on: false })
  useEffect(() => {
    const f = () => {
      const d = new Date()
      const time = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tashkent' }).format(d)
      const h = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Tashkent' }).format(d))
      const on = close > open ? h >= open && h < close : h >= open || h < close
      setState({ time, on })
    }
    f()
    const id = setInterval(f, 20000)
    return () => clearInterval(id)
  }, [open, close])
  return (
    <span className="rv-live" data-on={state.on || undefined} suppressHydrationWarning>
      <i aria-hidden="true" />
      {state.on ? 'LIVE' : 'OFF'} · TAS {state.time}
    </span>
  )
}

/** Текст, который на наведении перебирает символы и собирается обратно — терминальный эффект. */
const GLYPHS = '█▓▒░/\\<>01#*+=—§¤※'
export function Scramble({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const run = () => {
    const el = ref.current
    if (!el || document.documentElement.classList.contains('reduce-motion')) return
    let frame = 0
    const total = 18
    const tick = () => {
      el.textContent = text
        .split('')
        .map((c, i) => (c === ' ' || i < (frame / total) * text.length ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
        .join('')
      if (++frame <= total) requestAnimationFrame(tick)
      else el.textContent = text
    }
    tick()
  }
  return (
    <span ref={ref} className={className} onPointerEnter={run} aria-label={text}>
      {text}
    </span>
  )
}
