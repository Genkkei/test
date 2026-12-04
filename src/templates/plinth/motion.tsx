'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография naqsh (REMAKE.md: у каждого раздела своё движение). Тон — архитектурная графика: линии
 * чертежа прочерчиваются ровно (power2.inOut), затем пространство заполняется материалом-снимком.
 * Вход первого экрана — CSS (style.css, nq*), здесь — прокрутка. Индекс проектов, услуги и ось этапов
 * используют общий data-reveal шаблона.
 *   первый экран — снимок уходит вглубь, сетка линий расходится;
 *   бюро         — рамка листа обходит макет, затем макет проявляется;
 *   цифры        — отметки уровней поднимаются, числа набираются;
 *   материалы    — образцы выдвигаются по очереди;
 *   отзывы       — записи прорисовываются линией слева;
 *   вопросы      — ответ раскрывается по высоте;
 *   связь        — контур участка прочерчивается, дом встаёт, стрелка севера поворачивается.
 */
gsap.registerPlugin(ScrollTrigger)

const DRAW = 'power2.inOut'
const OUT = 'power3.out'

export function NaqshMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-plinth')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      const hero = root.querySelector('[data-nq-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.nq-elev img'), { scale: 1.12, ease: 'none' }, 0)
          .to(hero.querySelectorAll('.nq-line'), { autoAlpha: 0, ease: 'none' }, 0)
          .to(hero.querySelector('.plx-hero__top'), { yPercent: -12, autoAlpha: 0.3, ease: 'none' }, 0)
      }

      const about = root.querySelector('[data-nq-about]')
      if (about) {
        const rect = about.querySelector('.nq-sheet svg rect')
        const media = about.querySelector('.nq-sheet .media')
        gsap.set(rect, { strokeDashoffset: 1 })
        if (media) gsap.set(media, { clipPath: 'inset(100% 0 0 0)' })
        once(about, () => {
          gsap.timeline()
            .to(rect, { strokeDashoffset: 0, duration: 1.4, ease: DRAW })
            .to(media, { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: DRAW }, '-=0.3')
          gsap.from(about.querySelectorAll('.nq-about__in > div > *'), { autoAlpha: 0, y: 20, duration: 0.9, stagger: 0.1, ease: OUT })
        }, 'top 70%')
      }

      root.querySelectorAll<HTMLElement>('[data-nq-level]').forEach((l, i) => {
        const n = l.querySelector<HTMLElement>('[data-nq-count]')
        const v = Number(n?.dataset.nqCount)
        gsap.set(l, { autoAlpha: 0, y: 40 })
        once(l, () => {
          gsap.to(l, { autoAlpha: 1, y: 0, duration: 1, delay: i * 0.12, ease: OUT })
          if (n && Number.isFinite(v) && v > 0) {
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1, delay: i * 0.12, ease: 'power2.out', onUpdate: () => (n.textContent = String(Math.round(o.v))) })
          }
        })
      })

      root.querySelectorAll<HTMLElement>('[data-nq-swatch]').forEach((sw, i) => {
        gsap.set(sw, { autoAlpha: 0, y: 60, rotate: i % 2 ? 2 : -2 })
        once(sw, () => gsap.to(sw, { autoAlpha: 1, y: 0, rotate: 0, duration: 1, delay: (i % 3) * 0.1, ease: OUT }))
      })

      root.querySelectorAll<HTMLElement>('[data-nq-note]').forEach((n, i) => {
        gsap.set(n, { '--nq-line': 0, autoAlpha: 0 })
        once(n, () => gsap.to(n, { '--nq-line': 1, autoAlpha: 1, duration: 1.2, delay: i * 0.15, ease: DRAW }))
      })

      root.querySelectorAll<HTMLDetailsElement>('[data-nq-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.nq-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.5, ease: OUT, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      const plot = root.querySelector('[data-nq-plot]')
      if (plot) {
        const lines = plot.querySelectorAll('.nq-plot__line')
        const north = plot.querySelector('.nq-plot__north')
        gsap.set(lines, { strokeDashoffset: 1 })
        gsap.set(north, { rotate: -120, autoAlpha: 0, transformOrigin: '0 0' })
        once(plot, () => {
          gsap.timeline()
            .to(lines, { strokeDashoffset: 0, duration: 1.2, stagger: 0.5, ease: DRAW })
            .to(north, { rotate: 0, autoAlpha: 1, duration: 0.9, ease: 'back.out(1.6)' }, '-=0.4')
        }, 'top 70%')
      }

      mm.add('(hover: hover) and (pointer: fine)', () => {
        root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: OUT })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: OUT })
          const move = (e: PointerEvent) => {
            const r = btn.getBoundingClientRect()
            xTo((e.clientX - r.left - r.width / 2) * 0.2)
            yTo((e.clientY - r.top - r.height / 2) * 0.3)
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
