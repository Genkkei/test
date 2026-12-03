import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { Clock, Marquee, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { Media } from '@/motion/art'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { ProgressLine, RouteHeader } from './client'
import { KarvonMotion } from './motion'

/*
 * МАРШРУТ — Flexport, Maersk, Linear: тёмная навигационная карта, сигнальный оранжевый,
 * направления как табло отправлений, тарифы как таблица-калькулятор, этапы на линии пути.
 */

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <RouteHeader>
        <a href="#top" className="route-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          <i aria-hidden="true" />
          {site.name}
            </>
          )}
        </a>
        <nav className="route-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="route-header__side">
          <span className="route-status">
            <i aria-hidden="true" />
            {b.city || pick(site.lang, { ru: 'Ташкент', uz: 'Toshkent', en: 'Tashkent' })} <Clock lang={site.lang} />
          </span>
          {site.nav.cta.label ? (
            <a className="route-btn route-btn--sm" href={site.nav.cta.href} data-magnetic>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </RouteHeader>
      <main id="top">{children}</main>
      <KarvonMotion />
      <footer className="route-footer">
        <div className="route-footer__grid">
          <div className="route-footer__brand">
            <p className="route-logo">
              <i aria-hidden="true" />
              {site.name}
            </p>
            <p className="route-footer__tag">{site.tagline}</p>
          </div>
          <dl className="route-footer__facts">
            {b.phone ? (
              <div>
                <dt>{pick(site.lang, { ru: 'Диспетчерская', uz: 'Dispetcherlik', en: 'Dispatch' })}</dt>
                <dd>
                  <a href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>{b.phone}</a>
                </dd>
              </div>
            ) : null}
            {b.email ? (
              <div>
                <dt>{ui(site.lang, 'email')}</dt>
                <dd>
                  <a href={`mailto:${b.email}`}>{b.email}</a>
                </dd>
              </div>
            ) : null}
            {b.street ? (
              <div>
                <dt>{pick(site.lang, { ru: 'Склад и офис', uz: 'Ombor va ofis', en: 'Warehouse and office' })}</dt>
                <dd>{[b.street, b.city].filter(Boolean).join(', ')}</dd>
              </div>
            ) : null}
            {b.hours.length ? (
              <div>
                <dt>{ui(site.lang, 'hours')}</dt>
                <dd>{b.hours.map((h) => humanHours(h, site.lang)).join(', ')}</dd>
              </div>
            ) : null}
          </dl>
          <ul className="route-footer__social">
            {b.socials.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener me">
                  {s.name} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="route-footer__word" aria-hidden="true">
          {site.name}
        </p>
        <div className="route-footer__bar">
          <span>
            © {new Date().getFullYear()} {b.legalName || site.name}
          </span>
          <span>41.31° N · 69.24° E</span>
          <a href="#top">{ui(site.lang, 'toTop')} ↑</a>
        </div>
      </footer>
    </>
  )
}

const T = (lang: string, ru: string, uz: string, en: string) => pick(lang, { ru, uz, en })
const p2 = (n: number) => String(n).padStart(2, '0')

/* Карта маршрутов: Европа и Турция — слева, Китай — справа, точка назначения — в центре. */
const HUB = { x: 560, y: 250 }
const ORIGINS = [
  { key: 'eu', x: 120, y: 150, d: 'M120 150 C 260 60, 430 120, 560 250' },
  { key: 'tr', x: 250, y: 330, d: 'M250 330 C 340 260, 450 230, 560 250' },
  { key: 'cn', x: 1010, y: 300, d: 'M1010 300 C 880 160, 700 170, 560 250' },
  { key: 'gz', x: 960, y: 420, d: 'M960 420 C 860 420, 700 360, 560 250' },
]

/*
 * Маршруты (отпечаток karvon): на снимке порта проступает точечная карта, из Европы, Турции и Китая
 * прочерчиваются дуги к точке назначения, по ним идут грузы; карточка отслеживания считает срок.
 */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  const routes = site.sections.find((x) => x.type === 'services' && x.enabled)
  const first = routes && routes.type === 'services' ? routes.items[0] : undefined
  const city = site.business.city || T(site.lang, 'Ваш город', 'Sizning shahringiz', 'Your city')
  const labels: Record<string, string> = {
    eu: T(site.lang, 'Европа', 'Yevropa', 'Europe'),
    tr: T(site.lang, 'Стамбул', 'Istanbul', 'Istanbul'),
    cn: T(site.lang, 'Иу', 'Iu', 'Yiwu'),
    gz: T(site.lang, 'Гуанчжоу', 'Guanchjou', 'Guangzhou'),
  }
  const words = (s.title || site.name).split(' ')
  return (
    <section id={s.anchor || undefined} className="s s-hero kv-hero" data-kv-hero>
      <div className="kv-hero__photo" aria-hidden="true">
        {s.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.image} alt="" fetchPriority="high" decoding="async" />
        ) : null}
      </div>
      <svg className="kv-map" viewBox="60 60 1010 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <pattern id={`kv-dots-${site.slug}`} width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.3" />
          </pattern>
        </defs>
        <rect className="kv-map__dots" width="1100" height="520" fill={`url(#kv-dots-${site.slug})`} />
        {ORIGINS.map((o, i) => (
          <g key={o.key} style={{ ['--i' as string]: i }}>
            <path className="kv-arc" d={o.d} pathLength={1} />
            <circle className="kv-node" cx={o.x} cy={o.y} r="5" />
            <text className="kv-city" x={o.x} y={o.y - 14}>
              {labels[o.key]}
            </text>
            <circle className="kv-cargo" r="4" style={{ offsetPath: `path('${o.d}')` }} />
          </g>
        ))}
        <circle className="kv-hub__pulse" cx={HUB.x} cy={HUB.y} r="9" />
        <circle className="kv-hub" cx={HUB.x} cy={HUB.y} r="7" />
        <text className="kv-city kv-city--hub" x={HUB.x} y={HUB.y + 32}>
          {city}
        </text>
      </svg>
      <div className="kv-hero__inner">
        <div className="kv-hero__text">
          {s.eyebrow ? <p className="kv-eyebrow kv-in">{s.eyebrow}</p> : null}
          <h1 className="kv-title" aria-label={s.title || site.name}>
            {words.map((w, i) => (
              <span key={i} className="kv-title__mask" aria-hidden="true">
                <span className="kv-title__word" style={{ ['--i' as string]: i }}>
                  {w}
                </span>
              </span>
            ))}
          </h1>
          {s.subtitle ? <p className="kv-sub kv-in">{s.subtitle}</p> : null}
          <div className="route-hero__ctas kv-in">
            {s.cta.label ? (
              <a className="route-btn" href={s.cta.href || '#'} data-magnetic>
                {s.cta.label}
                <i aria-hidden="true">→</i>
              </a>
            ) : null}
            {s.ctaSecondary.label ? (
              <a className="route-btn route-btn--ghost" href={s.ctaSecondary.href || '#'}>
                {s.ctaSecondary.label}
              </a>
            ) : null}
          </div>
        </div>
        {first ? (
          <aside className="kv-track" aria-label={T(site.lang, 'Пример отправки', 'Jo‘natma namunasi', 'Sample shipment')}>
            <p className="kv-track__head">
              <span>{T(site.lang, 'Отслеживание', 'Kuzatuv', 'Tracking')}</span>
              <span className="kv-track__live">
                <i aria-hidden="true" /> {T(site.lang, 'в пути', 'yo‘lda', 'in transit')}
              </span>
            </p>
            <p className="kv-track__id">KV-{p2(24)}-0{p2(7)}</p>
            <p className="kv-track__name">{first.title}</p>
            <div className="kv-track__bar" aria-hidden="true">
              <span />
            </div>
            <p className="kv-track__row">
              <span>{first.tag}</span>
              <span>{first.price}</span>
            </p>
          </aside>
        ) : null}
      </div>
      {s.words.length ? (
        <div className="route-hero__ticker kv-ticker" aria-hidden="true">
          <Marquee items={s.words} speed={36} sep="●" />
        </div>
      ) : null}
    </section>
  )
}

