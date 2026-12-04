import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { Marquee, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { SizeBoard } from './client'
import { KofeMotion } from './motion'

/*
 * ОКОШКО — кофе навынос в духе Dutch Bros и Joe & the Juice: всё крупно и быстро. Огромный
 * гротеск, стакан с крышкой, табло «готовится №…», меню-плитки с переключателем S·M·L,
 * точки сети — список с пульсирующими маркерами, отзывы — чеки.
 */

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`


function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <header className="kiosk-header">
        <a href="#top" className="kiosk-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          {site.name}
            </>
          )}
        </a>
        <nav className="kiosk-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="kiosk-header__side">
          {b.hours[0] ? <span className="kiosk-open">● {humanHours(b.hours[0], site.lang)}</span> : null}
          {site.nav.cta.label ? (
            <a className="kiosk-btn kiosk-btn--sm" href={site.nav.cta.href}>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <KofeMotion />
      <footer className="kiosk-footer">
        <p className="kiosk-footer__word" aria-hidden="true">
          {site.name}
        </p>
        <div className="kiosk-footer__cols">
          <p>{site.tagline}</p>
          <p>
            <b>{ui(site.lang, 'address')}</b>
            {[b.street, b.city].filter(Boolean).join(', ')}
          </p>
          <p>
            <b>{ui(site.lang, 'phone')}</b>
            {b.phone ? <a href={tel(b.phone)}>{b.phone}</a> : null}
          </p>
          <p className="kiosk-footer__social">
            {b.socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                {s.name} ↗
              </a>
            ))}
          </p>
        </div>
        <p className="kiosk-footer__bottom">
          <span>
            © {new Date().getFullYear()} {b.legalName || site.name}
          </span>
          <a href="#top">↑ {ui(site.lang, 'toTop')}</a>
        </p>
      </footer>
    </>
  )
}

const T = (lang: string, ru: string, uz: string, en: string) => pick(lang, { ru, uz, en })

/*
 * Первый экран — стакан с вашим заказом (отпечаток kofego): снимок стакана в руке выезжает снизу, на него
 * «шлёпается» наклейка заказа — номер отсчитывается, строки печатаются, «готово» загорается. Вход — CSS.
 */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  const menu = site.sections.find((x) => x.type === 'menu' && x.enabled)
  const first = menu && menu.type === 'menu' ? menu.groups[0]?.items[0] : undefined
  return (
    <section id={s.anchor || undefined} className="s s-hero kiosk-hero kf-hero" data-kf-hero>
      <div className="kiosk-hero__text">
        {s.eyebrow ? <p className="kiosk-hero__eyebrow kf-in">{s.eyebrow}</p> : null}
        <h1 className="kiosk-hero__title kf-title" aria-label={s.title || site.name}>
          {(s.title || site.name).split(' ').map((w, i) => (
            <span key={i} className="kf-title__mask" aria-hidden="true">
              <span style={{ ['--i' as string]: i }}>{w}</span>
            </span>
          ))}
        </h1>
        {s.subtitle ? <p className="kiosk-hero__sub kf-in kf-in--2">{s.subtitle}</p> : null}
        <div className="kiosk-hero__ctas kf-in kf-in--3">
          {s.cta.label ? (
            <a className="kiosk-btn" href={s.cta.href || '#'} data-magnetic>
              {s.cta.label} →
            </a>
          ) : null}
          {s.ctaSecondary.label ? (
            <a className="kiosk-btn kiosk-btn--ghost" href={s.ctaSecondary.href || '#'}>
              {s.ctaSecondary.label}
            </a>
          ) : null}
        </div>
      </div>
      <div className="kf-visual">
        <figure className="kf-photo">
          {s.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.image} alt={s.title || site.name} fetchPriority="high" decoding="async" />
          ) : null}
        </figure>
        <div className="kf-sticker" aria-hidden="true">
          <p className="kf-sticker__head">
            <span>{site.name}</span>
            <b className="kf-sticker__no">#052</b>
          </p>
          <p className="kf-sticker__line kf-l1">{first?.name || 'Капучино'} · M · 350 {T(site.lang, 'мл', 'ml', 'ml')}</p>
          <p className="kf-sticker__line kf-l2">{T(site.lang, 'Для', 'Uchun', 'For')}: {T(site.lang, 'вас', 'siz', 'you')} ☺</p>
          <p className="kf-sticker__ready kf-l3">● {T(site.lang, 'готово', 'tayyor', 'ready')} · 1:58</p>
        </div>
      </div>
    </section>
  )
}

function MarqueeSec({ section: s, site }: SectionProps<'marquee'>) {
  if (!s.items.length) return null
  return (
    <section className="s s-marquee kiosk-band" aria-label={s.title || ui(site.lang, 'keywords')}>
      <Marquee items={s.items} speed={26} sep="✺" />
    </section>
  )
}

function Menu({ section: s, site }: SectionProps<'menu'>) {
  return (
    <Sec id={s.anchor} type="menu" className="kiosk-menu-sec">
      <Head label={s.label} title={s.title} />
      <SizeBoard
        groups={s.groups}
        sizes={[pick(site.lang, { ru: '250 мл', uz: '250 ml', en: '250 ml' }), pick(site.lang, { ru: '350 мл', uz: '350 ml', en: '350 ml' }), pick(site.lang, { ru: '450 мл', uz: '450 ml', en: '450 ml' })]}
        orderHref={site.nav.cta.href || '#contact'}
        orderLabel={pick(site.lang, { ru: 'Заказать', uz: 'Buyurtma', en: 'Order' })}
      />
    </Sec>
  )
}

function Services({ section: s, site }: SectionProps<'services'>) {
  return (
    <Sec id={s.anchor} type="services" className="kiosk-spots-sec">
      <Head label={s.label} title={s.title}>
        {s.intro ? <p className="s__intro">{s.intro}</p> : null}
      </Head>
      <div className="kiosk-spots">
        <div className="kiosk-map" aria-hidden="true">
          {s.items.map((_, i) => (
            <span key={i} className="kiosk-map__pin" style={{ left: `${[22, 64, 40, 78, 30, 55, 14, 70][i % 8]}%`, top: `${[30, 22, 58, 62, 80, 42, 60, 84][i % 8]}%`, ['--d' as string]: `${i * 0.35}s` }} />
          ))}
        </div>
        <ol className="kiosk-spots__list">
          {s.items.map((it, i) => (
            <li key={i} data-kf-spot>
              <span className="kiosk-spots__n">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{it.title}</h3>
                {it.text ? <p>{it.text}</p> : null}
              </div>
              {it.tag || it.price ? <span className="kiosk-spots__tag">{it.tag || it.price}</span> : null}
            </li>
          ))}
        </ol>
      </div>
      <p className="kiosk-spots__hint">{pick(site.lang, { ru: 'Заказ можно забрать на любой точке сети', uz: 'Buyurtmani tarmoqning istalgan nuqtasidan olish mumkin', en: 'Pick up your order at any spot in the chain' })}</p>
    </Sec>
  )
}

function Process({ section: s }: SectionProps<'process'>) {
  return (
    <Sec id={s.anchor} type="process" className="kiosk-steps-sec">
      <Head label={s.label} title={s.title} />
      <ol className="kiosk-steps">
        {s.items.map((it, i) => (
          <li key={i} data-kf-step>
            <span className="kiosk-steps__big">{i + 1}</span>
            <svg className="kf-timer" viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="20" cy="20" r="16" pathLength={1} />
            </svg>
            <h3>{it.title}</h3>
            <p>{it.text}</p>
          </li>
        ))}
      </ol>
    </Sec>
  )
}

function Stats({ section: s }: SectionProps<'stats'>) {
  return (
    <Sec id={s.anchor} type="stats" className="kiosk-stats-sec">
      <dl className="kiosk-stats">
        {s.items.map((it, i) => (
          <div key={i} className="kiosk-stat" data-kf-stat>
            <dd>
              <span data-kf-count={it.value}>{it.value}</span>
              <small>{it.suffix}</small>
            </dd>
            <dt>{it.label}</dt>
          </div>
        ))}
      </dl>
    </Sec>
  )
}

function Testimonials({ section: s, site }: SectionProps<'testimonials'>) {
  return (
    <Sec id={s.anchor} type="testimonials" className="kiosk-receipts-sec">
      <Head label={s.label} title={s.title} />
      <div className="kiosk-receipts">
        {s.items.map((it, i) => (
          <figure key={i} className="kiosk-receipt" data-kf-receipt>
            <p className="kiosk-receipt__head">
              <span>{site.name}</span>
              <span>#{String(1042 + i * 17)}</span>
            </p>
            <blockquote>{it.quote}</blockquote>
            <figcaption>
              — {it.author}
            </figcaption>
            <span className="kiosk-receipt__bars" aria-hidden="true" />
          </figure>
        ))}
      </div>
    </Sec>
  )
}

/** Вопросы — окошко выдачи: вопрос на чеке-кнопке, ответ выезжает по высоте. */
function Faq({ section: s }: SectionProps<'faq'>) {
  return (
    <Sec id={s.anchor} type="faq" className="kf-faq">
      <Head label={s.label} title={s.title} />
      <div className="kf-faq__list">
        {s.items.map((it, i) => (
          <details key={i} className="kf-faq__item" data-kf-faq>
            <summary>
              <span className="kf-faq__no">{String(i + 1).padStart(2, '0')}</span>
              <span className="kf-faq__q">{it.q}</span>
              <i aria-hidden="true" />
            </summary>
            <div className="kf-faq__a">
              <p>{it.a}</p>
            </div>
          </details>
        ))}
      </div>
    </Sec>
  )
}

/** Заказ — тёмное окошко островка: стакан с заказом едет по стойке к кнопке. */
function Contact({ section: s, site }: SectionProps<'contact'>) {
  const b = site.business
  return (
    <section id={s.anchor || undefined} className="s s-contact kf-window" data-kf-window>
      <div className="kf-window__in">
        <div>
          <p className="kf-window__label">{s.label}</p>
          <h2 className="kf-window__title">{s.title}</h2>
          {s.text ? <p className="kf-window__text">{s.text}</p> : null}
          <div className="kiosk-hero__ctas">
            {s.cta.label ? (
              <a className="kiosk-btn" href={s.cta.href || '#'} data-magnetic>
                {s.cta.label} →
              </a>
            ) : null}
            {b.phone ? (
              <a className="kiosk-btn kiosk-btn--ghost kf-ghost-light" href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>
                {b.phone}
              </a>
            ) : null}
          </div>
        </div>
        <div className="kf-counter" aria-hidden="true">
          <i className="kf-counter__bar" />
          <span className="kf-counter__cup">
            <b>#052</b>
            <em>● {T(site.lang, 'готово', 'tayyor', 'ready')}</em>
          </span>
        </div>
      </div>
    </section>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, marquee: MarqueeSec, menu: Menu, services: Services, process: Process, stats: Stats, testimonials: Testimonials, faq: Faq, contact: Contact },
}
