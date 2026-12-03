import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { Media } from '@/motion/art'
import { Marquee, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { RoundTimer } from './client'

/*
 * РАУНД — клуб бокса в духе Everlast, Rumble Boxing и старых афиш боёв: огромный узкий шрифт,
 * красный угол ринга, табло раунда с таймером, программы строками-контурами, тренеры
 * карточками «tale of the tape», абонементы за канатами ринга.
 */

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <header className="bout-header">
        <a href="#top" className="bout-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          <i aria-hidden="true" />
          {site.name}
            </>
          )}
        </a>
        <nav className="bout-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="bout-header__side">
          {site.nav.cta.label ? (
            <a className="bout-btn bout-btn--sm" href={site.nav.cta.href}>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <footer className="bout-footer">
        <div className="bout-footer__poster" aria-hidden="true">
          <span style={{ ['--n' as string]: Math.max(...site.name.split(' ').map((w) => w.length)) } as React.CSSProperties}>{site.name}</span>
          <span>{site.business.city || pick(site.lang, { ru: 'Ташкент', uz: 'Toshkent', en: 'Tashkent' })}</span>
        </div>
        <div className="bout-footer__grid">
          <p className="bout-footer__lead">{site.tagline}</p>
          {b.street ? (
            <div>
              <small>{ui(site.lang, 'address')}</small>
              <p>{[b.street, b.city].filter(Boolean).join(', ')}</p>
            </div>
          ) : null}
          {b.hours.length ? (
            <div>
              <small>{ui(site.lang, 'hours')}</small>
              <p>{b.hours.map((h) => humanHours(h, site.lang)).join(' · ')}</p>
            </div>
          ) : null}
          <div>
            <small>{pick(site.lang, { ru: 'Связь', uz: 'Aloqa', en: 'Contact' })}</small>
            <p className="bout-footer__links">
              {b.phone ? <a href={tel(b.phone)}>{b.phone}</a> : null}
              {b.socials.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                  {s.name}
                </a>
              ))}
            </p>
          </div>
        </div>
        <div className="bout-footer__bottom">
          <span>
            © {new Date().getFullYear()} {b.legalName || site.name}
          </span>
          <span>{pick(site.lang, { ru: 'Первая тренировка — бесплатно', uz: 'Birinchi mashg‘ulot — bepul', en: 'First session free' })}</span>
          <a href="#top">↑ {ui(site.lang, 'toTop')}</a>
        </div>
      </footer>
    </>
  )
}

