'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

/*
 * Хореография nord (REMAKE.md: у каждого раздела своё движение). Тон — дорогой шёлк: длинные плавные
 * входы (expo.out), золотая нить проходит через страницу. Вход первого экрана — CSS (style.css, nd*),
 * шёлк — шейдер SilkCanvas, кейсы — WorksHover (снимок за курсором).
 *   первый экран — драпировка-снимок поднимается и темнеет, буквы заголовка расходятся;
 *   студия      — слова заголовка проступают за прокруткой;
 *   услуги      — по строке натягивается золотая нить, затем текст;
 *   цифры       — числа набираются, линия под ними прочерчивается;
 *   процесс     — нить тянется через шаги, узлы загораются;
 *   отзывы      — слова цитаты проступают;
 *   вопросы     — ответ раскрывается по высоте;
 *   связь       — подчёркивание адреса прокатывается волной.
 */
gsap.registerPlugin(ScrollTrigger, SplitText)

const OUT = 'expo.out'

export function NordMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-silk')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      const hero = root.querySelector('[data-nd-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.nd-drape'), { yPercent: -12, scale: 1.1, autoAlpha: 0.2, ease: 'none' }, 0)
          .to(hero.querySelectorAll('.nd-chars > span'), { yPercent: (i: number) => -20 - (i % 3) * 15, ease: 'none' }, 0)
      }

      root.querySelectorAll<HTMLElement>('.s__title').forEach((h) => {
        const sp = SplitText.create(h, { type: 'lines', mask: 'lines' })
        gsap.set(sp.lines, { yPercent: 110 })
        once(h, () => gsap.to(sp.lines, { yPercent: 0, duration: 1.4, stagger: 0.1, ease: OUT }), 'top 88%')
        cleanups.push(() => sp.revert())
      })

      root.querySelectorAll<HTMLElement>('[data-nd-ink]').forEach((el) => {
        const sp = SplitText.create(el, { type: 'words' })
        gsap.set(sp.words, { opacity: 0.12 })
        gsap.to(sp.words, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 50%', scrub: true } })
        cleanups.push(() => sp.revert())
      })
      root.querySelectorAll<HTMLElement>('[data-nd-fade]').forEach((t) => {
        gsap.set(t, { autoAlpha: 0, y: 20 })
        once(t, () => gsap.to(t, { autoAlpha: 1, y: 0, duration: 1.2, ease: OUT }))
      })

      root.querySelectorAll<HTMLElement>('[data-nd-row]').forEach((r, i) => {
        const th = r.querySelector('.nd-thread')
        const kids = r.querySelectorAll(':scope > *:not(.nd-thread)')
        gsap.set(th, { scaleX: 0 })
        gsap.set(kids, { autoAlpha: 0, y: 16 })
        once(r, () => {
          gsap.to(th, { scaleX: 1, duration: 1.1, delay: i * 0.08, ease: 'power2.inOut' })
          gsap.to(kids, { autoAlpha: 1, y: 0, duration: 1, delay: 0.4 + i * 0.08, stagger: 0.06, ease: OUT })
        }, 'top 90%')
      })

      root.querySelectorAll<HTMLElement>('[data-nd-stat]').forEach((st, i) => {
        const n = st.querySelector<HTMLElement>('[data-nd-count]')
        const v = Number(n?.dataset.ndCount)
        gsap.set(st, { '--nd-line': 0, autoAlpha: 0, y: 20 })
        once(st, () => {
          gsap.to(st, { '--nd-line': 1, autoAlpha: 1, y: 0, duration: 1.2, delay: i * 0.1, ease: OUT })
          if (n && Number.isFinite(v) && v > 0) {
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1.2, delay: i * 0.1, ease: 'power2.out', onUpdate: () => (n.textContent = String(Math.round(o.v))) })
          }
        })
      })

      const proc = root.querySelector('[data-nd-proc]')
      if (proc) {
        const path = proc.querySelector('.nd-proc__thread path')
        gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: proc, start: 'top 75%', end: 'bottom 60%', scrub: true } })
        proc.querySelectorAll<HTMLElement>('[data-nd-step]').forEach((st, i) => {
          gsap.set(st, { autoAlpha: 0.2, y: 20 })
          ScrollTrigger.create({ trigger: proc, start: () => `top+=${i * 60} 70%`, onEnter: () => { gsap.to(st, { autoAlpha: 1, y: 0, duration: 0.9, ease: OUT }); st.classList.add('is-on') }, onLeaveBack: () => { gsap.to(st, { autoAlpha: 0.2, y: 20, duration: 0.5 }); st.classList.remove('is-on') } })
        })
      }

      root.querySelectorAll<HTMLDetailsElement>('[data-nd-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.nd-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.5, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.7, ease: OUT, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      const end = root.querySelector('[data-nd-end]')
      if (end) once(end, () => end.classList.add('is-on'), 'top 70%')

      mm.add('(hover: hover) and (pointer: fine)', () => {
        root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.6, ease: OUT })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.6, ease: OUT })
          const move = (e: PointerEvent) => {
            const r = btn.getBoundingClientRect()
            xTo((e.clientX - r.left - r.width / 2) * 0.15)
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
