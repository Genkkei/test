'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
 * Хореография padel (REMAKE.md: у каждого раздела своё движение). Тон — игра: быстро, упруго, с отскоком;
 * кривая 0.2,0.9,0.1,1 (удар и долгое торможение). Вход первого экрана — CSS (style.css, pd*): корт
 * проявляется сверху, текст встаёт строками.
 *   первый экран — мяч разыгрывает розыгрыш между четырьмя углами корта (дуга: тень на земле, мяч
 *                  поднимается и опускается), табло считает удары; прокрутка приближает корт;
 *   о клубе      — стекло отъезжает, как дверь на корт;
 *   корты        — строки подачей справа, табло брони переворачивается;
 *   счёт         — цифры табло набираются по очереди;
 *   как начать   — мяч катится по линии корта прокруткой, шаги загораются;
 *   тренировки   — карточки падают и отскакивают;
 *   отзывы       — «печатает…», потом сообщение;
 *   клуб         — лента снимков едет вбок прокруткой;
 *   вопросы      — ответ по высоте;
 *   связь        — мяч падает и отскакивает к кнопке.
 */
gsap.registerPlugin(ScrollTrigger)

const HIT = 'cubic-bezier(0.2,0.9,0.1,1)'
const OUT = 'power3.out'

export function PadelMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-court')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const once = (el: Element, fn: () => void, start = 'top 85%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn })

      const hero = root.querySelector<HTMLElement>('[data-pd-hero]')
      if (hero) {
        const ball = hero.querySelector('[data-pd-ball]')
        const shadow = hero.querySelector('[data-pd-shadow]')
        const hits = hero.querySelector<HTMLElement>('[data-pd-hits]')
        // углы корта в долях слоя: игрок слева сверху, справа снизу, слева снизу, справа сверху
        const pts = [
          [0.62, 0.22],
          [0.9, 0.78],
          [0.58, 0.74],
          [0.88, 0.2],
        ]
        let n = 0
        const tl = gsap.timeline({ repeat: -1, delay: 1.2 })
        pts.forEach(([x, y], i) => {
          const [px, py] = pts[(i + pts.length - 1) % pts.length]
          const d = 1.05
          tl.fromTo([ball, shadow], { left: `${px * 100}%`, top: `${py * 100}%` }, { left: `${x * 100}%`, top: `${y * 100}%`, duration: d, ease: 'none' })
            .fromTo(ball, { y: 0, scale: 1 }, { y: -90, scale: 1.45, duration: d / 2, ease: 'power2.out', yoyo: true, repeat: 1 }, '<')
            .fromTo(shadow, { scale: 1, opacity: 0.55 }, { scale: 0.55, opacity: 0.2, duration: d / 2, ease: 'power2.out', yoyo: true, repeat: 1 }, '<')
            .call(() => {
              n = (n + 1) % 100
              if (hits) hits.textContent = String(n).padStart(2, '0')
              gsap.fromTo(hits, { scale: 1.35 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' })
            })
        })
        gsap.to(hero.querySelector('.pd-court img'), { scale: 1.15, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
        gsap.to(hero.querySelector('.pd-hero__copy'), { yPercent: -18, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
      }

      root.querySelectorAll<HTMLElement>('[data-pd-glass]').forEach((g) => {
        const pane = g.querySelector('.pd-glass__pane')
        const img = g.querySelector('img')
        once(g, () => {
          gsap.timeline()
            .fromTo(pane, { xPercent: 0 }, { xPercent: 102, duration: 1.4, ease: HIT })
            .fromTo(img, { scale: 1.2 }, { scale: 1, duration: 1.6, ease: OUT }, 0)
        })
      })
      root.querySelectorAll<HTMLElement>('[data-pd-text]').forEach((t) => {
        gsap.set(t, { autoAlpha: 0, y: 30 })
        once(t, () => gsap.to(t, { autoAlpha: 1, y: 0, duration: 1, ease: HIT }))
      })

      root.querySelectorAll<HTMLElement>('[data-pd-row]').forEach((r, i) => {
        gsap.set(r, { autoAlpha: 0, x: 120 })
        once(r, () => gsap.to(r, { autoAlpha: 1, x: 0, duration: 0.8, delay: i * 0.08, ease: HIT }))
      })
      const board = root.querySelector('[data-pd-board]')
      if (board) {
        gsap.set(board, { autoAlpha: 0, rotateX: -70, transformPerspective: 1000, transformOrigin: '50% 0%' })
        once(board, () => gsap.to(board, { autoAlpha: 1, rotateX: 0, duration: 1.1, ease: HIT }))
      }

      const score = root.querySelector('[data-pd-score]')
      if (score) {
        const nums = score.querySelectorAll<HTMLElement>('[data-pd-count]')
        gsap.set(score, { autoAlpha: 0, scale: 0.94 })
        once(score, () => {
          gsap.to(score, { autoAlpha: 1, scale: 1, duration: 0.8, ease: HIT })
          nums.forEach((n, i) => {
            const v = Number(n.dataset.pdCount)
            if (!Number.isFinite(v) || v <= 0) return
            const o = { v: 0 }
            gsap.to(o, { v, duration: 1, delay: 0.3 + i * 0.25, ease: 'steps(' + Math.min(v, 16) + ')', onUpdate: () => (n.textContent = String(Math.round(o.v))) })
          })
        })
      }

      const steps = root.querySelector<HTMLElement>('[data-pd-steps]')
      if (steps) {
        const ball = steps.querySelector('.pd-steps__ball')
        const items = steps.querySelectorAll<HTMLElement>('[data-pd-step]')
        gsap.set(items, { autoAlpha: 0.3 })
        ScrollTrigger.create({
          trigger: steps,
          start: 'top 80%',
          end: 'bottom 50%',
          scrub: 0.4,
          onUpdate: (st) => {
            gsap.set(ball, { left: `calc(${(st.progress * 100).toFixed(2)}% - ${(st.progress * 24).toFixed(1)}px)`, rotate: st.progress * 720 })
            items.forEach((el, i) => {
              const on = st.progress >= i / items.length
              if (el.classList.contains('is-on') !== on) {
                el.classList.toggle('is-on', on)
                gsap.to(el, { autoAlpha: on ? 1 : 0.3, duration: 0.35, overwrite: true })
              }
            })
          },
        })
      }

      root.querySelectorAll<HTMLElement>('[data-pd-plan]').forEach((p, i) => {
        gsap.set(p, { autoAlpha: 0, y: -120 })
        once(p, () => gsap.to(p, { autoAlpha: 1, y: 0, duration: 1.1, delay: i * 0.12, ease: 'bounce.out' }))
      })

      root.querySelectorAll<HTMLElement>('[data-pd-msg]').forEach((m, i) => {
        const typing = m.querySelector('.pd-msg__typing')
        const body = m.querySelectorAll('blockquote, figcaption')
        gsap.set(m, { autoAlpha: 0, y: 20, scale: 0.9, transformOrigin: i % 2 ? '100% 100%' : '0% 100%' })
        gsap.set(body, { autoAlpha: 0 })
        once(m, () => {
          gsap.timeline({ delay: i * 0.5 })
            .to(m, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(2)' })
            .to(typing, { autoAlpha: 0, height: 0, margin: 0, duration: 0.25 }, '+=0.7')
            .to(body, { autoAlpha: 1, duration: 0.4, stagger: 0.1 })
        })
      })

      const strip = root.querySelector<HTMLElement>('[data-pd-strip]')
      if (strip) {
        const track = strip.querySelector<HTMLElement>('.pd-strip__track')
        if (track) {
          gsap.fromTo(track, { x: () => strip.clientWidth * 0.15 }, {
            x: () => Math.min(0, strip.clientWidth - track.scrollWidth),
            ease: 'none',
            scrollTrigger: { trigger: strip, start: 'top 90%', end: 'bottom 10%', scrub: 0.6, invalidateOnRefresh: true },
          })
        }
      }

      root.querySelectorAll<HTMLDetailsElement>('[data-pd-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.pd-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.5, ease: HIT, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      const end = root.querySelector('[data-pd-end]')
      if (end) {
        const ball = end.querySelector('.pd-end__ball')
        gsap.set(ball, { y: -260, autoAlpha: 0 })
        once(end, () => {
          gsap.timeline()
            .to(ball, { autoAlpha: 1, duration: 0.1 })
            .to(ball, { y: 0, duration: 1.4, ease: 'bounce.out' }, 0)
        }, 'top 70%')
      }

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
