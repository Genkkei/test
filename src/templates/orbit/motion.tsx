'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография kodakademiya (REMAKE.md: у каждого раздела своё движение). Тон — живой технологичный:
 * быстрые точные входы (expo.out), «компиляция» — полоса прогресса, затем содержимое; скраб — linear.
 * Печать кода на первом экране — CSS (style.css, kd*), здесь — прокрутка.
 *   первый экран — редактор и превью разъезжаются по глубине, фон-снимок медленно приближается;
 *   о школе      — снимок раскрывается, добавленные строки diff загораются зелёным по очереди;
 *   курсы        — карточка «компилируется»: полоса прогресса, затем код и текст;
 *   программа    — ветка прорисовывается за прокруткой, коммиты загораются;
 *   цифры        — счётчики, как вывод тестов;
 *   оплата       — пакеты устанавливаются по очереди;
 *   менторы      — идентиконы собираются из пикселей;
 *   отзывы       — комментарии ревью выезжают;
 *   вопросы      — ответ раскрывается по высоте;
 *   пробный урок — команда набирается, вывод появляется построчно.
 */
gsap.registerPlugin(ScrollTrigger)

const OUT = 'expo.out'

export function KodMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-orbit')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      /* первый экран */
      const hero = root.querySelector('[data-kd-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.kd-hero__bg img'), { scale: 1.15, ease: 'none' }, 0)
          .to(hero.querySelector('.kd-editor'), { yPercent: -12, ease: 'none' }, 0)
          .to(hero.querySelector('.kd-preview'), { yPercent: 18, ease: 'none' }, 0)
          .to(hero.querySelector('.orbit-hero__copy'), { yPercent: -10, autoAlpha: 0.2, ease: 'none' }, 0)
      }

      /* о школе */
      const media = root.querySelector('[data-kd-media]')
      if (media) gsap.fromTo(media, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: media, start: 'top 85%', end: 'center 55%', scrub: 0.6 } })
      root.querySelectorAll<HTMLElement>('[data-kd-add]').forEach((row, i) => {
        gsap.set(row, { autoAlpha: 0.15, x: -12 })
        once(row, () => {
          gsap.to(row, { autoAlpha: 1, x: 0, duration: 0.7, delay: i * 0.12, ease: OUT })
          row.classList.add('is-on')
        }, 'top 88%')
      })

      /* курсы: компиляция */
      root.querySelectorAll<HTMLElement>('[data-kd-course]').forEach((c, i) => {
        const kids = c.querySelectorAll(':scope > *')
        gsap.set(kids, { autoAlpha: 0, y: 12 })
        gsap.set(c, { '--kd-build': 0 })
        once(c, () => {
          gsap.timeline({ delay: (i % 2) * 0.1 })
            .to(c, { '--kd-build': 1, duration: 0.6, ease: 'power2.inOut' })
            .to(kids, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.05, ease: OUT }, '-=0.1')
        })
      })

      /* программа: ветка */
      const log = root.querySelector('[data-kd-log]')
      if (log) {
        gsap.fromTo(log.querySelector('.kd-branch'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: log, start: 'top 70%', end: 'bottom 60%', scrub: true } })
        log.querySelectorAll<HTMLElement>('[data-kd-commit]').forEach((li) => {
          gsap.set(li, { autoAlpha: 0, x: 24 })
          ScrollTrigger.create({ trigger: li, start: 'top 72%', once: true, onEnter: () => { gsap.to(li, { autoAlpha: 1, x: 0, duration: 0.8, ease: OUT }); li.classList.add('is-on') } })
        })
      }

      /* цифры */
      root.querySelectorAll<HTMLElement>('[data-kd-stat]').forEach((st, i) => {
        const b = st.querySelector<HTMLElement>('[data-kd-count]')
        const n = Number(b?.dataset.kdCount)
        gsap.set(st, { autoAlpha: 0, y: 20 })
        once(st, () => {
          gsap.to(st, { autoAlpha: 1, y: 0, duration: 0.8, delay: i * 0.08, ease: OUT })
          st.classList.add('is-on')
          if (b && Number.isFinite(n) && n > 0) {
            const o = { v: 0 }
            gsap.to(o, { v: n, duration: 1.1, delay: i * 0.08, ease: 'power2.out', onUpdate: () => (b.textContent = String(Math.round(o.v))) })
          }
        })
      })

      /* оплата */
      root.querySelectorAll<HTMLElement>('[data-kd-pkg]').forEach((p, i) => {
        gsap.set(p, { autoAlpha: 0, y: 40, rotateX: -12, transformPerspective: 900 })
        once(p, () => gsap.to(p, { autoAlpha: 1, y: 0, rotateX: 0, duration: 1, delay: i * 0.12, ease: OUT }))
      })

      /* менторы: пиксели идентикона */
      root.querySelectorAll<HTMLElement>('[data-kd-contrib]').forEach((m, i) => {
        const px = m.querySelectorAll('.kd-ident i.on')
        gsap.set(px, { scale: 0 })
        gsap.set(m, { autoAlpha: 0, y: 20 })
        once(m, () => {
          gsap.to(m, { autoAlpha: 1, y: 0, duration: 0.7, delay: i * 0.08, ease: OUT })
          gsap.to(px, { scale: 1, duration: 0.35, delay: 0.2 + i * 0.08, stagger: { each: 0.025, from: 'random' }, ease: 'back.out(2)' })
        })
      })

      /* отзывы */
      root.querySelectorAll<HTMLElement>('[data-kd-review]').forEach((r, i) => {
        gsap.from(r, { x: i % 2 ? 60 : -60, autoAlpha: 0, duration: 1, ease: OUT, scrollTrigger: { trigger: r, start: 'top 88%', once: true } })
      })

      /* вопросы */
      root.querySelectorAll<HTMLDetailsElement>('[data-kd-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.kd-readme__a')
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

      /* пробный урок: команда и вывод */
      const run = root.querySelector('[data-kd-run]')
      if (run) {
        const typed = run.querySelector<HTMLElement>('.kd-run__typed')
        const outs = run.querySelectorAll('.kd-run__out, .kd-run__cta')
        const full = typed?.textContent || ''
        if (typed) typed.textContent = ''
        gsap.set(outs, { autoAlpha: 0, y: 8 })
        once(run, () => {
          const o = { n: 0 }
          gsap.timeline()
            .to(o, { n: full.length, duration: full.length * 0.045, ease: 'none', onUpdate: () => { if (typed) typed.textContent = full.slice(0, Math.round(o.n)) } })
            .to(outs, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.35, ease: OUT }, '+=0.25')
        }, 'top 75%')
        cleanups.push(() => { if (typed) typed.textContent = full })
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
