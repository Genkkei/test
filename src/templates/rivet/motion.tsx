'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография karkas (REMAKE.md): инженерный тон — движения как у чертёжного плоттера: линия за линией,
 * кривая power2.inOut для прорисовки, power3.out для текста.
 *   первый экран — ферма чертится по элементам, падает снег и дует ветер, считается нагрузка,
 *                  под чертежом проступает снимок металла; при прокрутке чертёж уходит медленнее фото;
 *   рулетка      — лента едет за прокруткой в её направлении;
 *   конструкции  — каждая ферма чертится, когда карточка входит в кадр;
 *   калькулятор  — план и итог появляются; итог «набегает» при каждом изменении (в клиенте);
 *   Гант         — полосы растут за прокруткой одна за другой;
 *   листы КМ     — чертёж на каждом листе стирается шторкой, открывая фото объекта;
 *   цифры        — размерные линии раздвигаются, числа встают;
 *   акты         — строки акта проявляются, затем штамп «Принято»;
 *   вопросы      — ответ раскрывается по высоте;
 *   уровень      — пузырёк гуляет и встаёт по центру.
 */
gsap.registerPlugin(ScrollTrigger)

const DRAW = 'power2.inOut'
const OUT = 'power3.out'

function drawTruss(svg: Element, tl: gsap.core.Timeline, at = 0, speed = 1) {
  const order = ['.rivet-ground', '.rivet-col', '.rivet-base', '.rivet-chord', '.rivet-web']
  let t = at
  order.forEach((sel) => {
    const els = svg.querySelectorAll(sel)
    if (!els.length) return
    tl.fromTo(els, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.55 * speed, ease: DRAW, stagger: 0.08 * speed }, t)
    t += 0.38 * speed
  })
  tl.fromTo(svg.querySelectorAll('.rivet-dim, .rivet-node'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, stagger: 0.05 }, t)
  return t + 0.4
}

