import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { Media } from '@/motion/art'
import { MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { Ritual } from './client'

/*
 * БРУ — спешелти в духе Blue Bottle и Stumptown: много белого воздуха, один синий,
 * тонкий гротеск. Фирменный приём — ритуал заваривания: воронка V60 стоит, пока
 * листаются шаги, и наполняется водой шаг за шагом; первый экран — капли в чашку.
 */

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`

/** Знак: капля в круге — синяя «бутылка» Blue Bottle, сведённая к одной форме. */
function Mark({ className = '' }: { className?: string }) {
  return (
    <svg className={`brew-mark ${className}`} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M16 7 C 12 13 10 16 10 19 a6 6 0 0 0 12 0 C 22 16 20 13 16 7 Z" fill="currentColor" />
    </svg>
  )
}


function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <header className="brew-header">
        <a href="#top" className="brew-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          <Mark />
          <span>{site.name}</span>
            </>
          )}
        </a>
        <nav className="brew-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="brew-header__side">
          {site.nav.cta.label ? (
            <a className="brew-btn brew-btn--sm" href={site.nav.cta.href}>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <footer className="brew-footer">
        <div className="brew-footer__top">
          <Mark className="brew-footer__mark" />
          <p className="brew-footer__lead" data-split="lines">
            {site.tagline}
          </p>
        </div>
        <div className="brew-footer__grid">
          {b.street ? (
            <div>
              <p className="brew-footer__k">{ui(site.lang, 'address')}</p>
              <p>{[b.street, b.city].filter(Boolean).join(', ')}</p>
            </div>
          ) : null}
          {b.hours.length ? (
            <div>
              <p className="brew-footer__k">{ui(site.lang, 'hours')}</p>
              {b.hours.map((h) => (
                <p key={h}>{humanHours(h, site.lang)}</p>
              ))}
            </div>
          ) : null}
          {b.phone ? (
            <div>
              <p className="brew-footer__k">{ui(site.lang, 'phone')}</p>
              <p>
                <a href={tel(b.phone)}>{b.phone}</a>
              </p>
            </div>
          ) : null}
          <div>
            <p className="brew-footer__k">{pick(site.lang, { ru: 'Мы в сетях', uz: 'Tarmoqlarda', en: 'Follow' })}</p>
            {b.socials.map((s) => (
              <p key={s.url}>
                <a href={s.url} target="_blank" rel="noopener me">
                  {s.name} ↗
                </a>
              </p>
            ))}
          </div>
        </div>
        <p className="brew-footer__bottom">
          <span>
            © {new Date().getFullYear()} {b.legalName || site.name}
          </span>
          <a href="#top">{ui(site.lang, 'toTop')} ↑</a>
        </p>
      </footer>
    </>
  )
}

/*
 * Пролив (отпечаток brewlab, craft.skeleton top-view-dripper): вид сверху на воронку. Синяя спираль
 * пролива рисуется от центра наружу — так бариста льёт воду; потом круг заполняется кофейной таблеткой
 * развёрткой по ходу пролива, вокруг — шкала с делениями, от неё выноски к способам заваривания, как
 * подписи на лабораторной схеме. Справа — заголовок строками.
 */
const SPIRAL = (() => {
  const n = 240, turns = 4.5
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, a = t * turns * Math.PI * 2, r = 47 * t
    return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`
  }).join(' ')
})()
const TICKS = Array.from({ length: 72 }, (_, i) => i)
const ANGLES = [-62, 62, 128, -128]

