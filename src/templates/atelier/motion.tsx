'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

/*
 * Хореография lumiere (REMAKE.md: у каждого раздела своё движение). Тон — нежная кондитерская: мягкие
 * входы (power2.out, sine), без резкости; главный приём — отсадка крема: бордюр из «капель» появляется
 * точка за точкой, как из кондитерского мешка. Вход первого экрана — CSS (style.css, lu*), здесь — прокрутка.
 *   первый экран — арка с тортом чуть поднимается, бордюр остаётся, текст уходит вверх;
 *   дом          — строки заголовка поднимаются, арка снимка раскрывается снизу вверх;
 *   карта        — позиции меню вписываются строкой, точки-лидеры тянутся к цене;
 *   витрина      — арки ленты поднимаются по очереди;
 *   заказ торта  — ярусы ставятся сверху друг на друга с мягкой осадкой;
 *   гости        — открытки ложатся на стол с лёгким поворотом;
 *   вопросы      — ответ раскрывается по высоте;
 *   связь        — лента коробки протягивается, бант завязывается.
 */
gsap.registerPlugin(ScrollTrigger, SplitText)

const SOFT = 'power2.out'

export function LumiereMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-atelier')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      /* первый экран */
      const hero = root.querySelector('[data-lu-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.lu-arch-wrap'), { yPercent: -8, ease: 'none' }, 0)
          .to(hero.querySelector('.lu-arch .media'), { scale: 1.1, ease: 'none' }, 0)
          .to(hero.querySelector('.at-hero__text'), { yPercent: -14, autoAlpha: 0.3, ease: 'none' }, 0)
      }

      /* заголовки разделов */
      root.querySelectorAll<HTMLElement>('.s__title, [data-lu-lines]').forEach((h) => {
        if (h.closest('[data-lu-hero]')) return
        const sp = SplitText.create(h, { type: 'lines', mask: 'lines' })
        gsap.set(sp.lines, { yPercent: 105 })
        once(h, () => gsap.to(sp.lines, { yPercent: 0, duration: 1.2, stagger: 0.1, ease: 'power3.out' }), 'top 88%')
        cleanups.push(() => sp.revert())
      })
      root.querySelectorAll<HTMLElement>('[data-lu-fade]').forEach((t) => {
        gsap.set(t, { autoAlpha: 0, y: 18 })
        once(t, () => gsap.to(t, { autoAlpha: 1, y: 0, duration: 1.1, ease: SOFT }))
      })

      /* арка «Дома» */
      root.querySelectorAll<HTMLElement>('[data-lu-arch]').forEach((a) => {
        gsap.fromTo(a, { clipPath: 'inset(100% 0 0 0 round 999px 999px 4px 4px)' }, { clipPath: 'inset(0% 0 0 0 round 999px 999px 4px 4px)', ease: 'none', scrollTrigger: { trigger: a, start: 'top 90%', end: 'center 55%', scrub: 0.6 } })
        const m = a.querySelector('.media')
        if (m) gsap.fromTo(m, { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: a, start: 'top 90%', end: 'bottom 30%', scrub: true } })
      })

      /* карта */
      root.querySelectorAll<HTMLElement>('[data-lu-group]').forEach((g) => {
        const items = g.querySelectorAll<HTMLElement>('.at-menu__item')
        const dots = g.querySelectorAll('.s-menu__dots')
        gsap.set(items, { autoAlpha: 0, x: -14 })
        gsap.set(dots, { scaleX: 0, transformOrigin: '0 50%' })
        once(g, () => {
          gsap.to(items, { autoAlpha: 1, x: 0, duration: 0.7, stagger: 0.09, ease: SOFT })
          gsap.to(dots, { scaleX: 1, duration: 0.8, stagger: 0.09, delay: 0.25, ease: 'sine.inOut' })
        })
      })

      /* витрина */
      root.querySelectorAll<HTMLElement>('.at-ribbon__item').forEach((it, i) => {
        gsap.set(it, { autoAlpha: 0, y: 50 })
        once(it, () => gsap.to(it, { autoAlpha: 1, y: 0, duration: 1.1, delay: Math.min(i, 5) * 0.08, ease: SOFT }), 'top 95%')
      })

      /* заказ торта: ярусы сверху вниз — ставим снизу вверх */
      const tiers = root.querySelector('[data-lu-tiers]')
      if (tiers) {
        const list = Array.from(tiers.querySelectorAll<HTMLElement>('[data-lu-tier]')).reverse()
        gsap.set(list, { autoAlpha: 0, y: -70 })
        once(tiers, () => {
          list.forEach((t, i) => {
            gsap.timeline({ delay: i * 0.35 })
              .to(t, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.in' })
              .to(t, { scaleY: 0.94, duration: 0.12, transformOrigin: '50% 100%', ease: 'power1.out' })
              .to(t, { scaleY: 1, duration: 0.4, ease: 'elastic.out(1, 0.5)' })
          })
        }, 'top 70%')
      }

      /* гости */
      root.querySelectorAll<HTMLElement>('[data-lu-card]').forEach((c, i) => {
        gsap.set(c, { autoAlpha: 0, y: 40, rotate: i % 2 ? 4 : -4 })
        once(c, () => gsap.to(c, { autoAlpha: 1, y: 0, rotate: i % 2 ? 1 : -1, duration: 1.1, delay: i * 0.12, ease: SOFT }))
      })

      /* вопросы */
      root.querySelectorAll<HTMLDetailsElement>('[data-lu-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.lu-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.45, ease: 'sine.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.6, ease: SOFT, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      /* связь: лента и бант */
      const box = root.querySelector('[data-lu-box]')
      if (box) {
        const v = box.querySelector('.lu-box__ribbon--v')
        const h = box.querySelector('.lu-box__ribbon--h')
        const bow = box.querySelectorAll('.lu-box__bow path')
        gsap.set(v, { scaleY: 0, transformOrigin: '50% 0' })
        gsap.set(h, { scaleX: 0, transformOrigin: '0 50%' })
        gsap.set(bow, { strokeDashoffset: 1 })
        once(box, () => {
          gsap.timeline()
            .to(v, { scaleY: 1, duration: 0.8, ease: 'power2.inOut' })
            .to(h, { scaleX: 1, duration: 0.8, ease: 'power2.inOut' }, '-=0.4')
            .to(bow, { strokeDashoffset: 0, duration: 1, stagger: 0.2, ease: 'sine.inOut' })
        }, 'top 70%')
      }
    }, root)
    return () => {
      cleanups.forEach((f) => f())
      ctx.revert()
    }
  }, [])
  return null
}
