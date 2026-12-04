'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография laser (REMAKE.md: у каждого раздела своё движение). Тон — точная резка: ровная скорость
 * подачи (linear / power1), ничего не прыгает; главный приём — рез: светящаяся кромка проходит, за ней
 * остаётся готовое. Вход первого экрана — CSS (style.css, ls*), здесь — прокрутка.
 *   первый экран — снимок станка уходит вглубь, экран CAM с траекторией поднимается;
 *   цех          — траектория обходит снимок по контуру, затем снимок проявляется;
 *   цены         — луч проходит по строке спецификации, строка «вырезана»;
 *   работы       — снимок вырезается: кромка с искрой идёт слева направо;
 *   оборудование — координаты на пульте набираются, ячейки загораются по очереди;
 *   этапы        — указатель едет по линейке за прокруткой, отметки зажигаются;
 *   отзывы       — основная надпись чертежа прочерчивается линиями;
 *   вопросы      — ответ раскрывается по высоте;
 *   связь        — рамка листа прочерчивается, файл «ложится» в поле.
 */
gsap.registerPlugin(ScrollTrigger)

const FEED = 'power1.inOut'
const OUT = 'power3.out'

export function LaserMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-steel')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      /* первый экран */
      const hero = root.querySelector('[data-ls-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.ls-hero__photo img'), { scale: 1.12, yPercent: 8, ease: 'none' }, 0)
          .to(hero.querySelector('.ls-cam'), { yPercent: -16, ease: 'none' }, 0)
          .to(hero.querySelector('.steel-hero__text'), { yPercent: -8, autoAlpha: 0.3, ease: 'none' }, 0)
      }

      /* заголовки разделов: рез слева направо */
      root.querySelectorAll<HTMLElement>('.s__title').forEach((h) => {
        if (h.closest('[data-ls-hero]')) return
        gsap.set(h, { clipPath: 'inset(0 100% 0 0)' })
        once(h, () => gsap.to(h, { clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: FEED }), 'top 88%')
      })

      /* цех: траектория по контуру снимка */
      root.querySelectorAll<HTMLElement>('[data-ls-path]').forEach((f) => {
        const rect = f.querySelector('.ls-path__svg rect')
        const img = f.querySelector('img')
        gsap.set(rect, { strokeDashoffset: 1 })
        if (img) gsap.set(img, { autoAlpha: 0, scale: 1.05 })
        once(f, () => {
          gsap.timeline()
            .to(rect, { strokeDashoffset: 0, duration: 1.4, ease: 'none' })
            .to(img, { autoAlpha: 1, scale: 1, duration: 1, ease: OUT }, '-=0.2')
        })
      })
      root.querySelectorAll<HTMLElement>('[data-ls-fade]').forEach((t) => {
        gsap.set(t, { autoAlpha: 0, y: 16 })
        once(t, () => gsap.to(t, { autoAlpha: 1, y: 0, duration: 0.9, ease: OUT }))
      })

      /* цены: луч по строке */
      root.querySelectorAll<HTMLElement>('[data-ls-row]').forEach((r, i) => {
        gsap.set(r, { '--ls-beam': '-5%', '--ls-done': '0%' })
        gsap.set(r.children, { autoAlpha: 0.15 })
        once(r, () => {
          gsap.timeline({ delay: i * 0.12 })
            .to(r, { '--ls-beam': '105%', '--ls-done': '100%', duration: 0.8, ease: 'none' })
            .to(r.children, { autoAlpha: 1, duration: 0.5, stagger: 0.06, ease: OUT }, 0.1)
        }, 'top 90%')
      })

      /* работы: вырезание снимка */
      root.querySelectorAll<HTMLElement>('[data-ls-cut]').forEach((f, i) => {
        gsap.set(f, { '--ls-cut': '0%' })
        once(f, () => gsap.to(f, { '--ls-cut': '100%', duration: 1.3, delay: (i % 3) * 0.12, ease: FEED, onComplete: () => f.classList.add('is-cut') }))
      })

      /* оборудование */
      root.querySelectorAll<HTMLElement>('[data-ls-cell]').forEach((c, i) => {
        const n = c.querySelector<HTMLElement>('[data-ls-count]')
        const raw = n?.dataset.lsCount || ''
        const v = Number(raw)
        const dec = raw.includes('.') ? raw.split('.')[1].length : 0
        gsap.set(c, { autoAlpha: 0.2 })
        once(c, () => {
          gsap.to(c, { autoAlpha: 1, duration: 0.3, delay: i * 0.15, ease: 'none', onStart: () => c.classList.add('is-on') })
          if (n && Number.isFinite(v) && v > 0) {
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1.1, delay: i * 0.15, ease: 'power2.out', onUpdate: () => (n.textContent = o.v.toFixed(dec)) })
          }
        })
      })

      /* этапы: указатель по линейке */
      const ruler = root.querySelector<HTMLElement>('[data-ls-ruler]')
      if (ruler) {
        gsap.fromTo(ruler, { '--ls-pos': 0 }, { '--ls-pos': 1, ease: 'none', scrollTrigger: { trigger: ruler, start: 'top 75%', end: 'bottom 55%', scrub: true } })
        ruler.querySelectorAll<HTMLElement>('[data-ls-step]').forEach((li, i, all) => {
          gsap.set(li, { autoAlpha: 0.25 })
          ScrollTrigger.create({
            trigger: ruler,
            start: () => `top+=${(i / all.length) * ruler.clientHeight * 0.6} 72%`,
            onEnter: () => gsap.to(li, { autoAlpha: 1, duration: 0.4 }),
            onLeaveBack: () => gsap.to(li, { autoAlpha: 0.25, duration: 0.3 }),
          })
        })
      }

      /* отзывы: штамп чертежа */
      root.querySelectorAll<HTMLElement>('[data-ls-stamp]').forEach((st, i) => {
        gsap.set(st, { '--ls-line': 0 })
        gsap.set(st.querySelectorAll('blockquote, figcaption > span'), { autoAlpha: 0 })
        once(st, () => {
          gsap.timeline({ delay: i * 0.12 })
            .to(st, { '--ls-line': 1, duration: 0.9, ease: 'none' })
            .to(st.querySelectorAll('blockquote, figcaption > span'), { autoAlpha: 1, duration: 0.5, stagger: 0.08, ease: OUT }, '-=0.3')
        })
      })

      /* вопросы */
      root.querySelectorAll<HTMLDetailsElement>('[data-ls-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.ls-faq__a')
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

      /* связь: лист */
      const sheet = root.querySelector('[data-ls-sheet]')
      if (sheet) {
        const frame = sheet.querySelector('.ls-sheet__frame rect')
        const drop = sheet.querySelector('.ls-sheet__drop b')
        gsap.set(frame, { strokeDashoffset: 1 })
        gsap.set(drop, { autoAlpha: 0, y: -40, rotate: -6 })
        once(sheet, () => {
          gsap.timeline()
            .to(frame, { strokeDashoffset: 0, duration: 1.6, ease: 'none' })
            .to(drop, { autoAlpha: 1, y: 0, rotate: 0, duration: 0.7, ease: 'back.out(1.6)' }, '-=0.4')
        }, 'top 75%')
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
