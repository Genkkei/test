import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { Media } from '@/motion/art'
import { MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec } from '@/components/sections'
import { humanHours, pick, ui } from '@/lib/i18n'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { FacadeCanvas, Floor , ClipReveal } from './client'

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <div className="mono-grid" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} />
        ))}
      </div>
      <header className="mono-header">
        <a href="#top" className="mono-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop')}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          <b aria-hidden="true">▲</b>
          {site.name}
            </>
          )}
        </a>
        <nav className="mono-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l, i) => (
            <a key={l.href} href={l.href}>
              <small>{String(i + 1).padStart(2, '0')}</small>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="mono-header__side">
          <Floor label={pick(site.lang, { ru: 'ЭТАЖ', uz: 'QAVAT', en: 'FLOOR' })} />
          {site.nav.cta.label ? (
            <a className="mono-header__cta" href={site.nav.cta.href}>
              {site.nav.cta.label} ↘
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <ClipReveal />
      <main id="top">{children}</main>
      <footer className="mono-footer">
        <p className="mono-footer__word" aria-hidden="true">
          {site.name}
        </p>
        <div className="mono-footer__cols">
          <div>
            <small>{pick(site.lang, { ru: 'Офис продаж', uz: 'Savdo ofisi', en: 'Sales office' })}</small>
            <p>{[b.street, b.city].filter(Boolean).join(', ')}</p>
            {b.hours.map((h) => (
              <p key={h}>{humanHours(h, site.lang)}</p>
            ))}
          </div>
          <div>
            <small>{pick(site.lang, { ru: 'Связь', uz: 'Aloqa', en: 'Contact' })}</small>
            {b.phone ? <a href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>{b.phone}</a> : null}
            {b.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : null}
          </div>
          <div>
            <small>{pick(site.lang, { ru: 'Соцсети', uz: 'Ijtimoiy tarmoqlar', en: 'Social' })}</small>
            {b.socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                {s.name} ↗
              </a>
            ))}
          </div>
          <div>
            <small>{pick(site.lang, { ru: 'Компания', uz: 'Kompaniya', en: 'Company' })}</small>
            <p>© {new Date().getFullYear()} {b.legalName || site.name}</p>
            <a href="#top">{ui(site.lang, 'toTop')} ↑</a>
          </div>
        </div>
        <p className="mono-footer__note">{pick(site.lang, { ru: 'Информация на сайте не является публичной офертой. Проектные декларации — в офисе продаж.', uz: 'Saytdagi ma’lumotlar ommaviy oferta hisoblanmaydi. Loyiha deklaratsiyalari — savdo ofisida.', en: 'Information on this site is not a public offer. Project declarations are available at the sales office.' })}</p>
      </footer>
    </>
  )
}

const FLOORS = 10

/** Заголовок в две строки по словам: слова не рвутся, строки примерно равны. */
function twoLines(title: string): string[] {
  const words = title.split(/\s+/).filter(Boolean)
  if (words.length < 2) return words
  let best = 1
  let diff = Infinity
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length)
    if (d < diff) (diff = d), (best = i)
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')]
}

/*
 * Этажи (отпечаток heights): по тёмной площадке проводят нулевую отметку, и дом из снимка
 * встаёт перекрытиями снизу вверх — каждый этаж заливается своей полосой, на кромке вспыхивает
 * плита, слева растут высотные отметки. Последним этажом поднимается заголовок по центру.
 */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  const t = site.theme
  const lines = twoLines(s.title || site.name)
  const step = pick(site.lang, { ru: 'м', uz: 'm', en: 'm' })
  return (
    <section id={s.anchor || undefined} className="s s-hero ht-hero">
      <div className="ht-build" aria-hidden="true">
        {Array.from({ length: FLOORS }, (_, k) => (
          <div key={k} className="ht-floor" style={{ ['--k' as string]: k, backgroundImage: s.image ? `url(${s.image})` : undefined }}>
            {s.image ? null : <FacadeCanvas colors={[t.bg, t.surface, t.accent, t.fg]} />}
          </div>
        ))}
        <i className="ht-ground" />
        <span className="ht-zero">±0.000</span>
        <ol className="ht-levels">
          {Array.from({ length: FLOORS }, (_, k) => (
            <li key={k} style={{ ['--k' as string]: k }}>
              +{((k + 1) * 3.3).toFixed(1)} {step}
            </li>
          ))}
        </ol>
        <i className="ht-shade" />
      </div>
      <div className="ht-text">
        {s.eyebrow ? <p className="ht-eyebrow ht-in">{s.eyebrow}</p> : null}
        <h1 className="ht-title" aria-label={s.title || site.name}>
          {lines.map((l, i) => (
            <span key={i} className="ht-title__mask" aria-hidden="true">
              <span className="ht-title__line" style={{ ['--i' as string]: i }}>
                {l}
              </span>
            </span>
          ))}
        </h1>
        {s.subtitle ? <p className="ht-sub ht-in">{s.subtitle}</p> : null}
        <div className="ht-ctas ht-in">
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
      {s.words.length ? (
        <ul className="ht-words" aria-label={pick(site.lang, { ru: 'Главное', uz: 'Asosiy', en: 'Key points' })}>
          {s.words.slice(0, 4).map((w, i) => (
            <li key={w} style={{ ['--i' as string]: i }}>
              <small>{String(i + 1).padStart(2, '0')}</small>
              {w}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

function Works({ section: s, site, art }: SectionProps<'works'>) {
  return (
    <Sec id={s.anchor} type="works" className="mono-works">
      <Head label={s.label} title={s.title} />
      <div className="mono-works__list">
        {s.items.map((it, i) => {
          const Tag = it.href ? 'a' : 'article'
          return (
            <Tag key={i} className="mono-work" {...(it.href ? { href: it.href, 'data-cursor': ui(site.lang, 'open') } : {})}>
              <figure className="mono-work__media" data-reveal="clip">
                <div className="mono-work__parallax" data-parallax="0.18">
                  <Media src={it.image} alt={it.title} seed={`${site.slug}-w${i}`} colors={palette(site)} kind={art} className="media" />
                </div>
                <figcaption>{String(i + 1).padStart(2, '0')}</figcaption>
              </figure>
              <div className="mono-work__info">
                <h3 className="mono-work__name" data-split="lines">
                  {it.title}
                </h3>
                <dl className="mono-work__specs" data-reveal="up">
                  {it.category ? (
                    <div>
                      <dt>{pick(site.lang, { ru: 'Объект', uz: 'Obyekt', en: 'Property' })}</dt>
                      <dd>{it.category}</dd>
                    </div>
                  ) : null}
                  {it.year ? (
                    <div>
                      <dt>{pick(site.lang, { ru: 'Сдача', uz: 'Topshirish', en: 'Completion' })}</dt>
                      <dd>{it.year}</dd>
                    </div>
                  ) : null}
                </dl>
                {it.text ? (
                  <p className="mono-work__text" data-reveal="up">
                    {it.text}
                  </p>
                ) : null}
              </div>
            </Tag>
          )
        })}
      </div>
    </Sec>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, works: Works },
}
