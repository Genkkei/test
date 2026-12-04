import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { Media } from '@/motion/art'
import { Marquee, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { NowPlaying, Record } from './client'
import { PlastinkaMotion } from './motion'

/*
 * ВИНИЛ — музыкальная школа в духе Rough Trade, Spotify и Berklee: тёмная сливовая комната, огромная
 * пластинка на первом экране крутится и разгоняется от прокрутки, инструменты — треки плейлиста
 * с эквалайзером, педагоги — обложки альбомов.
 */

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <header className="vinyl-header">
        <a href="#top" className="vinyl-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          <span className="vinyl-logo__disc" aria-hidden="true" />
          {site.name}
            </>
          )}
        </a>
        <nav className="vinyl-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="vinyl-header__side">
          {site.nav.cta.label ? (
            <a className="vinyl-btn vinyl-btn--sm" href={site.nav.cta.href}>
              ▶ {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <PlastinkaMotion />
      <footer className="vinyl-footer">
        <Marquee items={[site.name, site.tagline || site.niche]} className="marquee vinyl-footer__run" speed={30} sep="●" />
        <div className="vinyl-footer__grid">
          <div>
            <p className="vinyl-k">{ui(site.lang, 'address')}</p>
            <p>{[b.street, b.city].filter(Boolean).join(', ')}</p>
          </div>
          {b.hours.length ? (
            <div>
              <p className="vinyl-k">{ui(site.lang, 'hours')}</p>
              {b.hours.map((h) => (
                <p key={h}>{humanHours(h, site.lang)}</p>
              ))}
            </div>
          ) : null}
          <div>
            <p className="vinyl-k">{pick(site.lang, { ru: 'Связь', uz: 'Aloqa', en: 'Contact' })}</p>
            {b.phone ? <a href={tel(b.phone)}>{b.phone}</a> : null}
            {b.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : null}
          </div>
          <div>
            <p className="vinyl-k">{pick(site.lang, { ru: 'Слушайте нас', uz: 'Bizni tinglang', en: 'Listen in' })}</p>
            {b.socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                {s.name} ↗
              </a>
            ))}
          </div>
        </div>
        <p className="vinyl-footer__legal">
          <span>
            ℗ © {new Date().getFullYear()} {b.legalName || site.name}
          </span>
          <a href="#top">↑ {ui(site.lang, 'toTop')}</a>
        </p>
      </footer>
    </>
  )
}

