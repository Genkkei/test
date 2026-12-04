import { pick } from '@/lib/i18n'
import { Logo } from '@/components/brand/Logo'
import type { Site } from '@/lib/schema'
import { Media } from '@/motion/art'
import { Badge, Clock, Cursor, Marquee, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec } from '@/components/sections'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { Rotator, SilkCanvas, StickyHeader, WorksHover } from './client'
import { NordMotion } from './motion'

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const t = site.theme
  return (
    <>
      <Cursor />
      <StickyHeader>
        <a href="#top" className="silk-logo" aria-label={`${site.name} — ${pick(site.lang, { ru: 'наверх', uz: 'yuqoriga', en: 'back to top' })}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          {site.name}
            </>
          )}
        </a>
        <nav className="silk-nav" aria-label={pick(site.lang, { ru: 'Разделы', uz: 'Bo‘limlar', en: 'Sections' })}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="silk-header__side">
          <span className="silk-clock">
            {site.business.city || pick(site.lang, { ru: 'Ташкент', uz: 'Toshkent', en: 'Tashkent' })} <Clock lang={site.lang} />
          </span>
          {site.nav.cta.label ? (
            <a className="silk-header__cta" href={site.nav.cta.href} data-magnetic>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </StickyHeader>
      <main id="top">{children}</main>
      <NordMotion />
      <footer className="silk-footer">
        <div className="silk-footer__top">
          <p className="silk-footer__lead" data-split="lines">
            {site.tagline || site.name}
          </p>
          <ul className="silk-footer__links">
            {site.business.socials.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener me">
                  {s.name} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="silk-footer__word" aria-hidden="true" style={{ ['--sl-len' as string]: site.name.length }}>
          {site.name}
        </p>
        <div className="silk-footer__bottom">
          <span>
            © {new Date().getFullYear()} {site.business.legalName || site.name}
          </span>
          <span>{[site.business.street, site.business.city].filter(Boolean).join(', ')}</span>
          <a href="#top">{pick(site.lang, { ru: 'Наверх', uz: 'Yuqoriga', en: 'Back to top' })} ↑</a>
        </div>
      </footer>
      <div className="silk-grain" aria-hidden="true" style={{ ['--grain-c' as string]: t.fg }} />
    </>
  )
}

function Hero({ section: s, site }: SectionProps<'hero'>) {
  const t = site.theme
  return (
    <section id={s.anchor || undefined} className="s s-hero silk-hero nd-hero" data-nd-hero>
      {s.image ? (
        <figure className="nd-drape" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.image} alt="" fetchPriority="high" decoding="async" />
        </figure>
      ) : null}
      <SilkCanvas colors={[t.bg, t.surface, t.accent, t.fg]} />
      <div className="silk-hero__inner">
        {s.eyebrow ? (
          <p className="silk-hero__eyebrow nd-in" style={{ ['--d' as string]: '.2s' }}>
            {s.eyebrow}
          </p>
        ) : null}
        <h1 className="silk-hero__title">
          <span className="nd-chars" aria-label={s.title || site.name}>
            {(s.title || site.name).split('').map((c, i) => (
              <span key={i} aria-hidden="true" style={{ ['--i' as string]: i }}>
                {c === ' ' ? '\u00a0' : c}
              </span>
            ))}
          </span>
          {s.words.length ? (
            <>
              {' '}
              <Rotator words={s.words} />
            </>
          ) : null}
        </h1>
        <div className="silk-hero__foot">
          {s.subtitle ? (
            <p className="silk-hero__sub nd-in" style={{ ['--d' as string]: '1.1s' }}>
              {s.subtitle}
            </p>
          ) : null}
          <div className="silk-hero__ctas nd-in" style={{ ['--d' as string]: '1.25s' }}>
            {s.cta.label ? (
              <a className="btn btn--primary" href={s.cta.href || '#'} data-magnetic>
                {s.cta.label}
              </a>
            ) : null}
            {s.ctaSecondary.label ? (
              <a className="btn btn--ghost" href={s.ctaSecondary.href || '#'}>
                {s.ctaSecondary.label}
              </a>
            ) : null}
          </div>
          <Badge text={pick(site.lang, { ru: 'Листайте вниз', uz: 'Pastga suring', en: 'Scroll down' })} className="badge silk-badge" />
        </div>
      </div>
    </section>
  )
}

function About({ section: s }: SectionProps<'about'>) {
  return (
    <Sec id={s.anchor} type="about" className="silk-about">
      <p className="s__label">{s.label}</p>
      <h2 className="silk-about__title" data-nd-ink>
        {s.title}
      </h2>
      {s.text ? (
        <p className="silk-about__text" data-nd-fade>
          {s.text}
        </p>
      ) : null}
    </Sec>
  )
}

function Works({ section: s, site, art }: SectionProps<'works'>) {
  return (
    <Sec id={s.anchor} type="works" className="silk-works-sec">
      <Head label={s.label} title={s.title} />
      <WorksHover
        viewLabel={pick(site.lang, { ru: 'Смотреть', uz: 'Ko‘rish', en: 'View' })}
        items={s.items.map((it, i) => ({
          title: it.title,
          meta: [it.category, it.year].filter(Boolean).join(' — '),
          text: it.text,
          href: it.href,
          art: <Media src={it.image} alt={it.title} seed={`${site.slug}-w${i}`} colors={palette(site)} kind={art} className="media" />,
        }))}
      />
    </Sec>
  )
}

function MarqueeSec({ section: s, site }: SectionProps<'marquee'>) {
  return (
    <section className="s s-marquee silk-marquee" aria-label={s.title || pick(site.lang, { ru: 'Что мы делаем', uz: 'Nima qilamiz', en: 'What we do' })}>
      <Marquee items={s.items} speed={48} sep="✳" />
    </section>
  )
}

const kT = (lang: string, ru: string, uz: string, en: string) => pick(lang, { ru, uz, en })

/** Услуги — ряды раскрываются, как ткань: строка натягивается золотой нитью, затем текст. */
function Services({ section: s }: SectionProps<'services'>) {
  return (
    <Sec id={s.anchor} type="services" className="nd-svc">
      <Head label={s.label} title={s.title}>
        {s.intro ? <p className="s__intro">{s.intro}</p> : null}
      </Head>
      <ol className="nd-svc__list">
        {s.items.map((it, i) => (
          <li key={i} className="nd-svc__row" data-nd-row>
            <i className="nd-thread" aria-hidden="true" />
            <span className="nd-svc__no">{String(i + 1).padStart(2, '0')}</span>
            <h3>{it.title}</h3>
            <p>{it.text}</p>
            <span className="nd-svc__tag">{it.price || it.tag}</span>
          </li>
        ))}
      </ol>
    </Sec>
  )
}

function Stats({ section: s }: SectionProps<'stats'>) {
  return (
    <section className="s s-stats nd-stats">
      <ul className="nd-stats__list">
        {s.items.map((it, i) => (
          <li key={i} className="nd-stat" data-nd-stat>
            <b>
              <span data-nd-count={it.value}>{it.value}</span>
              {it.suffix ? <small>{it.suffix}</small> : null}
            </b>
            <span>{it.label}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Процесс — шёлковая нить тянется через шаги за прокруткой. */
function Process({ section: s }: SectionProps<'process'>) {
  return (
    <Sec id={s.anchor} type="process" className="nd-proc">
      <Head label={s.label} title={s.title} />
      <div className="nd-proc__wrap" data-nd-proc>
        <svg className="nd-proc__thread" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 60 C 120 10, 220 110, 340 60 S 560 10, 680 60 S 880 110, 1000 60" pathLength={1} />
        </svg>
        <ol className="nd-proc__list">
          {s.items.map((it, i) => (
            <li key={i} className="nd-proc__step" data-nd-step>
              <span className="nd-proc__knot" aria-hidden="true" />
              <span className="nd-proc__no">{String(i + 1).padStart(2, '0')}</span>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </Sec>
  )
}

function Testimonials({ section: s }: SectionProps<'testimonials'>) {
  return (
    <Sec id={s.anchor} type="testimonials" className="nd-quotes">
      <Head label={s.label} title={s.title} />
      <div className="nd-quotes__list">
        {s.items.map((it, i) => (
          <figure key={i} className="nd-quote">
            <blockquote data-nd-ink>{it.quote}</blockquote>
            <figcaption>
              <i aria-hidden="true" />
              {it.author}
              {it.role ? <span> · {it.role}</span> : null}
            </figcaption>
          </figure>
        ))}
      </div>
    </Sec>
  )
}

function Faq({ section: s }: SectionProps<'faq'>) {
  return (
    <Sec id={s.anchor} type="faq" className="nd-faq">
      <Head label={s.label} title={s.title} />
      <div className="nd-faq__list">
        {s.items.map((it, i) => (
          <details key={i} className="nd-faq__item" data-nd-faq>
            <summary>
              <span>{it.q}</span>
              <i aria-hidden="true" />
            </summary>
            <div className="nd-faq__a">
              <p>{it.a}</p>
            </div>
          </details>
        ))}
      </div>
    </Sec>
  )
}

/** Связь — огромный адрес почты, под ним лента шёлка прокатывается волной. */
function Contact({ section: s, site }: SectionProps<'contact'>) {
  return (
    <section id={s.anchor || undefined} className="s s-contact nd-end" data-nd-end>
      <div className="s__inner">
        <p className="s__label">{s.label}</p>
        <h2 className="nd-end__title">{s.title}</h2>
        {s.text ? <p className="nd-end__text">{s.text}</p> : null}
        {s.cta.label ? (
          <a className="nd-end__mail" href={s.cta.href || '#'} data-magnetic>
            {s.cta.label}
            <i aria-hidden="true" />
          </a>
        ) : null}
        <p className="nd-end__note">{kT(site.lang, 'Ответим в течение рабочего дня', 'Ish kuni davomida javob beramiz', 'We reply within one working day')}</p>
      </div>
    </section>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, about: About, works: Works, marquee: MarqueeSec, services: Services, stats: Stats, process: Process, testimonials: Testimonials, faq: Faq, contact: Contact },
}
