'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография plastinka (REMAKE.md: у каждого раздела своё движение). Тон — вечер у проигрывателя:
 * плавно, с инерцией, как тонарм опускается на дорожку; кривая 0.3,0,0.1,1. Вход первого экрана — CSS
 * (style.css, pl*): конверт ложится, пластинка выезжает из него и раскручивается, потом заголовок.
 *   первый экран — при прокрутке пластинка выезжает дальше, конверт уходит влево (Record сам разгоняет диск);
 *   вкладыш      — снимок полки вынимается, строки текста проявляются по очереди;
 *   треклист     — строки по одной; трек под серединой экрана «играет» (эквалайзер);
 *   цифры        — волна поднимается, числа набираются;
 *   вечера       — синглы переворачиваются со стороны Б на А;
 *   кто ставит   — из каждого конверта выезжает пластинка и возвращается;
 *   вопросы      — ответ по высоте;
 *   контакты     — снимок раскрывается кругом от центра, как пластинка.
 */
gsap.registerPlugin(ScrollTrigger)

const EASE = 'cubic-bezier(0.3,0,0.1,1)'
const OUT = 'power3.out'

export function PlastinkaMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-vinyl')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      const hero = root.querySelector('[data-pl-hero]')
      if (hero) {
        const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
        gsap.to(hero.querySelector('.pl-disc-wrap .vinyl-record'), { xPercent: 22, ease: 'none', scrollTrigger: st })
        gsap.to(hero.querySelector('.pl-sleeve'), { xPercent: -12, rotate: -4, ease: 'none', scrollTrigger: { ...st } })
      }

      const shelf = root.querySelector('[data-pl-shelf]')
      if (shelf) {
        gsap.set(shelf, { autoAlpha: 0, y: 80, rotate: -3 })
        once(shelf, () => gsap.to(shelf, { autoAlpha: 1, y: 0, rotate: 0, duration: 1.3, ease: EASE }))
      }
      const notes = root.querySelector<HTMLElement>('[data-pl-notes]')
      if (notes) {
        gsap.set(notes, { autoAlpha: 0, clipPath: 'inset(0 0 100% 0)' })
        once(notes, () => gsap.to(notes, { autoAlpha: 1, clipPath: 'inset(0 0 0% 0)', duration: 1.6, ease: 'steps(6)' }))
      }

      const tracks = root.querySelectorAll<HTMLElement>('[data-pl-track]')
      tracks.forEach((t, i) => {
        gsap.set(t, { autoAlpha: 0, x: -30 })
        once(t, () => gsap.to(t, { autoAlpha: 1, x: 0, duration: 0.7, delay: (i % 6) * 0.07, ease: EASE }), 'top 92%')
        ScrollTrigger.create({ trigger: t, start: 'top 55%', end: 'bottom 45%', toggleClass: 'is-playing' })
      })

      root.querySelectorAll<HTMLElement>('[data-pl-stat]').forEach((st, i) => {
        const bars = st.querySelectorAll('.vinyl-wave i')
        const n = st.querySelector<HTMLElement>('[data-pl-count]')
        const v = Number(n?.dataset.plCount)
        gsap.set(bars, { scaleY: 0.05, transformOrigin: '50% 100%' })
        gsap.set(st, { autoAlpha: 0, y: 20 })
        once(st, () => {
          gsap.to(st, { autoAlpha: 1, y: 0, duration: 0.8, delay: i * 0.1, ease: EASE })
          gsap.to(bars, { scaleY: 1, duration: 0.6, stagger: { each: 0.025, from: 'center' }, delay: 0.2 + i * 0.1, ease: 'back.out(2)' })
          if (n && Number.isFinite(v) && v > 0) {
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1.4, delay: i * 0.1, ease: 'power2.out', onUpdate: () => (n.textContent = String(Math.round(o.v))) })
          }
        })
      })

      root.querySelectorAll<HTMLElement>('[data-pl-single]').forEach((c, i) => {
        gsap.set(c, { rotateY: 180, autoAlpha: 0, transformPerspective: 1000 })
        once(c, () => gsap.to(c, { rotateY: 0, autoAlpha: 1, duration: 1.2, delay: i * 0.15, ease: EASE }))
      })

      root.querySelectorAll<HTMLElement>('[data-pl-album]').forEach((al, i) => {
        const disc = al.querySelector('.vinyl-album__disc')
        gsap.set(al, { autoAlpha: 0, y: 40 })
        once(al, () => {
          gsap.timeline({ delay: i * 0.15 })
            .to(al, { autoAlpha: 1, y: 0, duration: 0.8, ease: EASE })
            .to(disc, { xPercent: 30, rotate: 160, duration: 0.9, ease: EASE })
            .to(disc, { xPercent: 0, rotate: 0, duration: 0.8, ease: 'power2.inOut' }, '+=0.4')
        })
      })

      root.querySelectorAll<HTMLDetailsElement>('[data-pl-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.pl-faq__a')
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

      const end = root.querySelector('[data-pl-end]')
      if (end) {
        const bg = end.querySelector('.pl-end__bg')
        gsap.set(bg, { clipPath: 'circle(0% at 50% 50%)' })
        gsap.to(bg, { clipPath: 'circle(75% at 50% 50%)', ease: 'none', scrollTrigger: { trigger: end, start: 'top 85%', end: 'top 20%', scrub: 0.5 } })
        gsap.to(bg?.querySelector('img') ?? null, { rotate: 25, ease: 'none', scrollTrigger: { trigger: end, start: 'top bottom', end: 'bottom top', scrub: true } })
      }

      mm.add('(hover: hover) and (pointer: fine)', () => {
        root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.6, ease: OUT })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.6, ease: OUT })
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
