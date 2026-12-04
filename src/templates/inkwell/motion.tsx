'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

/*
 * Хореография kitob (REMAKE.md: у каждого раздела своё движение). Тон — тёплый книжный: плавно, без резких
 * пружин; язык движения — страница, которая переворачивается от корешка (rotateY вокруг левого края), и чернила,
 * которые проступают. Вход первого экрана — CSS (style.css, kb*), здесь — прокрутка.
 *   первый экран — снимок раскрытой книги медленно приближается, титульный лист уходит вверх, ляссе тянется;
 *   о магазине   — снимок перелистывается от корешка, слова текста проступают за прокруткой;
 *   новинки      — полка едет вбок за прокруткой (закреплена на компьютере), книги кренятся от скорости;
 *   карточки     — выпадают из ящика каталога веером, штамп опускается с отпечатком;
 *   цифры        — колонцифры набираются, сноска проявляется;
 *   галерея      — листы переворачиваются по одному от корешка;
 *   отзывы       — слова проступают, как чернила, за прокруткой;
 *   оглавление   — отточие прорисовывается слева направо, ответ раскрывается по высоте;
 *   формуляр     — строки вписываются по очереди, штамп «Ждём» ставится последним.
 */
gsap.registerPlugin(ScrollTrigger, SplitText)

const PAGE = 'power3.inOut'
const OUT = 'expo.out'

export function KitobMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-inkwell')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      /* первый экран */
      const hero = root.querySelector('[data-kb-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.kb-hero__photo img'), { scale: 1.18, ease: 'none' }, 0)
          .to(hero.querySelector('.kb-title-page'), { yPercent: -22, autoAlpha: 0, ease: 'none' }, 0)
          .to(hero.querySelector('.kb-ribbon'), { scaleY: 1.6, ease: 'none' }, 0)
      }

      /* страницы от корешка */
      root.querySelectorAll<HTMLElement>('[data-kb-leaf]').forEach((leaf, i) => {
        gsap.set(leaf, { rotateY: -96, transformPerspective: 1400, transformOrigin: '0% 50%', autoAlpha: 0 })
        ScrollTrigger.create({
          trigger: leaf,
          start: 'top 85%',
          once: true,
          onEnter: () => gsap.to(leaf, { rotateY: 0, autoAlpha: 1, duration: 1.3, delay: (i % 4) * 0.12, ease: PAGE }),
        })
      })

      /* чернила */
      root.querySelectorAll<HTMLElement>('[data-kb-ink]').forEach((el) => {
        const sp = SplitText.create(el, { type: 'words' })
        gsap.set(sp.words, { opacity: 0.16 })
        gsap.to(sp.words, { opacity: 1, stagger: 0.06, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 55%', scrub: true } })
        cleanups.push(() => sp.revert())
      })

      /* полка новинок */
      const shelf = root.querySelector<HTMLElement>('[data-kb-shelf]')
      const track = root.querySelector<HTMLElement>('[data-kb-track]')
      const books = root.querySelectorAll<HTMLElement>('[data-kb-book]')
      if (shelf && track) {
        gsap.from(books, { yPercent: 40, autoAlpha: 0, duration: 1.1, stagger: 0.07, ease: OUT, scrollTrigger: { trigger: shelf, start: 'top 80%', once: true } })
        const lean = gsap.quickTo(books, 'rotate', { duration: 0.6, ease: 'power3.out' })
        mm.add('(min-width: 900px)', () => {
          const dist = () => Math.max(0, track.scrollWidth - shelf.clientWidth)
          if (dist() < 40) return
          gsap.to(track, {
            x: () => -dist(),
            ease: 'none',
            scrollTrigger: {
              trigger: shelf,
              start: 'center center',
              end: () => `+=${dist()}`,
              pin: shelf.closest('.s') || shelf,
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: (st) => {
                lean(gsap.utils.clamp(-6, 6, -st.getVelocity() / 260))
              },
              onScrubComplete: () => lean(0),
            },
          })
        })
      }

      /* библиотечные карточки */
      root.querySelectorAll<HTMLElement>('[data-kb-card]').forEach((card, i) => {
        gsap.set(card, { y: -70, autoAlpha: 0, rotate: (i % 2 ? 1 : -1) * 6 })
        const stamp = card.querySelector('.kb-stamp')
        gsap.set(stamp, { scale: 1.8, autoAlpha: 0 })
        ScrollTrigger.create({
          trigger: card,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            gsap.to(card, { y: 0, autoAlpha: 1, rotate: ((i % 3) - 1) * 0.8, duration: 1, delay: (i % 3) * 0.1, ease: OUT })
            gsap.to(stamp, { scale: 1, autoAlpha: 0.9, duration: 0.35, delay: 0.75 + (i % 3) * 0.1, ease: 'power4.in' })
          },
        })
      })

      /* колонцифры */
      root.querySelectorAll<HTMLElement>('[data-kb-folio]').forEach((f, i) => {
        const b = f.querySelector<HTMLElement>('[data-kb-count]')
        const n = Number(b?.dataset.kbCount)
        gsap.set(f.querySelector('dd'), { autoAlpha: 0, y: 10 })
        ScrollTrigger.create({
          trigger: f,
          start: 'top 86%',
          once: true,
          onEnter: () => {
            if (b && Number.isFinite(n) && n > 0) {
              const o = { v: 0 }
              gsap.to(o, { v: n, duration: 1.1, delay: i * 0.12, ease: 'power2.out', onUpdate: () => (b.textContent = String(Math.round(o.v))) })
            }
            gsap.to(f.querySelector('dd'), { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.4 + i * 0.12, ease: OUT })
          },
        })
      })

      /* оглавление */
      root.querySelectorAll<HTMLDetailsElement>('[data-kb-faq]').forEach((d, i) => {
        const dots = d.querySelector('.kb-toc__dots')
        gsap.set(dots, { scaleX: 0, transformOrigin: '0 50%' })
        gsap.to(dots, { scaleX: 1, duration: 0.9, delay: i * 0.08, ease: PAGE, scrollTrigger: { trigger: d, start: 'top 88%', once: true } })
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.kb-toc__a')
        if (!sum || !a) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) gsap.to(a, { height: 0, duration: 0.45, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }) } })
          else {
            d.open = true
            gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.6, ease: OUT, onComplete: () => gsap.set(a, { clearProps: 'height' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      /* формуляр */
      const form = root.querySelector('[data-kb-form]')
      if (form) {
        const rows = form.querySelectorAll('.kb-form__row span')
        const stamp = form.querySelector('.kb-stamp')
        gsap.set(rows, { clipPath: 'inset(0 100% 0 0)' })
        gsap.set(stamp, { scale: 2, autoAlpha: 0, rotate: -24 })
        ScrollTrigger.create({
          trigger: form,
          start: 'top 78%',
          once: true,
          onEnter: () => {
            gsap.to(rows, { clipPath: 'inset(0 0% 0 0)', duration: 0.7, stagger: 0.18, ease: 'power2.inOut' })
            gsap.to(stamp, { scale: 1, autoAlpha: 0.92, rotate: -12, duration: 0.35, delay: 0.2 + rows.length * 0.18, ease: 'power4.in' })
          },
        })
      }

      /* магнитные кнопки */
      mm.add('(hover: hover) and (pointer: fine)', () => {
        root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.6, ease: OUT })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.6, ease: OUT })
          const move = (e: PointerEvent) => {
            const r = btn.getBoundingClientRect()
            xTo((e.clientX - r.left - r.width / 2) * 0.2)
            yTo((e.clientY - r.top - r.height / 2) * 0.28)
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
