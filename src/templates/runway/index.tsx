import type React from 'react'
import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { Media } from '@/motion/art'
import { Marquee, MobileMenu } from '@/motion/widgets'
import { Shell as Sec, humanHours } from '@/components/sections'
import { pick, ui } from '@/lib/i18n'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { Lookbook, ShowroomTime, Stretch } from './client'
import { KiyimMotion } from './motion'

const n3 = (i: number) => String(i + 1).padStart(3, '0')

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <header className="rw-header">
        <a href="#top" className="rw-cell rw-logo" aria-label={`${site.name} — ${pick(site.lang, { ru: 'наверх', uz: 'yuqoriga', en: 'back to top' })}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          {site.name}
            </>
          )}
        </a>
        <nav className="rw-cell rw-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <p className="rw-cell rw-time">
          {b.city || pick(site.lang, { ru: 'Ташкент', uz: 'Toshkent', en: 'Tashkent' })} <ShowroomTime />
        </p>
        <div className="rw-cell rw-header__side">
          {site.nav.cta.label ? (
            <a href={site.nav.cta.href} className="rw-header__cta">
              {site.nav.cta.label} <span>(→)</span>
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <KiyimMotion />
      <footer className="rw-footer">
        <div className="rw-footer__cols">
          <div>
            <p className="rw-k">{pick(site.lang, { ru: 'Шоурум', uz: 'Shourum', en: 'Showroom' })}</p>
            <p>{[b.street, b.city].filter(Boolean).join(', ')}</p>
            <p>{b.hours.map((h) => humanHours(h, site.lang)).join(' · ')}</p>
          </div>
          <div>
            <p className="rw-k">{pick(site.lang, { ru: 'Связь', uz: 'Aloqa', en: 'Contact' })}</p>
            {b.phone ? <a href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>{b.phone}</a> : null}
            {b.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : null}
          </div>
          <div>
            <p className="rw-k">{pick(site.lang, { ru: 'Следите', uz: 'Kuzatib boring', en: 'Follow' })}</p>
            {b.socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                {s.name}
              </a>
            ))}
          </div>
          <div>
            <p className="rw-k">{ui(site.lang, 'sections')}</p>
            {links.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </div>
        </div>
        <p className="rw-footer__word" aria-hidden="true" style={{ ['--n' as string]: Math.max(...site.name.split(' ').map((w) => w.length)) } as React.CSSProperties}>
          {site.name}
        </p>
        <div className="rw-footer__legal">
          <span>© {new Date().getFullYear()} {b.legalName || site.name}</span>
          <span>{site.tagline}</span>
          <a href="#top">{ui(site.lang, 'toTop')}</a>
        </div>
      </footer>
    </>
  )
}

const T = (lang: string, ru: string, uz: string, en: string) => pick(lang, { ru, uz, en })

/*
 * Первый экран — бирка (отпечаток kiyim): снимок разворачивается сверху вниз, как отрез ткани со стола,
 * на нить опускается бирка с номером экземпляра и качается; справа — номер коллекции во всю высоту и заголовок.
 * Вход — CSS с первой отрисовки, прокрутка — GSAP (motion.tsx).
 */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  const col = (s.eyebrow.match(/\d{2}/) || ['04'])[0]
  return (
    <section id={s.anchor || undefined} className="s s-hero ky-hero" data-ky-hero>
      <figure className="ky-hero__photo">
        {s.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.image} alt={s.title || site.name} fetchPriority="high" decoding="async" />
        ) : null}
      </figure>
      <div className="ky-tag" aria-hidden="true">
        <i className="ky-tag__string" />
        <div className="ky-tag__card">
          <i className="ky-tag__hole" />
          <b>{site.name}</b>
          <span>{T(site.lang, 'Коллекция', 'Kolleksiya', 'Collection')} {col}</span>
          <span className="ky-tag__no">№ 017 / 060</span>
          <span className="ky-tag__bar" />
        </div>
      </div>
      <div className="ky-hero__side">
        <p className="ky-hero__col" aria-hidden="true">
          {col}
        </p>
        <div className="ky-hero__text">
          {s.eyebrow ? <p className="ky-eyebrow ky-in">{s.eyebrow}</p> : null}
          <h1 className="ky-title" aria-label={s.title || site.name}>
            {(s.title || site.name).split(' ').map((w, i) => (
              <span key={i} className="ky-title__mask" aria-hidden="true">
                <span style={{ ['--i' as string]: i }}>{w}</span>
              </span>
            ))}
          </h1>
          {s.subtitle ? <p className="ky-sub ky-in">{s.subtitle}</p> : null}
          <div className="rw-hero__ctas ky-in">
            {s.cta.label ? (
              <a className="rw-btn" href={s.cta.href || '#'} data-magnetic>
                {s.cta.label}
              </a>
            ) : null}
            {s.ctaSecondary.label ? (
              <a className="rw-link" href={s.ctaSecondary.href || '#'}>
                {s.ctaSecondary.label}
              </a>
            ) : null}
          </div>
        </div>
      </div>
      <Stretch>
        <p className="rw-hero__word" aria-hidden="true">
          {site.name}
        </p>
      </Stretch>
    </section>
  )
}

function Works({ section: s, site, art }: SectionProps<'works'>) {
  return (
    <Sec id={s.anchor} type="works" className="rw-works">
      <div className="rw-head">
        <p className="s__label">{s.label}</p>
        <h2 className="s__title" data-split="lines">
          {s.title}
        </h2>
        <p className="rw-head__count">({String(s.items.length).padStart(2, '0')})</p>
      </div>
      <div className="rw-grid">
        {s.items.map((it, i) => {
          const body = (
            <>
              <figure className="rw-item__media">
                <Media src={it.image} alt={it.title} seed={`${site.slug}-w${i}`} colors={palette(site)} kind={art} className="media rw-item__a" />
                <span className="rw-item__num">{n3(i)}</span>
              </figure>
              <div className="rw-item__cap">
                <h3>{it.title}</h3>
                <p>{it.category}</p>
                {it.year ? <p className="rw-item__price">{it.year}</p> : null}
              </div>
              {it.text ? <p className="rw-item__text">{it.text}</p> : null}
            </>
          )
          return it.href ? (
            <a key={i} href={it.href} className="rw-item" data-ky-item>
              {body}
            </a>
          ) : (
            <article key={i} className="rw-item" data-ky-item>
              {body}
            </article>
          )
        })}
      </div>
    </Sec>
  )
}

function Gallery({ section: s, site, art }: SectionProps<'gallery'>) {
  return (
    <section id={s.anchor || undefined} className="s s-gallery rw-gallery">
      <div className="s__inner rw-head">
        <p className="s__label">{s.label}</p>
        <h2 className="s__title" data-split="lines">
          {s.title}
        </h2>
        <p className="rw-head__count">(→)</p>
      </div>
      <Lookbook count={s.items.length}>
        {s.items.map((it, i) => (
          <figure key={i} className="rw-frame">
            <Media src={it.image} alt={it.caption || `${site.name} — ${pick(site.lang, { ru: 'образ', uz: 'obraz', en: 'look' })} ${i + 1}`} seed={`${site.slug}-g${i}`} colors={palette(site)} kind={art} className="media" />
            <figcaption>
              <span>{pick(site.lang, { ru: 'Образ', uz: 'Obraz', en: 'Look' })} {n3(i)}</span>
              {it.caption}
            </figcaption>
          </figure>
        ))}
      </Lookbook>
    </section>
  )
}

function MarqueeSec({ section: s, site }: SectionProps<'marquee'>) {
  return (
    <section className="s s-marquee rw-marquee" aria-label={s.title || ui(site.lang, 'keywords')}>
      <Marquee items={s.items} speed={30} sep="/" />
      <Marquee items={[...s.items].reverse()} speed={38} sep="/" className="marquee rw-marquee__rev" />
    </section>
  )
}

/* Выкройка: детали лекала прорисовываются по контуру, припуск на шов — пунктиром, надсечки ставятся последними. */
const PATTERN = [
  'M40 30 L190 30 L215 70 L215 300 L40 300 Z',
  'M250 30 L400 30 L400 300 L225 300 L225 70 Z',
  'M60 330 L200 330 L230 470 L30 470 Z',
  'M260 330 L380 330 L410 470 L230 470 Z',
]

function About({ section: s, site, art }: SectionProps<'about'>) {
  return (
    <Sec id={s.anchor} type="about" className="rw-about ky-about">
      <p className="s__label">{s.label}</p>
      <div className="ky-about__grid">
        <figure className="ky-about__media" data-ky-fold>
          <Media src={s.image} alt={s.title || site.name} seed={`${site.slug}-about`} colors={palette(site)} kind={art} className="media" />
        </figure>
        <div className="ky-about__body">
          <h2 className="rw-about__title" data-split="lines">
            {s.title}
          </h2>
          <p className="ky-about__text" data-ky-ink>
            {s.text}
          </p>
          <svg className="ky-pattern" viewBox="0 0 440 500" aria-hidden="true" data-ky-pattern>
            {PATTERN.map((d, i) => (
              <g key={i}>
                <path className="ky-pattern__seam" d={d} pathLength={1} />
                <path className="ky-pattern__cut" d={d} pathLength={1} />
              </g>
            ))}
            <text x="128" y="170">{T(site.lang, 'ПОЛОЧКА', 'OLD BO‘LAK', 'FRONT')} ×2</text>
            <text x="300" y="170">{T(site.lang, 'СПИНКА', 'ORQA', 'BACK')} ×1</text>
            <text x="90" y="410">{T(site.lang, 'РУКАВ', 'YENG', 'SLEEVE')} ×2</text>
            <text x="290" y="410">{T(site.lang, 'МАНЖЕТА', 'MANJET', 'CUFF')} ×2</text>
            <path className="ky-pattern__grain" d="M128 190 L128 270 M122 200 L128 190 L134 200 M122 260 L128 270 L134 260" />
          </svg>
        </div>
      </div>
    </Sec>
  )
}

/* Цифры — бирка по уходу: строки как на вшитом ярлыке, число набирается, сантиметровая лента прокручивается. */
function Stats({ section: s }: SectionProps<'stats'>) {
  return (
    <Sec id={s.anchor} type="stats" className="ky-stats">
      <div className="rw-head">
        <p className="s__label">{s.label}</p>
        <h2 className="s__title" data-split="lines">
          {s.title}
        </h2>
      </div>
      <div className="ky-tape" aria-hidden="true">
        <i data-ky-tape />
      </div>
      <dl className="ky-care">
        {s.items.map((it, i) => (
          <div key={i} className="ky-care__row" data-ky-care>
            <dt>
              <b data-ky-count={it.value}>{it.value}</b>
              {it.suffix ? <small>{it.suffix}</small> : null}
            </dt>
            <dd>{it.label}</dd>
          </div>
        ))}
      </dl>
    </Sec>
  )
}

/* Отзывы — записки из примерочной: крупная цитата, слова проступают, подпись — кто носит. */
function Testimonials({ section: s }: SectionProps<'testimonials'>) {
  return (
    <Sec id={s.anchor} type="testimonials" className="ky-notes">
      <div className="rw-head">
        <p className="s__label">{s.label}</p>
        <h2 className="s__title" data-split="lines">
          {s.title}
        </h2>
        <p className="rw-head__count">({String(s.items.length).padStart(2, '0')})</p>
      </div>
      <div className="ky-notes__list">
        {s.items.map((it, i) => (
          <figure key={i} className="ky-note" data-ky-note>
            <span className="ky-note__no">{n3(i)}</span>
            <blockquote data-ky-ink>{it.quote}</blockquote>
            <figcaption>{it.author}</figcaption>
          </figure>
        ))}
      </div>
    </Sec>
  )
}

/* Вопросы — состав на ярлыке: строки-вопросы, ответ раскрывается по высоте. */
function Faq({ section: s }: SectionProps<'faq'>) {
  return (
    <Sec id={s.anchor} type="faq" className="ky-faq">
      <div className="rw-head">
        <p className="s__label">{s.label}</p>
        <h2 className="s__title" data-split="lines">
          {s.title}
        </h2>
      </div>
      <div className="ky-faq__list">
        {s.items.map((it, i) => (
          <details key={i} className="ky-faq__item" data-ky-faq>
            <summary>
              <span className="ky-faq__no">{n3(i)}</span>
              <span className="ky-faq__q">{it.q}</span>
              <i aria-hidden="true" />
            </summary>
            <div className="ky-faq__a">
              <p>{it.a}</p>
            </div>
          </details>
        ))}
      </div>
    </Sec>
  )
}

/* Шоурум — шторка примерочной: складки расходятся за прокруткой и открывают приглашение. */
function Contact({ section: s, site }: SectionProps<'contact'>) {
  const b = site.business
  return (
    <section id={s.anchor || undefined} className="s s-contact ky-fit" data-ky-fit>
      <div className="ky-fit__room">
        <p className="s__label">{s.label}</p>
        <h2 className="ky-fit__title">{s.title}</h2>
        {s.text ? <p className="ky-fit__text">{s.text}</p> : null}
        <div className="rw-hero__ctas">
          {s.cta.label ? (
            <a className="rw-btn ky-btn-light" href={s.cta.href || (b.phone ? `tel:${b.phone.replace(/[^\d+]/g, '')}` : '#')} data-magnetic>
              {s.cta.label}
            </a>
          ) : null}
          {b.phone ? (
            <a className="rw-link" href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>
              {b.phone}
            </a>
          ) : null}
        </div>
      </div>
      <i className="ky-curtain ky-curtain--l" aria-hidden="true" />
      <i className="ky-curtain ky-curtain--r" aria-hidden="true" />
      <i className="ky-rail" aria-hidden="true" />
    </section>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, works: Works, gallery: Gallery, marquee: MarqueeSec, about: About, stats: Stats, testimonials: Testimonials, faq: Faq, contact: Contact },
}
