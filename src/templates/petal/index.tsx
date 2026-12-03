import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { Art } from '@/motion/art'
import { Marquee, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { BeforeAfter, LensGlint, PetalHeader } from './client'

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  const half = Math.ceil(links.length / 2)
  return (
    <>
      <PetalHeader>
        <nav className="petal-nav" aria-label={ui(site.lang, 'sections')}>
          {links.slice(0, half).map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <a href="#top" className="petal-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          {site.name}
            </>
          )}
        </a>
        <div className="petal-header__side">
          <nav className="petal-nav" aria-label={pick(site.lang, { ru: 'Ещё разделы', uz: 'Boshqa bo‘limlar', en: 'More sections' })}>
            {links.slice(half).map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          {site.nav.cta.label ? (
            <a className="petal-pill petal-pill--dark" href={site.nav.cta.href || (b.phone ? tel(b.phone) : '#')} data-magnetic>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </PetalHeader>
      <main id="top">{children}</main>
      <footer className="petal-footer">
        <div className="petal-footer__card">
          <p className="petal-footer__word" aria-hidden="true" style={{ ['--len' as string]: site.name.length }}>
            {site.name}
          </p>
          <div className="petal-footer__cols">
            <div>
              <p className="petal-footer__h">{pick(site.lang, { ru: 'Запись', uz: 'Yozilish', en: 'Booking' })}</p>
              {b.phone ? <a href={tel(b.phone)}>{b.phone}</a> : null}
              {b.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : null}
            </div>
            <div>
              <p className="petal-footer__h">{pick(site.lang, { ru: 'Салон', uz: 'Salon', en: 'Salon' })}</p>
              <p>{[b.street, b.city].filter(Boolean).join(', ')}</p>
              {b.hours.map((h) => (
                <p key={h}>{humanHours(h, site.lang)}</p>
              ))}
            </div>
            <div>
              <p className="petal-footer__h">{pick(site.lang, { ru: 'Мы в сетях', uz: 'Ijtimoiy tarmoqlarda', en: 'Follow us' })}</p>
              {b.socials.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                  {s.name}
                </a>
              ))}
            </div>
          </div>
          <p className="petal-footer__legal">
            © {new Date().getFullYear()} {b.legalName || site.name}
          </p>
        </div>
      </footer>
    </>
  )
}

/** Строки заголовка по словам: кегль подогнан так, что слово в строке не рвётся. */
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

