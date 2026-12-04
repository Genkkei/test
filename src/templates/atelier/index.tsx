import { pick } from '@/lib/i18n'
import { Logo } from '@/components/brand/Logo'
import type { Site } from '@/lib/schema'
import { Media } from '@/motion/art'
import { MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { PaperHeader, Ribbon } from './client'
import { LumiereMotion } from './motion'

/* АТЕЛЬЕ — Aesop, Le Labo, Pierre Hermé: бумага, антиква, вёрстка журнала.
   Логотип по центру, меню разведено по краям, картинки в арках, примечания на полях. */

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const half = Math.ceil(links.length / 2)
  const b = site.business
  return (
    <>
      <PaperHeader>
        <nav className="at-nav at-nav--l" aria-label={pick(site.lang, { ru: 'Разделы', uz: 'Bo‘limlar', en: 'Sections' })}>
          {links.slice(0, half).map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <a href="#top" className="at-logo" aria-label={`${site.name} — ${pick(site.lang, { ru: 'наверх', uz: 'yuqoriga', en: 'back to top' })}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          {site.name}
            </>
          )}
        </a>
        <nav className="at-nav at-nav--r" aria-label={pick(site.lang, { ru: 'Ещё разделы', uz: 'Boshqa bo‘limlar', en: 'More sections' })}>
          {links.slice(half).map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
          {site.nav.cta.label ? (
            <a className="at-nav__cta" href={site.nav.cta.href}>
              {site.nav.cta.label}
            </a>
          ) : null}
        </nav>
        <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
      </PaperHeader>
      <main id="top">{children}</main>
      <LumiereMotion />
      <footer className="at-footer">
        <p className="at-footer__mark" aria-hidden="true">
          {site.name}
        </p>
        <div className="at-footer__cols">
          <div>
            <h3>{pick(site.lang, { ru: 'Адрес', uz: 'Manzil', en: 'Address' })}</h3>
            <p>{[b.street, b.city].filter(Boolean).join(', ')}</p>
          </div>
          <div>
            <h3>{pick(site.lang, { ru: 'Часы', uz: 'Ish vaqti', en: 'Hours' })}</h3>
            {b.hours.map((h) => (
              <p key={h}>{humanHours(h, site.lang)}</p>
            ))}
          </div>
          <div>
            <h3>{pick(site.lang, { ru: 'Связь', uz: 'Aloqa', en: 'Contact' })}</h3>
            {b.phone ? <a href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>{b.phone}</a> : null}
            {b.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : null}
          </div>
          <div>
            <h3>{pick(site.lang, { ru: 'Мы в сети', uz: 'Biz tarmoqlarda', en: 'Follow us' })}</h3>
            {b.socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                {s.name}
              </a>
            ))}
          </div>
        </div>
        <p className="at-footer__legal">
          © {new Date().getFullYear()} {b.legalName || site.name} · {site.tagline}
        </p>
      </footer>
    </>
  )
}

/** Кремовый бордюр арки: точки «отсаживаются» из кондитерского мешка по контуру, одна за другой. */
function piping(step = 23) {
  const pts: { x: number; y: number; a: number }[] = []
  const R = 150
  const total = 250 + Math.PI * R + 250
  for (let d = 0; d <= total; d += step) {
    let x: number
    let y: number
    let a: number
    if (d < 250) {
      x = 0
      y = 400 - d
      a = -90
    } else if (d < 250 + Math.PI * R) {
      const t = (d - 250) / R
      x = R - R * Math.cos(t)
      y = 150 - R * Math.sin(t)
      a = -90 + (t * 180) / Math.PI
    } else {
      x = 300
      y = 150 + (d - 250 - Math.PI * R)
      a = 90
    }
    pts.push({ x: +x.toFixed(1), y: +y.toFixed(1), a: +a.toFixed(0) })
  }
  return pts
}
const PIPE = piping()

function Piping() {
  return (
    <svg className="lu-pipe" viewBox="0 0 300 400" aria-hidden="true">
      <path className="lu-pipe__line" d="M0 400 V150 A150 150 0 0 1 300 150 V400" pathLength={1} />
      {PIPE.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.a})`}>
          <g className="lu-pipe__bead" style={{ ['--i' as string]: i }}>
            <circle r="8" />
            <circle className="lu-pipe__shine" cx="-2.5" cy="-2.5" r="2.6" />
          </g>
        </g>
      ))}
    </svg>
  )
}