/*
 * Удар (отпечаток jang): на тёмном экране отсчёт 3 · 2 · 1, затем удар — вспышка, ударная волна
 * раскрывает снимок зала на весь экран, кадр вздрагивает. Заголовок вбивается слева по слову,
 * справа — табло раунда. Асимметрия: текст держит левую треть, удар приходит в центр снимка.
 */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  const words = (s.title || site.name).split(' ')
  return (
    <section id={s.anchor || undefined} className="s s-hero jg-hero">
      <div className="jg-count" aria-hidden="true">
        {['3', '2', '1'].map((n, i) => (
          <b key={n} style={{ ['--i' as string]: i }}>
            {n}
          </b>
        ))}
      </div>
      <div className="jg-shot" aria-hidden="true">
        {s.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.image} alt="" fetchPriority="high" decoding="async" />
        ) : null}
        <i className="jg-shade" />
      </div>
      <i className="jg-flash" aria-hidden="true" />
      <i className="jg-ring" aria-hidden="true" />
      <div className="jg-in">
        {s.eyebrow ? <p className="jg-eyebrow jg-up">{s.eyebrow}</p> : null}
        <h1 className="jg-title" aria-label={s.title || site.name}>
          {words.map((w, i) => (
            <span key={i} className="jg-word" aria-hidden="true" style={{ ['--i' as string]: i }}>
              {w}
            </span>
          ))}
        </h1>
        {s.subtitle ? <p className="jg-sub jg-up">{s.subtitle}</p> : null}
        <div className="jg-ctas jg-up">
          {s.cta.label ? (
            <a className="bout-btn" href={s.cta.href || '#'} data-magnetic>
              {s.cta.label}
            </a>
          ) : null}
          {s.ctaSecondary.label ? (
            <a className="bout-btn bout-btn--ghost" href={s.ctaSecondary.href || '#'}>
              {s.ctaSecondary.label}
            </a>
          ) : null}
        </div>
        {s.words.length ? (
          <ul className="jg-tags jg-up">
            {s.words.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="jg-timer">
        <RoundTimer labels={{ round: pick(site.lang, { ru: 'Раунд', uz: 'Raund', en: 'Round' }), fight: pick(site.lang, { ru: 'Бой', uz: 'Jang', en: 'Fight' }), rest: pick(site.lang, { ru: 'Отдых', uz: 'Dam olish', en: 'Rest' }) }} />
      </div>
    </section>
  )
}

function MarqueeSec({ section: s, site }: SectionProps<'marquee'>) {
  if (!s.items.length) return null
  return (
    <section className="s s-marquee bout-tape" aria-label={s.title || ui(site.lang, 'keywords')}>
      <Marquee items={s.items} speed={30} sep="■" />
    </section>
  )
}

/** Программы — строки-контуры во всю ширину: при наведении буквы заливаются красным. */
function Services({ section: s }: SectionProps<'services'>) {
  return (
    <Sec id={s.anchor} type="services" className="bout-prog-sec">
      <Head label={s.label} title={s.title}>
        {s.intro ? (
          <p className="s__intro" data-reveal="up">
            {s.intro}
          </p>
        ) : null}
      </Head>
      <ol className="bout-prog">
        {s.items.map((it, i) => (
          <li key={i} className="bout-prog__row" data-reveal="up" data-delay={String(i * 0.05)}>
            <span className="bout-prog__no">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="bout-prog__name" data-text={it.title}>
              {it.title}
            </h3>
            <div className="bout-prog__meta">
              {it.tag ? <span className="bout-prog__tag">{it.tag}</span> : null}
              {it.price ? <span className="bout-prog__price">{it.price}</span> : null}
            </div>
            {it.text ? <p className="bout-prog__text">{it.text}</p> : null}
          </li>
        ))}
      </ol>
    </Sec>
  )
}

/** Тренеры — «tale of the tape»: имя крупно, специализация, номер угла. */
function Team({ section: s, site }: SectionProps<'team'>) {
  return (
    <Sec id={s.anchor} type="team" className="bout-team-sec">
      <Head label={s.label} title={s.title} />
      <ul className="bout-team">
        {s.items.map((it, i) => (
          <li key={i} className="bout-coach" data-reveal="up" data-delay={String(i * 0.08)}>
            <figure className="bout-coach__media">
              <Media src={it.image} alt={`${it.name}, ${it.role}`} seed={`${site.slug}-t${i}`} colors={palette(site)} kind="stripes" className="media" />
              <span className="bout-coach__corner">{i % 2 ? pick(site.lang, { ru: 'Синий угол', uz: 'Ko‘k burchak', en: 'Blue corner' }) : pick(site.lang, { ru: 'Красный угол', uz: 'Qizil burchak', en: 'Red corner' })}</span>
            </figure>
            <h3 className="bout-coach__name">{it.name}</h3>
            <p className="bout-coach__role">{it.role}</p>
          </li>
        ))}
      </ul>
    </Sec>
  )
}

/** Путь новичка — раунды: номер раунда крупно, гонг между ними. */
function Process({ section: s, site }: SectionProps<'process'>) {
  return (
    <Sec id={s.anchor} type="process" className="bout-rounds-sec">
      <Head label={s.label} title={s.title} />
      <ol className="bout-rounds">
        {s.items.map((it, i) => (
          <li key={i} className="bout-round" data-reveal="up" data-delay={String(i * 0.08)}>
            <span className="bout-round__label">{pick(site.lang, { ru: 'Раунд', uz: 'Raund', en: 'Round' })}</span>
            <span className="bout-round__no">{i + 1}</span>
            <h3>{it.title}</h3>
            <p>{it.text}</p>
          </li>
        ))}
      </ol>
    </Sec>
  )
}

/** Абонементы — за канатами ринга. */
function Pricing({ section: s, site }: SectionProps<'pricing'>) {
  return (
    <Sec id={s.anchor} type="pricing" className="bout-ring-sec">
      <Head label={s.label} title={s.title} />
      <div className="bout-ring">
        {s.items.map((it, i) => (
          <article key={i} className={`bout-plan${it.featured ? ' is-featured' : ''}`} data-reveal="up" data-delay={String(i * 0.08)}>
            {it.featured ? <span className="bout-plan__belt">{pick(site.lang, { ru: 'Чемпион продаж', uz: 'Eng ko‘p tanlanadi', en: 'Most popular' })}</span> : null}
            <h3 className="bout-plan__name">{it.name}</h3>
            <p className="bout-plan__price">{it.price}</p>
            {it.period ? <p className="bout-plan__period">{it.period}</p> : null}
            <ul className="bout-plan__features">
              {it.features.map((f, j) => (
                <li key={j}>{f}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Sec>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, marquee: MarqueeSec, services: Services, team: Team, process: Process, pricing: Pricing },
}
