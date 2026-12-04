'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография kofego (REMAKE.md: у каждого раздела своё движение). Тон — энергия и тепло, быстро, как кофе
 * навынос: резкие входы с лёгким отскоком (back.out только на «предметах»: наклейка, плитки, пины, стакан).
 * Вход первого экрана — CSS (style.css, kf*), здесь — прокрутка.
 *   первый экран — снимок едет медленнее страницы, наклейка поворачивается и уходит выше;
 *   бегущая строка — скорость и наклон от прокрутки;
 *   меню        — плитки выпрыгивают по очереди;
 *   точки       — пины падают на схему, строки списка выезжают;
 *   шаги        — кольцо таймера «2 минуты» замыкается за прокруткой;
 *   цифры       — счётчики;
 *   отзывы      — чеки печатаются сверху вниз;
 *   вопросы     — ответ раскрывается по высоте;
 *   заказ       — стакан едет по стойке к кнопке.
 */
gsap.registerPlugin(ScrollTrigger)

const OUT = 'expo.out'
const POP = 'back.out(1.8)'

export function KofeMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-kiosk')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 86%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      const hero = root.querySelector('[data-kf-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.kf-photo img'), { yPercent: 10, scale: 1.08, ease: 'none' }, 0)
          .to(hero.querySelector('.kf-sticker'), { y: -90, rotate: -14, ease: 'none' }, 0)
          .to(hero.querySelector('.kiosk-hero__text'), { yPercent: -12, autoAlpha: 0.3, ease: 'none' }, 0)
      }

      const band = root.querySelector<HTMLElement>('.kiosk-band')
      if (band) {
        const skew = gsap.quickTo(band, 'skewY', { duration: 0.5, ease: 'power3.out' })
        ScrollTrigger.create({ trigger: band, start: 'top bottom', end: 'bottom top', onUpdate: (st) => skew(gsap.utils.clamp(-4, 4, st.getVelocity() / -400)), onLeave: () => skew(0), onLeaveBack: () => skew(0) })
      }

      root.querySelectorAll<HTMLElement>('[data-kf-tile]').forEach((t, i) => {
        gsap.set(t, { autoAlpha: 0, y: 40, scale: 0.92 })
        once(t, () => gsap.to(t, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, delay: (i % 4) * 0.07, ease: POP }))
      })

      const map = root.querySelector('.kiosk-map')
      if (map) {
        const pins = map.querySelectorAll('.kiosk-map__pin')
        gsap.set(pins, { y: -60, autoAlpha: 0 })
        once(map, () => gsap.to(pins, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.12, ease: 'bounce.out' }), 'top 75%')
      }
      root.querySelectorAll<HTMLElement>('[data-kf-spot]').forEach((li, i) => {
        gsap.set(li, { autoAlpha: 0, x: 40 })
        once(li, () => gsap.to(li, { autoAlpha: 1, x: 0, duration: 0.7, delay: i * 0.06, ease: OUT }))
      })

      root.querySelectorAll<HTMLElement>('[data-kf-step]').forEach((li) => {
        const c = li.querySelector('.kf-timer circle')
        gsap.fromTo(c, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: li, start: 'top 85%', end: 'center 45%', scrub: true } })
        gsap.from(li, { y: 50, autoAlpha: 0, duration: 0.8, ease: OUT, scrollTrigger: { trigger: li, start: 'top 90%', once: true } })
      })

      root.querySelectorAll<HTMLElement>('[data-kf-stat]').forEach((st, i) => {
        const b = st.querySelector<HTMLElement>('[data-kf-count]')
        const n = Number(b?.dataset.kfCount)
        gsap.set(st, { autoAlpha: 0, scale: 0.8 })
        once(st, () => {
          gsap.to(st, { autoAlpha: 1, scale: 1, duration: 0.7, delay: i * 0.08, ease: POP })
          if (b && Number.isFinite(n) && n > 0) {
            const o = { v: 0 }
            gsap.to(o, { v: n, duration: 1, delay: i * 0.08, ease: 'power2.out', onUpdate: () => (b.textContent = String(Math.round(o.v))) })
          }
        })
      })

      root.querySelectorAll<HTMLElement>('[data-kf-receipt]').forEach((r, i) => {
        gsap.set(r, { clipPath: 'inset(0 0 100% 0)' })
        once(r, () => gsap.to(r, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, delay: i * 0.15, ease: 'steps(14)' }))
      })

      root.querySelectorAll<HTMLDetailsElement>('[data-kf-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.kf-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.35, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.5, ease: OUT, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      const win = root.querySelector('[data-kf-window]')
      if (win) {
        gsap.fromTo(win.querySelector('.kf-counter__cup'), { xPercent: -260, rotate: -8 }, { xPercent: 0, rotate: 0, ease: 'none', scrollTrigger: { trigger: win, start: 'top 80%', end: 'center 55%', scrub: 0.6 } })
      }

      mm.add('(hover: hover) and (pointer: fine)', () => {
        root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: OUT })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: OUT })
          const move = (e: PointerEvent) => {
            const r = btn.getBoundingClientRect()
            xTo((e.clientX - r.left - r.width / 2) * 0.3)
            yTo((e.clientY - r.top - r.height / 2) * 0.4)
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
