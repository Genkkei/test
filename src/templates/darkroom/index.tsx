import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { Media } from '@/motion/art'
import { Cursor, MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec } from '@/components/sections'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { humanHours, pick, ui } from '@/lib/i18n'
import { DevelopCanvas, FrameCounter } from './client'
import { KadrMotion } from './motion'

/*
 * ПРОЯВКА — тёмная комната фотографа: красный фонарь, проявляющийся отпечаток,
 * работы как контактный лист с пометкой восковым карандашом, галерея как плёнка
 * с перфорацией, моноширинные подписи кадров.
 */

const pad = (n: number) => String(n).padStart(2, '0')

function Perforation() {
  return <div className="dark-perf" aria-hidden="true" />
}

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <Cursor className="cursor dark-cursor" />
      <header className="dark-header">
        <a href="#top" className="dark-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          <i aria-hidden="true" />
          {site.name}
            </>
          )}
        </a>
        <nav className="dark-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l, i) => (
            <a key={l.href} href={l.href}>
              <small>{pad(i + 1)}</small>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="dark-header__side">
          <FrameCounter />
          {site.nav.cta.label ? (
            <a className="dark-link" href={site.nav.cta.href}>
              {site.nav.cta.label} ↗
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <KadrMotion />
      <footer className="dark-footer">
        <Perforation />
        <div className="dark-footer__inner">
          <p className="dark-footer__lead" data-split="lines">
            {site.tagline || site.name}
          </p>
          <dl className="dark-footer__facts">
            {b.phone ? (
              <div>
                <dt>{pick(site.lang, { ru: 'Тел.', uz: 'Tel.', en: 'Tel.' })}</dt>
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
                <dt>{pick(site.lang, { ru: 'Студия', uz: 'Studiya', en: 'Studio' })}</dt>
                <dd>{[b.street, b.city].filter(Boolean).join(', ')}</dd>
              </div>
            ) : null}
            <div>
              <dt>{pick(site.lang, { ru: 'Сети', uz: 'Tarmoqlar', en: 'Social' })}</dt>
              <dd className="dark-footer__social">
                {b.socials.map((s) => (
                  <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                    {s.name}
                  </a>
                ))}
              </dd>
            </div>
          </dl>
        </div>
        <div className="dark-footer__edge">
          <span>{site.name.toUpperCase()} 400</span>
          <span>▸ 36</span>
          <span>
            © {new Date().getFullYear()} {b.legalName || site.name}
          </span>
          <a href="#top">▲ {pick(site.lang, { ru: 'В начало', uz: 'Boshiga', en: 'Back to top' })}</a>
        </div>
      </footer>
    </>
  )
}