function Hero({ section: s, site }: SectionProps<'hero'>) {
  const lines = titleLines(s.title || site.name)
  return (
    <section id={s.anchor || undefined} className="s s-hero bw-hero">
      <div className="bw-stage" aria-hidden="true">
        <svg className="bw-ticks" viewBox="-50 -50 100 100">
          {TICKS.map((i) => (
            <line key={i} x1="0" y1={i % 6 ? -49 : -47.6} x2="0" y2="-50" transform={`rotate(${i * 5})`} />
          ))}
        </svg>
        <div className="bw-cup">
          {s.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.image} alt="" fetchPriority="high" decoding="async" />
          ) : (
            <Media alt="" seed={`${site.slug}-cup`} colors={palette(site)} kind="waves" className="media" />
          )}
        </div>
        <svg className="bw-spiral" viewBox="-50 -50 100 100">
          <path d={SPIRAL} pathLength={1} />
        </svg>
        <span className="bw-mark">{site.name}</span>
        {s.words.length ? (
          <ul className="bw-calls">
            {s.words.slice(0, 4).map((w, i) => (
              <li key={w} className={Math.abs(ANGLES[i]) > 90 ? 'is-left' : undefined} style={{ ['--a' as string]: `${ANGLES[i]}deg`, ['--i' as string]: i }}>
                <span className="bw-calls__line" />
                <span className="bw-calls__label">
                  <b>{String(i + 1).padStart(2, '0')}</b> {w}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="bw-text">
        {s.eyebrow ? (
          <p className="bw-eyebrow bw-in">
            <span className="brew-dot" aria-hidden="true" /> {s.eyebrow}
          </p>
        ) : null}
        <h1 className="bw-title" aria-label={s.title || site.name}>
          {lines.map((l, i) => (
            <span key={i} className="bw-title__mask" aria-hidden="true">
              <span className="bw-title__line" style={{ ['--i' as string]: i }}>
                {l}
              </span>
            </span>
          ))}
        </h1>
        {s.subtitle ? <p className="bw-sub bw-in">{s.subtitle}</p> : null}
        <div className="bw-ctas bw-in">
          {s.cta.label ? (
            <a className="brew-btn" href={s.cta.href || '#'} data-magnetic>
              {s.cta.label}
            </a>
          ) : null}
          {s.ctaSecondary.label ? (
            <a className="brew-link" href={s.ctaSecondary.href || '#'}>
              {s.ctaSecondary.label} →
            </a>
          ) : null}
        </div>
        {s.words.length ? (
          <ul className="bw-words bw-in" aria-label={pick(site.lang, { ru: 'Способы заваривания', uz: 'Damlash usullari', en: 'Brew methods' })}>
            {s.words.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}

/** Строки заголовка по словам: строка не длиннее трети заголовка, слово не рвётся. */
function titleLines(title: string): string[] {
  const words = title.split(/\s+/).filter(Boolean)
  const out: string[] = []
  let cur = ''
  const max = Math.max(8, Math.ceil(title.length / 3))
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w
    if (cur && next.length > max) {
      out.push(cur)
      cur = w
    } else cur = next
  }
  if (cur) out.push(cur)
  return out
}

function About({ section: s, site }: SectionProps<'about'>) {
  return (
    <Sec id={s.anchor} type="about" className="brew-about">
      <div className="brew-about__grid">
        <div>
          <Head label={s.label} title={s.title} />
          <p className="brew-about__text" data-reveal="up">
            {s.text}
          </p>
        </div>
        <figure className="brew-about__media" data-reveal="clip">
          <Media src={s.image} alt={s.title || site.name} seed={`${site.slug}-about`} colors={palette(site)} kind="waves" className="media" />
        </figure>
      </div>
    </Sec>
  )
}

/** Ритуал: воронка закреплена слева и наполняется, пока листаются шаги справа. */
function Process({ section: s, site }: SectionProps<'process'>) {
  return (
    <Sec id={s.anchor} type="process" className="brew-ritual-sec">
      <Head label={s.label} title={s.title} />
      <Ritual
        steps={s.items}
        stepLabel={pick(site.lang, { ru: 'Шаг', uz: 'Qadam', en: 'Step' })}
      />
    </Sec>
  )
}

/** Меню — карта рецептов: у позиции метод заваривания пилюлей и цена справа. */
function Menu({ section: s }: SectionProps<'menu'>) {
  return (
    <Sec id={s.anchor} type="menu" className="brew-menu-sec">
      <Head label={s.label} title={s.title} />
      <div className="brew-menu">
        {s.groups.map((g, i) => (
          <div key={i} className="brew-menu__group" data-reveal="up" data-delay={String(i * 0.08)}>
            <h3 className="brew-menu__gname">
              <span>{String(i + 1).padStart(2, '0')}</span> {g.name}
            </h3>
            <ul>
              {g.items.map((it, j) => (
                <li key={j} className="brew-menu__item">
                  <div className="brew-menu__row">
                    <span className="brew-menu__name">{it.name}</span>
                    <span className="brew-menu__price">{it.price}</span>
                  </div>
                  {it.text ? <p className="brew-menu__text">{it.text}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Sec>
  )
}

/** Цифры — карточка рецепта: как на весах бариста, моноширинные значения. */
function Stats({ section: s }: SectionProps<'stats'>) {
  return (
    <Sec id={s.anchor} type="stats" className="brew-recipe-sec">
      <div className="brew-recipe" data-reveal="up">
        <Head label={s.label} title={s.title} />
        <dl className="brew-recipe__grid">
          {s.items.map((it, i) => (
            <div key={i} className="brew-recipe__cell">
              <dt>{it.label}</dt>
              <dd>
                <span data-count>{it.value}</span>
                {it.suffix ? <small>{it.suffix}</small> : null}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Sec>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, about: About, process: Process, menu: Menu, stats: Stats },
}
