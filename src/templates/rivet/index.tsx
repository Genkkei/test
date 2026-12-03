import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { Calculator, type CalcType } from './client'
import { KarkasMotion } from './motion'

/*
 * ЗАКЛЁПКА — металлоконструкции и навесы, подача инженерного бюро: тёмная синька с сеткой,
 * ферма первого экрана прорисовывается по стержням с размерными линиями, тарифы — живой
 * калькулятор «ширина × длина × цена за м²», этапы — диаграмма Ганта, работы — чертежи.
 */

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`

/** Ферма навеса: пояса, раскосы, стойки. Вариант по номеру — односкатный, двускатный, арочный. */
function Truss({ n = 0, w = 600, className = '', reveal = true }: { n?: number; w?: number; className?: string; reveal?: boolean }) {
  const k = n % 3
  const h = 300
  const top = (x: number) => (k === 0 ? 70 + (x / w) * 50 : k === 1 ? 60 + Math.abs(x - w / 2) * (60 / (w / 2)) : 140 - Math.sin((Math.PI * x) / w) * 90)
  const panels = 10
  const bars: string[] = []
  const chord: string[] = []
  const lower: string[] = []
  for (let i = 0; i <= panels; i++) {
    const x = (w / panels) * i
    chord.push(`${i ? 'L' : 'M'}${x} ${top(x)}`)
    lower.push(`${i ? 'L' : 'M'}${x} ${top(x) + 34}`)
    bars.push(`M${x} ${top(x)} V${top(x) + 34}`)
    if (i < panels) {
      const x2 = (w / panels) * (i + 1)
      bars.push(i % 2 ? `M${x} ${top(x)} L${x2} ${top(x2) + 34}` : `M${x} ${top(x) + 34} L${x2} ${top(x2)}`)
    }
  }
  const cols = [0, w / 2, w].filter((_, i) => k === 1 || i !== 1)
  return (
    <svg className={`rivet-draw ${className}`} viewBox={`-40 0 ${w + 80} ${h + 40}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true" {...(reveal ? { 'data-reveal': 'fade' } : {})}>
      <path pathLength={1} className="rivet-chord" d={chord.join(' ')} />
      <path pathLength={1} className="rivet-chord" d={lower.join(' ')} />
      <path pathLength={1} className="rivet-web" d={bars.join(' ')} />
      {cols.map((x) => (
        <g key={x}>
          <path pathLength={1} className="rivet-col" d={`M${x} ${top(x) + 34} V${h}`} />
          <path pathLength={1} className="rivet-base" d={`M${x - 16} ${h} H${x + 16}`} />
        </g>
      ))}
      <path pathLength={1} className="rivet-ground" d={`M-30 ${h} H${w + 30}`} />
      <g className="rivet-dim">
        <path d={`M0 ${h + 22} H${w} M0 ${h + 14} V${h + 30} M${w} ${h + 14} V${h + 30}`} />
        <text x={w / 2} y={h + 18}>{(w / 100).toFixed(1)} m</text>
        <path d={`M${w + 22} ${top(w) + 34} V${h} M${w + 14} ${top(w) + 34} H${w + 30} M${w + 14} ${h} H${w + 30}`} />
        <text x={w + 34} y={(top(w) + 34 + h) / 2}>{((h - top(w) - 34) / 60).toFixed(1)} m</text>
      </g>
      {cols.map((x) => (
        <circle key={`n${x}`} cx={x} cy={top(x) + 34} r={4} className="rivet-node" />
      ))}
    </svg>
  )
}

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <header className="rivet-header">
        <a href="#top" className="rivet-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          <svg viewBox="0 0 36 28" aria-hidden="true">
            <path d="M2 24 L18 4 L34 24 Z M10 24 L18 14 L26 24 M18 4 V24" />
          </svg>
          <span>{site.name}</span>
            </>
          )}
        </a>
        <nav className="rivet-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="rivet-header__side">
          {b.phone ? (
            <a className="rivet-header__tel" href={tel(b.phone)}>
              {b.phone}
            </a>
          ) : null}
          {site.nav.cta.label ? (
            <a className="rivet-btn rivet-btn--sm" href={site.nav.cta.href}>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <KarkasMotion />
      <footer className="rivet-footer">
        <div className="rivet-footer__stamp">
          <table>
            <tbody>
              <tr>
                <th>{pick(site.lang, { ru: 'Организация', uz: 'Tashkilot', en: 'Company' })}</th>
                <td colSpan={3}>{b.legalName || site.name}</td>
              </tr>
              <tr>
                <th>{ui(site.lang, 'address')}</th>
                <td colSpan={3}>{[b.street, b.city].filter(Boolean).join(', ')}</td>
              </tr>
              <tr>
                <th>{ui(site.lang, 'phone')}</th>
                <td>{b.phone ? <a href={tel(b.phone)}>{b.phone}</a> : '—'}</td>
                <th>{ui(site.lang, 'hours')}</th>
                <td>{b.hours.map((h) => humanHours(h, site.lang)).join(' · ')}</td>
              </tr>
              <tr>
                <th>{pick(site.lang, { ru: 'Сети', uz: 'Tarmoqlar', en: 'Social' })}</th>
                <td colSpan={3}>
                  {b.socials.map((s) => (
                    <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                      {s.name}
                    </a>
                  ))}
                </td>
              </tr>
            </tbody>
          </table>
          <p className="rivet-footer__name">{site.brand?.logo ? <Logo site={site} variant="footer" /> : site.name}</p>
        </div>
        <div className="rivet-footer__bottom">
          <span>
            © {new Date().getFullYear()} {b.legalName || site.name}
          </span>
          <span>{pick(site.lang, { ru: 'Лист 1 из 1 · масштаб 1:100', uz: 'Varaq 1 / 1 · masshtab 1:100', en: 'Sheet 1 of 1 · scale 1:100' })}</span>
          <a href="#top">↑ {ui(site.lang, 'toTop')}</a>
        </div>
      </footer>
    </>
  )
}

