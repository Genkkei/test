'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография murgav (REMAKE.md: у каждого раздела своё движение). Тон — тёплый и спокойный, без резкостей:
 * мягкие пружины (back.out(1.4)), лапки «ступают» по очереди. Вход первого экрана — CSS (style.css, mg*),
 * здесь — прокрутка.
 *   первый экран — медкарта чуть поднимается и поворачивается, снимок кошки приближается;
 *   услуги       — карточка выходит, на угол ставится штамп-лапа;
 *   о клинике    — снимок раскрывается кругом, как в глазок кабинета;
 *   приём        — лапки ступают от шага к шагу, номер прыгает;
 *   цифры        — пузыри надуваются, числа набираются;
 *   врачи        — бейджи на ленте качнулись и успокоились;
 *   отзывы       — карточки выходят с лёгким наклоном;
 *   вопросы      — лапка поворачивается, ответ раскрывается;
 *   связь        — стрелка часов обходит сутки за прокрутку.
 */
gsap.registerPlugin(ScrollTrigger)

const SOFT = 'back.out(1.4)'
const OUT = 'power3.out'

export function MurgavMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-paws')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      /* первый экран */
      const hero = root.querySelector('[data-mg-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.mg-card'), { yPercent: -10, rotate: 4, ease: 'none' }, 0)
          .to(hero.querySelector('.mg-card__photo img'), { scale: 1.15, ease: 'none' }, 0)
          .to(hero.querySelector('.pw-hero__text'), { yPercent: -10, autoAlpha: 0.3, ease: 'none' }, 0)
      }

      /* заголовки разделов */
      root.querySelectorAll<HTMLElement>('.s__title, .mg-night__title').forEach((h) => {
        if (h.closest('[data-mg-hero]')) return
        gsap.set(h, { autoAlpha: 0, y: 30, scale: 0.97 })
        once(h, () => gsap.to(h, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: SOFT }), 'top 88%')
      })

      /* услуги */
      root.querySelectorAll<HTMLElement>('[data-mg-card]').forEach((c, i) => {
        const stamp = c.querySelector('.mg-stamp')
        gsap.set(c, { autoAlpha: 0, y: 30 })
        gsap.set(stamp, { autoAlpha: 0, scale: 2.2, rotate: -40 })
        once(c, () => {
          const d = (i % 3) * 0.1
          gsap.to(c, { autoAlpha: 1, y: 0, duration: 0.8, delay: d, ease: SOFT })
          gsap.to(stamp, { autoAlpha: 0.9, scale: 1, rotate: -14, duration: 0.45, delay: d + 0.45, ease: 'back.out(2.5)' })
        })
      })

      /* о клинике: глазок */
      const about = root.querySelector('[data-mg-about] .mg-about__media')
      if (about) gsap.fromTo(about, { clipPath: 'circle(14% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', ease: 'none', scrollTrigger: { trigger: about, start: 'top 85%', end: 'center 50%', scrub: 0.6 } })

      /* приём: лапки */
      root.querySelectorAll<HTMLElement>('[data-mg-step]').forEach((st, i) => {
        const prints = st.querySelectorAll('.mg-print')
        const no = st.querySelector('.mg-step__no')
        gsap.set(prints, { autoAlpha: 0, scale: 0.4 })
        gsap.set(st.querySelectorAll('h3, p'), { autoAlpha: 0, y: 14 })
        if (no) gsap.set(no, { scale: 0 })
        once(st, () => {
          gsap.timeline({ delay: i * 0.15 })
            .to(prints, { autoAlpha: 0.55, scale: 1, duration: 0.25, stagger: 0.18, ease: SOFT })
            .to(no, { scale: 1, duration: 0.45, ease: 'back.out(2.4)' }, '-=0.1')
            .to(st.querySelectorAll('h3, p'), { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: OUT }, '-=0.25')
        }, 'top 82%')
      })

      /* цифры */
      root.querySelectorAll<HTMLElement>('[data-mg-bubble]').forEach((b, i) => {
        const n = b.querySelector<HTMLElement>('[data-mg-count]')
        const v = Number(n?.dataset.mgCount)
        gsap.set(b, { scale: 0.3, autoAlpha: 0 })
        once(b, () => {
          gsap.to(b, { scale: 1, autoAlpha: 1, duration: 0.8, delay: i * 0.1, ease: 'elastic.out(1, 0.55)' })
          if (n && Number.isFinite(v) && v > 0) {
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1.1, delay: i * 0.1, ease: 'power2.out', onUpdate: () => (n.textContent = String(Math.round(o.v))) })
          }
        })
      })

      /* врачи: бейджи качаются */
      root.querySelectorAll<HTMLElement>('[data-mg-badge]').forEach((b, i) => {
        gsap.set(b, { rotate: i % 2 ? 16 : -16, autoAlpha: 0, transformOrigin: '50% 0%' })
        once(b, () => gsap.to(b, { rotate: 0, autoAlpha: 1, duration: 1.8, delay: i * 0.1, ease: 'elastic.out(1, 0.3)' }))
      })

      /* отзывы */
      root.querySelectorAll<HTMLElement>('[data-mg-review]').forEach((r, i) => {
        gsap.set(r, { autoAlpha: 0, y: 40, rotate: i % 2 ? 2 : -2 })
        once(r, () => gsap.to(r, { autoAlpha: 1, y: 0, rotate: 0, duration: 0.9, delay: i * 0.12, ease: SOFT }))
      })

      /* вопросы */
      root.querySelectorAll<HTMLDetailsElement>('[data-mg-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.mg-faq__a')
        const paw = d.querySelector('.mg-faq__paw')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) {
            gsap.to(paw, { rotate: 0, duration: 0.4, ease: SOFT })
            gsap.to(a, { height: 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          } else {
            d.open = true
            gsap.to(paw, { rotate: 180, duration: 0.5, ease: SOFT })
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.5, ease: OUT, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      /* связь: стрелка часов */
      const night = root.querySelector('[data-mg-night]')
      if (night) {
        gsap.fromTo(night.querySelector('.mg-clock__hand'), { rotate: 0 }, { rotate: 360, ease: 'none', scrollTrigger: { trigger: night, start: 'top bottom', end: 'bottom top', scrub: true } })
        const bg = night.querySelector('.mg-night__bg img')
        if (bg) gsap.fromTo(bg, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: night, start: 'top bottom', end: 'bottom top', scrub: true } })
      }

      /* магнитные кнопки */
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
