'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

/*
 * Хореография kuznitsa (REMAKE.md: у каждого раздела своё движение). Тон — тяжёлый металл: удар и остывание.
 * Входы — короткий удар (power4.in) и отдача, цвет идёт по цветам каления: белый → жёлтый → оранжевый →
 * вишнёвый → холодный металл. Вход первого экрана — CSS (style.css, kf*), здесь — прокрутка.
 *   первый экран — снимок горна уходит вглубь, буквы остывают и гаснут, искры редеют;
 *   спецификация — каждая строка «бьётся» молотом: сжатие, вспышка, отдача;
 *   цех          — снимок остывает из каления (цветной перегрев → обычный), слова текста накаляются;
 *   объекты      — техкарты падают на верстак, снимок остывает;
 *   этапы        — шов проваривается (Seam), шаги загораются по очереди;
 *   цифры        — шкала термометра накаляется до числа;
 *   отзывы       — таблички вбиваются, заклёпки садятся;
 *   вопросы      — ответ раскрывается по высоте;
 *   связь        — свет горна дышит за прокруткой.
 */
gsap.registerPlugin(ScrollTrigger, SplitText)

const OUT = 'power3.out'
const HOT = 'sepia(1) saturate(5) hue-rotate(-18deg) brightness(1.35) contrast(1.1)'
const COLD = 'sepia(0) saturate(1) hue-rotate(0deg) brightness(1) contrast(1)'