/** «Китай → Ташкент» → ['Китай', 'Ташкент'] */
function split(title: string): [string, string] {
  const [a, b] = title.split(/\s*[→>—-]{1,2}\s*/)
  return [a || title, b || '']
}

function Services({ section: s, site }: SectionProps<'services'>) {
  const L = (ru: string, uz: string, en: string) => pick(site.lang, { ru, uz, en })
  return (
    <Sec id={s.anchor} type="services" className="route-board-sec">
      <Head label={s.label} title={s.title}>
        {s.intro ? (
          <p className="s__intro" data-reveal="up">
            {s.intro}
          </p>
        ) : null}
      </Head>
      <div className="route-board" role="table" aria-label={s.title || L('Направления', 'Yo‘nalishlar', 'Routes')}>
        <div className="route-board__head" role="row">
          <span role="columnheader">{L('Откуда', 'Qayerdan', 'From')}</span>
          <span role="columnheader">{L('Куда', 'Qayerga', 'To')}</span>
          <span role="columnheader">{L('Срок и транспорт', 'Muddat va transport', 'Transit and mode')}</span>
          <span role="columnheader">{L('Ставка', 'Tarif', 'Rate')}</span>
        </div>
        {s.items.map((it, i) => {
          const [from, to] = split(it.title)
          return (
            <div key={i} className="route-board__row" role="row" data-kv-row>
              <span role="cell" className="route-board__from">
                <b>{String(i + 1).padStart(2, '0')}</b>
                <span>{from}</span>
              </span>
              <span role="cell" className="route-board__to">
                <i aria-hidden="true">→</i>
                <span>{to}</span>
              </span>
              <span role="cell" className="route-board__tag">
                {it.tag}
              </span>
              <span role="cell" className="route-board__price">
                {it.price}
              </span>
              {it.text ? (
                <span role="cell" className="route-board__text">
                  {it.text}
                </span>
              ) : null}
            </div>
          )
        })}
      </div>
    </Sec>
  )
}

