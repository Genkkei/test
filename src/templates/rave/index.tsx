import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { Marquee, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { pick, ui } from '@/lib/i18n'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { Live, Scramble } from './client'
import { Media } from '@/motion/art'

function hoursOf(site: Site): [number, number] {
  const m = site.business.hours[0]?.match(/(\d{2}):\d{2}-(\d{2}):\d{2}/)
  return m ? [Number(m[1]), Number(m[2])] : [22, 6]
}

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const [o, c] = hoursOf(site)
  const b = site.business
  return (
    <>
      <header className="rv-header">
        <a href="#top" className="rv-logo" aria-label={`${site.name} — ${pick(site.lang, { ru: 'наверх', uz: 'yuqoriga', en: 'back to top' })}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          {site.name.toUpperCase()}://{(b.city || 'tashkent').toUpperCase()}
            </>
          )}
        </a>
        <Live open={o} close={c} />
        <nav className="rv-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              [<Scramble text={l.label} />]
            </a>
          ))}
        </nav>
        <div className="rv-header__side">
          {site.nav.cta.label ? (
            <a className="rv-btn" href={site.nav.cta.href} data-magnetic>
              {site.nav.cta.label} ↗
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <footer className="rv-footer">
        <p className="rv-footer__word" aria-hidden="true">
          {site.name}
        </p>
        <div className="rv-footer__grid">
          <p>
            <span>&gt; ADDRESS</span>
            {[b.street, b.city].filter(Boolean).join(', ')}
          </p>
          <p>
            <span>&gt; OPEN</span>
            {b.hours.map((h) => humanHours(h, site.lang)).join(' / ')}
          </p>
          <p>
            <span>&gt; CONTACT</span>
            {b.phone ? <a href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>{b.phone}</a> : null}
            {b.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : null}
          </p>
          <p>
            <span>&gt; FOLLOW</span>
            {b.socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                {s.name}
              </a>
            ))}
          </p>
        </div>
        <p className="rv-footer__legal">
          © {new Date().getFullYear()} {b.legalName || site.name} · 18+ · {site.tagline}
        </p>
      </footer>
    </>
  )
}

/*
 * ПОДВАЛ (basement) — ремейк первого экрана, отпечаток craft: stairwell-descent / laser-scan-descent.
 * Вход — спуск: чёрный экран, ступени прочерчиваются одна под другой, счётчик глубины идёт «−0 → −6 м».
 * Потом лаймовый лазер проходит экран сверху вниз и над собой открывает танцпол (фото), строки заголовка
 * выходят из-под маски, по углам загораются метки пульта. Дальше тишина: раз в несколько секунд тусклый
 * проход лазера по фото. Всё на CSS с первой отрисовки, без ожидания скрипта; «меньше движения» — без входа.
 * Кривая сайта — 0.7,0,0.2,1 (медленный старт, длинный хвост — как спуск в темноту).
 */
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

function Hero({ section: s, site }: SectionProps<'hero'>) {
  const ls = titleLines(s.title || site.name)
  const floor = pick(site.lang, { ru: '−1 этаж', uz: '−1 qavat', en: 'level −1' })
  return (
    <section id={s.anchor || undefined} className="s s-hero bm-hero">
      <div className="bm-photo" aria-hidden="true">
        <Media src={s.image} alt="" seed={`${site.slug}-hero`} colors={palette(site)} kind="stripes" className="media" />
      </div>
      <i className="bm-sweep" aria-hidden="true" />
      <div className="bm-gate" aria-hidden="true">
        <p className="bm-gate__label">
          <span>{site.name}</span>
          <span>{floor}</span>
        </p>
        <ol className="bm-stairs">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} style={{ ['--i' as string]: i }} />
          ))}
        </ol>
        <p className="bm-depth">
          <b className="bm-depth__n" />
          <small>{pick(site.lang, { ru: 'м', uz: 'm', en: 'm' })}</small>
        </p>
        <i className="bm-laser" />
      </div>
      <div className="bm-hud" aria-hidden="true">
        <span className="bm-hud__c bm-hud__tl">{floor} · {(site.business.city || '').toUpperCase()}</span>
        <span className="bm-hud__c bm-hud__tr">
          <i className="bm-beat" /> 128 BPM
        </span>
      </div>
      <div className="bm-hero__inner">
        {s.eyebrow ? <p className="bm-hero__eyebrow bm-in" style={{ ['--i' as string]: 0 }}>{s.eyebrow}</p> : null}
        <h1 className="bm-title" aria-label={s.title || site.name}>
          {ls.map((l, i) => (
            <span key={i} className="bm-title__mask" aria-hidden="true">
              <span className="bm-title__line" style={{ ['--i' as string]: i }}>{l}</span>
            </span>
          ))}
        </h1>
        <div className="bm-hero__foot">
          {s.subtitle ? <p className="bm-hero__sub bm-in" style={{ ['--i' as string]: 1 }}>{s.subtitle}</p> : null}
          {s.words.length ? (
            <ul className="bm-hero__tags bm-in" style={{ ['--i' as string]: 2 }}>
              {s.words.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          ) : null}
          <div className="bm-hero__ctas bm-in" style={{ ['--i' as string]: 3 }}>
            {s.cta.label ? (
              <a className="rv-btn rv-btn--xl" href={s.cta.href || '#'}>
                {s.cta.label} ↗
              </a>
            ) : null}
            {s.ctaSecondary.label ? (
              <a className="rv-btn rv-btn--ghost rv-btn--xl" href={s.ctaSecondary.href || '#'}>
                {s.ctaSecondary.label}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

/** Афиша: раздел меню = вечер (дата и название), позиции = артисты с временем и ценой входа. */
function Lineup({ section: s }: SectionProps<'menu'>) {
  return (
    <Sec id={s.anchor} type="menu" className="rv-lineup">
      <Head label={s.label} title={s.title} />
      <ol className="rv-events">
        {s.groups.map((g, i) => {
          const [date, ...rest] = g.name.split('—').map((x) => x.trim())
          return (
            <li key={i} className="rv-event" data-reveal="up">
              <div className="rv-event__date">
                <span>{String(i + 1).padStart(2, '0')}</span>
                {date}
              </div>
              <div className="rv-event__body">
                {rest.length ? <h3 className="rv-event__name">{rest.join(' — ')}</h3> : null}
                <ul className="rv-event__acts">
                  {g.items.map((a, j) => (
                    <li key={j}>
                      <b>
                        <Scramble text={a.name} />
                      </b>
                      {a.text ? <small>{a.text}</small> : null}
                      {a.price ? <em>{a.price}</em> : null}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          )
        })}
      </ol>
    </Sec>
  )
}

function MarqueeSec({ section: s, site }: SectionProps<'marquee'>) {
  return (
    <section className="s s-marquee rv-marquee" aria-label={s.title || ui(site.lang, 'keywords')}>
      <Marquee items={s.items} speed={22} sep="✱" />
    </section>
  )
}

/** Правила клуба — нумерованный список в стиле терминала. */
function Rules({ section: s }: SectionProps<'process'>) {
  return (
    <Sec id={s.anchor} type="process" className="rv-rules">
      <Head label={s.label} title={s.title} />
      <ol className="rv-rules__list">
        {s.items.map((it, i) => (
          <li key={i} data-reveal="left" data-delay={String(i * 0.06)}>
            <span className="rv-rules__n">{`0x${(i + 1).toString(16).toUpperCase().padStart(2, '0')}`}</span>
            <h3>{it.title}</h3>
            <p>{it.text}</p>
          </li>
        ))}
      </ol>
    </Sec>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, menu: Lineup, marquee: MarqueeSec, process: Rules },
}
