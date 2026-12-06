import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { Marquee, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { SeatMap } from './client'

/*
 * АРКАДА — компьютерный клуб в духе Riot Games, Valorant и Fnatic: HUD с уголками,
 * глитч-заголовок, онлайн-счётчик мест, зоны карточками со срезанным углом, тарифы как
 * снаряжение, турниры строками сетки.
 */

function Corners() {
  return (
    <>
      <i className="arcade-c arcade-c--tl" aria-hidden="true" />
      <i className="arcade-c arcade-c--tr" aria-hidden="true" />
      <i className="arcade-c arcade-c--bl" aria-hidden="true" />
      <i className="arcade-c arcade-c--br" aria-hidden="true" />
    </>
  )
}

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <header className="arcade-header">
        <a href="#top" className="arcade-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          <span className="arcade-logo__mark" aria-hidden="true">
            R
          </span>
          {site.name}
            </>
          )}
        </a>
        <nav className="arcade-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l, i) => (
            <a key={l.href} href={l.href}>
              <span>[{i + 1}]</span>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="arcade-header__side">
          {site.nav.cta.label ? (
            <a className="arcade-btn arcade-btn--sm" href={site.nav.cta.href}>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <footer className="arcade-footer">
        <p className="arcade-footer__gg" aria-hidden="true">
          GG
        </p>
        <div className="arcade-footer__grid">
          <div>
            <p className="arcade-footer__name">{site.brand?.logo ? <Logo site={site} variant="footer" /> : site.name}</p>
            <p className="arcade-footer__tag">{site.tagline}</p>
          </div>
          <ul>
            {b.street ? <li>{[b.street, b.city].filter(Boolean).join(', ')}</li> : null}
            {b.hours.length ? <li>{b.hours.map((h) => humanHours(h, site.lang)).join(' · ')}</li> : null}
            {b.phone ? (
              <li>
                <a href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>{b.phone}</a>
              </li>
            ) : null}
          </ul>
          <ul>
            {b.socials.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener me">
                  {s.name} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="arcade-footer__legal">
          © {new Date().getFullYear()} {b.legalName || site.name} · {pick(site.lang, { ru: 'После 22:00 — только 18+', uz: '22:00 dan keyin — faqat 18+', en: 'After 22:00 — 18+ only' })}
        </p>
      </footer>
    </>
  )
}

function Hero({ section: s, site }: SectionProps<'hero'>) {
  const svc = site.sections.find((x) => x.type === 'services') as unknown as { items?: { title: string; text: string; price?: string }[] } | undefined
  const title = s.title || site.name
  const L = (ru: string, uz: string, en: string) => pick(site.lang, { ru, uz, en })
  return (
    <section id={s.anchor || undefined} className="s s-hero rp-hero">
      <div className="rp-hero__photo">{s.image ? <img src={s.image} alt="" fetchPriority="high" /> : null}</div>
      <div className="rp-hero__bands" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} style={{ ['--b' as string]: String(i) }} />
        ))}
      </div>
      <div className="rp-hero__shade" aria-hidden="true" />
      <div className="rp-count" aria-hidden="true">
        <p>{L('возрождение через', 'qayta tug‘ilish', 'respawn in')}</p>
        <b>
          <span>3</span>
          <span>2</span>
          <span>1</span>
        </b>
      </div>
      <div className="rp-hero__inner">
        <div className="rp-hero__text">
          {s.eyebrow ? (
            <p className="rp-hero__eyebrow">
              <span className="arcade-dot" aria-hidden="true" />
              {s.eyebrow}
            </p>
          ) : null}
          <h1 className="rp-hero__title" aria-label={title}>
            {title.split(' ').map((w, wi, all) => {
              const start = all.slice(0, wi).join(' ').length + (wi ? 1 : 0)
              return (
                <span key={wi} className="rp-word" aria-hidden="true">
                  {Array.from(w).map((c, i) => (
                    <span key={i} style={{ ['--i' as string]: String(start + i) }}>
                      {c}
                    </span>
                  ))}
                </span>
              )
            }).flatMap((el, i) => (i ? [' ', el] : [el]))}
          </h1>
          {s.words.length ? (
            <p className="rp-hero__games">
              {s.words.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </p>
          ) : null}
          {s.subtitle ? <p className="rp-hero__sub">{s.subtitle}</p> : null}
          <div className="rp-hero__ctas">
            {s.cta.label ? (
              <a className="arcade-btn" href={s.cta.href || '#'}>
                {s.cta.label}
              </a>
            ) : null}
            {s.ctaSecondary.label ? (
              <a className="arcade-btn arcade-btn--ghost" href={s.ctaSecondary.href || '#'}>
                {s.ctaSecondary.label}
              </a>
            ) : null}
          </div>
        </div>
        {svc?.items?.length ? <SeatMap zones={svc.items} lang={site.lang} href={s.cta.href || '#contact'} /> : null}
      </div>
    </section>
  )
}

