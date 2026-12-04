import { Fragment } from 'react'
import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { Marquee, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { BreathCanvas, BreathLabel, Schedule } from './client'
import { NafasMotion } from './motion'

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <header className="breath-header">
        <a href="#top" className="breath-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          {site.name.toLowerCase()}
            </>
          )}
        </a>
        <nav className="breath-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="breath-header__side">
          {site.nav.cta.label ? (
            <a className="breath-link" href={site.nav.cta.href || (b.phone ? tel(b.phone) : '#')}>
              <i aria-hidden="true" />
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <NafasMotion />
      <footer className="breath-footer">
        <div className="breath-footer__circle" aria-hidden="true" />
        <p className="breath-footer__quote">{pick(site.lang, { ru: 'Сделайте вдох. Мы подождём.', uz: 'Nafas oling. Biz kutib turamiz.', en: 'Take a breath. We’ll wait.' })}</p>
        <div className="breath-footer__grid">
          <div>
            <p className="breath-footer__h">{pick(site.lang, { ru: 'Студия', uz: 'Studiya', en: 'Studio' })}</p>
            <p>{[b.street, b.city].filter(Boolean).join(', ')}</p>
            {b.hours.map((h) => (
              <p key={h}>{humanHours(h, site.lang)}</p>
            ))}
          </div>
          <div>
            <p className="breath-footer__h">{pick(site.lang, { ru: 'Связь', uz: 'Aloqa', en: 'Contact' })}</p>
            {b.phone ? <a href={tel(b.phone)}>{b.phone}</a> : null}
            {b.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : null}
          </div>
          <div>
            <p className="breath-footer__h">{pick(site.lang, { ru: 'Следите', uz: 'Kuzatib boring', en: 'Follow' })}</p>
            {b.socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                {s.name}
              </a>
            ))}
          </div>
        </div>
        <p className="breath-footer__legal">
          {site.name.toLowerCase()} · © {new Date().getFullYear()} {b.legalName || site.name}
        </p>
      </footer>
    </>
  )
}

function Hero({ section: s, site }: SectionProps<'hero'>) {
  const t = site.theme
  return (
    <section id={s.anchor || undefined} className="s s-hero breath-hero nf-hero" data-nf-hero>
      <BreathCanvas colors={[t.bg, t.surface, t.accent, t.fg]} />
      {s.image ? (
        <figure className="nf-orb" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.image} alt="" fetchPriority="high" decoding="async" />
        </figure>
      ) : null}
      <BreathLabel lang={site.lang} />
      <div className="breath-hero__inner">
        {s.eyebrow ? <p className="breath-hero__eyebrow breath-fade">{s.eyebrow}</p> : null}
        <h1 className="breath-hero__title nf-title" aria-label={s.title || site.name}>
          {(s.title || site.name).split(' ').map((w, i) => (
            <Fragment key={i}>
              {i ? ' ' : null}
              <span aria-hidden="true" style={{ ['--i' as string]: i }}>
                {w}
              </span>
            </Fragment>
          ))}
        </h1>
        {s.subtitle ? (
          <p className="breath-hero__sub breath-fade" style={{ ['--d' as string]: '.9s' }}>
            {s.subtitle}
          </p>
        ) : null}
        <div className="breath-hero__ctas breath-fade" style={{ ['--d' as string]: '1.1s' }}>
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
      </div>
    </section>
  )
}

function MarqueeSec({ section: s, site }: SectionProps<'marquee'>) {
  return (
    <section className="s s-marquee breath-marquee" aria-label={pick(site.lang, { ru: 'Практики', uz: 'Amaliyotlar', en: 'Practices' })}>
      <Marquee items={s.items} speed={70} sep="◦" />
    </section>
  )
}

function About({ section: s, site }: SectionProps<'about'>) {
  return (
    <Sec id={s.anchor} type="about" className="breath-about nf-about">
      {s.image ? (
        <figure className="nf-about__orb" data-nf-orb>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.image} alt={s.title || site.name} loading="lazy" decoding="async" />
        </figure>
      ) : null}
      <p className="s__label">{s.label}</p>
      <h2 className="breath-about__title" data-nf-exhale>
        {s.title}
      </h2>
      {s.text ? (
        <p className="breath-about__text" data-nf-soft>
          {s.text}
        </p>
      ) : null}
    </Sec>
  )
}

