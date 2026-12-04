'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография ornament (REMAKE.md: у каждого раздела своё движение). Тон — кузница: тяжело и точно,
 * кривая 0.7,0,0.3,1 (металл ложится на место без отскока). Вход первого экрана — CSS (style.css, orn*):
 * плитки раппорта ложатся по диагонали сетки, потом заголовок.
 *   первый экран — при прокрутке плитки расходятся, раппорт распадается на сетку;
 *   мастерская и работы — арка открывается снизу вверх, снимок оседает из крупного;
 *   изделия      — плитка-фото переворачивается на место, как плитка раппорта;
 *   этапы        — лоза прорисовывается прокруткой, этап проявляется, когда линия до него дошла;
 *   цифры        — плитки ложатся, числа набираются;
 *   отзывы       — таблички качаются на петле и повисают;
 *   вопросы      — ответ раскрывается по высоте;
 *   контакты     — лист ложится, заклёпки встают по углам.
 */
gsap.registerPlugin(ScrollTrigger)

const EASE = 'cubic-bezier(0.7,0,0.3,1)'
const OUT = 'power3.out'

export function OrnamentMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-scroll')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      const hero = root.querySelector('[data-orn-hero]')
      const rap = hero?.querySelector<HTMLElement>('.orn-rapport')
      if (hero && rap) {
        const o = { g: 0 }
        gsap.to(o, {
          g: 1,
          ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
          onUpdate: () => rap.style.setProperty('--gap', `${(2 + o.g * 14).toFixed(1)}px`),
        })
        gsap.to(rap, { rotate: -4, yPercent: 8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
      }

      root.querySelectorAll<HTMLElement>('[data-orn-arch]').forEach((f) => {
        const img = f.querySelector('img')
        gsap.set(f, { clipPath: 'inset(100% 0 0 0 round 50% 50% 0 0)' })
        if (img) gsap.set(img, { scale: 1.25 })
        once(f, () => {
          gsap.to(f, { clipPath: 'inset(0% 0 0 0 round 0% 0% 0 0)', duration: 1.4, ease: EASE })
          if (img) gsap.to(img, { scale: 1, duration: 1.8, ease: OUT })
        })
      })

      root.querySelectorAll<HTMLElement>('[data-orn-svc]').forEach((it, i) => {
        const ph = it.querySelector('.orn-svc__ph')
        gsap.set(it, { autoAlpha: 0, y: 30 })
        if (ph) gsap.set(ph, { rotateY: 90, transformPerspective: 800 })
        once(it, () => {
          gsap.to(it, { autoAlpha: 1, y: 0, duration: 0.8, delay: (i % 3) * 0.12, ease: EASE })
          if (ph) gsap.to(ph, { rotateY: 0, duration: 1, delay: 0.15 + (i % 3) * 0.12, ease: EASE })
        })
      })

      const vine = root.querySelector('[data-orn-vine] path')
      const steps = root.querySelectorAll<HTMLElement>('[data-orn-step]')
      if (vine) {
        gsap.set(vine, { strokeDashoffset: 1 })
        gsap.to(vine, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.scroll-steps', start: 'top 75%', end: 'bottom 60%', scrub: 0.5 } })
      }
      steps.forEach((st, i) => {
        gsap.set(st, { autoAlpha: 0, x: i % 2 ? 50 : -50 })
        once(st, () => gsap.to(st, { autoAlpha: 1, x: 0, duration: 1, ease: EASE }), 'top 72%')
      })

      root.querySelectorAll<HTMLElement>('[data-orn-stat]').forEach((st, i) => {
        const n = st.querySelector<HTMLElement>('[data-orn-count]')
        const v = Number(n?.dataset.ornCount)
        gsap.set(st, { autoAlpha: 0, rotateX: -80, transformPerspective: 700, transformOrigin: '50% 0%' })
        once(st, () => {
          gsap.to(st, { autoAlpha: 1, rotateX: 0, duration: 1, delay: i * 0.12, ease: EASE })
          if (n && Number.isFinite(v) && v > 0) {
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1.2, delay: i * 0.12, ease: 'power2.out', onUpdate: () => (n.textContent = String(Math.round(o.v))) })
          }
        })
      })

      root.querySelectorAll<HTMLElement>('[data-orn-plaque]').forEach((p, i) => {
        gsap.set(p, { autoAlpha: 0, rotate: i % 2 ? 14 : -14, transformOrigin: '50% -20px' })
        once(p, () => {
          gsap.timeline({ delay: i * 0.15 })
            .to(p, { autoAlpha: 1, duration: 0.3 })
            .to(p, { rotate: 0, duration: 2, ease: 'elastic.out(1, 0.35)' }, 0)
        })
      })

      root.querySelectorAll<HTMLDetailsElement>('[data-orn-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.orn-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.45, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.6, ease: EASE, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      const order = root.querySelector('[data-orn-order]')
      if (order) {
        const card = order.querySelector('.orn-order')
        const rivets = order.querySelectorAll('.orn-order__rivet')
        gsap.set(card, { autoAlpha: 0, y: 60 })
        gsap.set(rivets, { scale: 0 })
        once(order, () => {
          gsap.timeline()
            .to(card, { autoAlpha: 1, y: 0, duration: 1, ease: EASE })
            .to(rivets, { scale: 1, duration: 0.35, stagger: 0.1, ease: 'back.out(3)' }, '-=0.2')
        }, 'top 75%')
      }

      mm.add('(hover: hover) and (pointer: fine)', () => {
        root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.6, ease: OUT })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.6, ease: OUT })
          const move = (e: PointerEvent) => {
            const r = btn.getBoundingClientRect()
            xTo((e.clientX - r.left - r.width / 2) * 0.22)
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
