'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

/*
 * Хореография krossovka (REMAKE.md: у каждого раздела своё движение). Тон — дроп, уличная энергия: резкие
 * входы с лёгким перелётом (back.out), штампы шлёпаются, лента лукбука едет вбок. Вход первого экрана — CSS
 * (style.css, kr*), здесь — прокрутка.
 *   первый экран — пара уходит вбок и разворачивается, буквы DROP разъезжаются, таймер поднимается;
 *   релизы      — снимок въезжает с поворотом, штамп статуса шлёпается сверху;
 *   о магазине  — крышка коробки поднимается за прокруткой, слова текста проступают;
 *   мастерская  — чек печатается сверху вниз;
 *   дроп        — метка недели едет по линии за прокруткой, пройденные дни загораются;
 *   цифры       — бирки качнулись на нитке, числа набираются;
 *   лукбук      — лента кадров едет вбок, пока раздел закреплён (компьютер);
 *   отзывы      — сначала точки набора, потом сообщение;
 *   вопросы     — ответ раскрывается по высоте;
 *   связь       — корешок билета отрывается по перфорации.
 */
gsap.registerPlugin(ScrollTrigger, SplitText)

const OUT = 'expo.out'

export function KrossMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-sole')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      /* первый экран */
      const hero = root.querySelector('[data-kr-hero]')
      if (hero) {
        const letters = hero.querySelectorAll('.kr-bg span')
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.kr-shoe'), { xPercent: 18, rotate: 10, scale: 0.9, ease: 'none' }, 0)
          .to(letters, { xPercent: (i: number) => (i - 1.5) * 40, ease: 'none' }, 0)
          .to(hero.querySelector('.sole-hero__top'), { yPercent: -30, autoAlpha: 0.2, ease: 'none' }, 0)
      }

      /* заголовки разделов: строки из маски */
      root.querySelectorAll<HTMLElement>('.s__title').forEach((h) => {
        if (h.closest('[data-kr-hero]')) return
        const sp = SplitText.create(h, { type: 'lines', mask: 'lines' })
        gsap.set(sp.lines, { yPercent: 110 })
        once(h, () => gsap.to(sp.lines, { yPercent: 0, duration: 1, stagger: 0.08, ease: OUT }), 'top 88%')
        cleanups.push(() => sp.revert())
      })

      /* релизы */
      root.querySelectorAll<HTMLElement>('[data-kr-drop]').forEach((d, i) => {
        const media = d.querySelector('.media')
        const stamp = d.querySelector('.kr-stamp')
        const cap = d.querySelectorAll('.sole-drop__cap > *')
        gsap.set(d, { autoAlpha: 0, y: 40 })
        if (media) gsap.set(media, { xPercent: -14, rotate: -6, scale: 1.12 })
        if (stamp) gsap.set(stamp, { scale: 2.4, autoAlpha: 0, rotate: -18 })
        gsap.set(cap, { autoAlpha: 0, y: 10 })
        once(d, () => {
          const dl = (i % 3) * 0.1
          gsap.to(d, { autoAlpha: 1, y: 0, duration: 0.8, delay: dl, ease: OUT })
          if (media) gsap.to(media, { xPercent: 0, rotate: 0, scale: 1, duration: 1.2, delay: dl, ease: OUT })
          if (stamp) gsap.to(stamp, { scale: 1, autoAlpha: 1, rotate: -6, duration: 0.45, delay: dl + 0.55, ease: 'back.out(2.2)' })
          gsap.to(cap, { autoAlpha: 1, y: 0, duration: 0.6, delay: dl + 0.3, stagger: 0.05, ease: OUT })
        })
      })

      /* о магазине: крышка коробки сдвигается */
      const about = root.querySelector('[data-kr-about]')
      if (about) {
        gsap.timeline({ scrollTrigger: { trigger: about.querySelector('.kr-box'), start: 'top 80%', end: 'center 45%', scrub: 0.6 } })
          .fromTo(about.querySelector('.kr-box__lid'), { xPercent: 0, rotate: 0 }, { xPercent: 104, rotate: 6, ease: 'none' }, 0)
          .fromTo(about.querySelector('.kr-box__inside .media'), { scale: 1.2 }, { scale: 1, ease: 'none' }, 0)
        const ink = about.querySelector<HTMLElement>('[data-kr-ink]')
        if (ink) {
          const sp = SplitText.create(ink, { type: 'words' })
          gsap.set(sp.words, { opacity: 0.15 })
          gsap.to(sp.words, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: ink, start: 'top 80%', end: 'bottom 55%', scrub: true } })
          cleanups.push(() => sp.revert())
        }
      }

      /* мастерская: чек печатается */
      const rc = root.querySelector('[data-kr-receipt]')
      if (rc) {
        gsap.set(rc, { clipPath: 'inset(0 0 100% 0)' })
        once(rc, () => gsap.to(rc, { clipPath: 'inset(0 0 0% 0)', duration: 1.6, ease: 'steps(14)' }), 'top 75%')
      }

      /* дроп: неделя */
      const week = root.querySelector('[data-kr-week]')
      if (week) {
        gsap.fromTo(week.querySelector('.kr-week__line i'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: week, start: 'top 75%', end: 'bottom 55%', scrub: true } })
        const steps = week.querySelectorAll<HTMLElement>('[data-kr-step]')
        steps.forEach((st, i) => {
          ScrollTrigger.create({
            trigger: week,
            start: () => `top+=${(i / steps.length) * week.clientHeight * 0.8} 75%`,
            onEnter: () => st.classList.add('is-on'),
            onLeaveBack: () => st.classList.remove('is-on'),
          })
        })
      }

      /* цифры: бирки */
      root.querySelectorAll<HTMLElement>('[data-kr-tag]').forEach((t, i) => {
        const b = t.querySelector<HTMLElement>('[data-kr-count]')
        const n = Number(b?.dataset.krCount)
        gsap.set(t, { autoAlpha: 0, rotate: i % 2 ? 14 : -14, y: -30, transformOrigin: '50% 0%' })
        once(t, () => {
          gsap.to(t, { autoAlpha: 1, rotate: i % 2 ? 2 : -2, y: 0, duration: 1.4, delay: i * 0.08, ease: 'elastic.out(1, 0.45)' })
          if (b && Number.isFinite(n) && n > 0) {
            const o = { v: 0 }
            gsap.to(o, { v: n, duration: 1.2, delay: i * 0.08, ease: 'power2.out', onUpdate: () => (b.textContent = String(Math.round(o.v))) })
          }
        })
      })

      /* лукбук: лента вбок на компьютере */
      mm.add('(min-width: 861px)', () => {
        const look = root.querySelector<HTMLElement>('[data-kr-look]')
        const rail = look?.querySelector<HTMLElement>('.kr-look__rail')
        if (!look || !rail) return
        const dist = () => Math.max(0, rail.scrollWidth - window.innerWidth + 80)
        const tw = gsap.to(rail, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: look, start: 'top top', end: () => `+=${dist()}`, scrub: 0.5, pin: true, invalidateOnRefresh: true } })
        const frames = rail.querySelectorAll('.kr-look__frame')
        const skew = gsap.quickTo(frames, 'skewX', { duration: 0.5, ease: 'power3.out' })
        ScrollTrigger.create({
          trigger: look,
          start: 'top top',
          end: () => `+=${dist()}`,
          onUpdate: (st) => skew(gsap.utils.clamp(-6, 6, st.getVelocity() / -400)),
          onLeave: () => skew(0),
          onLeaveBack: () => skew(0),
        })
        return () => tw.kill()
      })

      /* отзывы: набор, потом сообщение */
      root.querySelectorAll<HTMLElement>('[data-kr-msg]').forEach((m) => {
        const typing = m.querySelector('.kr-msg__typing')
        const bubble = m.querySelector('.kr-msg__bubble')
        gsap.set(bubble, { autoAlpha: 0, y: 14, scale: 0.94, transformOrigin: '0% 100%' })
        gsap.set(typing, { autoAlpha: 0 })
        once(m, () => {
          gsap.timeline()
            .to(typing, { autoAlpha: 1, duration: 0.2 })
            .to(typing, { autoAlpha: 0, duration: 0.2 }, '+=0.7')
            .to(bubble, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.6)' }, '-=0.1')
        }, 'top 82%')
      })

      /* вопросы */
      root.querySelectorAll<HTMLDetailsElement>('[data-kr-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.kr-faq__a')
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

      /* связь: корешок отрывается */
      const raffle = root.querySelector('[data-kr-raffle]')
      if (raffle) {
        const ticket = raffle.querySelector('.kr-ticket')
        const stub = raffle.querySelector('.kr-ticket__stub')
        gsap.set(ticket, { autoAlpha: 0, y: 60, rotate: -3 })
        once(raffle, () => {
          gsap.timeline()
            .to(ticket, { autoAlpha: 1, y: 0, rotate: 0, duration: 1, ease: OUT })
            .to(stub, { x: 26, rotate: 8, duration: 0.7, ease: 'back.out(2)' }, '+=0.2')
        }, 'top 70%')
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