function Hero({ section: s, site, art }: SectionProps<'hero'>) {
  return (
    <section id={s.anchor || undefined} className="s s-hero at-hero lu-hero" data-lu-hero>
      <div className="at-hero__grid">
        <div className="at-hero__text">
          {s.eyebrow ? (
            <p className="at-eyebrow lu-in" style={{ ['--d' as string]: '.1s' }}>
              {s.eyebrow}
            </p>
          ) : null}
          <h1 className="at-hero__title lu-title" aria-label={s.title || site.name}>
            {(s.title || site.name).split(' ').map((w, i) => (
              <span key={i} className="lu-title__w" aria-hidden="true">
                <span style={{ ['--i' as string]: i }}>{w}</span>
              </span>
            ))}
          </h1>
          {s.subtitle ? (
            <p className="at-hero__sub lu-in" style={{ ['--d' as string]: '1s' }}>
              {s.subtitle}
            </p>
          ) : null}
          <div className="at-hero__ctas lu-in" style={{ ['--d' as string]: '1.15s' }}>
            {s.cta.label ? (
              <a className="btn btn--primary" href={s.cta.href || '#'}>
                {s.cta.label}
              </a>
            ) : null}
            {s.ctaSecondary.label ? (
              <a className="at-link" href={s.ctaSecondary.href || '#'}>
                {s.ctaSecondary.label}
              </a>
            ) : null}
          </div>
        </div>
        <div className="lu-arch-wrap">
          <figure className="at-hero__arch lu-arch">
            <Media src={s.image} alt={s.title || site.name} seed={`${site.slug}-hero`} colors={palette(site)} kind={art} className="media" />
          </figure>
          <Piping />
        </div>
        {s.words.length ? (
          <aside className="at-hero__note lu-in" style={{ ['--d' as string]: '2.2s' }}>
            <span>{pick(site.lang, { ru: 'Сегодня в витрине', uz: 'Bugun vitrinada', en: 'On the counter today' })}</span>
            {s.words.map((w) => (
              <i key={w}>{w}</i>
            ))}
          </aside>
        ) : null}
      </div>
    </section>
  )
}

