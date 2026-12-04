'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография modul (REMAKE.md: у каждого раздела своё движение). Тон — конструктор: всё встаёт в
 * сетку с чётким щелчком (короткая пружина back.out), буквы модулей A–F как в инструкции. Вход первого
 * экрана — CSS (style.css, md*), здесь — прокрутка.
 *   первый экран — модули снимка расходятся в стороны по сетке, размеры уходят;
 *   калькулятор  — панель выезжает, поля появляются по очереди;
 *   что делаем   — карточки «защёлкиваются» в ячейки сетки, снимок открывается шторкой-дверцей;
 *   работы       — снимок раскрывается вертикальными полосами, как створки шкафа;
 *   шаги         — номера щёлкают по очереди, стрелки прочерчиваются;
 *   цифры        — ярлыки приклеиваются, числа набираются;
 *   отзывы       — листы инструкции ложатся стопкой;
 *   вопросы      — ответ раскрывается по высоте;
 *   замер        — лента рулетки вытягивается, деления пробегают.
 */
gsap.registerPlugin(ScrollTrigger)

const SNAP = 'back.out(2.2)'
const OUT = 'power3.out'

export function ModulMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-module')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      /* первый экран: модули расходятся */
      const hero = root.querySelector('[data-md-hero]')
      if (hero) {
        const cells = hero.querySelectorAll<HTMLElement>('.md-snap__cell')
        const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
        cells.forEach((c, i) => tl.to(c, { x: ((i % 3) - 1) * 30, y: (Math.floor(i / 3) - 0.5) * 40, ease: 'none' }, 0))
        tl.to(hero.querySelectorAll('.md-dim'), { autoAlpha: 0, ease: 'none' }, 0)
        tl.to(hero.querySelector('.module-hero__text'), { yPercent: -10, autoAlpha: 0.3, ease: 'none' }, 0)
      }

      /* заголовки разделов: щелчок */
      root.querySelectorAll<HTMLElement>('.s__title').forEach((h) => {
        gsap.set(h, { autoAlpha: 0, y: 24 })
        once(h, () => gsap.to(h, { autoAlpha: 1, y: 0, duration: 0.6, ease: SNAP }), 'top 88%')
      })

      /* калькулятор */
      root.querySelectorAll<HTMLElement>('.module-conf').forEach((c) => {
        gsap.set(c, { autoAlpha: 0, y: 40 })
        once(c, () => gsap.to(c, { autoAlpha: 1, y: 0, duration: 0.8, ease: OUT }))
      })

      /* что делаем */
      root.querySelectorAll<HTMLElement>('[data-md-part]').forEach((p, i) => {
        const ph = p.querySelector('.md-part__photo')
        gsap.set(p, { autoAlpha: 0, scale: 0.92, y: -20 })
        if (ph) gsap.set(ph, { clipPath: 'inset(0 50% 0 50%)' })
        once(p, () => {
          const d = (i % 3) * 0.1
          gsap.to(p, { autoAlpha: 1, scale: 1, y: 0, duration: 0.55, delay: d, ease: SNAP })
          if (ph) gsap.to(ph, { clipPath: 'inset(0 0% 0 0%)', duration: 0.9, delay: d + 0.25, ease: 'power2.inOut' })
        })
      })

      /* работы: створки */
      root.querySelectorAll<HTMLElement>('[data-md-proj]').forEach((li, i) => {
        const f = li.querySelector<HTMLElement>('.module-projects__media')
        if (!f) return
        f.classList.add('md-doors')
        gsap.set(f, { '--md-open': 0 })
        gsap.set(li.querySelectorAll('h3, p'), { autoAlpha: 0, y: 12 })
        once(li, () => {
          gsap.to(f, { '--md-open': 1, duration: 1.1, delay: (i % 2) * 0.1, ease: 'power3.inOut' })
          gsap.to(li.querySelectorAll('h3, p'), { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.5 + (i % 2) * 0.1, stagger: 0.06, ease: OUT })
        })
      })

      /* шаги */
      root.querySelectorAll<HTMLElement>('[data-md-step]').forEach((st, i) => {
        const no = st.querySelector('.module-steps__no')
        gsap.set(st, { autoAlpha: 0, x: -20 })
        if (no) gsap.set(no, { scale: 0, rotate: -90 })
        once(st, () => {
          gsap.to(st, { autoAlpha: 1, x: 0, duration: 0.6, delay: i * 0.12, ease: OUT })
          if (no) gsap.to(no, { scale: 1, rotate: 0, duration: 0.5, delay: i * 0.12, ease: SNAP })
        })
      })

      /* цифры */
      root.querySelectorAll<HTMLElement>('[data-md-label]').forEach((l, i) => {
        const n = l.querySelector<HTMLElement>('[data-md-count]')
        const v = Number(n?.dataset.mdCount)
        gsap.set(l, { autoAlpha: 0, rotate: i % 2 ? 6 : -6, scale: 1.15 })
        once(l, () => {
          gsap.to(l, { autoAlpha: 1, rotate: 0, scale: 1, duration: 0.5, delay: i * 0.1, ease: SNAP })
          if (n && Number.isFinite(v) && v > 0) {
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1, delay: i * 0.1, ease: 'power2.out', onUpdate: () => (n.textContent = String(Math.round(o.v))) })
          }
        })
      })

      /* отзывы: стопка листов */
      root.querySelectorAll<HTMLElement>('[data-md-note]').forEach((n, i) => {
        gsap.set(n, { autoAlpha: 0, y: 60, rotate: i % 2 ? 3 : -3 })
        once(n, () => gsap.to(n, { autoAlpha: 1, y: 0, rotate: i % 2 ? 0.6 : -0.6, duration: 0.8, delay: i * 0.12, ease: OUT }))
      })

      /* вопросы */
      root.querySelectorAll<HTMLDetailsElement>('[data-md-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.md-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.35, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.45, ease: OUT, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      /* замер: рулетка */
      const tape = root.querySelector('[data-md-tape]')
      if (tape) {
        const blade = tape.querySelector('.md-tape__blade')
        gsap.fromTo(blade, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: tape, start: 'top 80%', end: 'center 50%', scrub: 0.5 } })
      }

      /* магнитные кнопки */
      mm.add('(hover: hover) and (pointer: fine)', () => {
        root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: OUT })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: OUT })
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
