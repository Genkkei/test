'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

/*
 * Хореография karvon (REMAKE.md: у каждого раздела своё движение). Тон — строгая логистика:
 * точные, ровные движения без отскока, одна кривая power3.out / expo.out, скраб — linear.
 * Вход первого экрана — CSS с первой отрисовки (style.css, kvIn*), здесь только прокрутка.
 *   первый экран — карта уходит вглубь, снимок терминала медленно наезжает, карточка отслеживания поднимается;
 *   о компании   — створки контейнера расходятся за прокруткой, внутри — склад;
 *   табло        — строки перещёлкиваются, как split-flap: буквы перебирают алфавит и встают на место;
 *   ставки       — накладные выезжают по одной, штрихкод прорисовывается;
 *   цифры        — счётчик от нуля, верхнее ребро контейнера прочерчивается;
 *   этапы        — метка груза идёт по линии за прокруткой (ProgressLine), пройденные точки загораются;
 *   отзывы       — точки статуса загораются по очереди, карточки встают слева;
 *   вопросы      — ответ раскрывается по высоте;
 *   расчёт       — луч сканера проходит по инвойсу, строки получают галочку.
 */
gsap.registerPlugin(ScrollTrigger, SplitText)

const EASE = 'power3.out'
const FLAP_CY = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789'
const FLAP_LA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

/** split-flap: каждая буква перебирает символы и встаёт на своё место с задержкой по позиции */
function flap(el: HTMLElement, delay: number) {
  const final = el.textContent || ''
  const n = final.length
  const start = performance.now() + delay * 1000
  let raf = 0
  const tick = (now: number) => {
    const t = (now - start) / 1000
    if (t < 0) {
      raf = requestAnimationFrame(tick)
      return
    }
    let out = ''
    let done = true
    for (let i = 0; i < n; i++) {
      const c = final[i]
      const settle = 0.18 + i * 0.035
      if (t >= settle || c === ' ' || c === '→' || c === '·') out += c
      else {
        done = false
        const set = /[\u0400-\u04FF]/.test(c) ? FLAP_CY : FLAP_LA
        out += set[Math.floor(Math.random() * set.length)]
      }
    }
    el.textContent = out
    if (!done) raf = requestAnimationFrame(tick)
    else el.textContent = final
  }
  raf = requestAnimationFrame(tick)
  return () => {
    cancelAnimationFrame(raf)
    el.textContent = final
  }
}

