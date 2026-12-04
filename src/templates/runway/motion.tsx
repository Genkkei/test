'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

/*
 * Хореография kiyim (REMAKE.md: у каждого раздела своё движение). Тон — мода, смелая композиция: резкие
 * ровные входы expo.out, «ткань» — раскрытие сверху вниз (clip-path), скраб — linear.
 * Вход первого экрана — CSS (style.css, ky*), здесь — прокрутка.
 *   первый экран — снимок уходит вверх медленнее страницы, номер коллекции едет навстречу, бирка тянется;
 *   бегущие строки — скорость и наклон от прокрутки;
 *   коллекция    — вещи «спадают» сверху вниз, как ткань с вешалки, снимок внутри чуть отстаёт;
 *   о бренде     — снимок раскрывается сгибом, выкройка прочерчивается по контуру, затем припуск пунктиром;
 *   лукбук       — кадры кренятся от скорости ленты;
 *   цифры        — сантиметровая лента едет за прокруткой, числа набираются;
 *   отзывы       — слова проступают за прокруткой;
 *   вопросы      — ответ раскрывается по высоте;
 *   шоурум       — шторка примерочной расходится складками за прокруткой.
 */
gsap.registerPlugin(ScrollTrigger, SplitText)

const OUT = 'expo.out'