function Pricing({ section: s, site }: SectionProps<'pricing'>) {
  return (
    <Sec id={s.anchor} type="pricing" className="route-calc-sec">
      <Head label={s.label} title={s.title} />
      <div className="route-calc">
        {s.items.map((it, i) => (
          <article key={i} className={`route-calc__row${it.featured ? ' is-featured' : ''}`} data-kv-bill>
            <i className="kv-barcode" aria-hidden="true" />
            <div className="route-calc__name">
              <span className="route-calc__idx">{String.fromCharCode(65 + i)}</span>
              <h3>{it.name}</h3>
            </div>
            <ul className="route-calc__features">
              {it.features.map((f, j) => (
                <li key={j}>{f}</li>
              ))}
            </ul>
            <p className="route-calc__price">
              {it.price}
              {it.period ? <small>{it.period}</small> : null}
            </p>
          </article>
        ))}
      </div>
      <p className="route-calc__note">
        {pick(site.lang, {
          ru: 'Ставки ориентировочные: точную сумму считаем по весу, объёму и коду ТН ВЭД в течение часа.',
          uz: 'Tariflar taxminiy: aniq summani og‘irlik, hajm va TIF TN kodi bo‘yicha bir soat ichida hisoblaymiz.',
          en: 'Rates are indicative: we calculate the exact amount by weight, volume and HS code within an hour.',
        })}
      </p>
    </Sec>
  )
}

function Process({ section: s, site }: SectionProps<'process'>) {
  return (
    <Sec id={s.anchor} type="process" className="route-process">
      <Head label={s.label} title={s.title} />
      <ProgressLine>
        <i className="kv-pin" aria-hidden="true">
          <b />
        </i>
        <ol className="route-steps__list">
          {s.items.map((it, i) => (
            <li key={i} className="route-steps__item" data-kv-step>
              <span className="route-steps__node" aria-hidden="true">
                <i />
              </span>
              <span className="route-steps__km">{pick(site.lang, { ru: 'КП', uz: 'NP', en: 'CP' })} {String(i + 1).padStart(2, '0')}</span>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
            </li>
          ))}
        </ol>
      </ProgressLine>
    </Sec>
  )
}

/** О компании — двери контейнера: створки расходятся от центра, открывая снимок склада. */
function About({ section: s, site, art }: SectionProps<'about'>) {
  return (
    <section id={s.anchor || undefined} className="s s-about kv-about" data-kv-about>
      <div className="kv-wrap kv-about__grid">
        <figure className="kv-box">
          <Media src={s.image} alt={s.title || site.name} seed={`${site.slug}-about`} colors={palette(site)} kind={art} className="media" />
          <i className="kv-box__door kv-box__door--l" aria-hidden="true" />
          <i className="kv-box__door kv-box__door--r" aria-hidden="true" />
          <span className="kv-box__code" aria-hidden="true">KVNU 402417 · 40&apos; HC</span>
        </figure>
        <div className="kv-about__text">
          {s.label ? <p className="s__label">{s.label}</p> : null}
          {s.title ? <h2 className="kv-h2">{s.title}</h2> : null}
          <p className="kv-about__body">{s.text}</p>
        </div>
      </div>
    </section>
  )
}

