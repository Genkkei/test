'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

/*
 * Хореография kadr по разделам (REMAKE.md: у каждого раздела своё движение). Один язык: кривая
 * «затвора» expo.out для входа, linear только для прокрутки-скраба. Без JS и при reduce-motion
 * всё видно сразу — прячет и двигает только этот модуль.
 *   первый экран  — кадр при прокрутке уменьшается в отпечаток с полями, видоискатель гаснет;
 *   плёнка-лента  — бежит постоянно, скорость и направление следуют за прокруткой;
 *   о студии      — негатив проявляется в позитив за прокруткой, таймер проявки идёт, слова проступают;
 *   контактный лист — кадры проявляются по одному (из негатива), карандаш обводит выбранный;
 *   плёнка        — раздел закреплён, лента едет вбок, кадры внутри окон чуть отстают (глубина);
 *   отпечатки     — верёвка натягивается, отпечатки падают и качаются на прищепках;
 *   экспозиция    — красная линия идёт за прокруткой, шаги загораются;
 *   субтитры      — кадр наезжает, слова отзыва появляются, как субтитры, по одному;
 *   вопросы       — ответ раскрывается по высоте;
 *   бронь         — заголовок по буквам, рамка автофокуса ищет кнопку и фиксируется.
 */
gsap.registerPlugin(ScrollTrigger, SplitText)

const EASE = 'expo.out'