/*
 * Видоискатель (отпечаток kadr): экран — окно камеры. Рамки кадра и сетка третей, внизу строка
 * экспозиции. Снимок приходит размытым, объектив наводится на резкость, точка автофокуса
 * загорается, щёлкает затвор (шторка проходит сверху вниз, вспышка), счётчик кадров
 * переходит на следующий — и только тогда проявляется заголовок, внизу слева, как подпись к кадру.
 */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  const t = site.theme
  const words = (s.title || site.name).split(' ')
  return (
    <section id={s.anchor || undefined} className="s s-hero kd-hero">
      <div className="kd-shot" aria-hidden="true">
        {s.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.image} alt="" fetchPriority="high" decoding="async" />
        ) : (
          <DevelopCanvas colors={[t.bg, t.accent, t.fg, t.muted]} />
        )}
        <i className="kd-shade" />
      </div>
      <div className="kd-finder" aria-hidden="true">
        <i className="kd-corner kd-corner--tl" />
        <i className="kd-corner kd-corner--tr" />
        <i className="kd-corner kd-corner--bl" />
        <i className="kd-corner kd-corner--br" />
        <i className="kd-third kd-third--v1" />
        <i className="kd-third kd-third--v2" />
        <i className="kd-third kd-third--h1" />
        <i className="kd-third kd-third--h2" />
        <i className="kd-af" />
        <p className="kd-osd">
          <span>1/250</span>
          <span>f2.8</span>
          <span>ISO 400</span>
          <span className="kd-rec">●</span>
          <span className="kd-count">
            <b>24</b>
            <b>25</b>
          </span>
        </p>
      </div>
      <i className="kd-curtain" aria-hidden="true" />
      <i className="kd-flash" aria-hidden="true" />
      <div className="kd-in">
        {s.eyebrow ? <p className="kd-eyebrow kd-up">{s.eyebrow}</p> : null}
        <h1 className="kd-title" aria-label={s.title || site.name}>
          {words.map((w, i) => (
            <span key={i} className="kd-title__mask" aria-hidden="true">
              <span className="kd-title__word" style={{ ['--i' as string]: i }}>
                {/[,.:;!?]$/.test(w) ? (
                  <>
                    {w.slice(0, -1)}
                    <span className="kd-p">{w.slice(-1)}</span>
                  </>
                ) : (
                  w
                )}
              </span>
            </span>
          ))}
        </h1>
        {s.subtitle ? <p className="kd-sub kd-up">{s.subtitle}</p> : null}
        <div className="kd-ctas kd-up">
          {s.cta.label ? (
            <a className="dark-btn" href={s.cta.href || '#'} data-magnetic>
              {s.cta.label}
            </a>
          ) : null}
          {s.ctaSecondary.label ? (
            <a className="dark-btn dark-btn--ghost" href={s.ctaSecondary.href || '#'}>
              {s.ctaSecondary.label}
            </a>
          ) : null}
        </div>
        {s.words.length ? (
          <ul className="kd-tags kd-up">
            {s.words.map((w, i) => (
              <li key={w}>
                <small>{pad(i + 1)}</small>
                {w}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}

const L = (lang: string, ru: string, uz: string, en: string) => pick(lang, { ru, uz, en })

/** Краевая маркировка плёнки: бежит в такт прокрутке, быстрее — когда листают быстрее. */
function EdgeCode({ section: s, site }: SectionProps<'marquee'>) {
  if (!s.items.length) return null
  const row = s.items.map((w, i) => (
    <span key={i} className="kd-edge__item">
      <b>{pad(i * 2 + 1)}A</b> {w} <i>▸</i>
    </span>
  ))
  return (
    <section className="s s-marquee kd-edge" aria-label={s.title || ui(site.lang, 'keywords')}>
      <div className="kd-edge__perf" aria-hidden="true" />
      <div className="kd-edge__track" data-kd-edge>
        <div className="kd-edge__row">{row}</div>
        <div className="kd-edge__row" aria-hidden="true">{row}</div>
      </div>
      <div className="kd-edge__perf" aria-hidden="true" />
    </section>
  )
}

/** О студии — проявочная ванночка: снимок проявляется из негатива по мере прокрутки, слова текста проступают следом. */
function About({ section: s, site, art }: SectionProps<'about'>) {
  return (
    <section id={s.anchor || undefined} className="s s-about kd-dev" data-kd-dev>
      <div className="kd-dev__tray">
        <figure className="kd-dev__print">
          <Media src={s.image} alt={s.title || site.name} seed={`${site.slug}-about`} colors={palette(site)} kind={art} className="media kd-dev__img" />
        </figure>
        <p className="kd-dev__timer" aria-hidden="true">
          <span>DEV</span> <b data-kd-dev-time>0:00</b> <span>/ 1:30</span>
        </p>
      </div>
      <div className="kd-dev__text">
        {s.label ? <p className="s__label">{s.label}</p> : null}
        {s.title ? <h2 className="kd-h2">{s.title}</h2> : null}
        <p className="kd-dev__body" data-kd-words>
          {s.text}
        </p>
      </div>
    </section>
  )
}

/** Контактный лист: кадры проявляются по одному, лучший обводится восковым карандашом; лупа под курсором. */
function Works({ section: s, site, art }: SectionProps<'works'>) {
  return (
    <section id={s.anchor || undefined} className="s s-works kd-sheet" data-kd-sheet>
      <header className="kd-head">
        {s.label ? <p className="s__label">{s.label}</p> : null}
        {s.title ? <h2 className="kd-h2">{s.title}</h2> : null}
      </header>
      <div className="kd-sheet__paper">
        <div className="kd-sheet__edge" aria-hidden="true">
          <span>CONTACT SHEET · 35MM</span>
          <span>{pad(s.items.length)} FRAMES · ISO 400</span>
        </div>
        <div className="kd-sheet__grid">
          {s.items.map((it, i) => {
            const body = (
              <>
                <figure className="kd-sheet__frame">
                  <Media src={it.image} alt={it.title} seed={`${site.slug}-w${i}`} colors={palette(site)} kind={art} className="media" />
                  <svg className="kd-sheet__mark" viewBox="0 0 120 80" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M8 42 C 6 14, 60 4, 104 14 C 124 22, 118 64, 70 74 C 30 80, 6 64, 14 34" pathLength={1} />
                  </svg>
                  <span className="kd-sheet__no">{pad(i + 1)}A</span>
                </figure>
                <div className="kd-sheet__cap">
                  <h3>{it.title}</h3>
                  <p>{[it.category, it.year].filter(Boolean).join(' · ')}</p>
                  {it.text ? <p className="kd-sheet__text">{it.text}</p> : null}
                </div>
              </>
            )
            const cls = `kd-sheet__item${i === 0 ? ' is-picked' : ''}`
            return it.href ? (
              <a key={i} href={it.href} className={cls} data-cursor={ui(site.lang, 'view')}>
                {body}
              </a>
            ) : (
              <article key={i} className={cls}>
                {body}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/** Плёнка: на компьютере раздел закрепляется и лента едет вбок за прокруткой; на телефоне листается пальцем. */
function Gallery({ section: s, site, art }: SectionProps<'gallery'>) {
  return (
    <section id={s.anchor || undefined} className="s s-gallery kd-film" data-kd-film>
      <div className="kd-film__pin">
        <header className="kd-head kd-film__head">
          {s.label ? <p className="s__label">{s.label}</p> : null}
          {s.title ? <h2 className="kd-h2">{s.title}</h2> : null}
          <p className="kd-film__hint" aria-hidden="true">
            {L(site.lang, 'листайте — плёнка едет', 'suring — plyonka yuradi', 'scroll — the film moves')} →
          </p>
        </header>
        <div className="kd-film__strip">
          <div className="kd-film__perf" aria-hidden="true" />
          <div className="kd-film__track" data-kd-film-track tabIndex={0} aria-label={L(site.lang, 'Плёнка', 'Plyonka', 'Film strip')}>
            {s.items.map((it, i) => (
              <figure key={i} className="kd-film__frame">
                <div className="kd-film__img">
                  <Media src={it.image} alt={it.caption || `${site.name} — ${i + 1}`} seed={`${site.slug}-g${i}`} colors={palette(site)} kind={art} className="media" />
                </div>
                <figcaption>
                  <b>{pad(i + 1)}A</b> {it.caption}
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="kd-film__perf" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}

/** Цены — отпечатки на сушильной верёвке: верёвка натягивается, отпечатки падают на прищепки и качаются. */
function Pricing({ section: s, site }: SectionProps<'pricing'>) {
  const sizes = ['10×15', '20×30', '30×45', '40×60']
  return (
    <section id={s.anchor || undefined} className="s s-pricing kd-line" data-kd-line>
      <header className="kd-head">
        {s.label ? <p className="s__label">{s.label}</p> : null}
        {s.title ? <h2 className="kd-h2">{s.title}</h2> : null}
      </header>
      <div className="kd-line__rope">
        <svg viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 6 Q 500 46 1000 6" pathLength={1} />
        </svg>
        <div className="kd-line__prints">
          {s.items.map((it, i) => (
            <article key={i} className={`kd-print${it.featured ? ' is-featured' : ''}`} style={{ ['--i' as string]: i }}>
              <i className="kd-print__peg" aria-hidden="true" />
              <div className="kd-print__paper">
                <p className="kd-print__size">
                  <span>{sizes[i % sizes.length]}</span>
                  {it.featured ? <b>● {L(site.lang, 'Чаще выбирают', 'Ko‘proq tanlashadi', 'Most chosen')}</b> : null}
                </p>
                <h3>{it.name}</h3>
                <p className="kd-print__price">
                  {it.price}
                  {it.period ? <small>{it.period}</small> : null}
                </p>
                <ul>
                  {it.features.map((f, j) => (
                    <li key={j}>{f}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Процесс — шкала экспозиции: красная линия идёт за прокруткой, шаг загорается, когда линия до него дошла. */
function Process({ section: s }: SectionProps<'process'>) {
  return (
    <section id={s.anchor || undefined} className="s s-process kd-steps" data-kd-steps>
      <header className="kd-head">
        {s.label ? <p className="s__label">{s.label}</p> : null}
        {s.title ? <h2 className="kd-h2">{s.title}</h2> : null}
      </header>
      <div className="kd-steps__scale">
        <div className="kd-steps__rule" aria-hidden="true">
          <i data-kd-steps-fill />
        </div>
        <ol className="kd-steps__list">
          {s.items.map((it, i) => (
            <li key={i} className="kd-step" data-kd-step>
              <span className="kd-step__stop">f/{['1.4', '2', '2.8', '4', '5.6', '8', '11'][i % 7]}</span>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** Отзывы — субтитры на кадрах: кадр из серии во весь блок, слова отзыва идут строкой субтитров. */
function Testimonials({ section: s, site, art }: SectionProps<'testimonials'>) {
  const works = site.sections.find((x) => x.type === 'works') as { items?: { image?: string }[] } | undefined
  const imgs = (works?.items || []).map((w) => w.image).filter(Boolean) as string[]
  return (
    <section id={s.anchor || undefined} className="s s-testimonials kd-subs">
      <header className="kd-head">
        {s.label ? <p className="s__label">{s.label}</p> : null}
        {s.title ? <h2 className="kd-h2">{s.title}</h2> : null}
      </header>
      <div className="kd-subs__list">
        {s.items.map((it, i) => (
          <figure key={i} className="kd-still" data-kd-still>
            <div className="kd-still__img">
              <Media src={imgs[(i * 2 + 1) % Math.max(1, imgs.length)]} alt="" seed={`${site.slug}-t${i}`} colors={palette(site)} kind={art} className="media" />
            </div>
            <span className="kd-still__tc" aria-hidden="true">
              REC ● 00:0{i + 1}:{pad(12 + i * 17)}:0{i + 4}
            </span>
            <blockquote className="kd-still__sub" data-kd-sub>
              {it.quote}
            </blockquote>
            <figcaption>
              — {it.author}
              {it.role ? `, ${it.role}` : ''}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

/** Вопросы: строка раскрывается плавно, красная метка уходит вниз вместе с ответом. */
function Faq({ section: s }: SectionProps<'faq'>) {
  return (
    <section id={s.anchor || undefined} className="s s-faq kd-faq">
      <header className="kd-head">
        {s.label ? <p className="s__label">{s.label}</p> : null}
        {s.title ? <h2 className="kd-h2">{s.title}</h2> : null}
      </header>
      <div className="kd-faq__list">
        {s.items.map((it, i) => (
          <details key={i} className="kd-faq__item" data-kd-faq open={i === 0}>
            <summary>
              <span className="kd-faq__no">{pad(i + 1)}</span>
              <span className="kd-faq__q">{it.q}</span>
              <i aria-hidden="true" />
            </summary>
            <div className="kd-faq__a">
              <p>{it.a}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}

/** Бронь: рамка автофокуса ищет кнопку и фиксируется на ней; за заголовком дышит красный фонарь. */
function Contact({ section: s, site }: SectionProps<'contact'>) {
  const b = site.business
  const tel = b.phone ? `tel:${b.phone.replace(/[^\d+]/g, '')}` : '#'
  return (
    <section id={s.anchor || undefined} className="s s-contact kd-book" data-kd-book>
      <i className="kd-book__glow" aria-hidden="true" />
      {s.label ? <p className="s__label">{s.label}</p> : null}
      {s.title ? (
        <h2 className="kd-book__title" data-kd-book-title>
          {s.title}
        </h2>
      ) : null}
      {s.text ? <p className="kd-book__text">{s.text}</p> : null}
      {s.cta.label ? (
        <span className="kd-book__af">
          <i className="kd-book__af-box" aria-hidden="true" />
          <a className="dark-btn kd-book__cta" href={s.cta.href || tel} data-magnetic>
            {s.cta.label}
          </a>
        </span>
      ) : null}
      <address className="kd-book__facts">
        {b.phone ? (
          <a href={tel}>
            <small>{ui(site.lang, 'phone')}</small>
            {b.phone}
          </a>
        ) : null}
        {b.email ? (
          <a href={`mailto:${b.email}`}>
            <small>{ui(site.lang, 'email')}</small>
            {b.email}
          </a>
        ) : null}
        {[b.street, b.city].filter(Boolean).length ? (
          <p>
            <small>{ui(site.lang, 'address')}</small>
            {[b.street, b.city].filter(Boolean).join(', ')}
          </p>
        ) : null}
        {b.hours.length ? (
          <p>
            <small>{ui(site.lang, 'hours')}</small>
            {b.hours.map((h) => humanHours(h, site.lang)).join(', ')}
          </p>
        ) : null}
      </address>
    </section>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, marquee: EdgeCode, about: About, works: Works, gallery: Gallery, pricing: Pricing, process: Process, testimonials: Testimonials, faq: Faq, contact: Contact },
}
