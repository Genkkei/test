import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { MobileMenu } from '@/motion/widgets'
import { Media } from '@/motion/art'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { KitobMotion } from './motion'

/*
 * ПЕРЕПЛЁТ — книжный магазин в духе Daunt Books, Penguin Classics и The Paris Review: тёплая бумага,
 * антиква, двойные линейки. Первый экран — полка с корешками, новинки — обложки в три полосы,
 * как классическая серия Penguin, услуги — библиотечные карточки каталога.
 */

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`
const SPINES = ['#2e5a3c', '#d9682b', '#2a4b7c', '#7c2a2e', '#d7a531', '#5d3f6a', '#3f6b6b', '#1d1b17']
const pickColor = (i: number) => SPINES[i % SPINES.length]

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <header className="inkwell-header">
        <div className="inkwell-header__top">
          <span className="inkwell-header__meta">{b.city || pick(site.lang, { ru: 'Ташкент', uz: 'Toshkent', en: 'Tashkent' })}</span>
          <a href="#top" className="inkwell-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
            {site.brand?.logo ? (
              <Logo site={site} />
            ) : (
              <>
            {site.name}
              </>
            )}
          </a>
          <span className="inkwell-header__side">
            {site.nav.cta.label ? (
              <a className="inkwell-link" href={site.nav.cta.href}>
                {site.nav.cta.label} →
              </a>
            ) : null}
            <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
          </span>
        </div>
        <nav className="inkwell-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
      </header>
      <main id="top">{children}</main>
      <KitobMotion />
      <footer className="inkwell-footer">
        <div className="inkwell-footer__inner">
          <div className="inkwell-stamp" aria-hidden="true">
            <span>Ex libris</span>
            <b>{site.name}</b>
            <span>{b.founded ? toRoman(Number(b.founded)) : '✦'}</span>
          </div>
          <div className="inkwell-footer__cols">
            <div>
              <p className="inkwell-k">{ui(site.lang, 'address')}</p>
              <p>{[b.street, b.city].filter(Boolean).join(', ')}</p>
              {b.hours.map((h) => (
                <p key={h}>{humanHours(h, site.lang)}</p>
              ))}
            </div>
            <div>
              <p className="inkwell-k">{pick(site.lang, { ru: 'Связь', uz: 'Aloqa', en: 'Contact' })}</p>
              {b.phone ? <a href={tel(b.phone)}>{b.phone}</a> : null}
              {b.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : null}
            </div>
            <div>
              <p className="inkwell-k">{pick(site.lang, { ru: 'Читайте нас', uz: 'Bizni o‘qing', en: 'Read us' })}</p>
              {b.socials.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                  {s.name}
                </a>
              ))}
            </div>
          </div>
        </div>
        <p className="inkwell-footer__legal">
          <span>
            © {new Date().getFullYear()} {b.legalName || site.name}
          </span>
          <a href="#top">{ui(site.lang, 'toTop')} ↑</a>
        </p>
      </footer>
    </>
  )
}

function toRoman(n: number) {
  if (!n) return ''
  const m: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
  let out = ''
  for (const [v, s] of m) while (n >= v) (out += s), (n -= v)
  return out
}

const T = (lang: string, ru: string, uz: string, en: string) => pick(lang, { ru, uz, en })

/*
 * Первый экран — книга открывается (отпечаток kitob): две половины тканевого переплёта закрывают экран с первой
 * отрисовки и раскрываются на корешке, под ними — макро раскрытой книги; заголовок набран как титульный лист
 * (по центру, линейка, курсивная строка), закладка-ляссе опускается из шапки. Вход — CSS, прокрутка — GSAP.
 */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  const lines = (s.title || site.name).split(' ')
  return (
    <section id={s.anchor || undefined} className="s s-hero kb-hero" data-kb-hero>
      <div className="kb-hero__photo" aria-hidden="true">
        {s.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.image} alt="" fetchPriority="high" decoding="async" />
        ) : null}
      </div>
      <div className="kb-boards" aria-hidden="true">
        <i className="kb-board kb-board--l" />
        <i className="kb-board kb-board--r" />
      </div>
      <i className="kb-ribbon" aria-hidden="true" />
      <div className="kb-title-page">
        {s.eyebrow ? <p className="kb-eyebrow kb-in">{s.eyebrow}</p> : null}
        <span className="kb-rule kb-in" aria-hidden="true" />
        <h1 className="kb-title" aria-label={s.title || site.name}>
          {lines.map((w, i) => (
            <span key={i} className="kb-title__mask" aria-hidden="true">
              <span className="kb-title__word" style={{ ['--i' as string]: i }}>
                {w}
              </span>
            </span>
          ))}
        </h1>
        {s.subtitle ? <p className="kb-sub kb-in">{s.subtitle}</p> : null}
        <div className="kb-ctas kb-in">
          {s.cta.label ? (
            <a className="inkwell-btn" href={s.cta.href || '#'} data-magnetic>
              {s.cta.label}
            </a>
          ) : null}
          {s.ctaSecondary.label ? (
            <a className="inkwell-link" href={s.ctaSecondary.href || '#'}>
              {s.ctaSecondary.label} →
            </a>
          ) : null}
        </div>
      </div>
    </section>
  )
}

/** О магазине — разворот: слева снимок раскрывается страницей от корешка, справа текст с буквицей, слова проступают, как чернила. */
function About({ section: s, site, art }: SectionProps<'about'>) {
  return (
    <Sec id={s.anchor} type="about" className="kb-about">
      <div className="kb-spread">
        <figure className="kb-leaf" data-kb-leaf>
          <Media src={s.image} alt={s.title || site.name} seed={`${site.slug}-about`} colors={palette(site)} kind={art} className="media" />
        </figure>
        <div className="kb-about__text">
          <Head label={s.label} title={s.title} />
          <p className="kb-about__body" data-kb-ink>
            {s.text}
          </p>
          <figure className="kb-edges" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/kitob-b80203f7ccf692c0cfbc.webp" alt="" loading="lazy" decoding="async" />
          </figure>
        </div>
      </div>
    </Sec>
  )
}

/** Новинки — полка: книги стоят обложкой (снимок + полоса серии, как Penguin), полка едет за прокруткой, книги кренятся от скорости. */
function Works({ section: s, site }: SectionProps<'works'>) {
  return (
    <Sec id={s.anchor} type="works" className="inkwell-new-sec kb-shelf-sec" >
      <Head label={s.label} title={s.title} />
      <div className="kb-shelf" data-kb-shelf>
        <ul className="kb-shelf__track" data-kb-track>
          {s.items.map((it, i) => {
            const card = (
              <>
                <div className="kb-book" style={{ ['--c' as string]: pickColor(i + 1) }} data-kb-book>
                  <div className="kb-book__img">
                    {it.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={it.image} alt="" loading="lazy" decoding="async" />
                    ) : null}
                  </div>
                  <div className="kb-book__band">
                    <p className="kb-book__author">{it.category}</p>
                    <h3 className="kb-book__title">{it.title}</h3>
                  </div>
                  <span className="kb-book__series" aria-hidden="true">
                    {site.name}
                  </span>
                </div>
                <div className="kb-book__cap">
                  {it.text ? <p>{it.text}</p> : null}
                  {it.year ? <b>{it.year}</b> : null}
                </div>
              </>
            )
            return <li key={i}>{it.href ? <a href={it.href}>{card}</a> : card}</li>
          })}
        </ul>
        <span className="kb-shelf__plank" aria-hidden="true" />
      </div>
    </Sec>
  )
}

/** Кроме книг — библиотечные карточки: выпадают из ящика каталога, на каждую опускается штамп. */
function Services({ section: s, site }: SectionProps<'services'>) {
  return (
    <Sec id={s.anchor} type="services" className="inkwell-cards-sec">
      <Head label={s.label} title={s.title}>
        {s.intro ? <p className="s__intro">{s.intro}</p> : null}
      </Head>
      <ul className="inkwell-cards">
        {s.items.map((it, i) => (
          <li key={i} className="inkwell-card" data-kb-card style={{ ['--rot' as string]: `${((i % 3) - 1) * 0.8}deg` }}>
            <p className="inkwell-card__no">
              № {String(i + 1).padStart(3, '0')}
              {it.tag ? <span>{it.tag}</span> : null}
            </p>
            <h3>{it.title}</h3>
            {it.text ? <p className="inkwell-card__text">{it.text}</p> : null}
            {it.price ? <p className="inkwell-card__price">{it.price}</p> : null}
            <span className="kb-stamp" aria-hidden="true">
              {T(site.lang, 'В наличии', 'Mavjud', 'Available')}
            </span>
            <i className="inkwell-card__hole" aria-hidden="true" />
          </li>
        ))}
      </ul>
    </Sec>
  )
}

/** Цифры — колонцифры на полях: крупный курсив, число набирается, под ним — строка-сноска. */
function Stats({ section: s }: SectionProps<'stats'>) {
  return (
    <Sec id={s.anchor} type="stats" className="kb-stats">
      <Head label={s.label} title={s.title} />
      <dl className="kb-folios">
        {s.items.map((it, i) => (
          <div key={i} className="kb-folio" data-kb-folio>
            <dt>
              <b data-kb-count={it.value}>{it.value}</b>
              {it.suffix ? <small>{it.suffix}</small> : null}
            </dt>
            <dd>
              {it.label}
            </dd>
          </div>
        ))}
      </dl>
    </Sec>
  )
}

/** Магазин изнутри — листы перелистываются от корешка один за другим. */
function Gallery({ section: s, site, art }: SectionProps<'gallery'>) {
  return (
    <Sec id={s.anchor} type="gallery" className="kb-gallery">
      <Head label={s.label} title={s.title} />
      <div className="kb-pages">
        {s.items.map((it, i) => (
          <figure key={i} className="kb-page" data-kb-leaf>
            <Media src={it.image} alt={it.caption || site.name} seed={`${site.slug}-g${i}`} colors={palette(site)} kind={art} className="media" />
            {it.caption ? (
              <figcaption>
                <span>{toRoman(i + 1)}</span> {it.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    </Sec>
  )
}

/** Отзывы — врезки литературного журнала: слова проступают за прокруткой, как чернила. */
function Testimonials({ section: s }: SectionProps<'testimonials'>) {
  return (
    <Sec id={s.anchor} type="testimonials" className="inkwell-quotes-sec">
      <Head label={s.label} title={s.title} center />
      <div className="inkwell-quotes">
        {s.items.map((it, i) => (
          <figure key={i} className="inkwell-quote">
            <blockquote data-kb-ink>{it.quote}</blockquote>
            <figcaption>— {it.author}</figcaption>
          </figure>
        ))}
      </div>
    </Sec>
  )
}

/** Вопросы — оглавление: вопрос, отточие, номер страницы; ответ раскрывается по высоте. */
function Faq({ section: s }: SectionProps<'faq'>) {
  return (
    <Sec id={s.anchor} type="faq" className="kb-toc-sec">
      <Head label={s.label} title={s.title} />
      <div className="kb-toc">
        {s.items.map((it, i) => (
          <details key={i} className="kb-toc__item" data-kb-faq>
            <summary>
              <span className="kb-toc__q">{it.q}</span>
              <i className="kb-toc__dots" aria-hidden="true" />
              <span className="kb-toc__p" aria-hidden="true">
                {String(7 + i * 12)}
              </span>
            </summary>
            <div className="kb-toc__a">
              <p>{it.a}</p>
            </div>
          </details>
        ))}
      </div>
    </Sec>
  )
}

/** Связь — читательский формуляр: линованный лист, графы заполняются, штамп «Ждём» опускается последним. */
function Contact({ section: s, site }: SectionProps<'contact'>) {
  const b = site.business
  const rows: [string, string][] = [
    [T(site.lang, 'Телефон', 'Telefon', 'Phone'), b.phone],
    [T(site.lang, 'Почта', 'Pochta', 'Email'), b.email],
    [T(site.lang, 'Адрес', 'Manzil', 'Address'), [b.street, b.city].filter(Boolean).join(', ')],
    [T(site.lang, 'Часы', 'Ish vaqti', 'Hours'), b.hours.map((h) => humanHours(h, site.lang)).join(', ')],
  ].filter((r): r is [string, string] => Boolean(r[1]))
  return (
    <Sec id={s.anchor} type="contact" className="kb-contact" >
      <div className="kb-contact__grid">
        <div className="kb-contact__copy">
          <Head label={s.label} title={s.title}>
            {s.text ? <p className="s__intro">{s.text}</p> : null}
          </Head>
          {s.cta.label ? (
            <a className="kb-btn-light" href={s.cta.href || (b.phone ? tel(b.phone) : '#')} data-magnetic>
              {s.cta.label} →
            </a>
          ) : null}
        </div>
        <div className="kb-form" data-kb-form>
          <p className="kb-form__h">{T(site.lang, 'Читательский формуляр', 'Kitobxon formulyari', 'Reader’s card')}</p>
          {rows.map(([k, v]) => (
            <p key={k} className="kb-form__row">
              <small>{k}</small>
              <span>{v}</span>
            </p>
          ))}
          <span className="kb-stamp kb-stamp--big" aria-hidden="true">
            {T(site.lang, 'Ждём', 'Kutamiz', 'Welcome')}
          </span>
        </div>
      </div>
    </Sec>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, about: About, works: Works, services: Services, stats: Stats, gallery: Gallery, testimonials: Testimonials, faq: Faq, contact: Contact },
}
