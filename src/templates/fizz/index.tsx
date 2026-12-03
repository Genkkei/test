import { pick } from '@/lib/i18n'
import { Logo } from '@/components/brand/Logo'
import type { Site } from '@/lib/schema'
import { Marquee, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec } from '@/components/sections'
import { navLinks, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { Can, FizzHeader } from './client'

/** Цвета вкусов: акцент сайта первым, дальше фиксированная «газировочная» палитра. */
const FLAVORS = ['#ff4d1c', '#c8f53b', '#ff5fa2', '#3f7bff', '#ffcf2e', '#22c9a0']
function flavorColor(site: Site, i: number) {
  return i === 0 ? site.theme.accent : FLAVORS[i % FLAVORS.length]
}

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  return (
    <>
      <FizzHeader>
        <a href="#top" className="fizz-logo" aria-label={`${site.name} — ${pick(site.lang, { ru: 'наверх', uz: 'yuqoriga', en: 'back to top' })}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          {site.name}
            </>
          )}
        </a>
        <nav className="fizz-nav" aria-label={pick(site.lang, { ru: 'Разделы', uz: 'Bo‘limlar', en: 'Sections' })}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="fizz-header__side">
          {site.nav.cta.label ? (
            <a className="fizz-cta" href={site.nav.cta.href} data-magnetic>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </FizzHeader>
      <main id="top">{children}</main>
      <footer className="fizz-footer">
        <Marquee items={[site.tagline || site.name, site.name, site.tagline || site.name, site.name]} className="marquee fizz-footer__mq" speed={30} sep="●" />
        <div className="fizz-footer__grid">
          <div>
            <p className="fizz-sticker">{pick(site.lang, { ru: 'Связь', uz: 'Aloqa', en: 'Contact' })}</p>
            {site.business.phone ? <a href={`tel:${site.business.phone.replace(/[^\d+]/g, '')}`}>{site.business.phone}</a> : null}
            {site.business.email ? <a href={`mailto:${site.business.email}`}>{site.business.email}</a> : null}
          </div>
          <div>
            <p className="fizz-sticker">{pick(site.lang, { ru: 'Адрес', uz: 'Manzil', en: 'Address' })}</p>
            <span>{[site.business.street, site.business.city].filter(Boolean).join(', ')}</span>
          </div>
          <div>
            <p className="fizz-sticker">{pick(site.lang, { ru: 'Соцсети', uz: 'Ijtimoiy tarmoqlar', en: 'Social' })}</p>
            {site.business.socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                {s.name}
              </a>
            ))}
          </div>
        </div>
        <p className="fizz-footer__word" aria-hidden="true" style={{ ['--len' as string]: site.name.length }}>
          {site.name}
        </p>
        <p className="fizz-footer__legal">
          © {new Date().getFullYear()} {site.business.legalName || site.name}. {pick(site.lang, { ru: 'Тонизирующий напиток. Не рекомендуется детям, беременным и кормящим.', uz: 'Tetiklashtiruvchi ichimlik. Bolalar, homilador va emizikli ayollarga tavsiya etilmaydi.', en: 'Energy drink. Not recommended for children or pregnant or breastfeeding women.' })}
        </p>
      </footer>
    </>
  )
}

/*
 * Запотевшее стекло (отпечаток coldbrew, craft.skeleton fogged-glass-bands): экран — матовое
 * холодное стекло с каплями конденсата, в центре крошечный счёт настаивания 0 → 18 ч. Потом три
 * мазка ладонью расчищают три полосы: в каждой — резкое макро колд-брю со льдом и одно слово
 * заголовка. Полосы и размытый слой показывают один и тот же кадр (одна сетка координат), поэтому
 * расчищенное место точно совпадает с тем, что под стеклом.
 */
function bands(title: string): string[] {
  const parts = title.split(/(?<=[.!?])\s+/).filter(Boolean)
  if (parts.length > 1 && parts.length <= 4) return parts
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

function Hero({ section: s, site }: SectionProps<'hero'>) {
  const lines = bands(s.title || site.name)
  const img = s.image
  return (
    <section id={s.anchor || undefined} className="s s-hero cb-hero" style={{ ['--n' as string]: lines.length }}>
      <div className="cb-frost" aria-hidden="true">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt="" fetchPriority="high" decoding="async" />
        ) : null}
      </div>
      <p className="cb-count" aria-hidden="true">
        <span className="cb-count__n" />
        <small>{pick(site.lang, { ru: 'настаивается', uz: 'damlanmoqda', en: 'steeping' })}</small>
      </p>
      <h1 className="cb-title" aria-label={s.title || site.name}>
        {lines.map((l, i) => (
          <span key={i} className="cb-band" style={{ ['--i' as string]: i }} aria-hidden="true">
            {img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="cb-band__img" src={img} alt="" decoding="async" />
            ) : null}
            <span className="cb-band__word">{l}</span>
            <i className="cb-drip" />
          </span>
        ))}
      </h1>
      <div className="cb-copy">
        {s.eyebrow ? <p className="cb-eyebrow cb-in">{s.eyebrow}</p> : null}
        {s.subtitle ? <p className="cb-sub cb-in">{s.subtitle}</p> : null}
        <div className="cb-ctas cb-in">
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

/** Вкусы — карточки-продукты с собственной банкой. */
function Services({ section: s, site }: SectionProps<'services'>) {
  return (
    <Sec id={s.anchor} type="services" className="fizz-flavors">
      <Head label={s.label} title={s.title}>
        {s.intro ? (
          <p className="s__intro" data-reveal="up">
            {s.intro}
          </p>
        ) : null}
      </Head>
      <div className="fizz-flavors__grid">
        {s.items.map((it, i) => (
          <article key={i} className="fizz-flavor" style={{ ['--fl' as string]: flavorColor(site, i) }} data-reveal="up" data-delay={String((i % 3) * 0.08)}>
            <div className="fizz-flavor__stage">
              <Can strip={pick(site.lang, { ru: '0% сахара · 250 мл', uz: '0% shakar · 250 ml', en: '0% sugar · 250 ml' })} name={site.name} flavor={it.title} color={flavorColor(site, i)} live={false} className="can--card" />
              {it.tag ? <span className="fizz-flavor__tag">{it.tag}</span> : null}
            </div>
            <div className="fizz-flavor__body">
              <h3>{it.title}</h3>
              {it.text ? <p>{it.text}</p> : null}
            </div>
            {it.price ? <p className="fizz-flavor__price">{it.price}</p> : null}
          </article>
        ))}
      </div>
    </Sec>
  )
}

function MarqueeSec({ section: s, site }: SectionProps<'marquee'>) {
  return (
    <section className="s s-marquee fizz-band" aria-label={s.title || pick(site.lang, { ru: 'Ключевые слова', uz: 'Kalit so‘zlar', en: 'Keywords' })}>
      <Marquee items={s.items} speed={28} sep="✱" />
      <Marquee items={s.items} className="marquee fizz-band__back" speed={34} sep="✱" />
    </section>
  )
}

function About({ section: s }: SectionProps<'about'>) {
  return (
    <Sec id={s.anchor} type="about" className="fizz-about">
      {s.label ? (
        <p className="fizz-sticker" data-reveal="scale">
          {s.label}
        </p>
      ) : null}
      <h2 className="fizz-about__title" data-split="words">
        {s.title}
      </h2>
      {s.text ? (
        <p className="fizz-about__text" data-reveal="up">
          {s.text}
        </p>
      ) : null}
    </Sec>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, services: Services, marquee: MarqueeSec, about: About },
}
