'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

/*
 * Хореография kvant (REMAKE.md: у каждого раздела своё движение). Тон — точная инженерия и свет в призме:
 * длинные мягкие входы (expo.out), главный приём — спектр: красный и синий каналы текста расходятся и
 * сходятся в чёткую белую строку. Вход первого экрана — CSS (style.css, kv*), здесь — прокрутка.
 *   первый экран — стена слов и снимок уходят вглубь, заголовок снова расходится в спектр;
 *   компания     — светлый лист поднимается, слова заголовка входят по одному, снимок фокусируется как линза;
 *   кейсы        — панели карусели выходят из спектра;
 *   экспертиза   — по рамке карточки пробегает спектральная полоса, затем содержимое;
 *   цифры        — полосы спектра дорастают до числа;
 *   процесс      — стадии конвейера: «ждёт» → «passed», линия заполняется за прокруткой;
 *   отзывы       — цитата сходится из спектра;
 *   вопросы      — ответ раскрывается по высоте;
 *   связь        — белый луч входит в призму и расходится веером.
 */
gsap.registerPlugin(ScrollTrigger, SplitText)

const OUT = 'expo.out'

export function KvantMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-prism')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      /* первый экран */
      const hero = root.querySelector('[data-kv-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.prism-wall'), { scale: 1.2, autoAlpha: 0.2, ease: 'none' }, 0)
          .to(hero.querySelector('.kv-hero__photo'), { scale: 1.15, autoAlpha: 0, ease: 'none' }, 0)
          .fromTo(hero.querySelector('.prism-hero__title'), { '--kv-sp': '0px' }, { '--kv-sp': '18px', ease: 'none' }, 0)
      }

      /* заголовки разделов: из спектра */
      root.querySelectorAll<HTMLElement>('.s__title').forEach((h) => {
        gsap.set(h, { autoAlpha: 0, x: -12, textShadow: '-14px 0 rgba(255,40,80,.85), 14px 0 rgba(40,120,255,.85)' })
        once(h, () => gsap.to(h, { autoAlpha: 1, x: 0, textShadow: '0px 0 rgba(255,40,80,0), 0px 0 rgba(40,120,255,0)', duration: 1.3, ease: OUT, clearProps: 'textShadow' }), 'top 88%')
      })

      /* компания */
      const words = root.querySelector<HTMLElement>('[data-kv-words]')
      if (words) {
        const sp = SplitText.create(words, { type: 'words', mask: 'words' })
        gsap.set(sp.words, { yPercent: 110 })
        once(words, () => gsap.to(sp.words, { yPercent: 0, duration: 1.1, stagger: 0.04, ease: OUT }))
        cleanups.push(() => sp.revert())
      }
      root.querySelectorAll<HTMLElement>('[data-kv-lens]').forEach((m) => {
        gsap.fromTo(m, { clipPath: 'circle(12% at 50% 50%)', filter: 'blur(10px)' }, { clipPath: 'circle(75% at 50% 50%)', filter: 'blur(0px)', ease: 'none', scrollTrigger: { trigger: m, start: 'top 85%', end: 'center 50%', scrub: 0.6 } })
      })
      root.querySelectorAll<HTMLElement>('[data-kv-fade]').forEach((t) => {
        gsap.set(t, { autoAlpha: 0, y: 20 })
        once(t, () => gsap.to(t, { autoAlpha: 1, y: 0, duration: 1, ease: OUT }))
      })

      /* кейсы */
      root.querySelectorAll<HTMLElement>('.prism-panel__media').forEach((m, i) => {
        gsap.set(m, { autoAlpha: 0, filter: 'hue-rotate(90deg) saturate(2.5) blur(6px)', scale: 1.06 })
        once(m, () => gsap.to(m, { autoAlpha: 1, filter: 'hue-rotate(0deg) saturate(1) blur(0px)', scale: 1, duration: 1.4, delay: Math.min(i, 3) * 0.1, ease: OUT, clearProps: 'filter' }), 'top 92%')
      })

      /* экспертиза */
      root.querySelectorAll<HTMLElement>('[data-kv-card]').forEach((c, i) => {
        const kids = c.querySelectorAll(':scope > *:not(.prism-x)')
        gsap.set(c, { '--kv-sweep': '-120%' })
        gsap.set(kids, { autoAlpha: 0, y: 14 })
        once(c, () => {
          gsap.to(c, { '--kv-sweep': '120%', duration: 1.1, delay: (i % 3) * 0.1, ease: 'power2.inOut' })
          gsap.to(kids, { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.35 + (i % 3) * 0.1, stagger: 0.06, ease: OUT })
        })
      })

      /* цифры */
      root.querySelectorAll<HTMLElement>('[data-kv-band]').forEach((b, i) => {
        const bar = b.querySelector('i')
        const n = b.querySelector<HTMLElement>('[data-kv-count]')
        const v = Number(n?.dataset.kvCount)
        gsap.set(bar, { scaleX: 0 })
        once(b, () => {
          gsap.to(bar, { scaleX: 1, duration: 1.4, delay: i * 0.1, ease: OUT })
          if (n && Number.isFinite(v) && v > 0) {
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1.2, delay: i * 0.1, ease: 'power2.out', onUpdate: () => (n.textContent = String(Math.round(o.v))) })
          }
        })
      })

      /* процесс: конвейер */
      const pipe = root.querySelector<HTMLElement>('[data-kv-pipe]')
      if (pipe) {
        gsap.fromTo(pipe, { '--kv-fill': 0 }, { '--kv-fill': 1, ease: 'none', scrollTrigger: { trigger: pipe, start: 'top 70%', end: 'bottom 60%', scrub: true } })
        pipe.querySelectorAll<HTMLElement>('[data-kv-stage]').forEach((st) => {
          ScrollTrigger.create({ trigger: st, start: 'top 65%', onEnter: () => st.classList.add('is-done'), onLeaveBack: () => st.classList.remove('is-done') })
        })
      }

      /* отзывы */
      root.querySelectorAll<HTMLElement>('[data-kv-quote]').forEach((q) => {
        const bq = q.querySelector<HTMLElement>('.kv-spectrum')
        if (!bq) return
        gsap.fromTo(bq, { '--kv-sp': '22px', autoAlpha: 0.3 }, { '--kv-sp': '0px', autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: q, start: 'top 85%', end: 'center 55%', scrub: 0.6 } })
      })

      /* вопросы */
      root.querySelectorAll<HTMLDetailsElement>('[data-kv-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.kv-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.55, ease: OUT, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      /* связь: луч */
      const beam = root.querySelector('[data-kv-beam]')
      if (beam) {
        gsap.timeline({ scrollTrigger: { trigger: beam, start: 'top 75%', end: 'center 50%', scrub: 0.6 } })
          .fromTo(beam.querySelector('.kv-beam__white'), { scaleX: 0 }, { scaleX: 1, ease: 'none' })
          .fromTo(beam.querySelector('.kv-beam__prism'), { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, ease: 'none' }, '-=0.2')
          .fromTo(beam.querySelector('.kv-beam__fan'), { clipPath: 'polygon(0 50%, 0 50%, 0 50%)' }, { clipPath: 'polygon(0 50%, 100% 0, 100% 100%)', ease: 'none' })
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
