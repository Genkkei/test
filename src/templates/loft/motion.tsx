'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография loftmebel (REMAKE.md: у каждого раздела своё движение). Тон — цех и сборка: тяжёлые вещи
 * встают на место с короткой осадкой, болты закручиваются (поворот + посадка), шов проваривается.
 * Вход первого экрана — CSS (style.css, lm*), здесь — прокрутка.
 *   первый экран — снимок в стальной рамке уходит вглубь, болты держат рамку;
 *   каталог      — карточка «ставится на полку» (опускается с осадкой), болты закручиваются по углам;
 *   о цехе       — шов прочерчивается вдоль снимка, снимок проявляется из искр;
 *   этапы        — сварной шов проваривается за прокруткой, шаги загораются;
 *   цифры        — пластины прикручиваются, числа набираются;
 *   проекты      — кадры ленты выезжают и чуть кренятся от скорости;
 *   отзывы       — надписи наносятся по трафарету (маска распылителя);
 *   вопросы      — болт откручивается, ответ раскрывается;
 *   связь        — пластина наряда прикручивается к стене.
 */
gsap.registerPlugin(ScrollTrigger)

const OUT = 'power3.out'
const SET = 'back.out(1.4)'

function screwIn(bolts: Element[] | NodeListOf<Element>, delay = 0) {
  gsap.fromTo(bolts, { rotate: -540, scale: 1.8, autoAlpha: 0 }, { rotate: 0, scale: 1, autoAlpha: 1, duration: 0.7, delay, stagger: 0.09, ease: 'power2.out' })
}

