'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография kafolat (REMAKE.md): строгий тон — движения точные и спокойные, без пружин и отскоков.
 * Одна кривая power3.out для входа, linear для скраба.
 *   первый экран  — при прокрутке снимок полиса поднимается медленнее текста, штамп остаётся на месте;
 *   полисы        — вкладки встают по одной, карточка полиса — со сдвигом (смена вкладки — CSS);
 *   переписка     — сообщения приходят по очереди: три точки «печатает», потом пузырь;
 *   условия       — отточие каждой строки протягивается слева направо, значение появляется в конце;
 *   письма        — стопка раскладывается веером, пока раздел проходит экран;
 *   вопросы       — ответ раскрывается по высоте;
 *   связь         — подпись под кнопкой прорисовывается пером.
 */
gsap.registerPlugin(ScrollTrigger)

const EASE = 'power3.out'

export function KafolatMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-shield')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const off: (() => void)[] = []
    const ctx = gsap.context(() => {
      const hero = root.querySelector('.kf-hero')
      if (hero) {
        gsap.to(hero.querySelector('.kf-card img'), { yPercent: -8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
        gsap.to(hero.querySelector('.kf-text'), { y: -60, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
      }

      const picker = root.querySelector('.shield-picker')
      if (picker) {
        const tabs = picker.querySelectorAll('.shield-picker__tabs button')
        gsap.set(tabs, { autoAlpha: 0, x: -16 })
        gsap.set(picker.querySelector('.shield-picker__panels'), { autoAlpha: 0, y: 24 })
        ScrollTrigger.create({
          trigger: picker,
          start: 'top 78%',
          once: true,
          onEnter: () => {
            gsap.to(tabs, { autoAlpha: 1, x: 0, duration: 0.7, ease: EASE, stagger: 0.06 })
            gsap.to(picker.querySelector('.shield-picker__panels'), { autoAlpha: 1, y: 0, duration: 0.9, ease: EASE, delay: 0.25 })
          },
        })
      }

      const chat = root.querySelector('[data-kf-chat]')
      if (chat) {
        const msgs = chat.querySelectorAll<HTMLElement>('[data-kf-msg]')
        gsap.set(msgs, { autoAlpha: 0 })
        ScrollTrigger.create({
          trigger: chat,
          start: 'top 70%',
          once: true,
          onEnter: () => {
            const tl = gsap.timeline()
            msgs.forEach((m) => {
              const typing = m.querySelector('.kf-msg__typing')
              const bubble = m.querySelector('.kf-msg__bubble')
              tl.set(m, { autoAlpha: 1 })
                .fromTo(typing, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.25, ease: EASE })
                .to(typing, { autoAlpha: 0, duration: 0.2 }, '+=0.75')
                .fromTo(bubble, { autoAlpha: 0, y: 12, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: EASE }, '<')
            })
          },
        })
      }

      const terms = root.querySelector('[data-kf-terms]')
      if (terms) {
        terms.querySelectorAll<HTMLElement>('.kf-term').forEach((row, i) => {
          const dots = row.querySelector('.kf-term__dots')
          const val = row.querySelector('dd')
          gsap.set(dots, { scaleX: 0 })
          gsap.set(val, { autoAlpha: 0, x: -10 })
          ScrollTrigger.create({
            trigger: row,
            start: 'top 85%',
            once: true,
            onEnter: () => {
              gsap.to(dots, { scaleX: 1, duration: 0.9, ease: 'power2.inOut', delay: i * 0.08 })
              gsap.to(val, { autoAlpha: 1, x: 0, duration: 0.6, ease: EASE, delay: i * 0.08 + 0.7 })
            },
          })
        })
      }

      const letters = root.querySelector('[data-kf-letters]')
      if (letters) {
        const cards = letters.querySelectorAll<HTMLElement>('.kf-letter')
        const n = cards.length
        mm(cards, n, letters)
      }

      root.querySelectorAll<HTMLDetailsElement>('[data-kf-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const body = d.querySelector<HTMLElement>('.kf-faq__a')
        if (!sum || !body) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(body, { height: 0, autoAlpha: 0, duration: 0.3, ease: 'power2.in', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'all' }) } })
          else {
            d.open = true
            gsap.fromTo(body, { height: 0, autoAlpha: 0 }, { height: 'auto', autoAlpha: 1, duration: 0.5, ease: EASE, onComplete: () => gsap.set(body, { clearProps: 'all' }) })
          }
        }
        sum.addEventListener('click', onClick)
        off.push(() => sum.removeEventListener('click', onClick))
      })

      const sign = root.querySelector('[data-kf-sign]')
      if (sign) {
        const path = sign.querySelector('.kf-sign__line path')
        const title = sign.querySelector('.kf-sign__title')
        gsap.set(path, { strokeDashoffset: 1 })
        ScrollTrigger.create({
          trigger: sign,
          start: 'top 65%',
          once: true,
          onEnter: () => {
            gsap.fromTo(title, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1, ease: EASE })
            gsap.to(path, { strokeDashoffset: 0, duration: 1.8, ease: 'power1.inOut', delay: 0.6 })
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

/* письма: веер раскладывается скрабом — от стопки к раскладке */
function mm(cards: NodeListOf<HTMLElement>, n: number, wrap: Element) {
  const m = gsap.matchMedia()
  m.add('(min-width: 900px)', () => {
    gsap.fromTo(
      cards,
      { xPercent: (i: number) => -(i - (n - 1) / 2) * 100, rotation: (i: number) => (i - (n - 1) / 2) * 4, y: (i: number) => i * 6 },
      { xPercent: 0, rotation: (i: number) => (i - (n - 1) / 2) * 1.5, y: 0, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top 85%', end: 'top 30%', scrub: 0.6 } },
    )
  })
  m.add('(max-width: 899px)', () => {
    gsap.fromTo(cards, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: wrap, start: 'top 80%', once: true } })
  })
}
