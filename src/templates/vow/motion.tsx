'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография oqsaroy (REMAKE.md: у каждого раздела своё движение). Тон — свадебное приглашение:
 * мягкие тёплые входы (power2.out), золото тиснения ловит свет. Вход первого экрана — CSS (style.css, oq*).
 * Разворот, сценарий дня, альбом и пакеты — общий data-reveal шаблона.
 *   первый экран — пригласительное поднимается, снимок зала уходит вглубь, по тиснению бежит блик;
 *   залы        — карточки рассадки встают, сгиб раскрывается;
 *   цифры       — числа набираются;
 *   письма      — сургучная печать ставится (сжатие и отскок), письмо проявляется;
 *   вопросы     — ответ раскрывается по высоте;
 *   встреча     — поля RSVP прочерчиваются, как строки от руки.
 */
gsap.registerPlugin(ScrollTrigger)

const SOFT = 'power2.out'

export function OqsaroyMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-vow')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      const hero = root.querySelector('[data-oq-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.oq-hall img'), { scale: 1.15, ease: 'none' }, 0)
          .to(hero.querySelector('.oq-invite'), { yPercent: -10, rotate: -1.5, ease: 'none' }, 0)
      }

      root.querySelectorAll<HTMLElement>('[data-oq-place]').forEach((p, i) => {
        const fold = p.querySelector('.oq-place__fold')
        gsap.set(p, { autoAlpha: 0, y: 40, rotateX: -50, transformPerspective: 900, transformOrigin: '50% 100%' })
        once(p, () => {
          gsap.to(p, { autoAlpha: 1, y: 0, rotateX: 0, duration: 1.2, delay: i * 0.15, ease: 'back.out(1.3)' })
          if (fold) gsap.fromTo(fold, { scaleX: 0 }, { scaleX: 1, duration: 0.8, delay: 0.4 + i * 0.15, ease: SOFT })
        })
      })

      root.querySelectorAll<HTMLElement>('[data-oq-stat]').forEach((st, i) => {
        const n = st.querySelector<HTMLElement>('[data-oq-count]')
        const v = Number(n?.dataset.oqCount)
        gsap.set(st, { autoAlpha: 0, y: 20 })
        once(st, () => {
          gsap.to(st, { autoAlpha: 1, y: 0, duration: 1.1, delay: i * 0.1, ease: SOFT })
          if (n && Number.isFinite(v) && v > 0) {
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1.3, delay: i * 0.1, ease: 'power2.out', onUpdate: () => (n.textContent = String(Math.round(o.v))) })
          }
        })
      })

      root.querySelectorAll<HTMLElement>('[data-oq-letter]').forEach((l, i) => {
        const seal = l.querySelector('.oq-seal')
        gsap.set(l, { autoAlpha: 0, y: 30 })
        gsap.set(seal, { scale: 2.4, autoAlpha: 0, rotate: -30 })
        once(l, () => {
          gsap.timeline({ delay: i * 0.18 })
            .to(l, { autoAlpha: 1, y: 0, duration: 1, ease: SOFT })
            .to(seal, { scale: 0.9, autoAlpha: 1, rotate: -8, duration: 0.3, ease: 'power4.in' }, '-=0.4')
            .to(seal, { scale: 1, duration: 0.5, ease: 'back.out(3)' })
        })
      })

      root.querySelectorAll<HTMLDetailsElement>('[data-oq-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.oq-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.5, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.6, ease: SOFT, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      const rsvp = root.querySelector('[data-oq-rsvp]')
      if (rsvp) {
        const card = rsvp.querySelector('.oq-rsvp')
        const lines = rsvp.querySelectorAll('.oq-rsvp__fields i')
        gsap.set(card, { autoAlpha: 0, y: 50, rotate: 2 })
        gsap.set(lines, { scaleX: 0 })
        once(rsvp, () => {
          gsap.timeline()
            .to(card, { autoAlpha: 1, y: 0, rotate: 0, duration: 1.2, ease: SOFT })
            .to(lines, { scaleX: 1, duration: 0.9, stagger: 0.25, ease: 'power1.inOut' }, '-=0.4')
        }, 'top 75%')
      }

      mm.add('(hover: hover) and (pointer: fine)', () => {
        root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.6, ease: SOFT })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.6, ease: SOFT })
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