export function LoftMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-loft')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      /* первый экран */
      const hero = root.querySelector('[data-lm-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.lm-frame img'), { scale: 1.12, ease: 'none' }, 0)
          .to(hero.querySelector('.lm-frame'), { yPercent: -10, ease: 'none' }, 0)
          .to(hero.querySelector('.loft-hero__text'), { yPercent: -12, autoAlpha: 0.3, ease: 'none' }, 0)
      }

      /* заголовки разделов: по трафарету */
      root.querySelectorAll<HTMLElement>('.s__title').forEach((h) => {
        gsap.set(h, { clipPath: 'inset(0 0 100% 0)', y: 10 })
        once(h, () => gsap.to(h, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 0.9, ease: 'steps(8)' }), 'top 88%')
      })

      /* каталог: на полку */
      root.querySelectorAll<HTMLElement>('[data-lm-card]').forEach((c, i) => {
        const bolts = c.querySelectorAll('.loft-rivets i')
        gsap.set(c, { autoAlpha: 0, y: -50 })
        gsap.set(bolts, { autoAlpha: 0 })
        once(c, () => {
          const d = (i % 3) * 0.12
          gsap.timeline({ delay: d })
            .to(c, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.in' })
            .to(c, { y: -4, duration: 0.12, ease: 'power1.out' })
            .to(c, { y: 0, duration: 0.2, ease: 'power1.in' })
          screwIn(bolts, d + 0.6)
        })
      })

      /* о цехе */
      const about = root.querySelector('[data-lm-about]')
      if (about) {
        const seam = about.querySelector('.lm-about__seam')
        const media = about.querySelector('.lm-about__media .media')
        gsap.set(seam, { scaleY: 0 })
        if (media) gsap.set(media, { autoAlpha: 0.2, filter: 'brightness(2.2) contrast(1.4)' })
        once(about, () => {
          gsap.to(seam, { scaleY: 1, duration: 1.4, ease: 'none' })
          if (media) gsap.to(media, { autoAlpha: 1, filter: 'brightness(1) contrast(1)', duration: 1.6, delay: 0.3, ease: OUT, clearProps: 'filter' })
          gsap.from(about.querySelectorAll('.lm-about__copy > *'), { autoAlpha: 0, x: 30, duration: 0.8, stagger: 0.1, ease: OUT })
        }, 'top 75%')
      }

      /* этапы: шов */
      const seam = root.querySelector<HTMLElement>('[data-lm-seam]')
      if (seam) {
        const line = seam.querySelector('.loft-seam__line')
        gsap.fromTo(line, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: seam, start: 'top 80%', end: 'bottom 60%', scrub: true } })
        seam.querySelectorAll<HTMLElement>('.loft-seam__step').forEach((st, i, all) => {
          gsap.set(st, { autoAlpha: 0.25, y: 12 })
          ScrollTrigger.create({
            trigger: seam,
            start: () => `top+=${(i / all.length) * seam.clientHeight * 0.5} 78%`,
            onEnter: () => gsap.to(st, { autoAlpha: 1, y: 0, duration: 0.5, ease: OUT }),
            onLeaveBack: () => gsap.to(st, { autoAlpha: 0.25, y: 12, duration: 0.3 }),
          })
        })
      }

      /* цифры */
      root.querySelectorAll<HTMLElement>('[data-lm-plate]').forEach((p, i) => {
        const bolts = p.querySelectorAll('.loft-rivets i')
        const n = p.querySelector<HTMLElement>('[data-lm-count]')
        const v = Number(n?.dataset.lmCount)
        gsap.set(p, { autoAlpha: 0, rotate: i % 2 ? 4 : -4, y: 30 })
        gsap.set(bolts, { autoAlpha: 0 })
        once(p, () => {
          gsap.to(p, { autoAlpha: 1, rotate: 0, y: 0, duration: 0.7, delay: i * 0.1, ease: SET })
          screwIn(bolts, 0.4 + i * 0.1)
          if (n && Number.isFinite(v) && v > 0) {
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1.2, delay: i * 0.1, ease: 'power2.out', onUpdate: () => (n.textContent = String(Math.round(o.v))) })
          }
        })
      })

      /* проекты */
      root.querySelectorAll<HTMLElement>('[data-lm-item]').forEach((it, i) => {
        gsap.set(it, { autoAlpha: 0, x: 80 })
        once(it, () => gsap.to(it, { autoAlpha: 1, x: 0, duration: 1, delay: i * 0.1, ease: OUT }), 'top 90%')
      })

      /* отзывы: трафарет */
      root.querySelectorAll<HTMLElement>('[data-lm-spray]').forEach((sp, i) => {
        gsap.set(sp, { '--lm-spray': '0%' })
        once(sp, () => gsap.to(sp, { '--lm-spray': '140%', duration: 1.3, delay: i * 0.15, ease: 'power1.inOut' }))
      })
      const wall = root.querySelector('[data-lm-wall] .lm-wall__bg')
      if (wall) gsap.fromTo(wall, { yPercent: -10, scale: 1.15 }, { yPercent: 10, scale: 1.15, ease: 'none', scrollTrigger: { trigger: wall.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })

      /* вопросы */
      root.querySelectorAll<HTMLDetailsElement>('[data-lm-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.lm-faq__a')
        const bolt = d.querySelector('.lm-faq__bolt')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) {
            gsap.to(bolt, { rotate: 0, duration: 0.4, ease: 'power2.inOut' })
            gsap.to(a, { height: 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          } else {
            d.open = true
            gsap.to(bolt, { rotate: 270, duration: 0.5, ease: OUT })
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.5, ease: OUT, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      /* связь: пластина наряда */
      const order = root.querySelector('[data-lm-order]')
      if (order) {
        const plate = order.querySelector('.lm-order__plate')
        const bolts = order.querySelectorAll('.loft-rivets i')
        gsap.set(plate, { autoAlpha: 0, rotate: -3, y: 50 })
        gsap.set(bolts, { autoAlpha: 0 })
        once(order, () => {
          gsap.to(plate, { autoAlpha: 1, rotate: 0, y: 0, duration: 0.8, ease: SET })
          screwIn(bolts, 0.6)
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
