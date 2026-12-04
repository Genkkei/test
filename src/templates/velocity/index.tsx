import { pick } from '@/lib/i18n'
import { Logo } from '@/components/brand/Logo'
import type { Site } from '@/lib/schema'
import { Marquee, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec } from '@/components/sections'
import { navLinks, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { OpenStatus, SkewDriver } from './client'
import { PulseMotion } from './motion'

function hoursOf(site: Site): [number, number] {
  const m = site.business.hours[0]?.match(/(\d{2}):\d{2}-(\d{2}):\d{2}/)
  return m ? [Number(m[1]), Number(m[2]) || 24] : [7, 23]
}

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const [o, c] = hoursOf(site)
  return (
    <>
      <SkewDriver />
      <header className="v-header">
        <a href="#top" className="v-logo" aria-label={`${site.name} — ${pick(site.lang, { ru: 'наверх', uz: 'yuqoriga', en: 'back to top' })}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          {site.name}
          <sup>®</sup>
            </>
          )}
        </a>
        <OpenStatus open={o} close={c} labels={[pick(site.lang, { ru: 'Часы работы', uz: 'Ish vaqti', en: 'Opening hours' }), pick(site.lang, { ru: 'Клуб открыт', uz: 'Klub ochiq', en: 'Club open' }), pick(site.lang, { ru: 'Сейчас закрыто', uz: 'Hozir yopiq', en: 'Closed now' })]} />
        <nav className="v-nav" aria-label={pick(site.lang, { ru: 'Разделы', uz: 'Bo‘limlar', en: 'Sections' })}>
          {links.map((l, i) => (
            <a key={l.href} href={l.href}>
              <small>{String(i + 1).padStart(2, '0')}</small>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="v-header__side">
          {site.nav.cta.label ? (
            <a className="v-btn" href={site.nav.cta.href} data-magnetic>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <PulseMotion />
      <footer className="v-footer">
        <div className="v-footer__cta">
          <p className="v-footer__big">
            {pick(site.lang, { ru: <>Твой <span>предел</span> дальше</>, uz: <>Chegarang <span>yanada</span> uzoqda</>, en: <>Your <span>limit</span> is further</> })}
          </p>
          {site.nav.cta.label ? (
            <a className="v-btn v-btn--xl" href={site.nav.cta.href} data-magnetic>
              {site.nav.cta.label} →
            </a>
          ) : null}
        </div>
        <div className="v-footer__grid">
          <div>
            <small>{pick(site.lang, { ru: 'Адрес', uz: 'Manzil', en: 'Address' })}</small>
            <span>{[site.business.street, site.business.city].filter(Boolean).join(', ')}</span>
          </div>
          <div>
            <small>{pick(site.lang, { ru: 'Связь', uz: 'Aloqa', en: 'Contact' })}</small>
            {site.business.phone ? <a href={`tel:${site.business.phone.replace(/[^\d+]/g, '')}`}>{site.business.phone}</a> : null}
            {site.business.email ? <a href={`mailto:${site.business.email}`}>{site.business.email}</a> : null}
          </div>
          <div>
            <small>{pick(site.lang, { ru: 'Соцсети', uz: 'Ijtimoiy tarmoqlar', en: 'Social' })}</small>
            {site.business.socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                {s.name} ↗
              </a>
            ))}
          </div>
        </div>
        <p className="v-footer__word" aria-hidden="true" style={{ ['--len' as string]: site.name.length }}>
          {site.name}
        </p>
        <p className="v-footer__legal">
          © {new Date().getFullYear()} {site.business.legalName || site.name}
        </p>
      </footer>
    </>
  )
}

/** Кардиограмма: P-зубец, QRS, T — четыре удара во всю ширину. Координаты в долях полосы 1200 × 200. */
function Ecg() {
  let d = 'M0 120'
  for (let k = 0; k < 4; k++) {
    const x = k * 300
    d += ` L${x + 60} 120 Q${x + 80} 100 ${x + 100} 120 L${x + 130} 120 L${x + 140} 135 L${x + 152} 20 L${x + 164} 170 L${x + 174} 120 L${x + 200} 120 Q${x + 225} 90 ${x + 250} 120 L${x + 300} 120`
  }
  return (
    <svg className="pu-ecg" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">
      <path className="pu-ecg__base" d={d} />
      <path className="pu-ecg__run" d={d} pathLength={1} />
    </svg>
  )
}

/** Первый экран: снимок хвата на грифе во весь экран, по нему бежит кардиограмма; пульс задаёт ритм заголовка. */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  const lines = (s.title || site.name).split(/\n|(?<=[.!?])\s+/).filter(Boolean)
  return (
    <section id={s.anchor || undefined} className="s s-hero v-hero pu-hero" data-pu-hero>
      {s.image ? (
        <figure className="pu-photo" aria-hidden="true">
          <img src={s.image} alt="" />
        </figure>
      ) : null}
      <Ecg />
      <div className="pu-bpm" aria-hidden="true">
        <i />
        <b data-pu-bpm>72</b>
        <span>BPM</span>
      </div>
      <div className="v-hero__inner pu-hero__inner">
        {s.eyebrow ? <p className="v-tag pu-in" style={{ ['--d' as string]: '.2s' }}>{s.eyebrow}</p> : null}
        <h1 className="pu-title">
          {lines.map((l, i) => (
            <span key={i} className={`pu-title__line${i % 2 ? ' is-outline' : ''}`} style={{ ['--i' as string]: i }}>
              {l}
            </span>
          ))}
        </h1>
        <div className="v-hero__foot">
          {s.subtitle ? (
            <p className="v-hero__sub pu-in" style={{ ['--d' as string]: '1.1s' }}>
              {s.subtitle}
            </p>
          ) : null}
          <div className="v-hero__ctas pu-in" style={{ ['--d' as string]: '1.25s' }}>
            {s.cta.label ? (
              <a className="v-btn v-btn--xl" href={s.cta.href || '#'} data-magnetic>
                {s.cta.label}
              </a>
            ) : null}
            {s.ctaSecondary.label ? (
              <a className="v-btn v-btn--ghost" href={s.ctaSecondary.href || '#'}>
                {s.ctaSecondary.label}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

function MarqueeSec({ section: s, site }: SectionProps<'marquee'>) {
  return (
    <section className="s s-marquee v-band" aria-label={s.title || pick(site.lang, { ru: 'Направления', uz: 'Yo‘nalishlar', en: 'Programmes' })}>
      <Marquee items={s.items} speed={18} sep="/" />
    </section>
  )
}

/** Направления: строки во всю ширину, при наведении заливаются неоном. */
function Services({ section: s }: SectionProps<'services'>) {
  return (
    <Sec id={s.anchor} type="services" className="v-dirs">
      <Head label={s.label} title={s.title}>
        {s.intro ? (
          <p className="s__intro" data-reveal="up">
            {s.intro}
          </p>
        ) : null}
      </Head>
      <ol className="v-dirs__list">
        {s.items.map((it, i) => (
          <li key={i} className="v-dirs__row" data-pu-row>
            {it.image ? <img className="pu-row__ph" src={it.image} alt="" loading="lazy" decoding="async" aria-hidden="true" /> : null}
            <span className="v-dirs__num">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="v-dirs__name">{it.title}</h3>
            <p className="v-dirs__text">{it.text}</p>
            <span className="v-dirs__meta">
              {it.tag ? <b>{it.tag}</b> : null}
              {it.price ? <span>{it.price}</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </Sec>
  )
}

const ZONES = ['50–60%', '60–70%', '70–80%', '80–90%', '90–100%']

/** Цифры — монитор пульса: каждая строка — показание с зубцом кардиограммы. */
function Stats({ section: s }: SectionProps<'stats'>) {
  return (
    <Sec id={s.anchor} type="stats" className="pu-monitor-sec">
      {s.label ? <p className="s__label">{s.label}</p> : null}
      <ul className="pu-monitor">
        {s.items.map((it, i) => (
          <li key={i} className="pu-read" data-pu-read>
            <b>
              <span data-pu-count={it.value}>{it.value}</span>
              <small>{it.suffix}</small>
            </b>
            <svg viewBox="0 0 120 40" aria-hidden="true">
              <path d="M0 26 L40 26 L46 30 L52 4 L58 36 L63 26 L120 26" pathLength={1} />
            </svg>
            <span>{it.label}</span>
          </li>
        ))}
      </ul>
    </Sec>
  )
}

/** Абонементы — зоны нагрузки: полоса пульса наполняется до своей зоны. */
function Pricing({ section: s, site }: SectionProps<'pricing'>) {
  return (
    <Sec id={s.anchor} type="pricing" className="pu-plans-sec">
      <Head label={s.label} title={s.title} />
      <div className="pu-plans">
        {s.items.map((p, i) => (
          <article key={i} className={`pu-plan${p.featured ? ' is-featured' : ''}`} data-pu-plan style={{ ['--z' as string]: 0.45 + i * 0.25 }}>
            <p className="pu-plan__zone">
              {pick(site.lang, { ru: 'зона', uz: 'zona', en: 'zone' })} {ZONES[Math.min(i + 2, 4)]}
            </p>
            <span className="pu-plan__bar" aria-hidden="true">
              <i />
            </span>
            <h3>{p.name}</h3>
            <p className="pu-plan__price">
              {p.price} <small>{p.period}</small>
            </p>
            <ul>
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <a className={`v-btn${p.featured ? '' : ' v-btn--ghost'}`} href={site.nav.cta.href || '#contact'}>
              {pick(site.lang, { ru: 'Выбрать', uz: 'Tanlash', en: 'Choose' })}
            </a>
          </article>
        ))}
      </div>
    </Sec>
  )
}

/** Кто тренирует — снимки по направлениям, кадр «вспыхивает» на ударе. */
function Team({ section: s }: SectionProps<'team'>) {
  return (
    <Sec id={s.anchor} type="team" className="pu-team-sec">
      <Head label={s.label} title={s.title} />
      <ul className="pu-team">
        {s.items.map((it, i) => (
          <li key={i} className="pu-coach" data-pu-coach>
            {it.image ? <img src={it.image} alt="" loading="lazy" decoding="async" /> : null}
            <div>
              <h3>{it.name}</h3>
              <p>{it.role}</p>
            </div>
          </li>
        ))}
      </ul>
    </Sec>
  )
}

/** Расписание — табло: строки времени «перелистываются» при появлении. */
function Menu({ section: s }: SectionProps<'menu'>) {
  return (
    <Sec id={s.anchor} type="menu" className="pu-board-sec">
      <Head label={s.label} title={s.title} />
      <div className="pu-board">
        {s.groups.map((g, gi) => (
          <div key={gi} className="pu-board__col">
            <p className="pu-board__day">{g.name}</p>
            <ul>
              {g.items.map((it, i) => (
                <li key={i} className="pu-slot" data-pu-slot>
                  <b>{it.price}</b>
                  <span>
                    {it.name}
                    {it.text ? <small>{it.text}</small> : null}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Sec>
  )
}

function Testimonials({ section: s }: SectionProps<'testimonials'>) {
  return (
    <Sec id={s.anchor} type="testimonials" className="pu-quotes-sec">
      <Head label={s.label} title={s.title} />
      <div className="pu-quotes">
        {s.items.map((it, i) => (
          <figure key={i} className="pu-quote" data-pu-quote>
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
    <Sec id={s.anchor} type="faq" className="pu-faq">
      <Head label={s.label} title={s.title} />
      <div className="pu-faq__list">
        {s.items.map((it, i) => (
          <details key={i} className="pu-faq__item" data-pu-faq>
            <summary>
              <span>{it.q}</span>
              <i aria-hidden="true" />
            </summary>
            <div className="pu-faq__a">
              <p>{it.a}</p>
            </div>
          </details>
        ))}
      </div>
    </Sec>
  )
}

/** Старт — снимок зала, по нему проходит одна длинная волна пульса к кнопке. */
function Contact({ section: s, site }: SectionProps<'contact'>) {
  const b = site.business
  return (
    <section id={s.anchor || undefined} className="s s-contact pu-start" data-pu-start>
      {s.image ? (
        <figure className="pu-start__ph" aria-hidden="true">
          <img src={s.image} alt="" loading="lazy" decoding="async" />
        </figure>
      ) : null}
      <div className="pu-start__inner">
        <p className="s__label">{s.label}</p>
        <h2 className="pu-start__title">{s.title}</h2>
        {s.text ? <p>{s.text}</p> : null}
        <svg className="pu-start__wave" viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 40 L220 40 L235 46 L252 6 L270 56 L284 40 L600 40" pathLength={1} />
        </svg>
        {s.cta.label ? (
          <a className="v-btn v-btn--xl" href={s.cta.href || '#'} data-magnetic>
            {s.cta.label}
          </a>
        ) : null}
        <p className="pu-start__facts">{[[b.street, b.city].filter(Boolean).join(', '), b.phone].filter(Boolean).join(' · ')}</p>
      </div>
    </section>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, marquee: MarqueeSec, services: Services, stats: Stats, pricing: Pricing, team: Team, menu: Menu, testimonials: Testimonials, faq: Faq, contact: Contact },
}