const T = (lang: string, ru: string, uz: string, en: string) => pick(lang, { ru, uz, en })
const p2 = (n: number) => String(n).padStart(2, '0')

/*
 * Чертёж становится сталью (отпечаток karkas): на синьке прорисовывается ферма — земля, стойки, пояса,
 * раскосы, размеры; сверху падает снег, сбоку дует ветер, рядом считается нагрузка; затем под
 * чертежом проступает снимок настоящего металла, а линии остаются поверх, как калька.
 */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  const words = (s.title || site.name).split(' ')
  return (
    <section id={s.anchor || undefined} className="s s-hero kk-hero" data-kk-hero>
      <div className="kk-hero__photo" aria-hidden="true">
        {s.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.image} alt="" fetchPriority="high" decoding="async" />
        ) : null}
      </div>
      <div className="kk-hero__grid" aria-hidden="true" />
      <div className="kk-hero__inner">
        <div className="kk-hero__text">
          {s.eyebrow ? <p className="kk-eyebrow kk-in">{s.eyebrow}</p> : null}
          <h1 className="kk-title" aria-label={s.title || site.name}>
            {words.map((w, i) => (
              <span key={i} className="kk-title__mask" aria-hidden="true">
                <span className="kk-title__word" style={{ ['--i' as string]: i }}>
                  {w}
                </span>
              </span>
            ))}
          </h1>
          {s.subtitle ? <p className="kk-sub kk-in">{s.subtitle}</p> : null}
          <div className="rivet-hero__ctas kk-in">
            {s.cta.label ? (
              <a className="rivet-btn" href={s.cta.href || '#'} data-magnetic>
                {s.cta.label}
              </a>
            ) : null}
            {s.ctaSecondary.label ? (
              <a className="rivet-btn rivet-btn--ghost" href={s.ctaSecondary.href || '#'}>
                {s.ctaSecondary.label}
              </a>
            ) : null}
          </div>
        </div>
        <div className="kk-hero__draw">
          <div className="kk-loads" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
              <i key={i} className="kk-snow" style={{ ['--x' as string]: `${8 + i * 10.5}%`, ['--i' as string]: i }} />
            ))}
            {Array.from({ length: 4 }, (_, i) => (
              <i key={i} className="kk-wind" style={{ ['--y' as string]: `${26 + i * 13}%`, ['--i' as string]: i }} />
            ))}
          </div>
          <Truss n={1} reveal={false} className="kk-truss" />
          <dl className="kk-calc" aria-hidden="true">
            <div>
              <dt>{T(site.lang, 'снег', 'qor', 'snow')}</dt>
              <dd>
                <b data-kk-num="0.7">0.0</b> {T(site.lang, 'кПа', 'kPa', 'kPa')}
              </dd>
            </div>
            <div>
              <dt>{T(site.lang, 'ветер', 'shamol', 'wind')}</dt>
              <dd>
                <b data-kk-num="0.38">0.00</b> {T(site.lang, 'кПа', 'kPa', 'kPa')}
              </dd>
            </div>
            <div>
              <dt>{T(site.lang, 'запас', 'zaxira', 'margin')}</dt>
              <dd>
                <b data-kk-num="1.35">0.00</b>
              </dd>
            </div>
          </dl>
          {s.words.length ? (
            <ul className="rivet-hero__specs kk-specs">
              {s.words.map((w, i) => (
                <li key={w} style={{ ['--i' as string]: i }}>
                  <span>{String.fromCharCode(65 + i)}</span>
                  {w}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  )
}

/** Рулетка: шкала с сантиметрами и метрами едет за прокруткой, между метрами — виды конструкций. */
function Ruler({ section: s, site }: SectionProps<'marquee'>) {
  if (!s.items.length) return null
  const row = s.items.map((w, i) => (
    <span key={i} className="kk-ruler__m">
      <b>{i + 1} m</b>
      <em>{w}</em>
    </span>
  ))
  return (
    <section className="s s-marquee kk-ruler" aria-label={s.title || ui(site.lang, 'keywords')}>
      <div className="kk-ruler__tape" data-kk-ruler>
        <div className="kk-ruler__row">{row}</div>
        <div className="kk-ruler__row" aria-hidden="true">{row}</div>
      </div>
    </section>
  )
}

/** Цифры — размерные линии: стрелки размера раздвигаются, число встаёт посередине. */
function Stats({ section: s }: SectionProps<'stats'>) {
  return (
    <section id={s.anchor || undefined} className="s s-stats kk-dims">
      <div className="kk-wrap">
        {s.label ? <p className="kk-label">{s.label}</p> : null}
        <dl className="kk-dims__list">
          {s.items.map((it, i) => (
            <div key={i} className="kk-dim" data-kk-dim>
              <i className="kk-dim__line" aria-hidden="true" />
              <dd>
                {it.value}
                {it.suffix ? <small>{it.suffix}</small> : null}
              </dd>
              <dt>{it.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/** Отзывы — штампы приёмки: строки штампа заполняются, внизу встаёт отметка «Принято». */
function Testimonials({ section: s, site }: SectionProps<'testimonials'>) {
  return (
    <section id={s.anchor || undefined} className="s s-testimonials kk-acts">
      <div className="kk-wrap">
        <header className="kk-head">
          {s.label ? <p className="kk-label">{s.label}</p> : null}
          {s.title ? <h2 className="kk-h2">{s.title}</h2> : null}
        </header>
        <div className="kk-acts__list">
          {s.items.map((it, i) => (
            <figure key={i} className="kk-act" data-kk-act>
              <p className="kk-act__head">
                <span>{T(site.lang, 'Акт', 'Dalolatnoma', 'Act')} № {p2(i + 1)}</span>
                <span>{it.role}</span>
              </p>
              <blockquote>{it.quote}</blockquote>
              <figcaption>
                <span>{it.author}</span>
                <b className="kk-act__ok">✓ {T(site.lang, 'Принято', 'Qabul qilindi', 'Accepted')}</b>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Вопросы: номер пункта, вопрос, ответ раскрывается по высоте. */
function Faq({ section: s }: SectionProps<'faq'>) {
  return (
    <section id={s.anchor || undefined} className="s s-faq kk-faq">
      <div className="kk-wrap kk-split">
        <header className="kk-head">
          {s.label ? <p className="kk-label">{s.label}</p> : null}
          {s.title ? <h2 className="kk-h2">{s.title}</h2> : null}
        </header>
        <div>
          {s.items.map((it, i) => (
            <details key={i} className="kk-faq__item" data-kk-faq open={i === 0}>
              <summary>
                <span className="kk-faq__no">{p2(i + 1)}</span>
                <span className="kk-faq__q">{it.q}</span>
                <i aria-hidden="true" />
              </summary>
              <div className="kk-faq__a">
                <p>{it.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Связь — уровень: пузырёк гуляет и встаёт ровно в середину, когда раздел доходит до центра экрана. */
function Contact({ section: s, site }: SectionProps<'contact'>) {
  const b = site.business
  return (
    <section id={s.anchor || undefined} className="s s-contact kk-level-sec" data-kk-level>
      <div className="kk-wrap kk-level">
        <div className="kk-level__tool" aria-hidden="true">
          <span className="kk-level__vial">
            <i className="kk-level__mark" />
            <i className="kk-level__mark kk-level__mark--r" />
            <i className="kk-level__bubble" />
          </span>
          <small>0.0°</small>
        </div>
        {s.label ? <p className="kk-label">{s.label}</p> : null}
        {s.title ? <h2 className="kk-h2 kk-level__title">{s.title}</h2> : null}
        {s.text ? <p className="kk-level__text">{s.text}</p> : null}
        <div className="kk-level__row">
          {s.cta.label ? (
            <a className="rivet-btn" href={s.cta.href || (b.phone ? tel(b.phone) : '#')} data-magnetic>
              {s.cta.label}
            </a>
          ) : null}
          {b.phone ? (
            <a className="kk-level__tel" href={tel(b.phone)}>
              {b.phone}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  )
}

/** Конструкции: карточки-чертежи с маркой «КМ-01», ценой и сроком. */
function Services({ section: s }: SectionProps<'services'>) {
  return (
    <Sec id={s.anchor} type="services" className="rivet-types-sec">
      <Head label={s.label} title={s.title}>
        {s.intro ? (
          <p className="s__intro" data-reveal="up">
            {s.intro}
          </p>
        ) : null}
      </Head>
      <ul className="rivet-types">
        {s.items.map((it, i) => (
          <li key={i} className="rivet-type" data-kk-type>
            <span className="rivet-type__mark">KM-{String(i + 1).padStart(2, '0')}</span>
            <Truss n={i} w={420} className="rivet-type__draw" reveal={false} />
            <h3>{it.title}</h3>
            {it.text ? <p>{it.text}</p> : null}
            <div className="rivet-type__foot">
              {it.price ? <b>{it.price}</b> : null}
              {it.tag ? <span>{it.tag}</span> : null}
            </div>
          </li>
        ))}
      </ul>
    </Sec>
  )
}

/** Тарифы как калькулятор: цена за м² из тарифов сайта, площадь задаёт посетитель. */
function Pricing({ section: s, site }: SectionProps<'pricing'>) {
  const types: CalcType[] = s.items
    .map((it) => ({ name: it.name, rate: Number(it.price.replace(/[^\d]/g, '')) || 0, unit: it.period, features: it.features }))
    .filter((t) => t.rate > 0)
  return (
    <Sec id={s.anchor} type="pricing" className="rivet-calc-sec">
      <Head label={s.label} title={s.title} />
      <Calculator types={types} lang={site.lang} cta={site.nav.cta} />
    </Sec>
  )
}

/** Этапы — диаграмма Ганта: полоса каждого шага начинается там, где кончилась предыдущая. */
function Process({ section: s, site }: SectionProps<'process'>) {
  const n = s.items.length || 1
  return (
    <Sec id={s.anchor} type="process" className="rivet-gantt-sec">
      <Head label={s.label} title={s.title} />
      <div className="rivet-gantt" style={{ ['--n' as string]: n }}>
        <div className="rivet-gantt__weeks" aria-hidden="true">
          {Array.from({ length: n }, (_, i) => (
            <span key={i}>
              {pick(site.lang, { ru: 'Нед.', uz: 'Hafta', en: 'Wk' })} {i + 1}
            </span>
          ))}
        </div>
        <ol>
          {s.items.map((it, i) => (
            <li key={i} style={{ ['--i' as string]: i }}>
              <div className="rivet-gantt__label">
                <span>{String(i + 1).padStart(2, '0')}</span>
                <h3>{it.title}</h3>
                <p>{it.text}</p>
              </div>
              <div className="rivet-gantt__track">
                <i className="rivet-gantt__bar" data-kk-bar />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Sec>
  )
}

/** Работы — листы чертежей: рамка, штамп, схема конструкции или фото. */
function Works({ section: s, site }: SectionProps<'works'>) {
  return (
    <Sec id={s.anchor} type="works" className="rivet-sheets-sec">
      <Head label={s.label} title={s.title} />
      <div className="rivet-sheets">
        {s.items.map((it, i) => {
          const body = (
            <>
              <figure className="rivet-sheet__media">
                {it.image ? <img src={it.image} alt={it.title} loading="lazy" decoding="async" /> : null}
                <span className="kk-sheet__plan" aria-hidden="true">
                  <Truss n={i + 1} w={500} reveal={false} />
                </span>
              </figure>
              <div className="rivet-sheet__stamp">
                <span>{[it.category, it.year].filter(Boolean).join(' · ')}</span>
                <h3>{it.title}</h3>
                {it.text ? <p>{it.text}</p> : null}
              </div>
            </>
          )
          return it.href ? (
            <a key={i} className="rivet-sheet" href={it.href} data-cursor={ui(site.lang, 'open')} data-kk-sheet>
              {body}
            </a>
          ) : (
            <article key={i} className="rivet-sheet" data-kk-sheet>
              {body}
            </article>
          )
        })}
      </div>
    </Sec>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, marquee: Ruler, services: Services, pricing: Pricing, process: Process, works: Works, stats: Stats, testimonials: Testimonials, faq: Faq, contact: Contact },
}
