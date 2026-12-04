'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

/*
 * Хореография nafas (REMAKE.md: у каждого раздела своё движение). Тон — дыхание: всё медленно и ровно
 * (sine.inOut), без отскоков; ритм 4 с вдох / 4 с выдох задаёт круг первого экрана (CSS, style.css nf*).
 *   первый экран — круг со снимком зала дышит сам, за прокруткой — раскрывается и растворяется;
 *   студия      — круг со снимком практики расширяется за прокруткой, заголовок проступает словами;
 *   расписание  — появляется на выдохе;
 *   спа         — снимок пара проявляется из дымки, ритуалы поднимаются, как пар (размытие → резкость);
 *   учителя     — кольца дышат каждое в своём ритме;
 *   отзывы      — слова проступают за прокруткой;
 *   вопросы     — ответ раскрывается медленно;
 *   связь       — от кнопки расходятся круги по воде.
 */
gsap.registerPlugin(ScrollTrigger, SplitText)

const BREATH = 'sine.inOut'

export function NafasMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-breath')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      /* первый экран */
      const hero = root.querySelector('[data-nf-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.nf-orb'), { scale: 1.6, autoAlpha: 0, ease: 'none' }, 0)
          .to(hero.querySelector('.breath-hero__inner'), { yPercent: -15, autoAlpha: 0.2, ease: 'none' }, 0)
      }

      /* заголовки разделов */
      root.querySelectorAll<HTMLElement>('.s__title').forEach((h) => {
        gsap.set(h, { autoAlpha: 0, y: 20, filter: 'blur(6px)' })
        once(h, () => gsap.to(h, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 2, ease: BREATH, clearProps: 'filter' }), 'top 88%')
      })

      /* мягкое появление */
      root.querySelectorAll<HTMLElement>('[data-nf-soft]').forEach((el, i) => {
        gsap.set(el, { autoAlpha: 0, y: 24 })
        once(el, () => gsap.to(el, { autoAlpha: 1, y: 0, duration: 1.8, delay: (i % 4) * 0.15, ease: BREATH }))
      })

      /* студия: круг расширяется */
      root.querySelectorAll<HTMLElement>('[data-nf-orb]').forEach((o) => {
        gsap.fromTo(o, { clipPath: 'circle(18% at 50% 50%)' }, { clipPath: 'circle(50% at 50% 50%)', ease: 'none', scrollTrigger: { trigger: o, start: 'top 90%', end: 'center 45%', scrub: 1 } })
      })

      /* выдох: слова проступают */
      root.querySelectorAll<HTMLElement>('[data-nf-exhale]').forEach((el) => {
        const sp = SplitText.create(el, { type: 'words' })
        gsap.set(sp.words, { opacity: 0.12 })
        gsap.to(sp.words, { opacity: 1, stagger: 0.06, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 50%', scrub: 1 } })
        cleanups.push(() => sp.revert())
      })

      /* спа: пар */
      const spa = root.querySelector('[data-nf-spa]')
      if (spa) {
        const ph = spa.querySelector('.nf-spa__photo img')
        if (ph) gsap.fromTo(ph, { filter: 'blur(18px) brightness(1.3)', scale: 1.15 }, { filter: 'blur(0px) brightness(1)', scale: 1, ease: 'none', scrollTrigger: { trigger: spa, start: 'top 85%', end: 'center 50%', scrub: 1 } })
        spa.querySelectorAll<HTMLElement>('[data-nf-steam]').forEach((r, i) => {
          gsap.set(r, { autoAlpha: 0, y: 30, filter: 'blur(8px)' })
          once(r, () => gsap.to(r, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.6, delay: i * 0.18, ease: BREATH, clearProps: 'filter' }), 'top 90%')
        })
      }

      /* вопросы */
      root.querySelectorAll<HTMLDetailsElement>('[data-nf-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.nf-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.7, ease: BREATH, onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.9, ease: BREATH, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      /* связь: капля */
      const drop = root.querySelector('[data-nf-drop]')
      if (drop) {
        const bg = drop.querySelector('.nf-drop__bg img')
        if (bg) gsap.fromTo(bg, { scale: 1.2, yPercent: -6 }, { scale: 1, yPercent: 6, ease: 'none', scrollTrigger: { trigger: drop, start: 'top bottom', end: 'bottom top', scrub: true } })
        once(drop, () => drop.classList.add('is-on'), 'top 60%')
      }
    }, root)
    return () => {
      cleanups.forEach((f) => f())
      ctx.revert()
    }
  }, [])
  return null
}
