import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { MobileMenu, Marquee } from '@/motion/widgets'
import { Head, Shell as Sec } from '@/components/sections'
import { humanHours, pick, ui } from '@/lib/i18n'
import { navLinks, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { RoastHeader, TiltShelf } from './client'

/* ОБЖАРКА — Blue Bottle, Onyx Coffee Lab, Sey: крафтовая бумага, один синий,
   узкий плакатный гротеск. Сорта — пачки на полке с этикеткой, путь зерна — штампы
   по маршруту, первый экран — синее окно с чашкой и живым паром. */

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`

function Bean({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <ellipse cx="20" cy="20" rx="12" ry="16" transform="rotate(30 20 20)" fill="currentColor" />
      <path d="M13 9c7 6 7 16 14 22" fill="none" stroke="var(--bg)" strokeWidth="2.2" strokeLinecap="round" transform="rotate(2 20 20)" />
    </svg>
  )
}

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <RoastHeader>
        <a href="#top" className="rs-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop')}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          <Bean className="rs-logo__bean" />
          <span>{site.name}</span>
            </>
          )}
        </a>
        <nav className="rs-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="rs-header__side">
          {site.nav.cta.label ? (
            <a className="rs-btn rs-btn--blue rs-btn--sm" href={site.nav.cta.href} data-magnetic>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </RoastHeader>
      <main id="top">{children}</main>
      <footer className="rs-footer">
        <div className="rs-footer__top">
          <div className="rs-stamp" aria-hidden="true">
            <svg viewBox="0 0 120 120">
              <defs>
                <path id="rs-ring" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
              </defs>
              <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="60" cy="60" r="32" fill="none" stroke="currentColor" strokeWidth="1" />
              <text>
                <textPath href="#rs-ring">{`${site.name} · ${pick(site.lang, { ru: `обжарено в ${b.city || 'Ташкенте'}`, uz: `${b.city || 'Toshkent'}da qovurilgan`, en: `roasted in ${b.city || 'Tashkent'}` })} · ${b.founded || ''} · `}</textPath>
              </text>
            </svg>
            <Bean className="rs-stamp__bean" />
          </div>
          <p className="rs-footer__tag">{site.tagline}</p>
          <div className="rs-footer__cols">
            <div>
              <h3>{pick(site.lang, { ru: 'Кофейня', uz: 'Qahvaxona', en: 'Café' })}</h3>
              <p>{[b.street, b.city].filter(Boolean).join(', ')}</p>
              {b.hours.map((h) => (
                <p key={h}>{humanHours(h, site.lang)}</p>
              ))}
            </div>
            <div>
              <h3>{pick(site.lang, { ru: 'Связь', uz: 'Aloqa', en: 'Contact' })}</h3>
              {b.phone ? <a href={tel(b.phone)}>{b.phone}</a> : null}
              {b.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : null}
            </div>
            <div>
              <h3>{pick(site.lang, { ru: 'Соцсети', uz: 'Ijtimoiy tarmoqlar', en: 'Social' })}</h3>
              {b.socials.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                  {s.name}
                </a>
              ))}
            </div>
          </div>
        </div>
        <p className="rs-footer__word" aria-hidden="true" style={{ ['--len' as string]: site.name.length }}>
          {site.name}
        </p>
        <p className="rs-footer__legal">
          © {new Date().getFullYear()} {b.legalName || site.name}
        </p>
      </footer>
    </>
  )
}

/* Кривая обжарки (отпечаток bodrost, craft.skeleton roast-curve-horizon): температура зерна
   две минуты ползёт вверх, на первом крэке кривая трескается, и под ней поднимается фото
   лотка с горячим зерном. Кривая остаётся горизонтом экрана: над ней — заголовок, под ней — зерно.
   y в процентах высоты: у загрузки — короткий провал (зерно забрало тепло), потом рост. */
const CRACK = 0.78
function curveY(x: number, lo: number, hi: number) {
  const dip = 4 * Math.exp(-(((x - 0.06) / 0.05) ** 2))
  return lo + dip - (lo - hi) * x ** 2.1
}
function curve(lo: number, hi: number) {
  const pts = Array.from({ length: 41 }, (_, i) => [i * 2.5, curveY(i / 40, lo, hi)] as const)
  return {
    d: pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' '),
    clip: `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(', ')}, 100% 100%, 0% 100%)`,
  }
}
const DESK = { lo: 88, hi: 20 }
const MOB = { lo: 95, hi: 66 }
const pct = (n: number) => `${n.toFixed(2)}%`

function Hero({ section: s, site }: SectionProps<'hero'>) {
  const desk = curve(DESK.lo, DESK.hi)
  const mob = curve(MOB.lo, MOB.hi)
  const lines = titleLines(s.title || site.name)
  const points = [0.46, 0.6, 0.7, 0.9].slice(0, s.words.length)
  return (
    <section
      id={s.anchor || undefined}
      className="s s-hero bd-hero"
      style={{
        ['--clip' as string]: desk.clip,
        ['--clip-m' as string]: mob.clip,
        ['--kx' as string]: pct(CRACK * 100),
        ['--ky' as string]: pct(curveY(CRACK, DESK.lo, DESK.hi)),
        ['--ky-m' as string]: pct(curveY(CRACK, MOB.lo, MOB.hi)),
      }}
    >
      <div className="bd-photo" aria-hidden="true">
        <div className="bd-photo__rise">
          {s.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.image} alt="" fetchPriority="high" decoding="async" />
          ) : null}
        </div>
      </div>
      <svg className="bd-curve bd-curve--d" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={desk.d} pathLength={1} vectorEffect="non-scaling-stroke" />
      </svg>
      <svg className="bd-curve bd-curve--m" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={mob.d} pathLength={1} vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="bd-crack" aria-hidden="true">
        <svg viewBox="-50 -50 100 100">
          <path d="M0 0 L-9 -6 L-14 -17 L-26 -21 M0 0 L7 -10 L5 -22 L13 -34 M0 0 L14 2 L24 -6 L37 -4 M0 0 L-6 11 L-17 15 M0 0 L9 12 L8 24" pathLength={1} />
        </svg>
        <span className="bd-crack__tag">{pick(site.lang, { ru: '1-й крэк', uz: '1-chi krek', en: '1st crack' })}</span>
      </div>
      <dl className="bd-readout" aria-hidden="true">
        <div>
          <dt>{pick(site.lang, { ru: 'время', uz: 'vaqt', en: 'time' })}</dt>
          <dd className="bd-readout__time" />
        </div>
        <div>
          <dt>{pick(site.lang, { ru: 'зерно', uz: 'don', en: 'bean' })}</dt>
          <dd className="bd-readout__temp" />
        </div>
      </dl>
      {s.words.length ? (
        <ul className="bd-points" aria-label={pick(site.lang, { ru: 'Напитки', uz: 'Ichimliklar', en: 'Drinks' })}>
          {s.words.map((w, i) => (
            <li key={w} className={(points[i] ?? 0) > 0.8 ? 'is-left' : undefined} style={{ ['--x' as string]: pct((points[i] ?? 0.5) * 100), ['--y' as string]: pct(curveY(points[i] ?? 0.5, DESK.lo, DESK.hi)), ['--i' as string]: i }}>
              <span>{w}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="bd-hero__text">
        {s.eyebrow ? <p className="bd-hero__eyebrow bd-in">{s.eyebrow}</p> : null}
        <h1 className="bd-title" aria-label={s.title || site.name}>
          {lines.map((l, i) => (
            <span key={i} className="bd-title__mask" aria-hidden="true">
              <span className="bd-title__line" style={{ ['--i' as string]: i }}>
                {l}
              </span>
            </span>
          ))}
        </h1>
        {s.subtitle ? <p className="bd-hero__sub bd-in">{s.subtitle}</p> : null}
        <div className="bd-hero__ctas bd-in">
          {s.cta.label ? (
            <a className="rs-btn rs-btn--blue" href={s.cta.href || '#'} data-magnetic>
              {s.cta.label}
            </a>
          ) : null}
          {s.ctaSecondary.label ? (
            <a className="rs-btn rs-btn--line" href={s.ctaSecondary.href || '#'}>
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

const BAG_TONES = ['#2f5bd3', '#c9572f', '#5f6b3a', '#d8a531', '#2b1d14', '#8a3b5c']

function Services({ section: s }: SectionProps<'services'>) {
  return (
    <Sec id={s.anchor} type="services" className="rs-shelf-sec">
      <Head label={s.label} title={s.title}>
        {s.intro ? (
          <p className="s__intro" data-reveal="up">
            {s.intro}
          </p>
        ) : null}
      </Head>
      <TiltShelf>
        {s.items.map((it, i) => {
          const notes = it.text.split(/[,;·]/).map((n) => n.trim()).filter(Boolean)
          return (
            <article key={i} className="rs-bag" data-reveal="up" data-delay={String((i % 3) * 0.08)} style={{ ['--tone' as string]: BAG_TONES[i % BAG_TONES.length] }}>
              <div className="rs-bag__body">
                <span className="rs-bag__crimp" aria-hidden="true" />
                <div className="rs-bag__label">
                  <Bean className="rs-bag__bean" />
                  <p className="rs-bag__no">№ {String(i + 1).padStart(3, '0')}</p>
                  <h3 className="rs-bag__name">{it.title}</h3>
                  {it.tag ? <p className="rs-bag__origin">{it.tag}</p> : null}
                  <ul className="rs-bag__notes">
                    {notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </div>
              </div>
              {it.price ? <p className="rs-bag__price">{it.price}</p> : null}
            </article>
          )
        })}
      </TiltShelf>
    </Sec>
  )
}

function Process({ section: s }: SectionProps<'process'>) {
  return (
    <Sec id={s.anchor} type="process" className="rs-route-sec">
      <Head label={s.label} title={s.title} />
      <ol className="rs-route">
        {s.items.map((it, i) => (
          <li key={i} className="rs-route__step" data-reveal="up" data-delay={String(i * 0.1)}>
            <span className="rs-route__stamp">
              <b>{String(i + 1).padStart(2, '0')}</b>
            </span>
            <h3>{it.title}</h3>
            <p>{it.text}</p>
          </li>
        ))}
      </ol>
    </Sec>
  )
}

function MarqueeSec({ section: s, site }: SectionProps<'marquee'>) {
  return (
    <section className="s s-marquee rs-tape" aria-label={s.title || pick(site.lang, { ru: 'О кофе', uz: 'Qahva haqida', en: 'About the coffee' })}>
      <Marquee items={s.items} speed={34} sep="●" />
    </section>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, services: Services, process: Process, marquee: MarqueeSec },
}