export function KuzMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-forge')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      /* первый экран */
      const hero = root.querySelector('[data-kz-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.kf-photo img'), { scale: 1.15, filter: 'brightness(.5)', ease: 'none' }, 0)
          .to(hero.querySelector('.kf-title'), { yPercent: -20, color: '#5a1a08', ease: 'none' }, 0)
          .to(hero.querySelector('.kf-sparks'), { autoAlpha: 0, ease: 'none' }, 0)
      }

      /* заголовки разделов: удар */
      root.querySelectorAll<HTMLElement>('.s__title, .kf-furnace__title').forEach((h) => {
        if (h.closest('[data-kz-hero]')) return
        gsap.set(h, { autoAlpha: 0, y: -40, color: '#ffe9a8' })
        once(h, () => gsap.timeline().to(h, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power4.in' }).to(h, { color: '', duration: 1.4, ease: 'power1.out' }), 'top 88%')
      })

      /* спецификация: молот */
      root.querySelectorAll<HTMLElement>('[data-kf-row]').forEach((r, i) => {
        gsap.set(r, { autoAlpha: 0, scaleY: 1.6, transformOrigin: '50% 0%' })
        once(r, () => {
          gsap.timeline({ delay: i * 0.12 })
            .to(r, { autoAlpha: 1, scaleY: 0.85, duration: 0.18, ease: 'power4.in' })
            .to(r, { scaleY: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)' })
            .fromTo(r, { backgroundColor: 'rgba(255,184,0,.35)' }, { backgroundColor: 'rgba(255,184,0,0)', duration: 0.9, clearProps: 'backgroundColor' }, '<')
        }, 'top 90%')
      })

      /* цех */
      const about = root.querySelector('[data-kf-about]')
      if (about) {
        const media = about.querySelector('.kf-about__media .media')
        if (media) gsap.fromTo(media, { filter: HOT, scale: 1.12 }, { filter: COLD, scale: 1, ease: 'none', scrollTrigger: { trigger: media, start: 'top 85%', end: 'center 40%', scrub: 0.6 } })
        const heat = about.querySelector<HTMLElement>('[data-kf-heat]')
        if (heat) {
          const sp = SplitText.create(heat, { type: 'words' })
          gsap.set(sp.words, { color: '#3a3a3a' })
          gsap.timeline({ scrollTrigger: { trigger: heat, start: 'top 80%', end: 'bottom 50%', scrub: true } })
            .to(sp.words, { color: '#ffb800', stagger: 0.04, duration: 0.3, ease: 'none' })
            .to(sp.words, { color: '#f2f0eb', stagger: 0.04, duration: 0.3, ease: 'none' }, 0.25)
          cleanups.push(() => sp.revert())
        }
      }

      /* объекты: на верстак, снимок остывает */
      root.querySelectorAll<HTMLElement>('[data-kf-card]').forEach((c, i) => {
        const media = c.querySelector('.media')
        gsap.set(c, { autoAlpha: 0, y: -60, rotate: i % 2 ? 2 : -2 })
        if (media) gsap.set(media, { filter: HOT })
        once(c, () => {
          const d = (i % 3) * 0.12
          gsap.timeline({ delay: d })
            .to(c, { autoAlpha: 1, y: 0, rotate: 0, duration: 0.35, ease: 'power4.in' })
            .to(c, { y: -6, duration: 0.12, ease: 'power1.out' })
            .to(c, { y: 0, duration: 0.25, ease: 'power2.in' })
          if (media) gsap.to(media, { filter: COLD, duration: 2.2, delay: d + 0.3, ease: 'power2.out' })
        })
      })

      /* этапы */
      root.querySelectorAll<HTMLElement>('[data-kf-step]').forEach((li) => {
        const no = li.querySelector('.forge-seam__no')
        const txt = li.querySelectorAll('h3, p')
        gsap.set(txt, { autoAlpha: 0, x: 20 })
        ScrollTrigger.create({
          trigger: li,
          start: 'top 62%',
          once: true,
          onEnter: () => {
            li.classList.add('is-hot')
            gsap.to(txt, { autoAlpha: 1, x: 0, duration: 0.7, stagger: 0.08, ease: OUT })
            if (no) gsap.fromTo(no, { scale: 1.3 }, { scale: 1, duration: 0.6, ease: 'back.out(2)' })
          },
        })
      })

      /* цифры: термометр */
      root.querySelectorAll<HTMLElement>('[data-kf-gauge]').forEach((g, i) => {
        const bar = g.querySelector('.kf-gauge__bar i')
        const b = g.querySelector<HTMLElement>('[data-kf-count]')
        const n = Number(b?.dataset.kfCount)
        gsap.set(bar, { scaleX: 0 })
        once(g, () => {
          gsap.to(bar, { scaleX: 1, duration: 1.4, delay: i * 0.12, ease: 'power2.out' })
          if (b && Number.isFinite(n) && n > 0) {
            const o = { v: 0 }
            gsap.to(o, { v: n, duration: 1.4, delay: i * 0.12, ease: 'power2.out', onUpdate: () => (b.textContent = String(Math.round(o.v))) })
          }
        })
      })

      /* отзывы: таблички вбиваются */
      root.querySelectorAll<HTMLElement>('[data-kf-plate]').forEach((p, i) => {
        const rivets = p.querySelectorAll('.kf-rivet')
        gsap.set(p, { autoAlpha: 0, scale: 1.15, rotate: i % 2 ? 3 : -3 })
        gsap.set(rivets, { scale: 0 })
        once(p, () => {
          gsap.timeline({ delay: i * 0.12 })
            .to(p, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.3, ease: 'power4.in' })
            .to(rivets, { scale: 1, duration: 0.25, stagger: 0.08, ease: 'back.out(3)' })
        })
      })

      /* вопросы */
      root.querySelectorAll<HTMLDetailsElement>('[data-kf-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.kf-faq__a')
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

      /* связь: горн дышит */
      const fur = root.querySelector('[data-kf-furnace]')
      if (fur) {
        gsap.fromTo(fur.querySelector('.kf-furnace__bg'), { scale: 1.2, filter: 'brightness(.4)' }, { scale: 1, filter: 'brightness(1)', ease: 'none', scrollTrigger: { trigger: fur, start: 'top bottom', end: 'center center', scrub: true } })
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
