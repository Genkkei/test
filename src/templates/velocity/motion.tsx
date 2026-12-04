'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография pulse (REMAKE.md: у каждого раздела своё движение). Тон — тренировка: ритм, удар,
 * восстановление; кривая 0.5,0,0,1 (рывок и выдох). Ведущий приём — кардиограмма (ecg-line).
 * Вход первого экрана — CSS (style.css, pu*): снимок проявляется, кардиограмма бежит, строки
 * заголовка встают и потом «бьются» в такт 72 ударам в минуту.
 *   первый экран — пульс на табло растёт при прокрутке (72 → 160), снимок приближается;
 *   направления  — строки влетают слева, снимок направления выезжает под курсор;
 *   монитор      — зубец прорисовывается, число набирается;
 *   абонементы   — полоса пульса наполняется до своей зоны;
 *   кто тренирует — снимок вспыхивает и гаснет до своего тона;
 *   расписание   — время перелистывается, как табло;
 *   отзывы       — проявляются по ударам;
 *   вопросы      — ответ по высоте;
 *   старт        — волна пульса проходит к кнопке.
 */
gsap.registerPlugin(ScrollTrigger)

const HIT = 'cubic-bezier(0.5,0,0,1)'
const OUT = 'power3.out'

export function PulseMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-velocity')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      const hero = root.querySelector<HTMLElement>('[data-pu-hero]')
      if (hero) {
        const bpm = hero.querySelector<HTMLElement>('[data-pu-bpm]')
        const o = { v: 72 }
        gsap.to(o, {
          v: 160,
          ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
          onUpdate: () => {
            if (bpm) bpm.textContent = String(Math.round(o.v))
            hero.style.setProperty('--beat', `${(60 / o.v).toFixed(3)}s`)
          },
        })
        gsap.to(hero.querySelector('.pu-photo img'), { scale: 1.2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
      }

      root.querySelectorAll<HTMLElement>('[data-pu-row]').forEach((r, i) => {
        gsap.set(r, { autoAlpha: 0, x: -80 })
        once(r, () => gsap.to(r, { autoAlpha: 1, x: 0, duration: 0.8, delay: i * 0.07, ease: HIT }))
      })
      mm.add('(hover: hover) and (pointer: fine)', () => {
        root.querySelectorAll<HTMLElement>('[data-pu-row]').forEach((r) => {
          const ph = r.querySelector<HTMLElement>('.pu-row__ph')
          if (!ph) return
          const xTo = gsap.quickTo(ph, 'x', { duration: 0.5, ease: OUT })
          const yTo = gsap.quickTo(ph, 'y', { duration: 0.5, ease: OUT })
          const move = (e: PointerEvent) => {
            const b = r.getBoundingClientRect()
            xTo(e.clientX - b.left - 120)
            yTo(e.clientY - b.top - 90)
          }
          const enter = () => gsap.to(ph, { autoAlpha: 1, scale: 1, duration: 0.35, ease: OUT })
          const leave = () => gsap.to(ph, { autoAlpha: 0, scale: 0.8, duration: 0.3 })
          gsap.set(ph, { autoAlpha: 0, scale: 0.8 })
          r.addEventListener('pointermove', move)
          r.addEventListener('pointerenter', enter)
          r.addEventListener('pointerleave', leave)
          return () => {
            r.removeEventListener('pointermove', move)
            r.removeEventListener('pointerenter', enter)
            r.removeEventListener('pointerleave', leave)
          }
        })
        root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: OUT })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: OUT })
          const move = (e: PointerEvent) => {
            const b = btn.getBoundingClientRect()
            xTo((e.clientX - b.left - b.width / 2) * 0.25)
            yTo((e.clientY - b.top - b.height / 2) * 0.35)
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

      root.querySelectorAll<HTMLElement>('[data-pu-read]').forEach((r, i) => {
        const path = r.querySelector('path')
        const n = r.querySelector<HTMLElement>('[data-pu-count]')
        const v = Number(n?.dataset.puCount)
        gsap.set(r, { autoAlpha: 0, y: 30 })
        gsap.set(path, { strokeDashoffset: 1 })
        once(r, () => {
          gsap.to(r, { autoAlpha: 1, y: 0, duration: 0.7, delay: i * 0.1, ease: HIT })
          gsap.to(path, { strokeDashoffset: 0, duration: 0.9, delay: 0.2 + i * 0.1, ease: 'power1.inOut' })
          if (n && Number.isFinite(v) && v > 0) {
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1.2, delay: i * 0.1, ease: 'power2.out', onUpdate: () => (n.textContent = String(Math.round(o.v))) })
          }
        })
      })

      root.querySelectorAll<HTMLElement>('[data-pu-plan]').forEach((p, i) => {
        const bar = p.querySelector('.pu-plan__bar i')
        gsap.set(p, { autoAlpha: 0, y: 50 })
        gsap.set(bar, { scaleX: 0 })
        once(p, () => {
          gsap.to(p, { autoAlpha: 1, y: 0, duration: 0.8, delay: i * 0.12, ease: HIT })
          gsap.to(bar, { scaleX: 1, duration: 1.2, delay: 0.3 + i * 0.12, ease: 'power2.out' })
        })
      })

      root.querySelectorAll<HTMLElement>('[data-pu-coach]').forEach((c, i) => {
        const img = c.querySelector('img')
        gsap.set(c, { autoAlpha: 0, y: 40 })
        once(c, () => {
          gsap.to(c, { autoAlpha: 1, y: 0, duration: 0.8, delay: i * 0.1, ease: HIT })
          if (img) gsap.fromTo(img, { filter: 'brightness(2.2) contrast(1.2)' }, { filter: 'brightness(1) contrast(1)', duration: 1, delay: 0.2 + i * 0.1, ease: 'power2.out' })
        })
      })

      root.querySelectorAll<HTMLElement>('[data-pu-slot]').forEach((sl, i) => {
        const t = sl.querySelector('b')
        gsap.set(sl, { autoAlpha: 0 })
        gsap.set(t, { rotateX: -90, transformPerspective: 400, transformOrigin: '50% 50%' })
        once(sl, () => {
          gsap.to(sl, { autoAlpha: 1, duration: 0.3, delay: (i % 3) * 0.12 })
          gsap.to(t, { rotateX: 0, duration: 0.6, delay: (i % 3) * 0.12, ease: 'back.out(2)' })
        })
      })

      root.querySelectorAll<HTMLElement>('[data-pu-quote]').forEach((q, i) => {
        gsap.set(q, { autoAlpha: 0, scale: 0.96 })
        once(q, () => gsap.timeline({ delay: i * 0.8 * 0.5 }).to(q, { autoAlpha: 1, scale: 1.03, duration: 0.18, ease: 'power2.out' }).to(q, { scale: 1, duration: 0.5, ease: HIT }))
      })

      root.querySelectorAll<HTMLDetailsElement>('[data-pu-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.pu-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.5, ease: HIT, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      const start = root.querySelector('[data-pu-start]')
      if (start) {
        const wave = start.querySelector('.pu-start__wave path')
        gsap.set(wave, { strokeDashoffset: 1 })
        gsap.to(wave, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: start, start: 'top 75%', end: 'center 50%', scrub: 0.5 } })
        gsap.fromTo(start.querySelector('.pu-start__ph img'), { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: start, start: 'top bottom', end: 'bottom top', scrub: true } })
      }
    }, root)
    return () => {
      cleanups.forEach((f) => f())
      ctx.revert()
    }
  }, [])
  return null
}