export function KarkasMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-rivet')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const off: (() => void)[] = []
    const ctx = gsap.context(() => {
      /* первый экран: вход — CSS с первой отрисовки (style.css, kk*); здесь только счёт нагрузок и параллакс */
      const hero = root.querySelector('[data-kk-hero]')
      if (hero) {
        hero.querySelectorAll<HTMLElement>('[data-kk-num]').forEach((el, i) => {
          const to = Number(el.dataset.kkNum)
          const st = { v: 0 }
          gsap.to(st, { v: to, duration: 1.1, ease: OUT, delay: 2.1 + i * 0.12, onUpdate: () => { el.textContent = st.v.toFixed(2) } })
        })
        gsap.to(hero.querySelector('.kk-hero__draw'), { yPercent: -10, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
        gsap.to(hero.querySelector('.kk-hero__photo img'), { yPercent: 8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
      }

      /* рулетка */
      const tape = root.querySelector<HTMLElement>('[data-kk-ruler]')
      if (tape) {
        const loop = gsap.to(tape, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 })
        ScrollTrigger.create({
          trigger: tape, start: 'top bottom', end: 'bottom top',
          onUpdate: (st) => gsap.to(loop, { timeScale: (st.direction || 1) * (1 + Math.min(5, Math.abs(st.getVelocity()) / 500)), duration: 0.4, overwrite: true }),
        })
      }

      /* карточки конструкций */
      root.querySelectorAll<HTMLElement>('[data-kk-type]').forEach((card, i) => {
        const svg = card.querySelector('.rivet-draw')
        gsap.set(card, { autoAlpha: 0, y: 24 })
        if (svg) gsap.set(svg.querySelectorAll('path:not(.rivet-dim path)'), { strokeDashoffset: 1 })
        ScrollTrigger.create({
          trigger: card, start: 'top 85%', once: true,
          onEnter: () => {
            const tl = gsap.timeline({ delay: (i % 3) * 0.1 })
            tl.to(card, { autoAlpha: 1, y: 0, duration: 0.7, ease: OUT })
            if (svg) drawTruss(svg, tl, 0.2, 0.8)
          },
        })
      })

      /* калькулятор */
      const calc = root.querySelector('.rivet-calc')
      if (calc) gsap.fromTo(calc.children, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: OUT, stagger: 0.12, scrollTrigger: { trigger: calc, start: 'top 80%', once: true } })

      /* Гант */
      const gantt = root.querySelector('.rivet-gantt')
      if (gantt) {
        const bars = gantt.querySelectorAll('[data-kk-bar]')
        const tl = gsap.timeline({ scrollTrigger: { trigger: gantt, start: 'top 75%', end: 'bottom 55%', scrub: 0.5 } })
        bars.forEach((b, i) => tl.fromTo(b, { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 1 }, i * 0.85))
      }

      /* листы КМ: чертёж стирается, открывая фото */
      root.querySelectorAll<HTMLElement>('[data-kk-sheet]').forEach((sheet) => {
        const plan = sheet.querySelector('.kk-sheet__plan')
        const img = sheet.querySelector('img')
        if (!plan || !img) return
        gsap.set(img, { clipPath: 'inset(0 100% 0 0)' })
        const tl = gsap.timeline({ scrollTrigger: { trigger: sheet, start: 'top 80%', end: 'center 45%', scrub: 0.6 } })
        tl.to(img, { clipPath: 'inset(0 0% 0 0)', ease: 'none' }, 0).to(plan, { autoAlpha: 0.15, ease: 'none' }, 0)
      })

      /* размерные линии */
      root.querySelectorAll<HTMLElement>('[data-kk-dim]').forEach((d, i) => {
        gsap.set(d.querySelector('.kk-dim__line'), { scaleX: 0 })
        gsap.set(d.querySelectorAll('dd, dt'), { autoAlpha: 0, y: 10 })
        ScrollTrigger.create({
          trigger: d, start: 'top 85%', once: true,
          onEnter: () => {
            gsap.to(d.querySelector('.kk-dim__line'), { scaleX: 1, duration: 0.8, ease: DRAW, delay: i * 0.1 })
            gsap.to(d.querySelectorAll('dd, dt'), { autoAlpha: 1, y: 0, duration: 0.6, ease: OUT, stagger: 0.08, delay: i * 0.1 + 0.5 })
          },
        })
      })

      /* акты приёмки */
      root.querySelectorAll<HTMLElement>('[data-kk-act]').forEach((a, i) => {
        const parts = a.querySelectorAll('.kk-act__head, blockquote, figcaption > span')
        const ok = a.querySelector('.kk-act__ok')
        gsap.set(parts, { autoAlpha: 0, y: 12 })
        gsap.set(ok, { autoAlpha: 0, scale: 1.8, rotation: -14 })
        ScrollTrigger.create({
          trigger: a, start: 'top 82%', once: true,
          onEnter: () => {
            gsap.to(parts, { autoAlpha: 1, y: 0, duration: 0.6, ease: OUT, stagger: 0.12, delay: i * 0.12 })
            gsap.to(ok, { autoAlpha: 1, scale: 1, rotation: -6, duration: 0.35, ease: 'power4.in', delay: i * 0.12 + 0.6 })
          },
        })
      })

      /* вопросы */
      root.querySelectorAll<HTMLDetailsElement>('[data-kk-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const body = d.querySelector<HTMLElement>('.kk-faq__a')
        if (!sum || !body) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(body, { height: 0, autoAlpha: 0, duration: 0.3, ease: 'power2.in', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'all' }) } })
          else {
            d.open = true
            gsap.fromTo(body, { height: 0, autoAlpha: 0 }, { height: 'auto', autoAlpha: 1, duration: 0.5, ease: OUT, onComplete: () => gsap.set(body, { clearProps: 'all' }) })
          }
        }
        sum.addEventListener('click', onClick)
        off.push(() => sum.removeEventListener('click', onClick))
      })

      /* уровень */
      const level = root.querySelector('[data-kk-level]')
      if (level) {
        const bubble = level.querySelector('.kk-level__bubble')
        const deg = level.querySelector<HTMLElement>('.kk-level__tool small')
        const st = { x: -34 }
        gsap.set(bubble, { xPercent: -50, x: -34 })
        ScrollTrigger.create({
          trigger: level, start: 'top 70%', once: true,
          onEnter: () => {
            gsap.timeline({ onUpdate: () => { if (deg) deg.textContent = `${(Math.abs(st.x) / 20).toFixed(1)}°` } })
              .to(st, { x: 26, duration: 0.6, ease: 'sine.inOut', onUpdate: () => gsap.set(bubble, { x: st.x }) })
              .to(st, { x: -12, duration: 0.5, ease: 'sine.inOut', onUpdate: () => gsap.set(bubble, { x: st.x }) })
              .to(st, { x: 0, duration: 0.7, ease: 'power3.out', onUpdate: () => gsap.set(bubble, { x: st.x }) })
              .add(() => level.classList.add('is-level'))
            gsap.fromTo(level.querySelector('.kk-level__title'), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: OUT })
          },
        })
      }
    }, root)
    return () => {
      off.forEach((f) => f())
      ctx.revert()
    }
  }, [])
  return null
}
