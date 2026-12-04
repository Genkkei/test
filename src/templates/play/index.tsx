import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { Marquee, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec } from '@/components/sections'
import { humanHours, pick, ui } from '@/lib/i18n'
import { navLinks, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { PlayHeader } from './client'
import { PolyglotMotion } from './motion'

/* ИГРА — Duolingo, Brilliant, Headspace: тёплая бумага, пять чистых цветов, круглый
   гротеск, кнопки с «толщиной», которые нажимаются, маскот из геометрии, путь обучения
   уровнями-кружками. Всё пружинит, но ничего не мельтешит. */

const COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)']
const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <PlayHeader>
        <a href="#top" className="pl-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop')}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          <span className="pl-logo__dot" aria-hidden="true">
            <i />
            <i />
          </span>
          {site.name}
            </>
          )}
        </a>
        <nav className="pl-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l, i) => (
            <a key={l.href} href={l.href} style={{ ['--hc' as string]: COLORS[i % COLORS.length] }}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="pl-header__side">
          {site.nav.cta.label ? (
            <a className="pl-btn pl-btn--sm" href={site.nav.cta.href}>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </PlayHeader>
      <main id="top">{children}</main>
      <PolyglotMotion />
      <footer className="pl-footer">
        <div className="pl-footer__card">
          <div className="pl-footer__main">
            <p className="pl-footer__name">{site.brand?.logo ? <Logo site={site} variant="footer" /> : site.name}</p>
            <p className="pl-footer__tag">{site.tagline}</p>
            <div className="pl-footer__cols">
              <div>
                <h3>{ui(site.lang, 'address')}</h3>
                <p>{[b.street, b.city].filter(Boolean).join(', ')}</p>
                {b.hours.map((h) => (
                  <p key={h}>{humanHours(h, site.lang)}</p>
                ))}
              </div>
              <div>
                <h3>{pick(site.lang, { ru: 'Связь', uz: 'Aloqa', en: 'Contact' })}</h3>
                {b.phone ? <a href={tel(b.phone)}>{b.phone}</a> : null}
                {b.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : null}
              </div>
              <div>
                <h3>{pick(site.lang, { ru: 'Мы тут', uz: 'Biz shu yerdamiz', en: 'Find us' })}</h3>
                <ul className="pl-footer__social">
                  {b.socials.map((s, i) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener me" style={{ background: COLORS[i % COLORS.length] }}>
                        {s.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
        <p className="pl-footer__legal">
          © {new Date().getFullYear()} {b.legalName || site.name}
        </p>
      </footer>
    </>
  )
}

/** Первый экран: колода карточек слов — снимок предмета и слово на чужом языке, на обороте перевод. */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  const cards = s.cards.filter((c) => c.word)
  return (
    <section id={s.anchor || undefined} className="s s-hero pg-hero" data-pg-hero>
      <div className="pg-hero__grid">
        <div className="pg-hero__text">
          {s.eyebrow ? <p className="pg-hero__eyebrow pl-pop" style={{ ['--d' as string]: '.9s' }}>{s.eyebrow}</p> : null}
          <h1 className="pg-hero__title pl-pop" style={{ ['--d' as string]: '1s' }}>
            {s.title || site.name}
          </h1>
          {s.subtitle ? (
            <p className="pl-hero__sub pl-pop" style={{ ['--d' as string]: '1.15s' }}>
              {s.subtitle}
            </p>
          ) : null}
          <div className="pl-hero__ctas pl-pop" style={{ ['--d' as string]: '1.3s' }}>
            {s.cta.label ? (
              <a className="pl-btn" href={s.cta.href || '#'}>
                {s.cta.label}
              </a>
            ) : null}
            {s.ctaSecondary.label ? (
              <a className="pl-btn pl-btn--white" href={s.ctaSecondary.href || '#'}>
                {s.ctaSecondary.label}
              </a>
            ) : null}
          </div>
          {s.words.length ? (
            <ul className="pg-hello pl-pop" style={{ ['--d' as string]: '1.45s' }} aria-label={pick(site.lang, { ru: 'Приветствия', uz: 'Salomlashuvlar', en: 'Greetings' })}>
              {s.words.map((w, i) => (
                <li key={w} style={{ ['--hc' as string]: COLORS[i % COLORS.length] }}>
                  {w}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {cards.length ? (
          <div className="pg-deck" aria-label={pick(site.lang, { ru: 'Карточки слов', uz: 'So‘z kartochkalari', en: 'Word cards' })}>
            {cards.map((c, i) => (
              <button key={i} type="button" className="pg-card" data-pg-card style={{ ['--i' as string]: i, ['--cc' as string]: COLORS[i % COLORS.length] }} aria-label={`${c.word} — ${c.note}`}>
                <span className="pg-card__in">
                  <span className="pg-card__face pg-card__front">
                    {c.image ? <img src={c.image} alt="" /> : null}
                    <b lang="und">{c.word}</b>
                  </span>
                  <span className="pg-card__face pg-card__back">
                    <small>{c.word}</small>
                    <b>{c.note.split(' · ')[0]}</b>
                    <i>{c.note.split(' · ').slice(1).join(' · ')}</i>
                  </span>
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}

function Services({ section: s }: SectionProps<'services'>) {
  return (
    <Sec id={s.anchor} type="services" className="pl-courses-sec">
      <Head label={s.label} title={s.title} center>
        {s.intro ? (
          <p className="s__intro" data-reveal="up">
            {s.intro}
          </p>
        ) : null}
      </Head>
      <div className="pl-courses">
        {s.items.map((it, i) => (
          <article key={i} className="pl-course" data-pg-course style={{ ['--cc' as string]: COLORS[i % COLORS.length] }}>
            <div className="pl-course__top">
              {it.tag ? <span className="pl-course__tag">{it.tag}</span> : null}
              <span className="pl-course__icon" aria-hidden="true">
                {['A', '가', 'Ä', '?', '✎', '★'][i % 6]}
              </span>
            </div>
            <h3 className="pl-course__name">{it.title}</h3>
            {it.text ? <p className="pl-course__text">{it.text}</p> : null}
            {it.price ? <p className="pl-course__price">{it.price}</p> : null}
          </article>
        ))}
      </div>
    </Sec>
  )
}

function Process({ section: s }: SectionProps<'process'>) {
  return (
    <Sec id={s.anchor} type="process" className="pl-path-sec">
      <Head label={s.label} title={s.title} center />
      <ol className="pl-path" data-pg-path>
        <span className="pg-path__line" aria-hidden="true" />
        {s.items.map((it, i) => (
          <li key={i} className="pl-path__step" data-pg-step style={{ ['--cc' as string]: COLORS[i % COLORS.length], ['--x' as string]: [0, 1, 2, 1, 0, -1][i % 6] }}>
            <span className="pl-path__node" aria-hidden="true">
              {i === s.items.length - 1 ? '★' : i + 1}
            </span>
            <div className="pl-path__card">
              <h3>{it.title}</h3>
              <p>{it.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Sec>
  )
}

function MarqueeSec({ section: s, site }: SectionProps<'marquee'>) {
  return (
    <section className="s s-marquee pl-stickers" aria-label={s.title || pick(site.lang, { ru: 'Языки', uz: 'Tillar', en: 'Languages' })}>
      <Marquee items={s.items} speed={36} sep="✦" />
    </section>
  )
}

/** Про нас — снимок урока и записка-карточка поверх него. */
function About({ section: s, site }: SectionProps<'about'>) {
  return (
    <Sec id={s.anchor} type="about" className="pg-about">
      <div className="pg-about__grid">
        {s.image ? (
          <figure className="pg-about__ph" data-pg-photo>
            <img src={s.image} alt={s.title || site.name} loading="lazy" decoding="async" />
          </figure>
        ) : null}
        <div className="pg-note" data-pg-note>
          <Head label={s.label} title={s.title} />
          <p>{s.text}</p>
        </div>
      </div>
    </Sec>
  )
}

/** Цифры — карточки: на лицевой стороне число, оно набирается, карточка переворачивается к зрителю. */
function Stats({ section: s }: SectionProps<'stats'>) {
  return (
    <Sec id={s.anchor} type="stats" className="pg-stats-sec">
      {s.title ? <Head label={s.label} title={s.title} center /> : null}
      <ul className="pg-stats">
        {s.items.map((it, i) => (
          <li key={i} className="pg-stat" data-pg-stat style={{ ['--cc' as string]: COLORS[i % COLORS.length] }}>
            <b>
              <span data-pg-count={it.value}>{it.value}</span>
              {it.suffix}
            </b>
            <span>{it.label}</span>
          </li>
        ))}
      </ul>
    </Sec>
  )
}

function Pricing({ section: s, site }: SectionProps<'pricing'>) {
  return (
    <Sec id={s.anchor} type="pricing" className="pg-prices-sec">
      <Head label={s.label} title={s.title} center />
      <div className="pg-prices">
        {s.items.map((p, i) => (
          <article key={i} className={`pg-price${p.featured ? ' is-featured' : ''}`} data-pg-price style={{ ['--cc' as string]: COLORS[i % COLORS.length] }}>
            <h3>{p.name}</h3>
            <p className="pg-price__sum">
              {p.price} {p.period ? <small>{p.period}</small> : null}
            </p>
            <ul>
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <a className={`pl-btn${p.featured ? '' : ' pl-btn--white'}`} href={site.nav.cta.href || '#contact'}>
              {pick(site.lang, { ru: 'Записаться', uz: 'Yozilish', en: 'Sign up' })}
            </a>
          </article>
        ))}
      </div>
    </Sec>
  )
}

/** Кто ведёт — карточки-снимки, разложенные веером. */
function Team({ section: s }: SectionProps<'team'>) {
  return (
    <Sec id={s.anchor} type="team" className="pg-team-sec">
      <Head label={s.label} title={s.title} center />
      <ul className="pg-team">
        {s.items.map((it, i) => (
          <li key={i} className="pg-tcard" data-pg-tcard style={{ ['--i' as string]: i, ['--cc' as string]: COLORS[i % COLORS.length] }}>
            {it.image ? <img src={it.image} alt="" loading="lazy" decoding="async" /> : null}
            <h3>{it.name}</h3>
            <p>{it.role}</p>
          </li>
        ))}
      </ul>
    </Sec>
  )
}

/** Отзывы — реплики в облачках, всплывают по очереди, как в разговорном клубе. */
function Testimonials({ section: s }: SectionProps<'testimonials'>) {
  return (
    <Sec id={s.anchor} type="testimonials" className="pg-talk-sec">
      <Head label={s.label} title={s.title} center />
      <div className="pg-talk">
        {s.items.map((it, i) => (
          <figure key={i} className="pg-bubble" data-pg-bubble style={{ ['--cc' as string]: COLORS[i % COLORS.length] }}>
            <blockquote>{it.quote}</blockquote>
            <figcaption>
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
    <Sec id={s.anchor} type="faq" className="pg-faq">
      <Head label={s.label} title={s.title} center />
      <div className="pg-faq__list">
        {s.items.map((it, i) => (
          <details key={i} className="pg-faq__item" data-pg-faq style={{ ['--cc' as string]: COLORS[i % COLORS.length] }}>
            <summary>
              <span>{it.q}</span>
              <i aria-hidden="true">?</i>
            </summary>
            <div className="pg-faq__a">
              <p>{it.a}</p>
            </div>
          </details>
        ))}
      </div>
    </Sec>
  )
}

/** Запись — снимок занятия и карточка-приглашение поверх. */
function Contact({ section: s, site }: SectionProps<'contact'>) {
  const b = site.business
  return (
    <section id={s.anchor || undefined} className="s s-contact pg-end" data-pg-end>
      {s.image ? (
        <figure className="pg-end__ph" aria-hidden="true">
          <img src={s.image} alt="" loading="lazy" decoding="async" />
        </figure>
      ) : null}
      <div className="pg-end__card" data-pg-endcard>
        <p className="s__label">{s.label}</p>
        <h2 className="pg-end__title">{s.title}</h2>
        {s.text ? <p>{s.text}</p> : null}
        {s.cta.label ? (
          <a className="pl-btn" href={s.cta.href || '#'} target={s.cta.href?.startsWith('http') ? '_blank' : undefined} rel="noopener">
            {s.cta.label}
          </a>
        ) : null}
        <p className="pg-end__facts">{[[b.street, b.city].filter(Boolean).join(', '), b.phone].filter(Boolean).join(' · ')}</p>
      </div>
    </section>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, services: Services, process: Process, marquee: MarqueeSec, about: About, stats: Stats, pricing: Pricing, team: Team, testimonials: Testimonials, faq: Faq, contact: Contact },
}