/** Первый экран: конверт — снимок проигрывателя, из него выезжает настоящая пластинка и крутится на 33⅓. */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  return (
    <section id={s.anchor || undefined} className="s s-hero vinyl-hero pl-hero" data-pl-hero>
      <div className="vinyl-hero__copy">
        {s.eyebrow ? <p className="vinyl-eyebrow pl-in" style={{ ['--d' as string]: '1.5s' }}>{s.eyebrow}</p> : null}
        <h1 className="vinyl-hero__title pl-title">{s.title || site.name}</h1>
        {s.subtitle ? <p className="vinyl-hero__sub pl-in" style={{ ['--d' as string]: '1.9s' }}>{s.subtitle}</p> : null}
        <div className="vinyl-hero__ctas pl-in" style={{ ['--d' as string]: '2.05s' }}>
          {s.cta.label ? (
            <a className="vinyl-btn" href={s.cta.href || '#'} data-magnetic>
              ▶ {s.cta.label}
            </a>
          ) : null}
          {s.ctaSecondary.label ? (
            <a className="vinyl-btn vinyl-btn--ghost" href={s.ctaSecondary.href || '#'}>
              {s.ctaSecondary.label}
            </a>
          ) : null}
        </div>
        {s.words.length ? (
          <div className="pl-in" style={{ ['--d' as string]: '2.2s' }}>
            <NowPlaying words={s.words} label={pick(site.lang, { ru: 'Сейчас играет', uz: 'Hozir yangramoqda', en: 'Now playing' })} />
          </div>
        ) : null}
      </div>
      <div className="pl-stage" aria-hidden="true">
        <div className="pl-disc-wrap">
          <Record>
            <div className="pl-disc">
              <span className="pl-disc__label">
                <b>{site.name}</b>
                <small>33⅓ · A</small>
              </span>
            </div>
          </Record>
        </div>
        {s.image ? (
          <figure className="pl-sleeve">
            <img src={s.image} alt="" />
            <figcaption>
              <span>{site.name}</span>
              <span>LP · {pick(site.lang, { ru: 'сторона А', uz: 'A tomon', en: 'side A' })}</span>
            </figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  )
}

/** Инструменты — треклист: номер сменяется эквалайзером при наведении, длительность и цена справа. */
function Services({ section: s, site }: SectionProps<'services'>) {
  return (
    <Sec id={s.anchor} type="services" className="vinyl-list-sec">
      <Head label={s.label} title={s.title}>
        {s.intro ? (
          <p className="s__intro" data-reveal="up">
            {s.intro}
          </p>
        ) : null}
      </Head>
      <div className="vinyl-playlist" data-pl-list>
        <div className="vinyl-playlist__head" aria-hidden="true">
          <span>#</span>
          <span>{pick(site.lang, { ru: 'Название', uz: 'Nomi', en: 'Title' })}</span>
          <span>◷</span>
          <span>{pick(site.lang, { ru: 'Цена', uz: 'Narx', en: 'Price' })}</span>
        </div>
        <ol>
          {s.items.map((it, i) => (
            <li key={i} className="vinyl-track" data-pl-track>
              <span className="vinyl-track__n">
                <em>{i + 1}</em>
                <span className="vinyl-eq vinyl-eq--sm" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </span>
              <span className="vinyl-track__cover" aria-hidden="true" style={{ ['--h' as string]: `${(i * 47) % 360}deg` }} />
              <span className="vinyl-track__main">
                <b>{it.title}</b>
                {it.text ? <small>{it.text}</small> : null}
              </span>
              <span className="vinyl-track__time">{it.tag}</span>
              <span className="vinyl-track__price">{it.price}</span>
            </li>
          ))}
        </ol>
      </div>
    </Sec>
  )
}

/** Цифры — с волной звука под каждым числом. */
function Stats({ section: s }: SectionProps<'stats'>) {
  return (
    <Sec id={s.anchor} type="stats" className="vinyl-stats-sec">
      <Head label={s.label} title={s.title} />
      <dl className="vinyl-stats">
        {s.items.map((it, i) => (
          <div key={i} className="vinyl-stat" data-pl-stat>
            <dd>
              <span data-pl-count={it.value}>{it.value}</span>
              {it.suffix ? <small>{it.suffix}</small> : null}
            </dd>
            <span className="vinyl-wave" aria-hidden="true">
              {Array.from({ length: 28 }, (_, k) => (
                <i key={k} style={{ ['--k' as string]: k, ['--v' as string]: (0.25 + Math.abs(Math.sin(k * 0.7 + i * 2)) * 0.75).toFixed(2) }} />
              ))}
            </span>
            <dt>{it.label}</dt>
          </div>
        ))}
      </dl>
    </Sec>
  )
}

/** Педагоги — обложки альбомов: квадрат, на наведении из-за обложки выезжает пластинка. */
function Team({ section: s, site }: SectionProps<'team'>) {
  return (
    <Sec id={s.anchor} type="team" className="vinyl-team-sec">
      <Head label={s.label} title={s.title} />
      <ul className="vinyl-albums">
        {s.items.map((it, i) => (
          <li key={i} className="vinyl-album" data-pl-album>
            <div className="vinyl-album__sleeve">
              <span className="vinyl-album__disc" aria-hidden="true" />
              <figure className="vinyl-album__cover">
                <Media src={it.image} alt={`${it.name}, ${it.role}`} seed={`${site.slug}-t${i}`} colors={palette(site)} kind="rings" className="media" />
                <figcaption aria-hidden="true">{it.name}</figcaption>
              </figure>
            </div>
            <h3>{it.name}</h3>
            <p>{it.role}</p>
          </li>
        ))}
      </ul>
    </Sec>
  )
}

/** История — вкладыш конверта: снимок полки слева, текст «liner notes» справа, строки проявляются по очереди. */
function About({ section: s, site }: SectionProps<'about'>) {
  return (
    <Sec id={s.anchor} type="about" className="pl-notes-sec">
      <div className="pl-notes">
        {s.image ? (
          <figure className="pl-notes__ph" data-pl-shelf>
            <img src={s.image} alt={s.title || site.name} loading="lazy" decoding="async" />
          </figure>
        ) : null}
        <div className="pl-notes__body">
          <p className="vinyl-k">{pick(site.lang, { ru: 'вкладыш · liner notes', uz: 'vkladish · liner notes', en: 'liner notes' })}</p>
          <Head label={s.label} title={s.title} />
          <p className="pl-notes__text" data-pl-notes>
            {s.text}
          </p>
        </div>
      </div>
    </Sec>
  )
}

/** Вечера — синглы-«сорокапятки»: карточка переворачивается со стороны Б на сторону А. */
function Pricing({ section: s, site }: SectionProps<'pricing'>) {
  return (
    <Sec id={s.anchor} type="pricing" className="pl-singles-sec">
      <Head label={s.label} title={s.title} />
      <div className="pl-singles">
        {s.items.map((p, i) => (
          <article key={i} className={`pl-single${p.featured ? ' is-featured' : ''}`} data-pl-single>
            <p className="vinyl-k">
              {pick(site.lang, { ru: 'сингл', uz: 'singl', en: 'single' })} {String(i + 1).padStart(2, '0')} · 45 RPM
            </p>
            <h3>{p.name}</h3>
            <p className="pl-single__price">
              {p.price} {p.period ? <small>{p.period}</small> : null}
            </p>
            <ul>
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <a className={`vinyl-btn${p.featured ? '' : ' vinyl-btn--ghost'}`} href={site.nav.cta.href || '#contact'}>
              {pick(site.lang, { ru: 'Забронировать', uz: 'Band qilish', en: 'Book' })}
            </a>
          </article>
        ))}
      </div>
    </Sec>
  )
}

function Faq({ section: s }: SectionProps<'faq'>) {
  return (
    <Sec id={s.anchor} type="faq" className="pl-faq">
      <Head label={s.label} title={s.title} />
      <div className="pl-faq__list">
        {s.items.map((it, i) => (
          <details key={i} className="pl-faq__item" data-pl-faq>
            <summary>
              <span className="pl-faq__no">B{i + 1}</span>
              <span>{it.q}</span>
              <i aria-hidden="true" />
            </summary>
            <div className="pl-faq__a">
              <p>{it.a}</p>
            </div>
          </details>
        ))}
      </div>
    </Sec>
  )
}

/** Контакты — иголка на дорожке: снимок проигрывателя раскрывается кругом от центра. */
function Contact({ section: s, site }: SectionProps<'contact'>) {
  const b = site.business
  return (
    <section id={s.anchor || undefined} className="s s-contact pl-end" data-pl-end>
      {s.image ? (
        <figure className="pl-end__bg" aria-hidden="true">
          <img src={s.image} alt="" loading="lazy" decoding="async" />
        </figure>
      ) : null}
      <div className="pl-end__inner">
        <p className="s__label">{s.label}</p>
        <h2 className="pl-end__title">{s.title}</h2>
        {s.text ? <p className="pl-end__text">{s.text}</p> : null}
        {s.cta.label ? (
          <a className="vinyl-btn" href={s.cta.href || '#'} data-magnetic>
            ▶ {s.cta.label}
          </a>
        ) : null}
        <p className="pl-end__facts">{[[b.street, b.city].filter(Boolean).join(', '), b.phone].filter(Boolean).join(' · ')}</p>
      </div>
    </section>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, services: Services, stats: Stats, team: Team, about: About, pricing: Pricing, faq: Faq, contact: Contact },
}
