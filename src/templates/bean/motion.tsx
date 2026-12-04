'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография origin (REMAKE.md: у каждого раздела своё движение). Тон — обжарочная: крафт, зерно,
 * точные цифры. Одна кривая — 0.65,0,0.2,1 (рывок отрыва и мягкая посадка). Вход первого экрана — CSS
 * (style.css, or*): зерно проявляется, этикетка встаёт, полоса над перфорацией отрывается.
 *   первый экран — при прокрутке пачка уходит вверх с наклоном, зерно приближается;
 *   лоты        — строка выезжает, снимок открывается шторкой, колесо вкуса раскручивается, ноты по одной;
 *   путь зерна  — линия прочерчивается прокруткой, точки загораются по мере прохода;
 *   подписка    — пачки встают, верх каждой надрывается и отлетает (тот же отрыв, что на первом экране);
 *   паспорт     — профиль обжарки рисуется прокруткой, цифры набираются;
 *   отзывы      — каппинг-листы выезжают из щели принтера;
 *   вопросы     — ответ раскрывается по высоте;
 *   контакты    — наклейка ложится на пачку, линия отрыва прочерчивается.
 */
gsap.registerPlugin(ScrollTrigger)

const EASE = 'cubic-bezier(0.65,0,0.2,1)'
const OUT = 'power3.out'

export function OriginMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-bean')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      const hero = root.querySelector('[data-or-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.or-beans img'), { scale: 1.18, ease: 'none' }, 0)
          .to(hero.querySelector('.or-bag'), { yPercent: -14, rotate: -3, ease: 'none' }, 0)
      }

      root.querySelectorAll<HTMLElement>('[data-or-lot]').forEach((lot) => {
        const photo = lot.querySelector('.or-lot__photo')
        const radar = lot.querySelector('.bean-radar')
        const notes = lot.querySelectorAll('.bean-origin__notes li')
        gsap.set(lot, { autoAlpha: 0, x: -40 })
        if (photo) gsap.set(photo, { clipPath: 'inset(0 100% 0 0)' })
        gsap.set(radar, { scale: 0.4, rotate: -120, autoAlpha: 0 })
        gsap.set(notes, { autoAlpha: 0, y: 10 })
        once(lot, () => {
          gsap.timeline()
            .to(lot, { autoAlpha: 1, x: 0, duration: 0.9, ease: EASE })
            .to(photo, { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: EASE }, 0.15)
            .to(radar, { scale: 1, rotate: 0, autoAlpha: 1, duration: 1.2, ease: OUT }, 0.25)
            .to(notes, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08, ease: OUT }, 0.5)
        })
      })

      const path = root.querySelector<HTMLElement>('[data-or-path]')
      if (path) {
        const steps = path.querySelectorAll<HTMLElement>('[data-or-step]')
        gsap.set(steps, { autoAlpha: 0.25 })
        ScrollTrigger.create({
          trigger: path,
          start: 'top 80%',
          end: 'bottom 45%',
          scrub: true,
          onUpdate: (st) => {
            path.style.setProperty('--or-p', st.progress.toFixed(3))
            steps.forEach((el, i) => {
              const on = st.progress >= i / Math.max(1, steps.length - 1) - 0.02
              if (el.classList.contains('is-on') !== on) {
                el.classList.toggle('is-on', on)
                gsap.to(el, { autoAlpha: on ? 1 : 0.25, duration: 0.4, overwrite: true })
              }
            })
          },
        })
      }

      root.querySelectorAll<HTMLElement>('[data-or-bag]').forEach((bag, i) => {
        const top = bag.querySelector('.bean-bag__top')
        gsap.set(bag, { autoAlpha: 0, y: 60 })
        once(bag, () => {
          gsap.timeline({ delay: i * 0.12 })
            .to(bag, { autoAlpha: 1, y: 0, duration: 0.9, ease: EASE })
            .to(top, { y: -26, x: 30, rotate: 9, autoAlpha: 0, duration: 0.7, ease: 'power2.in' }, '+=0.15')
        })
      })

      const curve = root.querySelector('[data-or-curve]')
      if (curve) {
        const lines = curve.querySelectorAll('.bean-curve__bt, .bean-curve__ror')
        const crack = curve.querySelectorAll('.bean-curve__crack, .bean-curve__note')
        gsap.set(lines, { strokeDashoffset: 1 })
        gsap.set(crack, { autoAlpha: 0 })
        gsap.timeline({ scrollTrigger: { trigger: curve, start: 'top 80%', end: 'bottom 50%', scrub: 0.6 } })
          .to(lines, { strokeDashoffset: 0, ease: 'none', duration: 1 })
          .to(crack, { autoAlpha: 1, duration: 0.1 }, 0.8)
      }
      root.querySelectorAll<HTMLElement>('[data-or-row]').forEach((row, i) => {
        const n = row.querySelector<HTMLElement>('[data-or-count]')
        const v = Number(n?.dataset.orCount)
        gsap.set(row, { autoAlpha: 0, x: 30 })
        once(row, () => {
          gsap.to(row, { autoAlpha: 1, x: 0, duration: 0.8, delay: i * 0.08, ease: EASE })
          if (n && Number.isFinite(v) && v > 0) {
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1.2, delay: i * 0.08, ease: 'power2.out', onUpdate: () => (n.textContent = String(Math.round(o.v))) })
          }
        })
      })

      root.querySelectorAll<HTMLElement>('[data-or-ticket]').forEach((t, i) => {
        gsap.set(t, { clipPath: 'inset(0 0 100% 0)', y: -30 })
        once(t, () => gsap.to(t, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.1, delay: i * 0.15, ease: 'steps(14)' }))
      })

      root.querySelectorAll<HTMLDetailsElement>('[data-or-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.or-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.45, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.55, ease: OUT, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      const sticker = root.querySelector('[data-or-sticker]')
      if (sticker) {
        const card = sticker.querySelector('.or-sticker')
        const perf = sticker.querySelector('.or-sticker__perf')
        gsap.set(card, { autoAlpha: 0, scale: 1.12, rotate: -4 })
        gsap.set(perf, { scaleX: 0 })
        once(sticker, () => {
          gsap.timeline()
            .to(card, { autoAlpha: 1, scale: 1, rotate: -1.2, duration: 0.7, ease: 'back.out(1.6)' })
            .to(perf, { scaleX: 1, duration: 0.9, ease: EASE }, '-=0.2')
        }, 'top 75%')
      }

      mm.add('(hover: hover) and (pointer: fine)', () => {
        root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: OUT })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: OUT })
          const move = (e: PointerEvent) => {
            const r = btn.getBoundingClientRect()
            xTo((e.clientX - r.left - r.width / 2) * 0.25)
            yTo((e.clientY - r.top - r.height / 2) * 0.35)
          }
          const leave = () => {
            xTo(0)
            yTo(0)
          }
          btn.addEventListener('pointermove', move)
          btn.addEventListener('pointerleave', leave)
          return () => {
            btn.removeEventListener('pointermove', move)
            btn.removeEventListener('pointerleave', leave)
          }
        })
      })
    }, root)
    return () => {
      cleanups.forEach((f) => f())
      ctx.revert()
    }
  }, [])
  return null
}
