import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { Media } from '@/motion/art'
import { Clock, Marquee, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { Rotator, TicketMachine } from './client'

/*
 * НЕОН — рамен-бар в духе Ichiran и ночного Синдзюку: тёмная улица, вывеска, которая
 * мигает при включении, вертикальная катакана, пар над миской, меню как автомат с билетами.
 * Первый экран (ramendo, 06.12): снимок миски поднимается полосами, как вытягивают лапшу, потом включается вывеска.
 */

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`

/** Полосы-лапшинки: один снимок миски, нарезанный на вертикальные ленты; ленты поднимаются снизу вразнобой. */
const STRIPS = 12
// порядок подъёма — не слева направо, а как вытягивают лапшу: пучками
const ORDER = [5, 2, 8, 0, 10, 6, 3, 11, 1, 7, 4, 9]

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <header className="neon-header">
        <a href="#top" className="neon-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          <span className="neon-logo__jp" aria-hidden="true">
            ラ
          </span>
          {site.name}
            </>
          )}
        </a>
        <nav className="neon-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="neon-header__side">
          <span className="neon-clock">
            <Clock lang={site.lang} />
          </span>
          {site.nav.cta.label ? (
            <a className="neon-btn neon-btn--sm" href={site.nav.cta.href}>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <footer className="neon-footer">
        <p className="neon-footer__sign" aria-hidden="true">
          {site.name}
        </p>
        <div className="neon-footer__grid">
          <p className="neon-footer__tag">{site.tagline}</p>
          {b.street ? (
            <p>
              <small>{ui(site.lang, 'address')}</small>
              {[b.street, b.city].filter(Boolean).join(', ')}
            </p>
          ) : null}
          {b.hours.length ? (
            <p>
              <small>{ui(site.lang, 'hours')}</small>
              {b.hours.map((h) => humanHours(h, site.lang)).join(' · ')}
            </p>
          ) : null}
          <p>
            <small>{ui(site.lang, 'phone')}</small>
            {b.phone ? <a href={tel(b.phone)}>{b.phone}</a> : null}
          </p>
          <p className="neon-footer__social">
            {b.socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                {s.name} ↗
              </a>
            ))}
          </p>
        </div>
        <p className="neon-footer__bottom">
          <span>
            © {new Date().getFullYear()} {b.legalName || site.name}
          </span>
          <span lang="ja">いただきます</span>
          <a href="#top">↑ {ui(site.lang, 'toTop')}</a>
        </p>
      </footer>
    </>
  )
}

function Hero({ section: s, site }: SectionProps<'hero'>) {
  const title = s.title || site.name
  const words = title.split(/\s+/).filter(Boolean)
  const len = Math.max(5, ...words.map((w) => w.length))
  return (
    <section id={s.anchor || undefined} className="s s-hero neon-hero r-hero">
      <div className="r-hero__noodles" aria-hidden="true">
        {s.image
          ? Array.from({ length: STRIPS }, (_, i) => (
              <span key={i} style={{ '--i': i, '--o': ORDER[i] } as React.CSSProperties}>
                <img src={s.image} alt="" fetchPriority={i === 0 ? 'high' : 'auto'} decoding="async" />
              </span>
            ))
          : null}
      </div>
      <div className="r-hero__shade" aria-hidden="true" />
      <div className="neon-steam r-hero__steam" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <p className="r-hero__sign" aria-hidden="true" lang="ja">
        <span>ラーメン</span>
      </p>
      <div className="neon-hero__inner r-hero__inner">
        {s.eyebrow ? <p className="r-hero__eyebrow">{s.eyebrow}</p> : null}
        <h1 className="neon-hero__title r-hero__title" style={{ '--len': len } as React.CSSProperties} aria-label={title}>
          {words.map((w, i) => (
            <span key={i} className="neon-sign r-word" aria-hidden="true">
              {w}
            </span>
          ))}
        </h1>
        {s.words.length ? (
          <p className="neon-hero__rot r-hero__rot">
            <span>{pick(site.lang, { ru: 'Сегодня в котле:', uz: 'Bugun qozonda:', en: 'In the pot tonight:' })}</span> <Rotator words={s.words} />
          </p>
        ) : null}
        {s.subtitle ? <p className="neon-hero__sub r-hero__sub">{s.subtitle}</p> : null}
        <div className="neon-hero__ctas r-hero__ctas">
          {s.cta.label ? (
            <a className="neon-btn" href={s.cta.href || '#'} data-magnetic>
              {s.cta.label}
            </a>
          ) : null}
          {s.ctaSecondary.label ? (
            <a className="neon-btn neon-btn--ghost" href={s.ctaSecondary.href || '#'}>
              {s.ctaSecondary.label}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  )
}

function MarqueeSec({ section: s, site }: SectionProps<'marquee'>) {
  if (!s.items.length) return null
  return (
    <section className="s s-marquee neon-ticker" aria-label={s.title || ui(site.lang, 'keywords')}>
      <Marquee items={s.items} speed={30} sep="◆" />
    </section>
  )
}

function Menu({ section: s, site }: SectionProps<'menu'>) {
  return (
    <Sec id={s.anchor} type="menu" className="neon-menu-sec">
      <Head label={s.label} title={s.title} />
      <TicketMachine
        groups={s.groups}
        labels={{
          machine: pick(site.lang, { ru: 'Автомат', uz: 'Avtomat', en: 'Machine' }),
          ticket: pick(site.lang, { ru: 'Билет', uz: 'Chipta', en: 'Ticket' }),
          hint: pick(site.lang, { ru: 'Нажмите на блюдо — автомат напечатает билет. Покажите его у стойки.', uz: 'Taomni bosing — avtomat chipta chiqaradi. Uni peshtaxtada ko‘rsating.', en: 'Tap a dish and the machine prints a ticket. Show it at the counter.' }),
          take: pick(site.lang, { ru: 'Заберите билет', uz: 'Chiptani oling', en: 'Take your ticket' }),
        }}
      />
    </Sec>
  )
}

function Process({ section: s }: SectionProps<'process'>) {
  return (
    <Sec id={s.anchor} type="process" className="neon-steps-sec">
      <Head label={s.label} title={s.title} />
      <ol className="neon-steps">
        {s.items.map((it, i) => (
          <li key={i} className="neon-step" data-reveal="up" data-delay={String(i * 0.1)}>
            <span className="neon-step__no" lang="ja">
              {['一', '二', '三', '四', '五', '六'][i] ?? i + 1}
            </span>
            <h3>{it.title}</h3>
            <p>{it.text}</p>
          </li>
        ))}
      </ol>
    </Sec>
  )
}

function Gallery({ section: s, site }: SectionProps<'gallery'>) {
  return (
    <Sec id={s.anchor} type="gallery" className="neon-gallery-sec">
      <Head label={s.label} title={s.title} />
      <div className="neon-gallery">
        {s.items.map((it, i) => (
          <figure key={i} className="neon-gallery__item" data-reveal="clip" data-delay={String((i % 4) * 0.08)}>
            <Media src={it.image} alt={it.caption || `${site.name} — ${ui(site.lang, 'photo')} ${i + 1}`} seed={`${site.slug}-g${i}`} colors={palette(site)} kind={i % 2 ? 'rings' : 'grid'} className="media" />
            {it.caption ? <figcaption>{it.caption}</figcaption> : null}
          </figure>
        ))}
      </div>
    </Sec>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, marquee: MarqueeSec, menu: Menu, process: Process, gallery: Gallery },
}