function MarqueeSec({ section: s, site }: SectionProps<'marquee'>) {
  if (!s.items.length) return null
  return (
    <section className="s s-marquee arcade-band" aria-label={s.title || ui(site.lang, 'keywords')}>
      <Marquee items={s.items} speed={30} sep="◆" />
    </section>
  )
}

function Stats({ section: s }: SectionProps<'stats'>) {
  return (
    <section className="s s-stats arcade-stats">
      <div className="s__inner">
        <ul className="arcade-stats__grid">
          {s.items.map((it, i) => (
            <li key={i} data-reveal="up" data-delay={String(i * 0.08)}>
              <span className="arcade-stats__k">0{i + 1}</span>
              <b>
                <span data-count>{it.value}</span>
                <small>{it.suffix}</small>
              </b>
              <span className="arcade-stats__l">{it.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Зоны — карточки со срезанным углом, метка редкости, цена в «HUD». */
function Services({ section: s }: SectionProps<'services'>) {
  return (
    <Sec id={s.anchor} type="services" className="arcade-zones-sec">
      <Head label={s.label} title={s.title}>
        {s.intro ? (
          <p className="s__intro" data-reveal="up">
            {s.intro}
          </p>
        ) : null}
      </Head>
      <ul className="arcade-zones">
        {s.items.map((it, i) => (
          <li key={i} className="arcade-zone" data-reveal="up" data-delay={String(i * 0.06)} style={{ ['--i' as string]: String(i) }}>
            <span className="arcade-zone__tag">{it.tag}</span>
            <h3 className="arcade-zone__name">{it.title}</h3>
            <p className="arcade-zone__text">{it.text}</p>
            <p className="arcade-zone__price">{it.price}</p>
          </li>
        ))}
      </ul>
    </Sec>
  )
}

function Pricing({ section: s, site }: SectionProps<'pricing'>) {
  return (
    <Sec id={s.anchor} type="pricing" className="arcade-plans-sec">
      <Head label={s.label} title={s.title} />
      <div className="arcade-plans">
        {s.items.map((it, i) => (
          <article key={i} className={`arcade-plan${it.featured ? ' is-featured' : ''}`} data-reveal="up" data-delay={String(i * 0.08)}>
            <Corners />
            <p className="arcade-plan__lvl">LVL {i + 1}</p>
            {it.featured ? <span className="arcade-plan__hot">{pick(site.lang, { ru: 'Выбор игроков', uz: 'O‘yinchilar tanlovi', en: 'Players’ pick' })}</span> : null}
            <h3 className="arcade-plan__name">{it.name}</h3>
            <p className="arcade-plan__price">{it.price}</p>
            <p className="arcade-plan__period">{it.period}</p>
            <ul>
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

/** Турниры — строки сетки: дата, название, формат, статус регистрации. */
function Works({ section: s, site }: SectionProps<'works'>) {
  return (
    <Sec id={s.anchor} type="works" className="arcade-cups-sec">
      <Head label={s.label} title={s.title} />
      <ol className="arcade-cups">
        {s.items.map((it, i) => (
          <li key={i} className="arcade-cup" data-reveal="left" data-delay={String(i * 0.07)}>
            <span className="arcade-cup__no">#{String(i + 1).padStart(2, '0')}</span>
            {it.image ? <img className="arcade-cup__img" src={it.image} alt="" loading="lazy" /> : null}
            <span className="arcade-cup__date">{it.year}</span>
            <div className="arcade-cup__body">
              <h3>{it.title}</h3>
              {it.text ? <p>{it.text}</p> : null}
            </div>
            <span className="arcade-cup__fmt">{it.category}</span>
            <span className="arcade-cup__status">{pick(site.lang, { ru: 'Регистрация', uz: 'Ro‘yxatdan o‘tish', en: 'Sign-ups open' })}</span>
          </li>
        ))}
      </ol>
    </Sec>
  )
}

function Contact({ section: s, site }: SectionProps<'contact'>) {
  const b = site.business
  return (
    <section id={s.anchor || undefined} className="s s-contact arcade-contact">
      <div className="s__inner">
        <div className="arcade-contact__box" data-reveal="scale">
          <Corners />
          {s.label ? <p className="s__label">{s.label}</p> : null}
          <h2 className="arcade-contact__title arcade-glitch" data-text={s.title}>
            {s.title}
          </h2>
          {s.text ? <p className="arcade-contact__text">{s.text}</p> : null}
          <div className="arcade-hero__ctas">
            {s.cta.label ? (
              <a className="arcade-btn" href={s.cta.href || '#'}>
                {s.cta.label}
              </a>
            ) : null}
            {b.phone ? (
              <a className="arcade-btn arcade-btn--ghost" href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>
                {b.phone}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, marquee: MarqueeSec, stats: Stats, services: Services, pricing: Pricing, works: Works, contact: Contact },
}
