import { pick } from '@/lib/i18n'
import { Logo } from '@/components/brand/Logo'
import type { Site } from '@/lib/schema'
import { Media } from '@/motion/art'
import { Clock, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { HorizonHeader, HorizontalTrack } from './client'

/* ГОРИЗОНТ — Aman, Six Senses, Hôtel des Horlogers: рассвет вместо баннера, тишина вместо
   кнопок. Меню прячется за «гамбургером» на любом экране, номера едут вбок, как вид из окна. */

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <HorizonHeader>
        <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        <a href="#top" className="hz-logo" aria-label={`${site.name} — ${pick(site.lang, { ru: 'наверх', uz: 'yuqoriga', en: 'back to top' })}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          {site.name}
            </>
          )}
        </a>
        <div className="hz-header__side">
          <span className="hz-time">
            {b.city || pick(site.lang, { ru: 'Чимган', uz: 'Chimyon', en: 'Chimgan' })} · <Clock lang={site.lang} />
          </span>
          {site.nav.cta.label ? (
            <a className="hz-book" href={site.nav.cta.href}>
              {site.nav.cta.label}
            </a>
          ) : null}
        </div>
      </HorizonHeader>
      <main id="top">{children}</main>
      <footer className="hz-footer">
        <svg className="hz-footer__sun" viewBox="0 0 400 120" aria-hidden="true">
          <circle cx="200" cy="120" r="70" />
          <path d="M0 119.5h400" />
        </svg>
        <p className="hz-footer__name">{site.brand?.logo ? <Logo site={site} variant="footer" /> : site.name}</p>
        <div className="hz-footer__grid">
          <div>
            <h3>{pick(site.lang, { ru: 'Адрес', uz: 'Manzil', en: 'Address' })}</h3>
            <p>{[b.street, b.city, b.region].filter(Boolean).join(', ')}</p>
          </div>
          <div>
            <h3>{pick(site.lang, { ru: 'Ресепшен', uz: 'Qabulxona', en: 'Reception' })}</h3>
            {b.hours.map((h) => (
              <p key={h}>{humanHours(h, site.lang)}</p>
            ))}
          </div>
          <div>
            <h3>{pick(site.lang, { ru: 'Бронирование', uz: 'Bron qilish', en: 'Reservations' })}</h3>
            {b.phone ? <a href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>{b.phone}</a> : null}
            {b.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : null}
          </div>
          <div>
            <h3>{pick(site.lang, { ru: 'Следите', uz: 'Kuzatib boring', en: 'Follow' })}</h3>
            {b.socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                {s.name}
              </a>
            ))}
          </div>
        </div>
        <p className="hz-footer__legal">
          © {new Date().getFullYear()} {b.legalName || site.name}
        </p>
      </footer>
    </>
  )
}

/*
 * Рассвет (отпечаток chimgan, craft.skeleton dawn-horizon-line): ночь, тонкая линия горизонта
 * прочерчивается от центра, из-за неё поднимается солнце, крошечные часы идут 05:48 → 06:12;
 * небо светлеет, проявляются горы, заголовок встаёт строками из-за горизонта, как солнце.
 * Под линией — подпись и запись. Всё — CSS с первой отрисовки.
 */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  const p = palette(site)
  const lines = titleLines(s.title || site.name)
  return (
    <section id={s.anchor || undefined} className="s s-hero ch-hero">
      <div className="ch-sky" aria-hidden="true" />
      <div className="ch-photo" aria-hidden="true">
        {s.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.image} alt="" fetchPriority="high" decoding="async" />
        ) : (
          <Media alt="" seed={`${site.slug}-dawn`} colors={p} kind="waves" className="media" />
        )}
      </div>
      <div className="ch-rise" aria-hidden="true">
        <i className="ch-sun" />
      </div>
      <i className="ch-line" aria-hidden="true" />
      <p className="ch-clock" aria-hidden="true">
        <span className="ch-clock__t" />
        <small>{pick(site.lang, { ru: 'рассвет', uz: 'tong', en: 'sunrise' })}</small>
      </p>
      <div className="ch-top">
        {s.eyebrow ? <p className="ch-eyebrow ch-in">{s.eyebrow}</p> : null}
        <h1 className="ch-title" aria-label={s.title || site.name}>
          {lines.map((l, i) => (
            <span key={i} className="ch-title__mask" aria-hidden="true">
              <span className="ch-title__line" style={{ ['--i' as string]: lines.length - 1 - i }}>
                {l}
              </span>
            </span>
          ))}
        </h1>
      </div>
      <div className="ch-bottom">
        {s.subtitle ? <p className="ch-sub ch-in">{s.subtitle}</p> : null}
        <div className="ch-ctas ch-in">
          {s.cta.label ? (
            <a className="hz-btn hz-btn--solid" href={s.cta.href || '#'} data-magnetic>
              {s.cta.label}
            </a>
          ) : null}
          {s.ctaSecondary.label ? (
            <a className="hz-btn" href={s.ctaSecondary.href || '#'}>
              {s.ctaSecondary.label}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  )
}

/** Строки заголовка по словам: строка не длиннее трети заголовка, слово не рвётся. */
function titleLines(title: string): string[] {
  const words = title.split(/\s+/).filter(Boolean)
  const out: string[] = []
  let cur = ''
  const max = Math.max(8, Math.ceil(title.length / 3))
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w
    if (cur && next.length > max) {
      out.push(cur)
      cur = w
    } else cur = next
  }
  if (cur) out.push(cur)
  return out
}

function Works({ section: s, site, art }: SectionProps<'works'>) {
  return (
    <section id={s.anchor || undefined} className="s s-works hz-rooms">
      <div className="s__inner">
        <Head label={s.label} title={s.title} />
      </div>
      <HorizontalTrack>
        {s.items.map((it, i) => (
          <article key={i} className="hz-room">
            <figure className="hz-room__media">
              <Media src={it.image} alt={it.title} seed={`${site.slug}-room${i}`} colors={palette(site)} kind={art} className="media" />
              <span className="hz-room__idx">{String(i + 1).padStart(2, '0')}</span>
            </figure>
            <div className="hz-room__cap">
              <h3>{it.title}</h3>
              <p className="hz-room__meta">{[it.category, it.year].filter(Boolean).join(' · ')}</p>
              {it.text ? <p className="hz-room__text">{it.text}</p> : null}
              {it.href ? (
                <a className="hz-link" href={it.href}>
                  {pick(site.lang, { ru: 'Подробнее', uz: 'Batafsil', en: 'Details' })}
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </HorizontalTrack>
    </section>
  )
}

function About({ section: s, site, art }: SectionProps<'about'>) {
  return (
    <Sec id={s.anchor} type="about" className="hz-about">
      <p className="s__label" data-reveal="fade">
        {s.label}
      </p>
      <h2 className="hz-about__title" data-split="lines">
        {s.title}
      </h2>
      <div className="hz-about__row">
        <figure className="hz-about__media" data-reveal="clip">
          <div data-parallax="0.15" className="hz-about__inner">
            <Media src={s.image} alt={s.title || site.name} seed={`${site.slug}-about`} colors={palette(site)} kind={art} className="media" />
          </div>
        </figure>
        <p className="hz-about__text" data-reveal="up">
          {s.text}
        </p>
      </div>
    </Sec>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, works: Works, about: About },
}