export function KiyimMotion() {
  useEffect(() => {
    const root = document.querySelector('.tpl-runway')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cleanups: (() => void)[] = []
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      /* первый экран */
      const hero = root.querySelector('[data-ky-hero]')
      if (hero) {
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
          .to(hero.querySelector('.ky-hero__photo img'), { yPercent: 12, scale: 1.08, ease: 'none' }, 0)
          .to(hero.querySelector('.ky-hero__col'), { yPercent: -30, ease: 'none' }, 0)
          .to(hero.querySelector('.ky-tag'), { y: 120, rotate: 8, ease: 'none' }, 0)
      }

      /* бегущие строки: скорость и наклон от прокрутки */
      const mq = root.querySelectorAll<HTMLElement>('.rw-marquee .marquee')
      if (mq.length) {
        const skew = gsap.quickTo(mq, 'skewX', { duration: 0.5, ease: 'power3.out' })
        ScrollTrigger.create({
          trigger: mq[0],
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (st) => skew(gsap.utils.clamp(-8, 8, st.getVelocity() / -300)),
          onLeave: () => skew(0),
          onLeaveBack: () => skew(0),
        })
      }

      /* коллекция: ткань спадает */
      root.querySelectorAll<HTMLElement>('[data-ky-item]').forEach((it, i) => {
        const media = it.querySelector('.rw-item__media')
        const img = it.querySelector('.rw-item__media img')
        gsap.set(media, { clipPath: 'inset(0 0 100% 0)' })
        ScrollTrigger.create({
          trigger: it,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            gsap.to(media, { clipPath: 'inset(0 0 0% 0)', duration: 1.2, delay: (i % 4) * 0.08, ease: OUT })
            if (img) gsap.fromTo(img, { scale: 1.25, yPercent: -8 }, { scale: 1, yPercent: 0, duration: 1.6, delay: (i % 4) * 0.08, ease: OUT })
          },
        })
      })

      /* о бренде: сгиб снимка и выкройка */
      const fold = root.querySelector<HTMLElement>('[data-ky-fold]')
      if (fold) {
        gsap.fromTo(fold, { clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)' }, { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', ease: 'none', scrollTrigger: { trigger: fold, start: 'top 85%', end: 'center 50%', scrub: 0.6 } })
      }
      const pat = root.querySelector('[data-ky-pattern]')
      if (pat) {
        const cut = pat.querySelectorAll('.ky-pattern__cut')
        const seam = pat.querySelectorAll('.ky-pattern__seam')
        const txt = pat.querySelectorAll('text, .ky-pattern__grain')
        gsap.set(cut, { strokeDashoffset: 1 })
        gsap.set(seam, { autoAlpha: 0 })
        gsap.set(txt, { autoAlpha: 0 })
        gsap.timeline({ scrollTrigger: { trigger: pat, start: 'top 80%', end: 'bottom 60%', scrub: 0.8 } })
          .to(cut, { strokeDashoffset: 0, stagger: 0.15, ease: 'none' })
          .to(seam, { autoAlpha: 1, stagger: 0.08, ease: 'none' })
          .to(txt, { autoAlpha: 1, stagger: 0.05, ease: 'none' })
      }

      /* слова проступают */
      root.querySelectorAll<HTMLElement>('[data-ky-ink]').forEach((el) => {
        const sp = SplitText.create(el, { type: 'words' })
        gsap.set(sp.words, { opacity: 0.14 })
        gsap.to(sp.words, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 55%', scrub: true } })
        cleanups.push(() => sp.revert())
      })

      /* лукбук: крен кадров от скорости */
      mm.add('(min-width: 861px)', () => {
        const look = root.querySelector('.rw-look')
        const frames = root.querySelectorAll<HTMLElement>('.rw-frame')
        if (!look || !frames.length) return
        const tilt = gsap.quickTo(frames, 'skewX', { duration: 0.6, ease: 'power3.out' })
        ScrollTrigger.create({
          trigger: look,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (st) => tilt(gsap.utils.clamp(-6, 6, st.getVelocity() / -400)),
          onLeave: () => tilt(0),
          onLeaveBack: () => tilt(0),
        })
      })

      /* цифры: лента и счётчики */
      const tape = root.querySelector('[data-ky-tape]')
      if (tape) gsap.fromTo(tape, { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: tape, start: 'top bottom', end: 'bottom top', scrub: true } })
      root.querySelectorAll<HTMLElement>('[data-ky-care]').forEach((row, i) => {
        const b = row.querySelector<HTMLElement>('[data-ky-count]')
        const n = Number(b?.dataset.kyCount)
        gsap.set(row, { autoAlpha: 0, x: -30 })
        ScrollTrigger.create({
          trigger: row,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            gsap.to(row, { autoAlpha: 1, x: 0, duration: 0.9, delay: i * 0.08, ease: OUT })
            if (b && Number.isFinite(n) && n > 0) {
              const o = { v: 0 }
              gsap.to(o, { v: n, duration: 1, delay: i * 0.08, ease: 'power2.out', onUpdate: () => (b.textContent = String(Math.round(o.v))) })
            }
          },
        })
      })

      /* отзывы */
      root.querySelectorAll<HTMLElement>('[data-ky-note]').forEach((n, i) => {
        gsap.from(n, { yPercent: 18, autoAlpha: 0, duration: 1.1, delay: (i % 3) * 0.1, ease: OUT, scrollTrigger: { trigger: n, start: 'top 88%', once: true } })
      })

      /* вопросы */
      root.querySelectorAll<HTMLDetailsElement>('[data-ky-faq]').forEach((d) => {
        const sum = d.querySelector('summary')
        const a = d.querySelector<HTMLElement>('.ky-faq__a')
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

      /* шоурум: шторка */
      const fit = root.querySelector('[data-ky-fit]')
      if (fit) {
        gsap.timeline({ scrollTrigger: { trigger: fit, start: 'top 75%', end: 'center 45%', scrub: 0.6 } })
          .fromTo(fit.querySelector('.ky-curtain--l'), { xPercent: 0, scaleX: 1 }, { xPercent: -78, scaleX: 0.4, ease: 'none' }, 0)
          .fromTo(fit.querySelector('.ky-curtain--r'), { xPercent: 0, scaleX: 1 }, { xPercent: 78, scaleX: 0.4, ease: 'none' }, 0)
          .from(fit.querySelector('.ky-fit__room'), { scale: 0.94, autoAlpha: 0.3, ease: 'none' }, 0)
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
