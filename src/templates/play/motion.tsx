'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография polyglot (REMAKE.md: у каждого раздела своё движение). Тон — урок-игра: упруго, с
 * перелётом (кривая 0.34,1.3,0.64,1). Ведущий приём — переворот карточки (card-flip).
 *   первый экран — карточки слов раздаются из колоды веером и по очереди переворачиваются на перевод
 *                  (нажатие тоже переворачивает); прокрутка разводит веер;
 *   про нас      — снимок урока выезжает, записка прилипает сверху с наклоном;
 *   программы    — карточки курсов переворачиваются лицом;
 *   путь         — пунктир прорисовывается прокруткой, кружки шагов выпрыгивают по очереди;
 *   цифры        — карточки переворачиваются сверху, числа набираются;
 *   цены         — карточки раздаются из одной точки;
 *   кто ведёт    — снимки раскладываются веером;
 *   отзывы       — реплики всплывают облачками по очереди;
 *   вопросы      — ответ раскрывается по высоте;
 *   запись       — карточка-приглашение ложится на снимок.
 */
gsap.registerPlugin(ScrollTrigger)

const POP = 'cubic-bezier(0.34,1.3,0.64,1)'
const OUT = 'power3.out'

export function PolyglotMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-play')
    if (!root) return
    const cleanups: (() => void)[] = []
    // переворот нажатием работает всегда, даже без анимации
    root.querySelectorAll<HTMLElement>('[data-pg-card]').forEach((c) => {
      const on = () => c.classList.toggle('is-flipped')
      c.addEventListener('click', on)
      cleanups.push(() => c.removeEventListener('click', on))
    })
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => cleanups.forEach((f) => f())
    const ctx = gsap.context(() => {
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      const hero = root.querySelector('[data-pg-hero]')
      const cards = gsap.utils.toArray<HTMLElement>('[data-pg-card]')
      if (hero && cards.length) {
        const deck = hero.querySelector('.pg-deck')
        gsap.from(cards, { x: 260, y: 120, rotate: 30, autoAlpha: 0, duration: 1, ease: POP, stagger: 0.12, delay: 0.25 })
        let k = 0
        const flip = () => {
          const c = cards[k % cards.length]
          c.classList.add('is-flipped')
          gsap.delayedCall(1.6, () => c.classList.remove('is-flipped'))
          k++
        }
        const loop = gsap.delayedCall(1.8, function tick() {
          flip()
          loop.restart(true)
        })
        loop.vars.delay = 2.2
        gsap.to(deck, { rotate: -4, yPercent: -6, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
        cards.forEach((c, i) => gsap.to(c, { xPercent: (i - (cards.length - 1) / 2) * 14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } }))
      }

      const photo = root.querySelector('[data-pg-photo]')
      const note = root.querySelector('[data-pg-note]')
      if (photo) {
        gsap.set(photo, { autoAlpha: 0, x: -60, rotate: -3 })
        once(photo, () => gsap.to(photo, { autoAlpha: 1, x: 0, rotate: -2, duration: 1, ease: OUT }))
      }
      if (note) {
        gsap.set(note, { autoAlpha: 0, scale: 1.3, rotate: 8 })
        once(note, () => gsap.to(note, { autoAlpha: 1, scale: 1, rotate: 1.5, duration: 0.8, delay: 0.3, ease: POP }))
      }

      root.querySelectorAll<HTMLElement>('[data-pg-course]').forEach((c, i) => {
        gsap.set(c, { rotateY: -100, autoAlpha: 0, transformPerspective: 900 })
        once(c, () => gsap.to(c, { rotateY: 0, autoAlpha: 1, duration: 0.9, delay: (i % 3) * 0.12, ease: POP }))
      })

      const path = root.querySelector<HTMLElement>('[data-pg-path]')
      if (path) {
        const line = path.querySelector('.pg-path__line')
        gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: path, start: 'top 75%', end: 'bottom 60%', scrub: 0.5 } })
        path.querySelectorAll<HTMLElement>('[data-pg-step]').forEach((st) => {
          const node = st.querySelector('.pl-path__node')
          const card = st.querySelector('.pl-path__card')
          gsap.set(node, { scale: 0 })
          gsap.set(card, { autoAlpha: 0, y: 20 })
          once(st, () => {
            gsap.to(node, { scale: 1, duration: 0.7, ease: 'back.out(3)' })
            gsap.to(card, { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.15, ease: OUT })
          }, 'top 75%')
        })
      }

      root.querySelectorAll<HTMLElement>('[data-pg-stat]').forEach((st, i) => {
        const n = st.querySelector<HTMLElement>('[data-pg-count]')
        const v = Number(n?.dataset.pgCount)
        gsap.set(st, { rotateX: 90, autoAlpha: 0, transformPerspective: 700, transformOrigin: '50% 0%' })
        once(st, () => {
          gsap.to(st, { rotateX: 0, autoAlpha: 1, duration: 0.9, delay: i * 0.12, ease: POP })
          if (n && Number.isFinite(v) && v > 0) {
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1.2, delay: i * 0.12, ease: 'power2.out', onUpdate: () => (n.textContent = String(Math.round(o.v))) })
          }
        })
      })

      const prices = gsap.utils.toArray<HTMLElement>('[data-pg-price]')
      if (prices.length) {
        gsap.set(prices, { autoAlpha: 0, y: 80, rotate: (i) => (i - 1) * 10, scale: 0.8 })
        once(prices[0], () => gsap.to(prices, { autoAlpha: 1, y: 0, rotate: 0, scale: 1, duration: 0.9, stagger: 0.12, ease: POP }))
      }

      const team = gsap.utils.toArray<HTMLElement>('[data-pg-tcard]')
      if (team.length) {
        gsap.set(team, { autoAlpha: 0, x: (i) => (1.5 - i) * 120, rotate: 0 })
        once(team[0], () => gsap.to(team, { autoAlpha: 1, x: 0, rotate: (i) => [-4, 2, -2, 4][i % 4], duration: 1, stagger: 0.1, ease: POP }))
      }

      root.querySelectorAll<HTMLElement>('[data-pg-bubble]').forEach((b, i) => {
        gsap.set(b, { autoAlpha: 0, scale: 0.6, y: 30, transformOrigin: i % 2 ? '90% 100%' : '10% 100%' })
        once(b, () => gsap.to(b, { autoAlpha: 1, scale: 1, y: 0, duration: 0.7, delay: i * 0.25, ease: POP }))
      })

      root.querySelectorAll<HTMLDetailsElement>('[data-pg-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.pg-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.55, ease: POP, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      const endCard = root.querySelector('[data-pg-endcard]')
      if (endCard) {
        gsap.set(endCard, { autoAlpha: 0, y: 100, rotate: 6 })
        once(endCard, () => gsap.to(endCard, { autoAlpha: 1, y: 0, rotate: -1.5, duration: 1, ease: POP }), 'top 85%')
      }
    }, root)
    return () => {
      cleanups.forEach((f) => f())
      ctx.revert()
    }
  }, [])
  return null
}
