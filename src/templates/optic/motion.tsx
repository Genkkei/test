'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография kozgu (REMAKE.md: у каждого раздела своё движение). Тон — спокойный медицинский: точные мягкие
 * входы без отскока, главный приём — «наведение на резкость» (blur → чёткость). Вход первого экрана — CSS
 * (style.css, kz*), здесь — прокрутка.
 *   первый экран — снимок уходит вглубь и снова размывается, прицел линзы сжимается, карточка примерки поднимается;
 *   каталог      — оправы прорисовываются линией, снимок фокусируется;
 *   таблица      — строки наводятся на резкость по очереди сверху вниз, каждая следующая мельче;
 *   рецепт       — ячейки набираются, подпись врача прописывается пером;
 *   команда      — у каждого своя оправа, рисуется линией;
 *   отзывы       — проявляются из размытия;
 *   вопросы      — ответ раскрывается по высоте;
 *   запись       — талон выезжает, время приёма загорается по очереди.
 */
gsap.registerPlugin(ScrollTrigger)

const EASE = 'power3.out'
const FOCUS = { filter: 'blur(0px)', autoAlpha: 1 }

/** штрих SVG прорисовывается: длина каждого пути — своя */
function draw(paths: NodeListOf<SVGPathElement> | SVGPathElement[], opts: gsap.TweenVars) {
  const list = Array.from(paths)
  list.forEach((p) => {
    const L = p.getTotalLength()
    gsap.set(p, { strokeDasharray: L, strokeDashoffset: L })
  })
  return gsap.to(list, { strokeDashoffset: 0, ...opts, onComplete: () => gsap.set(list, { clearProps: 'strokeDasharray,strokeDashoffset' }) })
}

export function KozguMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-optic')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      /* первый экран: глубина за прокруткой */
      const hero = root.querySelector('[data-kz-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.kz-photo img'), { scale: 1.14, filter: 'blur(8px)', ease: 'none' }, 0)
          .to(hero.querySelector('.kz-reticle'), { scale: 0.6, autoAlpha: 0, ease: 'none' }, 0)
          .to(hero.querySelector('.optic-hero__copy'), { yPercent: -12, autoAlpha: 0.3, ease: 'none' }, 0)
          .to(hero.querySelector('.kz-stage'), { yPercent: -18, ease: 'none' }, 0)
      }

      /* заголовки разделов: из размытия */
      root.querySelectorAll<HTMLElement>('.s__title, .kz-book__title').forEach((h) => {
        if (h.closest('[data-kz-hero]')) return
        gsap.set(h, { filter: 'blur(10px)', autoAlpha: 0.2, y: 16 })
        once(h, () => gsap.to(h, { ...FOCUS, y: 0, duration: 1.1, ease: EASE }), 'top 88%')
      })

      /* каталог: оправа линией, снимок фокусируется */
      root.querySelectorAll<HTMLElement>('.optic-item').forEach((it, i) => {
        const paths = it.querySelectorAll<SVGPathElement>('.optic-item__frame path')
        const img = it.querySelector('img')
        gsap.set(it, { autoAlpha: 0, y: 30 })
        if (img) gsap.set(img, { filter: 'blur(12px)', scale: 1.08 })
        once(it, () => {
          const d = (i % 3) * 0.1
          gsap.to(it, { autoAlpha: 1, y: 0, duration: 0.9, delay: d, ease: EASE })
          if (img) gsap.to(img, { filter: 'blur(0px)', scale: 1, duration: 1.3, delay: d + 0.1, ease: EASE })
          if (paths.length) draw(paths, { duration: 1.1, delay: d + 0.2, stagger: 0.08, ease: 'power2.inOut' })
        })
      })

      /* таблица: строки наводятся на резкость по очереди */
      const rows = root.querySelectorAll<HTMLElement>('[data-kz-row]')
      rows.forEach((row, i) => {
        const letters = row.querySelector('.optic-row__letters')
        const text = row.querySelectorAll('.optic-row__text > *')
        gsap.set(letters, { filter: `blur(${10 + i * 2}px)`, autoAlpha: 0.25, letterSpacing: '.5em' })
        gsap.set(text, { autoAlpha: 0, y: 12 })
        once(row, () => {
          gsap.to(letters, { filter: 'blur(0px)', autoAlpha: 1, letterSpacing: '.28em', duration: 1.2, ease: 'power2.out' })
          gsap.to(text, { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.35, stagger: 0.06, ease: EASE })
        }, 'top 80%')
      })

      /* рецепт: числа и подпись */
      const rx = root.querySelector('[data-kz-rx]')
      if (rx) {
        const cells = rx.querySelectorAll('.optic-rx__cell')
        const sign = rx.querySelector<SVGPathElement>('.kz-sign path')
        gsap.set(cells, { autoAlpha: 0, y: 18 })
        if (sign) gsap.set(sign, { '--kz-sign': 1 })
        once(rx, () => {
          gsap.to(cells, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: EASE })
          rx.querySelectorAll<HTMLElement>('[data-kz-count]').forEach((b) => {
            const raw = b.dataset.kzCount || ''
            const m = raw.match(/^(\D*)(\d+)(.*)$/)
            if (!m) return
            const n = Number(m[2])
            const o = { v: 0 }
            gsap.to(o, { v: n, duration: 1.2, ease: 'power2.out', onUpdate: () => (b.textContent = `${m[1]}${Math.round(o.v)}${m[3]}`) })
          })
          if (sign) gsap.to(sign, { '--kz-sign': 0, duration: 1.6, delay: 0.7, ease: 'power1.inOut' })
        }, 'top 75%')
      }

      /* команда: оправа каждого */
      root.querySelectorAll<HTMLElement>('[data-kz-team]').forEach((m, i) => {
        const paths = m.querySelectorAll<SVGPathElement>('.kz-team__frame path')
        gsap.set(m, { autoAlpha: 0, y: 24 })
        once(m, () => {
          gsap.to(m, { autoAlpha: 1, y: 0, duration: 0.9, delay: i * 0.08, ease: EASE })
          if (paths.length) draw(paths, { duration: 1.2, delay: 0.15 + i * 0.08, stagger: 0.1, ease: 'power2.inOut' })
        })
      })

      /* отзывы: проявление из размытия */
      root.querySelectorAll<HTMLElement>('[data-kz-focus]').forEach((r, i) => {
        gsap.set(r, { filter: 'blur(14px)', autoAlpha: 0 })
        once(r, () => gsap.to(r, { ...FOCUS, duration: 1.2, delay: (i % 3) * 0.12, ease: 'power2.out' }))
      })

      /* вопросы: высота ответа */
      root.querySelectorAll<HTMLDetailsElement>('[data-kz-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.kz-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.55, ease: EASE, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      /* запись: талон */
      const book = root.querySelector('[data-kz-book]')
      if (book) {
        const t = book.querySelector('.kz-ticket')
        const slots = book.querySelectorAll('[data-kz-slot]')
        gsap.set(t, { autoAlpha: 0, y: 80, rotate: -6 })
        gsap.set(slots, { autoAlpha: 0, scale: 0.8 })
        once(book, () => {
          gsap.to(t, { autoAlpha: 1, y: 0, rotate: 2, duration: 1.2, ease: 'expo.out' })
          gsap.to(slots, { autoAlpha: 1, scale: 1, duration: 0.5, delay: 0.5, stagger: 0.08, ease: EASE })
        }, 'top 70%')
      }

      /* магнитные кнопки */
      mm.add('(hover: hover) and (pointer: fine)', () => {
        root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: EASE })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: EASE })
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