function About({ section: s, site, art }: SectionProps<'about'>) {
  const [first, ...rest] = s.text.split(/\n+/)
  return (
    <Sec id={s.anchor} type="about" className="at-about">
      <div className="at-about__grid">
        <aside className="at-margin">
          <span className="s__label">{s.label}</span>
          <span>№ 01</span>
        </aside>
        <div>
          <h2 className="at-about__title" data-lu-lines>
            {s.title}
          </h2>
          <div className="at-about__cols" data-lu-fade>
            <p className="at-dropcap">{first}</p>
            {rest.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
        <figure className="at-about__arch lu-arch" data-lu-arch>
          <div className="at-about__inner">
            <Media src={s.image} alt={s.title || site.name} seed={`${site.slug}-about`} colors={palette(site)} kind={art} className="media" />
          </div>
        </figure>
      </div>
    </Sec>
  )
}

function Menu({ section: s }: SectionProps<'menu'>) {
  return (
    <Sec id={s.anchor} type="menu" className="at-menu">
      <Head label={s.label} title={s.title} center />
      <div className="at-menu__groups">
        {s.groups.map((g, i) => (
          <div key={i} className="at-menu__group" data-lu-group>
            <h3 className="at-menu__gname">
              <span>{['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][i] ?? i + 1}</span>
              {g.name}
            </h3>
            <ul>
              {g.items.map((it, j) => (
                <li key={j} className="at-menu__item">
                  <div className="s-menu__row">
                    <span className="s-menu__name">{it.name}</span>
                    <span className="s-menu__dots" aria-hidden="true" />
                    <span className="s-menu__price">{it.price}</span>
                  </div>
                  {it.text ? <p className="s-menu__text">{it.text}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Sec>
  )
}

function Gallery({ section: s, site, art }: SectionProps<'gallery'>) {
  return (
    <section id={s.anchor || undefined} className="s s-gallery at-gallery">
      <div className="s__inner">
        <Head label={s.label} title={s.title} />
      </div>
      <Ribbon>
        {s.items.map((it, i) => (
          <figure key={i} className="at-ribbon__item">
            <div className="at-ribbon__arch lu-arch">
              <Media src={it.image} alt={it.caption || `${site.name} — ${i + 1}`} seed={`${site.slug}-g${i}`} colors={palette(site)} kind={art} className="media" />
            </div>
            {it.caption ? (
              <figcaption>
                <span>{String(i + 1).padStart(2, '0')}</span> {it.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </Ribbon>
    </section>
  )
}

function Testimonials({ section: s }: SectionProps<'testimonials'>) {
  return (
    <Sec id={s.anchor} type="testimonials" className="at-testi">
      <Head label={s.label} title={s.title} center />
      <div className="at-testi__list">
        {s.items.map((it, i) => (
          <figure key={i} className="at-testi__item lu-card" data-lu-card>
            <blockquote>«{it.quote}»</blockquote>
            <figcaption>
              — {it.author}
              {it.role ? <span>, {it.role}</span> : null}
            </figcaption>
          </figure>
        ))}
      </div>
    </Sec>
  )
}

const kT = (lang: string, ru: string, uz: string, en: string) => pick(lang, { ru, uz, en })

/** Заказ торта — ярусы: каждый шаг ставится сверху на предыдущий, как ярус на торт. */
function Process({ section: s, site }: SectionProps<'process'>) {
  const n = s.items.length
  return (
    <Sec id={s.anchor} type="process" className="lu-tiers-sec">
      <Head label={s.label} title={s.title} center />
      <ol className="lu-tiers" data-lu-tiers>
        {[...s.items].reverse().map((it, k) => {
          const i = n - 1 - k
          return (
            <li key={i} className="lu-tier" style={{ ['--w' as string]: `${58 + i * (42 / Math.max(1, n - 1))}%` }} data-lu-tier>
              <span className="lu-tier__no">{kT(site.lang, 'ярус', 'qavat', 'tier')} {i + 1}</span>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
            </li>
          )
        })}
      </ol>
    </Sec>
  )
}

function Faq({ section: s }: SectionProps<'faq'>) {
  return (
    <Sec id={s.anchor} type="faq" className="lu-faq">
      <Head label={s.label} title={s.title} center />
      <div className="lu-faq__list">
        {s.items.map((it, i) => (
          <details key={i} className="lu-faq__item" data-lu-faq>
            <summary>
              <span>{it.q}</span>
              <i aria-hidden="true" />
            </summary>
            <div className="lu-faq__a">
              <p>{it.a}</p>
            </div>
          </details>
        ))}
      </div>
    </Sec>
  )
}

/** Связь — коробка для торта: лента завязывается бантом, на крышке — приглашение. */
function Contact({ section: s }: SectionProps<'contact'>) {
  return (
    <section id={s.anchor || undefined} className="s s-contact lu-box-sec" data-lu-box>
      <div className="lu-box">
        <span className="lu-box__ribbon lu-box__ribbon--v" aria-hidden="true" />
        <span className="lu-box__ribbon lu-box__ribbon--h" aria-hidden="true" />
        <svg className="lu-box__bow" viewBox="0 0 120 60" aria-hidden="true">
          <path d="M60 30 C40 6 10 8 14 28 C18 46 44 40 60 30 C76 40 102 46 106 28 C110 8 80 6 60 30 Z" pathLength={1} />
          <path d="M60 30 L44 58 M60 30 L76 58" pathLength={1} />
        </svg>
        <div className="lu-box__lid">
          <p className="s__label">{s.label}</p>
          <h2 className="lu-box__title">{s.title}</h2>
          {s.text ? <p className="lu-box__text">{s.text}</p> : null}
          {s.cta.label ? (
            <a className="btn btn--primary" href={s.cta.href || '#'}>
              {s.cta.label}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, about: About, menu: Menu, gallery: Gallery, testimonials: Testimonials, process: Process, faq: Faq, contact: Contact },
}