export function KarvonMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-route')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      /* первый экран: глубина слоёв за прокруткой */
      const hero = root.querySelector('[data-kv-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.kv-hero__photo img'), { scale: 1.14, yPercent: 6, ease: 'none' }, 0)
          .to(hero.querySelector('.kv-map'), { scale: 1.08, autoAlpha: 0.25, ease: 'none' }, 0)
          .to(hero.querySelector('.kv-hero__text'), { yPercent: -14, autoAlpha: 0, ease: 'none' }, 0)
          .to(hero.querySelector('.kv-track'), { yPercent: -40, ease: 'none' }, 0)
      }

      /* заголовки разделов: строки из маски */
      root.querySelectorAll<HTMLElement>('.kv-h2, .route-board-sec .s__title, .route-calc-sec .s__title, .route-process .s__title').forEach((h) => {
        const split = SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'kv-line' })
        gsap.set(split.lines, { yPercent: 115 })
        ScrollTrigger.create({
          trigger: h,
          start: 'top 85%',
          once: true,
          onEnter: () => gsap.to(split.lines, { yPercent: 0, duration: 1, stagger: 0.08, ease: 'expo.out' }),
        })
        cleanups.push(() => split.revert())
      })

      /* о компании: створки контейнера */
      const box = root.querySelector('[data-kv-about] .kv-box')
      if (box) {
        gsap.timeline({ scrollTrigger: { trigger: box, start: 'top 80%', end: 'center 45%', scrub: 0.6 } })
          .fromTo(box.querySelector('.kv-box__door--l'), { xPercent: 0 }, { xPercent: -101, ease: 'none' }, 0)
          .fromTo(box.querySelector('.kv-box__door--r'), { xPercent: 0 }, { xPercent: 101, ease: 'none' }, 0)
          .fromTo(box.querySelector('.media'), { scale: 1.18 }, { scale: 1, ease: 'none' }, 0)
          .to(box.querySelector('.kv-box__code'), { autoAlpha: 0, ease: 'none', duration: 0.3 }, 0)
        const body = root.querySelector<HTMLElement>('.kv-about__body')
        if (body) {
          const sp = SplitText.create(body, { type: 'words' })
          gsap.set(sp.words, { opacity: 0.18 })
          gsap.to(sp.words, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: body, start: 'top 80%', end: 'bottom 55%', scrub: true } })
          cleanups.push(() => sp.revert())
        }
      }

      /* табло: перещёлкивание */
      const rows = root.querySelectorAll<HTMLElement>('[data-kv-row]')
      if (rows.length) {
        gsap.set(rows, { autoAlpha: 0, y: 14 })
        ScrollTrigger.create({
          trigger: rows[0].parentElement,
          start: 'top 75%',
          once: true,
          onEnter: () => {
            rows.forEach((row, i) => {
              gsap.to(row, { autoAlpha: 1, y: 0, duration: 0.6, delay: i * 0.09, ease: EASE })
              row.querySelectorAll<HTMLElement>('.route-board__from span, .route-board__to span, .route-board__tag').forEach((el) => {
                cleanups.push(flap(el, i * 0.09))
              })
            })
          },
        })
      }

      /* ставки: накладные */
      root.querySelectorAll<HTMLElement>('[data-kv-bill]').forEach((bill, i) => {
        gsap.set(bill, { autoAlpha: 0, x: -40, clipPath: 'inset(0 100% 0 0)' })
        ScrollTrigger.create({
          trigger: bill,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            gsap.to(bill, { autoAlpha: 1, x: 0, clipPath: 'inset(0 0% 0 0)', duration: 1, delay: (i % 2) * 0.06, ease: 'expo.out' })
            gsap.fromTo(bill.querySelector('.kv-barcode'), { scaleY: 0 }, { scaleY: 1, duration: 0.7, delay: 0.35, ease: EASE })
          },
        })
      })

      /* цифры */
      root.querySelectorAll<HTMLElement>('[data-kv-stat]').forEach((st, i) => {
        const b = st.querySelector<HTMLElement>('[data-kv-count]')
        const raw = b?.dataset.kvCount || ''
        const n = Number(raw)
        gsap.set(st, { '--kv-edge': 0 })
        ScrollTrigger.create({
          trigger: st,
          start: 'top 85%',
          once: true,
          onEnter: () => {
            gsap.to(st, { '--kv-edge': 1, duration: 1.1, delay: i * 0.1, ease: 'expo.out' })
            if (b && Number.isFinite(n) && n > 0) {
              const o = { v: 0 }
              gsap.to(o, { v: n, duration: 1.2, delay: i * 0.1, ease: 'power2.out', onUpdate: () => (b.textContent = String(Math.round(o.v))) })
            }
          },
        })
      })

      /* этапы */
      root.querySelectorAll<HTMLElement>('[data-kv-step]').forEach((li) => {
        ScrollTrigger.create({ trigger: li, start: 'top 70%', end: 'bottom top', toggleClass: { targets: li, className: 'is-passed' } })
        gsap.from(li.querySelectorAll('h3, p'), { autoAlpha: 0, y: 18, duration: 0.8, stagger: 0.08, ease: EASE, scrollTrigger: { trigger: li, start: 'top 82%', once: true } })
      })

      /* отзывы: статусы */
      root.querySelectorAll<HTMLElement>('[data-kv-log]').forEach((li) => {
        gsap.set(li, { autoAlpha: 0, x: 30 })
        ScrollTrigger.create({
          trigger: li,
          start: 'top 82%',
          once: true,
          onEnter: () => {
            gsap.to(li, { autoAlpha: 1, x: 0, duration: 0.9, ease: 'expo.out' })
            li.classList.add('is-lit')
          },
        })
      })

      /* вопросы: высота ответа */
      root.querySelectorAll<HTMLDetailsElement>('[data-kv-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.kv-faq__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) {
            gsap.to(a, { height: 0, duration: 0.45, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          } else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.55, ease: EASE, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      /* расчёт: сканер */
      const scan = root.querySelector('[data-kv-scan]')
      if (scan) {
        const inv = scan.querySelector('.kv-invoice')
        const rowsI = scan.querySelectorAll('.kv-invoice__row')
        gsap.set(rowsI, { '--ok': 0 })
        ScrollTrigger.create({
          trigger: inv,
          start: 'top 75%',
          once: true,
          onEnter: () => {
            gsap.fromTo(scan.querySelector('.kv-invoice__beam'), { top: '0%', autoAlpha: 1 }, { top: '100%', duration: 1.6, ease: 'power1.inOut', onComplete: () => gsap.to(scan.querySelector('.kv-invoice__beam'), { autoAlpha: 0, duration: 0.3 }) })
            gsap.to(rowsI, { '--ok': 1, duration: 0.3, stagger: 0.28, delay: 0.25, ease: EASE })
          },
        })
      }

      /* магнитные кнопки — только мышь */
      mm.add('(hover: hover) and (pointer: fine)', () => {
        root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: EASE })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: EASE })
          const move = (e: PointerEvent) => {
            const r = btn.getBoundingClientRect()
            xTo((e.clientX - r.left - r.width / 2) * 0.22)
            yTo((e.clientY - r.top - r.height / 2) * 0.3)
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