export function KadrMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-darkroom')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      /* первый экран → отпечаток */
      const hero = root.querySelector('.kd-hero')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.kd-shot'), { scale: 0.86, clipPath: 'inset(6% 8% 10% 8%)', ease: 'none' }, 0)
          .to(hero.querySelector('.kd-finder'), { autoAlpha: 0, ease: 'none' }, 0)
          .to(hero.querySelector('.kd-in'), { yPercent: -18, autoAlpha: 0, ease: 'none' }, 0)
      }

      /* лента краевой маркировки */
      const edge = root.querySelector<HTMLElement>('[data-kd-edge]')
      if (edge) {
        const loop = gsap.to(edge, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 })
        let dir = 1
        ScrollTrigger.create({
          trigger: edge,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (st) => {
            const v = st.getVelocity()
            dir = v < 0 ? -1 : 1
            gsap.to(loop, { timeScale: dir * (1 + Math.min(6, Math.abs(v) / 400)), duration: 0.3, overwrite: true })
            gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.3, overwrite: false })
          },
        })
      }

      /* о студии: проявка */
      const dev = root.querySelector('[data-kd-dev]')
      if (dev) {
        const img = dev.querySelector('.kd-dev__img')
        const time = dev.querySelector<HTMLElement>('[data-kd-dev-time]')
        const st = { t: 0 }
        gsap.timeline({ scrollTrigger: { trigger: dev, start: 'top 75%', end: 'bottom 70%', scrub: 0.6 } })
          .fromTo(img, { filter: 'invert(1) sepia(.9) saturate(2.4) hue-rotate(-30deg) brightness(.75)' }, { filter: 'invert(0) sepia(0) saturate(1) hue-rotate(0deg) brightness(1)', ease: 'none' }, 0)
          .to(st, { t: 90, ease: 'none', onUpdate: () => { if (time) time.textContent = `${Math.floor(st.t / 60)}:${String(Math.floor(st.t % 60)).padStart(2, '0')}` } }, 0)
        const words = dev.querySelector('[data-kd-words]')
        if (words) {
          const split = SplitText.create(words, { type: 'words' })
          gsap.fromTo(split.words, { opacity: 0.12 }, { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: words, start: 'top 80%', end: 'bottom 45%', scrub: true } })
          cleanups.push(() => split.revert())
        }
      }

      /* контактный лист */
      const sheet = root.querySelector('[data-kd-sheet]')
      if (sheet) {
        const frames = sheet.querySelectorAll('.kd-sheet__frame .media')
        gsap.set(frames, { filter: 'invert(1) grayscale(1) brightness(1.6)', opacity: 0.25 })
        ScrollTrigger.create({
          trigger: sheet.querySelector('.kd-sheet__grid'),
          start: 'top 78%',
          once: true,
          onEnter: () => {
            gsap.to(frames, { filter: 'invert(0) grayscale(1) brightness(1)', opacity: 1, duration: 1.4, ease: 'power2.out', stagger: { each: 0.14, from: 'start' } })
            gsap.fromTo(sheet.querySelectorAll('.kd-sheet__cap'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: EASE, stagger: 0.14, delay: 0.3 })
            const mark = sheet.querySelector('.is-picked .kd-sheet__mark path')
            if (mark) gsap.fromTo(mark, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut', delay: 1.1 })
          },
        })
      }

      /* плёнка: закреплённая горизонтальная лента — только где есть мышь и широкий экран */
      mm.add('(min-width: 900px) and (hover: hover)', () => {
        const film = root.querySelector<HTMLElement>('[data-kd-film]')
        const track = root.querySelector<HTMLElement>('[data-kd-film-track]')
        if (!film || !track) return
        film.classList.add('is-pinned')
        const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 80)
        const tl = gsap.timeline({
          scrollTrigger: { trigger: film, start: 'top top', end: () => '+=' + dist(), pin: film.querySelector('.kd-film__pin'), scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
        })
        tl.to(track, { x: () => -dist(), ease: 'none' }, 0)
        track.querySelectorAll<HTMLElement>('.kd-film__img .media').forEach((m) => tl.fromTo(m, { xPercent: -8 }, { xPercent: 8, ease: 'none' }, 0))
        return () => film.classList.remove('is-pinned')
      })

      /* отпечатки на верёвке */
      const line = root.querySelector('[data-kd-line]')
      if (line) {
        const rope = line.querySelector('.kd-line__rope path')
        const prints = line.querySelectorAll<HTMLElement>('.kd-print')
        gsap.set(prints, { yPercent: -40, autoAlpha: 0, rotation: () => gsap.utils.random(-9, 9) })
        ScrollTrigger.create({
          trigger: line.querySelector('.kd-line__rope'),
          start: 'top 75%',
          once: true,
          onEnter: () => {
            if (rope) gsap.fromTo(rope, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' })
            gsap.to(prints, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'power2.in', stagger: 0.16, delay: 0.5 })
            gsap.to(prints, { rotation: 0, duration: 2.2, ease: 'elastic.out(1, 0.25)', stagger: 0.16, delay: 0.95 })
          },
        })
        prints.forEach((p) => {
          const swing = () => gsap.fromTo(p, { rotation: gsap.utils.random([-4, 4]) }, { rotation: 0, duration: 1.6, ease: 'elastic.out(1, 0.3)', overwrite: 'auto' })
          p.addEventListener('pointerenter', swing)
          cleanups.push(() => p.removeEventListener('pointerenter', swing))
        })
      }

      /* шкала экспозиции */
      const steps = root.querySelector('[data-kd-steps]')
      if (steps) {
        const fill = steps.querySelector('[data-kd-steps-fill]')
        const items = steps.querySelectorAll<HTMLElement>('[data-kd-step]')
        gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: steps.querySelector('.kd-steps__scale'), start: 'top 70%', end: 'bottom 55%', scrub: 0.4 } })
        items.forEach((it) => {
          gsap.fromTo(it, { autoAlpha: 0.25, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: EASE, scrollTrigger: { trigger: it, start: 'top 72%', toggleActions: 'play none none reverse', onEnter: () => it.classList.add('is-on'), onLeaveBack: () => it.classList.remove('is-on') } })
        })
      }

      /* субтитры на кадрах */
      root.querySelectorAll<HTMLElement>('[data-kd-still]').forEach((still) => {
        const sub = still.querySelector('[data-kd-sub]')
        gsap.fromTo(still.querySelector('.kd-still__img .media'), { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: still, start: 'top bottom', end: 'bottom top', scrub: true } })
        if (sub) {
          const split = SplitText.create(sub, { type: 'words' })
          gsap.set(split.words, { autoAlpha: 0 })
          ScrollTrigger.create({ trigger: still, start: 'top 55%', once: true, onEnter: () => gsap.to(split.words, { autoAlpha: 1, duration: 0.05, stagger: 0.09, ease: 'none' }) })
          cleanups.push(() => split.revert())
        }
      })

      /* вопросы: плавное раскрытие */
      root.querySelectorAll<HTMLDetailsElement>('[data-kd-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const body = d.querySelector<HTMLElement>('.kd-faq__a')
        if (!sum || !body) return
        const onClick = (e: Event) => {
          e.preventDefault()
          if (d.open) {
            gsap.to(body, { height: 0, autoAlpha: 0, duration: 0.35, ease: 'power2.in', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'all' }) } })
          } else {
            d.open = true
            gsap.fromTo(body, { height: 0, autoAlpha: 0 }, { height: 'auto', autoAlpha: 1, duration: 0.55, ease: EASE, onComplete: () => gsap.set(body, { clearProps: 'all' }) })
          }
        }
        sum.addEventListener('click', onClick)
        cleanups.push(() => sum.removeEventListener('click', onClick))
      })

      /* бронь */
      const book = root.querySelector('[data-kd-book]')
      if (book) {
        const title = book.querySelector('[data-kd-book-title]')
        const box = book.querySelector('.kd-book__af-box')
        let split: SplitText | null = null
        if (title) {
          split = SplitText.create(title, { type: 'chars,words', mask: 'words' })
          gsap.set(split.chars, { yPercent: 120 })
          cleanups.push(() => split?.revert())
        }
        ScrollTrigger.create({
          trigger: book,
          start: 'top 65%',
          once: true,
          onEnter: () => {
            if (split) gsap.to(split.chars, { yPercent: 0, duration: 1.1, ease: EASE, stagger: 0.025 })
            if (box)
              gsap.timeline({ delay: 0.6 })
                .fromTo(box, { autoAlpha: 0, scale: 1.8, x: -40, y: -26 }, { autoAlpha: 1, scale: 1.3, x: 22, y: 10, duration: 0.45, ease: 'power2.inOut' })
                .to(box, { scale: 1.12, x: -8, y: -4, duration: 0.35, ease: 'power2.inOut' })
                .to(box, { scale: 1, x: 0, y: 0, duration: 0.3, ease: 'power3.out' })
                .add(() => box.classList.add('is-locked'))
          },
        })
      }
    }, root)
    return () => {
      cleanups.forEach((f) => f())
      ctx.revert()
    }
  }, [])
  return null
}