function Menu({ section: s, site }: SectionProps<'menu'>) {
  return (
    <Sec id={s.anchor} type="menu" className="breath-menu">
      <Head label={s.label} title={s.title} center />
      <div data-nf-soft>
        <Schedule groups={s.groups} lang={site.lang} />
      </div>
    </Sec>
  )
}

/** Спа — пар над камнями: снимок проявляется из дымки, ритуалы поднимаются, как пар. */
function Services({ section: s, site }: SectionProps<'services'>) {
  const steam = site.slug === 'nafas' ? '/media/nafas-e894a371445d2beed736.webp' : ''
  return (
    <section id={s.anchor || undefined} className="s s-services nf-spa" data-nf-spa>
      <div className="nf-spa__in">
        {steam ? (
          <figure className="nf-spa__photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={steam} alt="" loading="lazy" decoding="async" />
          </figure>
        ) : null}
        <div>
          <p className="s__label">{s.label}</p>
          <h2 className="s__title">{s.title}</h2>
          {s.intro ? <p className="nf-spa__intro">{s.intro}</p> : null}
          <ul className="nf-rituals">
            {s.items.map((it, i) => (
              <li key={i} className="nf-ritual" data-nf-steam>
                <div>
                  <h3>{it.title}</h3>
                  {it.text ? <p>{it.text}</p> : null}
                </div>
                <span>
                  {it.price ? <b>{it.price}</b> : null}
                  {it.tag ? <small>{it.tag}</small> : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/** Учителя — круги, у каждого своё дыхание (ритм немного разный). */
function Team({ section: s }: SectionProps<'team'>) {
  return (
    <Sec id={s.anchor} type="team" className="nf-team">
      <Head label={s.label} title={s.title} center />
      <ul className="nf-team__list">
        {s.items.map((it, i) => (
          <li key={i} className="nf-teacher" data-nf-soft style={{ ['--dur' as string]: `${7 + i}s` }}>
            <span className="nf-teacher__ring" aria-hidden="true">
              <i />
            </span>
            <h3>{it.name}</h3>
            <p>{it.role}</p>
          </li>
        ))}
      </ul>
    </Sec>
  )
}

/** Отзывы — слова проступают медленно, как на выдохе. */
function Testimonials({ section: s }: SectionProps<'testimonials'>) {
  return (
    <Sec id={s.anchor} type="testimonials" className="nf-words">
      <Head label={s.label} title={s.title} center />
      <div className="nf-words__list">
        {s.items.map((it, i) => (
          <figure key={i} className="nf-word">
            <blockquote data-nf-exhale>«{it.quote}»</blockquote>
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
    <Sec id={s.anchor} type="faq" className="nf-faq">
      <Head label={s.label} title={s.title} center />
      <div className="nf-faq__list">
        {s.items.map((it, i) => (
          <details key={i} className="nf-faq__item" data-nf-faq>
            <summary>
              <span>{it.q}</span>
              <i aria-hidden="true" />
            </summary>
            <div className="nf-faq__a">
              <p>{it.a}</p>
            </div>
          </details>
        ))}
      </div>
    </Sec>
  )
}

/** Связь — капля на листе крупно, капля срывается и падает в круги. */
function Contact({ section: s, site }: SectionProps<'contact'>) {
  const leaf = site.slug === 'nafas' ? '/media/nafas-c3a581710f2d1e881cf2.webp' : ''
  return (
    <section id={s.anchor || undefined} className="s s-contact nf-drop" data-nf-drop>
      {leaf ? (
        <figure className="nf-drop__bg" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={leaf} alt="" loading="lazy" decoding="async" />
        </figure>
      ) : null}
      <div className="nf-drop__in">
        <p className="s__label">{s.label}</p>
        <h2 className="nf-drop__title">{s.title}</h2>
        {s.text ? <p className="nf-drop__text">{s.text}</p> : null}
        {s.cta.label ? (
          <a className="btn btn--primary" href={s.cta.href || '#'} data-magnetic>
            {s.cta.label}
          </a>
        ) : null}
        <span className="nf-ripples" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </div>
    </section>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, marquee: MarqueeSec, about: About, menu: Menu, services: Services, team: Team, testimonials: Testimonials, faq: Faq, contact: Contact },
}