/*
 * Капля (отпечаток bloom): с пипетки на молочном фоне набухает капля сыворотки, падает,
 * от неё расходятся круги — последний раскрывается линзой с лепестками в росе.
 * Заголовок стекает лесенкой к линзе. Всё — CSS с первой отрисовки; блик под пальцем — LensGlint.
 */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  const p = palette(site)
  const lines = titleLines(s.title || site.name)
  return (
    <section id={s.anchor || undefined} className="s s-hero bl-hero">
      <div className="bl-drip" aria-hidden="true">
        <i className="bl-pipette" />
        <i className="bl-drop" />
        <span className="bl-mark">{site.name}</span>
        {[0, 1, 2].map((i) => (
          <i key={i} className="bl-ripple" style={{ ['--i' as string]: i }} />
        ))}
      </div>
      <LensGlint>
        {s.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="bl-lens__img" src={s.image} alt="" fetchPriority="high" decoding="async" />
        ) : (
          <Art className="bl-lens__img" seed={`${site.slug}-lens`} colors={p} kind="blobs" label="" />
        )}
      </LensGlint>
      {s.words.length ? (
        <div className="bl-halo" aria-hidden="true">
          <svg viewBox="0 0 100 100">
            <defs>
              <path id={`bl-ring-${site.slug}`} d="M50 50m-48.6 0a48.6 48.6 0 1 1 97.2 0a48.6 48.6 0 1 1 -97.2 0" />
            </defs>
            <circle cx="50" cy="50" r="50" />
            <text>
              <textPath href={`#bl-ring-${site.slug}`} textLength="303" lengthAdjust="spacing">
                {[...s.words, ...s.words].map((w) => `${w} ✦ `).join('')}
              </textPath>
            </text>
          </svg>
        </div>
      ) : null}
      <div className="bl-hero__inner">
        {s.eyebrow ? <p className="bl-hero__eyebrow bl-in">{s.eyebrow}</p> : null}
        <h1 className="bl-title" aria-label={s.title || site.name}>
          {lines.map((l, i) => (
            <span key={i} className="bl-title__mask" aria-hidden="true">
              <span className="bl-title__line" style={{ ['--i' as string]: i }}>
                {l}
              </span>
            </span>
          ))}
        </h1>
        <div className="bl-hero__foot">
          {s.subtitle ? <p className="bl-hero__sub bl-in">{s.subtitle}</p> : null}
          <div className="bl-hero__ctas bl-in">
            {s.cta.label ? (
              <a className="petal-pill petal-pill--dark petal-pill--lg" href={s.cta.href || '#'} data-magnetic>
                {s.cta.label}
              </a>
            ) : null}
            {s.ctaSecondary.label ? (
              <a className="petal-pill petal-pill--lg" href={s.ctaSecondary.href || '#'}>
                {s.ctaSecondary.label}
              </a>
            ) : null}
          </div>
        </div>
      </div>
      {s.words.length ? (
        <ul className="bl-words" aria-label={pick(site.lang, { ru: 'Направления', uz: 'Yo‘nalishlar', en: 'Services' })}>
          {s.words.map((w, i) => (
            <li key={w} style={{ ['--i' as string]: i }}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              {w}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

function MarqueeSec({ section: s, site }: SectionProps<'marquee'>) {
  return (
    <section className="s s-marquee petal-marquee" aria-label={pick(site.lang, { ru: 'Наши направления', uz: 'Yo‘nalishlarimiz', en: 'What we do' })}>
      <Marquee items={s.items} speed={44} sep="✿" />
    </section>
  )
}

/** Прайс как карточка салона: услуги собраны по метке в группы, цена справа. */
function Services({ section: s, site }: SectionProps<'services'>) {
  const groups = new Map<string, typeof s.items>()
  for (const it of s.items) {
    const key = it.tag || pick(site.lang, { ru: 'Услуги', uz: 'Xizmatlar', en: 'Services' })
    groups.set(key, [...(groups.get(key) ?? []), it])
  }
  return (
    <Sec id={s.anchor} type="services" className="petal-services">
      <Head label={s.label} title={s.title} center>
        {s.intro ? (
          <p className="s__intro" data-reveal="up">
            {s.intro}
          </p>
        ) : null}
      </Head>
      <div className="petal-price">
        {[...groups].map(([name, items]) => (
          <div key={name} className="petal-price__group" data-reveal="up">
            <h3 className="petal-price__gname">{name}</h3>
            <ul>
              {items.map((it, i) => (
                <li key={i} className="petal-price__row">
                  <div>
                    <p className="petal-price__name">{it.title}</p>
                    {it.text ? <p className="petal-price__text">{it.text}</p> : null}
                  </div>
                  {it.price ? <span className="petal-price__val">{it.price}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Sec>
  )
}

/** Галерея как «до/после»: без фото — пара генеративных кадров, тусклый и сияющий. */
function Gallery({ section: s, site }: SectionProps<'gallery'>) {
  const p = palette(site)
  return (
    <Sec id={s.anchor} type="gallery" className="petal-gallery">
      <Head label={s.label} title={s.title} center />
      <div className="petal-gallery__grid">
        {s.items.map((it, i) => {
          const seed = `${site.slug}-ba${i}`
          const img = (filter?: boolean) =>
            it.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="media" src={it.image} alt={it.caption || `${site.name} — ${pick(site.lang, { ru: 'работа', uz: 'ish', en: 'result' })} ${i + 1}`} loading="lazy" style={filter ? { filter: 'saturate(.35) brightness(.92) contrast(.9)' } : undefined} />
            ) : (
              <Art className="media" seed={seed} colors={filter ? [p[0], p[3], p[3], p[2]] : p} kind="blobs" label={it.caption} />
            )
          return (
            <figure key={i} className="petal-gallery__item" data-reveal="up" data-delay={String((i % 3) * 0.08)}>
              <BeforeAfter before={img(true)} after={img(false)} label={it.caption || `${pick(site.lang, { ru: 'работа', uz: 'ish', en: 'result' })} ${i + 1}`} lang={site.lang} />
              {it.caption ? <figcaption>{it.caption}</figcaption> : null}
            </figure>
          )
        })}
      </div>
    </Sec>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, marquee: MarqueeSec, services: Services, gallery: Gallery },
}
