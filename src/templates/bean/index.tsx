import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { OriginMotion } from './motion'

/*
 * ЗЕРНО — обжарочная в духе Onyx Coffee Lab, Square Mile и Sey: тёмный лист, моноширинные
 * данные, медь. Первый экран — живой профиль обжарки: кривая температуры зерна рисуется по
 * фазам (сушка, Майяр, развитие), таймер идёт вместе с ней. Происхождения — строки с
 * колесом вкуса, подписка — пачки кофе с этикеткой.
 */

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`

/** Профиль обжарки: температура зерна (BT), скорость роста (RoR) и фазы. Координаты — минуты × °C. */
function RoastCurve({ site }: { site: Site }) {
  const W = 600
  const H = 320
  const x = (min: number) => 40 + (min / 12) * (W - 60)
  const y = (c: number) => H - 30 - ((c - 80) / 150) * (H - 60)
  // BT: падение после загрузки (turning point), затем выпуклый рост до 212 °C к 11:40
  const bt: [number, number][] = [[0, 200], [0.6, 120], [1.2, 96], [2, 104], [3, 124], [4, 142], [5, 158], [6, 171], [7, 182], [8, 191], [9, 199], [10, 205], [11, 210], [11.7, 212]]
  const ror: [number, number][] = [[1.2, 220], [2, 205], [3, 190], [4, 176], [5, 164], [6, 152], [7, 142], [8, 132], [9, 124], [10, 116], [11, 108], [11.7, 104]]
  const path = (pts: [number, number][]) => pts.map(([m, c], i) => `${i ? 'L' : 'M'}${x(m).toFixed(1)} ${y(c).toFixed(1)}`).join(' ')
  const phases = [
    { from: 0, to: 4.5, label: pick(site.lang, { ru: 'сушка', uz: 'quritish', en: 'drying' }) },
    { from: 4.5, to: 9.4, label: pick(site.lang, { ru: 'Майяр', uz: 'Mayyar', en: 'Maillard' }) },
    { from: 9.4, to: 11.7, label: pick(site.lang, { ru: 'развитие', uz: 'rivojlanish', en: 'development' }) },
  ]
  return (
    <svg className="bean-curve" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={pick(site.lang, { ru: 'Профиль обжарки', uz: 'Qovurish profili', en: 'Roast profile' })}>
      {phases.map((p, i) => (
        <g key={i}>
          <rect className={`bean-curve__phase bean-curve__phase--${i}`} x={x(p.from)} y={20} width={x(p.to) - x(p.from)} height={H - 50} />
          <text className="bean-curve__plabel" x={x(p.from) + 8} y={36}>
            {p.label}
          </text>
        </g>
      ))}
      {[100, 150, 200].map((c) => (
        <g key={c}>
          <line className="bean-curve__grid" x1={40} x2={W - 20} y1={y(c)} y2={y(c)} />
          <text className="bean-curve__axis" x={6} y={y(c) + 4}>
            {c}°
          </text>
        </g>
      ))}
      {[0, 3, 6, 9, 12].map((m) => (
        <text key={m} className="bean-curve__axis" x={x(m) - 8} y={H - 8}>
          {String(m).padStart(2, '0')}:00
        </text>
      ))}
      <path className="bean-curve__ror" d={path(ror)} pathLength={1} />
      <path className="bean-curve__bt" d={path(bt)} pathLength={1} />
      <circle className="bean-curve__crack" cx={x(9.4)} cy={y(199)} r={5} />
      <text className="bean-curve__note" x={x(9.4) - 66} y={y(199) - 14}>
        {pick(site.lang, { ru: 'первый крэк', uz: 'birinchi chirsillash', en: 'first crack' })}
      </text>
    </svg>
  )
}

/** Колесо вкуса: шесть осей, значения — из названия лота (одинаковы при каждом рендере). */
function Radar({ seed, labels }: { seed: string; labels: string[] }) {
  let h = 0
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const vals = labels.map((_, i) => 0.35 + (((h >> (i * 4)) & 15) / 15) * 0.6)
  const pt = (i: number, r: number) => {
    const a = (Math.PI * 2 * i) / labels.length - Math.PI / 2
    return `${(Math.cos(a) * r * 70).toFixed(1)},${(Math.sin(a) * r * 70).toFixed(1)}`
  }
  return (
    <svg className="bean-radar" viewBox="-100 -100 200 200" aria-hidden="true">
      {[0.33, 0.66, 1].map((r) => (
        <polygon key={r} className="bean-radar__ring" points={labels.map((_, i) => pt(i, r)).join(' ')} />
      ))}
      <polygon className="bean-radar__shape" points={vals.map((v, i) => pt(i, v)).join(' ')} />
      {labels.map((l, i) => {
        const [lx, ly] = pt(i, 1.24).split(',').map(Number)
        return (
          <text key={l} x={lx} y={ly + 3} textAnchor="middle" className="bean-radar__label">
            {l}
          </text>
        )
      })}
    </svg>
  )
}

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <header className="bean-header">
        <a href="#top" className="bean-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          <span className="bean-logo__seed" aria-hidden="true" />
          {site.name}
            </>
          )}
        </a>
        <nav className="bean-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="bean-header__side">
          {site.nav.cta.label ? (
            <a className="bean-btn bean-btn--sm" href={site.nav.cta.href}>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <OriginMotion />
      <footer className="bean-footer">
        <p className="bean-footer__word" aria-hidden="true">
          {site.name}
        </p>
        <div className="bean-footer__grid">
          <p className="bean-footer__tag">{site.tagline}</p>
          <div>
            <p className="bean-k">{ui(site.lang, 'address')}</p>
            <p>{[b.street, b.city].filter(Boolean).join(', ')}</p>
          </div>
          <div>
            <p className="bean-k">{ui(site.lang, 'hours')}</p>
            {b.hours.map((h) => (
              <p key={h}>{humanHours(h, site.lang)}</p>
            ))}
          </div>
          <div>
            <p className="bean-k">{pick(site.lang, { ru: 'Связь', uz: 'Aloqa', en: 'Contact' })}</p>
            {b.phone ? (
              <p>
                <a href={tel(b.phone)}>{b.phone}</a>
              </p>
            ) : null}
            {b.socials.map((s) => (
              <p key={s.url}>
                <a href={s.url} target="_blank" rel="noopener me">
                  {s.name} ↗
                </a>
              </p>
            ))}
          </div>
        </div>
        <p className="bean-footer__bottom">
          <span>
            © {new Date().getFullYear()} {b.legalName || site.name}
          </span>
          <a href="#top">{ui(site.lang, 'toTop')} ↑</a>
        </p>
      </footer>
    </>
  )
}

function Hero({ section: s, site }: SectionProps<'hero'>) {
  return (
    <section id={s.anchor || undefined} className="s s-hero bean-hero or-hero" data-or-hero>
      {s.image ? (
        <figure className="or-beans" aria-hidden="true">
          <img src={s.image} alt="" />
        </figure>
      ) : null}
      <div className="or-hero__inner">
        <div className="or-bag">
          <div className="or-bag__strip" aria-hidden="true">
            <span>{pick(site.lang, { ru: 'надорвать здесь', uz: 'shu yerdan yirting', en: 'tear here' })}</span>
            <span>✂ — — — — — — — — — — — — —</span>
          </div>
          <div className="or-bag__label">
            {s.eyebrow ? <p className="or-bag__eyebrow">{s.eyebrow}</p> : null}
            <h1 className="or-bag__title">{s.title || site.name}</h1>
            {s.subtitle ? <p className="or-bag__sub">{s.subtitle}</p> : null}
            {s.words.length ? (
              <dl className="or-bag__lots">
                {s.words.map((w, i) => (
                  <div key={w}>
                    <dt>LOT {String(i + 1).padStart(3, '0')}</dt>
                    <dd>{w}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <div className="or-bag__ctas">
              {s.cta.label ? (
                <a className="bean-btn or-btn" href={s.cta.href || '#'} data-magnetic>
                  {s.cta.label}
                </a>
              ) : null}
              {s.ctaSecondary.label ? (
                <a className="bean-link or-link" href={s.ctaSecondary.href || '#'}>
                  {s.ctaSecondary.label} →
                </a>
              ) : null}
            </div>
            <p className="or-bag__stamp" aria-hidden="true">
              {pick(site.lang, { ru: 'обжарено во вторник', uz: 'seshanba qovurilgan', en: 'roasted on tuesday' })}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Происхождения: страна и ферма, обработка и высота, ноты чипами, колесо вкуса справа. */
function Works({ section: s, site }: SectionProps<'works'>) {
  const axes = [
    pick(site.lang, { ru: 'сладость', uz: 'shirinlik', en: 'sweet' }),
    pick(site.lang, { ru: 'кислота', uz: 'nordonlik', en: 'acidity' }),
    pick(site.lang, { ru: 'тело', uz: 'tana', en: 'body' }),
    pick(site.lang, { ru: 'фрукты', uz: 'meva', en: 'fruit' }),
    pick(site.lang, { ru: 'цветы', uz: 'gul', en: 'floral' }),
    pick(site.lang, { ru: 'какао', uz: 'kakao', en: 'cocoa' }),
  ]
  return (
    <Sec id={s.anchor} type="works" className="bean-origins-sec">
      <Head label={s.label} title={s.title} />
      <ol className="bean-origins">
        {s.items.map((it, i) => (
          <li key={i} className={`bean-origin${it.image ? ' has-photo' : ''}`} data-or-lot>
            <span className="bean-origin__no">{String(i + 1).padStart(2, '0')}</span>
            {it.image ? (
              <figure className="or-lot__photo">
                <img src={it.image} alt={it.title} loading="lazy" />
              </figure>
            ) : null}
            <div className="bean-origin__main">
              <h3 className="bean-origin__name">{it.title}</h3>
              <p className="bean-origin__meta">{[it.category, it.year].filter(Boolean).join(' · ')}</p>
              {it.text ? (
                <ul className="bean-origin__notes">
                  {it.text.split(',').map((n) => (
                    <li key={n}>{n.trim()}</li>
                  ))}
                </ul>
              ) : null}
            </div>
            <Radar seed={it.title} labels={axes} />
          </li>
        ))}
      </ol>
    </Sec>
  )
}

/** Подписка: тарифы как пачки кофе с этикеткой. */
function Pricing({ section: s, site }: SectionProps<'pricing'>) {
  return (
    <Sec id={s.anchor} type="pricing" className="bean-subs-sec">
      <Head label={s.label} title={s.title} />
      <div className="bean-subs">
        {s.items.map((p, i) => (
          <article key={i} className={`bean-bag${p.featured ? ' is-featured' : ''}`} data-or-bag>
            <div className="bean-bag__top" aria-hidden="true">
              <span />
            </div>
            <div className="bean-bag__label">
              <p className="bean-k">{p.featured ? pick(site.lang, { ru: 'чаще выбирают', uz: 'ko‘proq tanlashadi', en: 'most chosen' }) : `№ ${String(i + 1).padStart(2, '0')}`}</p>
              <h3 className="bean-bag__name">{p.name}</h3>
              <p className="bean-bag__price">
                {p.price} <small>{p.period}</small>
              </p>
              <ul>
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <a className="bean-btn bean-btn--full" href={site.nav.cta.href || '#contact'}>
                {pick(site.lang, { ru: 'Оформить', uz: 'Rasmiylashtirish', en: 'Subscribe' })}
              </a>
            </div>
          </article>
        ))}
      </div>
    </Sec>
  )
}

/** Цифры — паспорт обжарки: профиль температуры рисуется при прокрутке, рядом строки спецификации. */
function Stats({ section: s, site }: SectionProps<'stats'>) {
  return (
    <Sec id={s.anchor} type="stats" className="bean-spec-sec">
      <div className="bean-spec">
        <div className="or-spec__left">
          <Head label={s.label} title={s.title} />
          <div className="bean-panel or-curve" data-or-curve>
            <div className="bean-panel__head">
              <span>{pick(site.lang, { ru: 'Профиль обжарки', uz: 'Qovurish profili', en: 'Roast profile' })}</span>
              <span className="bean-clock">11:42</span>
            </div>
            <RoastCurve site={site} />
          </div>
        </div>
        <dl>
          {s.items.map((it, i) => (
            <div key={i} className="bean-spec__row" data-or-row>
              <dt>{it.label}</dt>
              <dd>
                <span data-or-count={it.value}>{it.value}</span>
                {it.suffix ? <small> {it.suffix}</small> : null}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Sec>
  )
}

/** Путь зерна: горизонтальная шкала, шаги-точки на линии. */
function Process({ section: s }: SectionProps<'process'>) {
  return (
    <Sec id={s.anchor} type="process" className="bean-path-sec">
      <Head label={s.label} title={s.title} />
      <ol className="bean-path" data-or-path>
        {s.items.map((it, i) => (
          <li key={i} className="bean-path__step" data-or-step>
            <span className="bean-path__dot" aria-hidden="true" />
            <p className="bean-k">{String(i + 1).padStart(2, '0')}</p>
            <h3>{it.title}</h3>
            <p>{it.text}</p>
          </li>
        ))}
      </ol>
    </Sec>
  )
}

/** Отзывы — каппинг-листы: билет с перфорацией слева, номер листа, оценка словами гостя. */
function Testimonials({ section: s, site }: SectionProps<'testimonials'>) {
  return (
    <Sec id={s.anchor} type="testimonials" className="or-tickets-sec">
      <Head label={s.label} title={s.title} />
      <div className="or-tickets">
        {s.items.map((it, i) => (
          <figure key={i} className="or-ticket" data-or-ticket>
            <p className="bean-k">
              {pick(site.lang, { ru: 'каппинг-лист', uz: 'kapping varag‘i', en: 'cupping sheet' })} № {String(i + 1).padStart(2, '0')}
            </p>
            <blockquote>{it.quote}</blockquote>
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
    <Sec id={s.anchor} type="faq" className="or-faq">
      <Head label={s.label} title={s.title} />
      <div className="or-faq__list">
        {s.items.map((it, i) => (
          <details key={i} className="or-faq__item" data-or-faq>
            <summary>
              <span className="or-faq__no">Q.{String(i + 1).padStart(2, '0')}</span>
              <span>{it.q}</span>
              <i aria-hidden="true" />
            </summary>
            <div className="or-faq__a">
              <p>{it.a}</p>
            </div>
          </details>
        ))}
      </div>
    </Sec>
  )
}

/** Контакты — наклейка на пачку: адрес, часы и телефон строками паспорта, линия отрыва внизу. */
function Contact({ section: s, site }: SectionProps<'contact'>) {
  const b = site.business
  return (
    <section id={s.anchor || undefined} className="s s-contact or-sticker-sec" data-or-sticker>
      <div className="or-sticker">
        <p className="s__label">{s.label}</p>
        <h2 className="or-sticker__title">{s.title}</h2>
        {s.text ? <p className="or-sticker__text">{s.text}</p> : null}
        <dl className="or-sticker__rows">
          <div>
            <dt>{ui(site.lang, 'address')}</dt>
            <dd>{[b.street, b.city].filter(Boolean).join(', ')}</dd>
          </div>
          <div>
            <dt>{ui(site.lang, 'hours')}</dt>
            <dd>{b.hours.map((h) => humanHours(h, site.lang)).join(', ')}</dd>
          </div>
          {b.phone ? (
            <div>
              <dt>{pick(site.lang, { ru: 'Телефон', uz: 'Telefon', en: 'Phone' })}</dt>
              <dd>
                <a href={tel(b.phone)}>{b.phone}</a>
              </dd>
            </div>
          ) : null}
        </dl>
        <span className="or-sticker__perf" aria-hidden="true" />
        {s.cta.label ? (
          <a className="bean-btn" href={s.cta.href || '#'} data-magnetic>
            {s.cta.label}
          </a>
        ) : null}
      </div>
    </section>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, works: Works, pricing: Pricing, stats: Stats, process: Process, testimonials: Testimonials, faq: Faq, contact: Contact },
}