/** Цифры — борта контейнеров: число набирается счётчиком, рёбра контейнера проступают. */
function Stats({ section: s }: SectionProps<'stats'>) {
  return (
    <section id={s.anchor || undefined} className="s s-stats kv-stats">
      <div className="kv-wrap kv-stats__grid">
        {s.items.map((it, i) => (
          <div key={i} className="kv-stat" data-kv-stat>
            <p className="kv-stat__v">
              <b data-kv-count={it.value.replace(/\s/g, '')}>{it.value}</b>
              {it.suffix ? <small>{it.suffix}</small> : null}
            </p>
            <p className="kv-stat__l">{it.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

/** Отзывы — статусы доставки: точка на линии загорается, карточка встаёт со штампом «Доставлено». */
function Testimonials({ section: s, site }: SectionProps<'testimonials'>) {
  return (
    <section id={s.anchor || undefined} className="s s-testimonials kv-log">
      <div className="kv-wrap">
        <header className="kv-head">
          {s.label ? <p className="s__label">{s.label}</p> : null}
          {s.title ? <h2 className="kv-h2">{s.title}</h2> : null}
        </header>
        <ol className="kv-log__list">
          {s.items.map((it, i) => (
            <li key={i} className="kv-log__item" data-kv-log>
              <span className="kv-log__dot" aria-hidden="true" />
              <p className="kv-log__status">
                ✓ {T(site.lang, 'Доставлено', 'Yetkazildi', 'Delivered')} · <span>{it.role}</span>
              </p>
              <blockquote>{it.quote}</blockquote>
              <p className="kv-log__who">{it.author}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** Вопросы — ответ раскрывается по высоте. */
function Faq({ section: s }: SectionProps<'faq'>) {
  return (
    <section id={s.anchor || undefined} className="s s-faq kv-faq">
      <div className="kv-wrap kv-split">
        <header className="kv-head">
          {s.label ? <p className="s__label">{s.label}</p> : null}
          {s.title ? <h2 className="kv-h2">{s.title}</h2> : null}
        </header>
        <div>
          {s.items.map((it, i) => (
            <details key={i} className="kv-faq__item" data-kv-faq open={i === 0}>
              <summary>
                <span className="kv-faq__no">{p2(i + 1)}</span>
                <span className="kv-faq__q">{it.q}</span>
                <i aria-hidden="true" />
              </summary>
              <div className="kv-faq__a">
                <p>{it.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Связь — инвойс под сканером: луч проходит по листу, строки считаются, справа — кнопка. */
function Contact({ section: s, site }: SectionProps<'contact'>) {
  const b = site.business
  return (
    <section id={s.anchor || undefined} className="s s-contact kv-scan" data-kv-scan>
      <div className="kv-wrap kv-scan__grid">
        <div className="kv-scan__text">
          {s.label ? <p className="s__label">{s.label}</p> : null}
          {s.title ? <h2 className="kv-h2">{s.title}</h2> : null}
          {s.text ? <p className="kv-scan__lead">{s.text}</p> : null}
          <div className="route-hero__ctas">
            {s.cta.label ? (
              <a className="route-btn" href={s.cta.href || (b.phone ? `tel:${b.phone.replace(/[^\d+]/g, '')}` : '#')} data-magnetic>
                {s.cta.label}
                <i aria-hidden="true">→</i>
              </a>
            ) : null}
          </div>
        </div>
        <div className="kv-invoice" aria-hidden="true">
          <p className="kv-invoice__h">INVOICE · CN → UZ</p>
          {['HS 8516.71', 'GW 420 kg', 'CBM 2.8 m³', 'INCOTERMS FCA', 'ETA 18–22'].map((r, i) => (
            <p key={r} className="kv-invoice__row" style={{ ['--i' as string]: i }}>
              <span>{r}</span>
              <b>✓</b>
            </p>
          ))}
          <i className="kv-invoice__beam" />
        </div>
      </div>
    </section>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, about: About, services: Services, pricing: Pricing, stats: Stats, process: Process, testimonials: Testimonials, faq: Faq, contact: Contact },
}
