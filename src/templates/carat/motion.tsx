'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография oltin (REMAKE.md: у каждого раздела своё движение). Тон — ювелирный бутик: медленно и
 * точно (power3.out), блеск металла — короткая световая полоса. Вход первого экрана — CSS (style.css,
 * ol*), лупа — компонент Loupe. Дом, витрина и галерея — общий data-reveal шаблона.
 *   первый экран — снимок кольца уходит вглубь, лупа гаснет;
 *   проба        — клеймо «выбивается»: сжатие и отскок, затем блик;
 *   на заказ     — камни на ободке загораются по очереди за прокруткой;
 *   истории      — кавычка падает, текст проявляется;
 *   вопросы      — ответ раскрывается по высоте;
 *   бутик        — крышка футляра поднимается.
 */
gsap.registerPlugin(ScrollTrigger)

const OUT = 'power3.out'

export function OltinMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-carat')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      const hero = root.querySelector('[data-ol-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.ol-hero__stage'), { scale: 0.86, autoAlpha: 0.3, ease: 'none' }, 0)
          .to(hero.querySelector('.ol-title'), { yPercent: -30, ease: 'none' }, 0)
      }

      root.querySelectorAll<HTMLElement>('[data-ol-mark]').forEach((m, i) => {
        const n = m.querySelector<HTMLElement>('[data-ol-count]')
        const v = Number(n?.dataset.olCount)
        gsap.set(m, { autoAlpha: 0, scale: 1.4 })
        once(m, () => {
          gsap.timeline({ delay: i * 0.12 })
            .to(m, { autoAlpha: 1, scale: 0.94, duration: 0.25, ease: 'power4.in' })
            .to(m, { scale: 1, duration: 0.5, ease: 'back.out(2)' })
            .add(() => m.classList.add('is-shine'))
          if (n && Number.isFinite(v) && v > 0) {
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1, delay: i * 0.12, ease: 'power2.out', onUpdate: () => (n.textContent = String(Math.round(o.v))) })
          }
        })
      })

      const path = root.querySelector<HTMLElement>('[data-ol-path]')
      if (path) {
        gsap.fromTo(path, { '--ol-fill': 0 }, { '--ol-fill': 1, ease: 'none', scrollTrigger: { trigger: path, start: 'top 75%', end: 'bottom 55%', scrub: true } })
        path.querySelectorAll<HTMLElement>('[data-ol-step]').forEach((st) => {
          gsap.set(st, { autoAlpha: 0.25, y: 20 })
          ScrollTrigger.create({ trigger: st, start: 'top 78%', onEnter: () => { gsap.to(st, { autoAlpha: 1, y: 0, duration: 1, ease: OUT }); st.classList.add('is-lit') }, onLeaveBack: () => { gsap.to(st, { autoAlpha: 0.25, y: 20, duration: 0.5 }); st.classList.remove('is-lit') } })
        })
      }

      root.querySelectorAll<HTMLElement>('[data-ol-story]').forEach((st, i) => {
        const q = st.querySelector('.ol-story__q')
        gsap.set(q, { autoAlpha: 0, y: -40 })
        gsap.set(st.querySelectorAll('blockquote, figcaption'), { autoAlpha: 0, y: 14 })
        once(st, () => {
          gsap.timeline({ delay: i * 0.15 })
            .to(q, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'bounce.out' })
            .to(st.querySelectorAll('blockquote, figcaption'), { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1, ease: OUT }, '-=0.3')
        })
      })

      root.querySelectorAll<HTMLDetailsElement>('[data-ol-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.ol-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.5, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.6, ease: OUT, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      const box = root.querySelector('[data-ol-case]')
      if (box) {
        const lid = box.querySelector('.ol-case__lid')
        const bed = box.querySelector('.ol-case__bed')
        gsap.set(lid, { rotateX: 0, autoAlpha: 1, transformOrigin: '50% 0%', transformPerspective: 900 })
        gsap.set(bed, { autoAlpha: 0, y: 20 })
        once(box, () => {
          gsap.timeline()
            .to(lid, { rotateX: 100, autoAlpha: 0.15, duration: 1.4, ease: 'power3.inOut' })
            .to(bed, { autoAlpha: 1, y: 0, duration: 1, ease: OUT }, '-=0.6')
        }, 'top 70%')
      }

      mm.add('(hover: hover) and (pointer: fine)', () => {
        root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.6, ease: OUT })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.6, ease: OUT })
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
