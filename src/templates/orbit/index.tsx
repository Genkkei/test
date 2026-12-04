import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, palette, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { Media } from '@/motion/art'
import { KodMotion } from './motion'

/*
 * КОД — школа программирования в духе Stripe Press, Linear и freeCodeCamp: тёмное полотно в точку,
 * моноширинный шрифт, терминал, который печатает на первом экране, курсы — объектами в коде,
 * программа — история коммитов, орбиты на фоне медленно вращаются.
 */

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`
/** короткий «хэш коммита» из строки — одинаков на сервере и в браузере */
const hash = (s: string) => {
  let h = 5381
  for (const c of s) h = (h * 33) ^ c.charCodeAt(0)
  return (h >>> 0).toString(16).padStart(7, '0').slice(0, 7)
}
const q = (s: string) => JSON.stringify(s)

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <header className="orbit-header">
        <a href="#top" className="orbit-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          <span aria-hidden="true">{'{'}</span>
          {site.name}
          <span aria-hidden="true">{'}'}</span>
            </>
          )}
        </a>
        <nav className="orbit-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l, i) => (
            <a key={l.href} href={l.href}>
              <small>{String(i + 1).padStart(2, '0')}</small>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="orbit-header__side">
          {site.nav.cta.label ? (
            <a className="orbit-btn orbit-btn--sm" href={site.nav.cta.href}>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <KodMotion />
      <footer className="orbit-footer">
        <div className="orbit-footer__inner">
          <p className="orbit-footer__word" aria-hidden="true">
            {'<'}
            {site.name}
            {' />'}
          </p>
          <pre className="orbit-footer__code">
            <code>
              <span className="tk-k">export const</span> <span className="tk-v">contact</span> = {'{'}
              {'\n'}
              {b.street ? (
                <>
                  {'  '}
                  <span className="tk-p">{pick(site.lang, { ru: 'address', uz: 'manzil', en: 'address' })}</span>: <span className="tk-s">{q([b.street, b.city].filter(Boolean).join(', '))}</span>,{'\n'}
                </>
              ) : null}
              {b.hours.length ? (
                <>
                  {'  '}
                  <span className="tk-p">{pick(site.lang, { ru: 'hours', uz: 'vaqt', en: 'hours' })}</span>: <span className="tk-s">{q(b.hours.map((h) => humanHours(h, site.lang)).join(', '))}</span>,{'\n'}
                </>
              ) : null}
              {b.phone ? (
                <>
                  {'  '}
                  <span className="tk-p">phone</span>: <a className="tk-s" href={tel(b.phone)}>{q(b.phone)}</a>,{'\n'}
                </>
              ) : null}
              {b.email ? (
                <>
                  {'  '}
                  <span className="tk-p">email</span>: <a className="tk-s" href={`mailto:${b.email}`}>{q(b.email)}</a>,{'\n'}
                </>
              ) : null}
              {'}'}
            </code>
          </pre>
          <ul className="orbit-footer__social">
            {b.socials.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener me">
                  {s.name} ↗
                </a>
              </li>
            ))}
          </ul>
          <p className="orbit-footer__legal">
            <span>
              © {new Date().getFullYear()} {b.legalName || site.name}
            </span>
            <a href="#top">↑ {ui(site.lang, 'toTop')}</a>
          </p>
        </div>
      </footer>
    </>
  )
}

const T = (lang: string, ru: string, uz: string, en: string) => pick(lang, { ru, uz, en })

/*
 * Первый экран — код компилируется в интерфейс (отпечаток kodakademiya): в редакторе строка за строкой
 * печатается компонент, рядом из него собирается карточка урока с кнопкой. Печать — CSS steps() по ширине
 * в символах с первой отрисовки, без скрипта; прокрутка — GSAP (motion.tsx).
 */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  const btn = s.cta.label || T(site.lang, 'Записаться', 'Yozilish', 'Sign up')
  const card = T(site.lang, 'Первый урок', 'Birinchi dars', 'First lesson')
  const code: [string, string][] = [
    ['k', "import { Card, Button } from './ui'"],
    ['', ''],
    ['k', 'export function Lesson() {'],
    ['', '  return ('],
    ['t', `    <Card title="${card}">`],
    ['t', `      <Button>${btn}</Button>`],
    ['t', '    </Card>'],
    ['', '  )'],
    ['k', '}'],
  ]
  let delay = 0.5
  return (
    <section id={s.anchor || undefined} className="s s-hero orbit-hero kd-hero" data-kd-hero>
      {s.image ? (
        <div className="kd-hero__bg" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.image} alt="" fetchPriority="high" decoding="async" />
        </div>
      ) : null}
      <div className="orbit-hero__inner">
        <div className="orbit-hero__copy">
          {s.eyebrow ? (
            <p className="orbit-eyebrow kd-in">
              <span>//</span> {s.eyebrow}
            </p>
          ) : null}
          <h1 className="orbit-hero__title kd-title" aria-label={s.title || site.name}>
            {(s.title || site.name).split(' ').map((w, i, arr) => (
              <span key={i} className="kd-title__mask" aria-hidden="true">
                <span className={i === arr.length - 1 ? 'kd-title__last' : undefined} style={{ ['--i' as string]: i }}>
                  {w}
                </span>
              </span>
            ))}
          </h1>
          {s.subtitle ? <p className="orbit-hero__sub kd-in kd-in--2">{s.subtitle}</p> : null}
          <div className="orbit-hero__ctas kd-in kd-in--3">
            {s.cta.label ? (
              <a className="orbit-btn" href={s.cta.href || '#'} data-magnetic>
                {s.cta.label} <span aria-hidden="true">→</span>
              </a>
            ) : null}
            {s.ctaSecondary.label ? (
              <a className="orbit-btn orbit-btn--ghost" href={s.ctaSecondary.href || '#'}>
                {s.ctaSecondary.label}
              </a>
            ) : null}
          </div>
        </div>
        <div className="kd-stage" aria-hidden="true">
          <div className="orbit-term kd-editor">
            <div className="orbit-term__bar">
              <i />
              <i />
              <i />
              <span>Lesson.tsx</span>
            </div>
            <pre className="kd-code">
              {code.map(([kind, line], i) => {
                const d = delay
                delay += Math.max(0.08, line.length * 0.012) + 0.03
                return (
                  <span key={i} className="kd-line">
                    <span className="ln">{i + 1}</span>
                    <span className={`kd-type kd-type--${kind || 'p'}`} style={{ ['--n' as string]: line.length, ['--d' as string]: `${d.toFixed(2)}s`, ['--t' as string]: `${Math.max(0.08, line.length * 0.012).toFixed(2)}s` }}>
                      {line || ' '}
                    </span>
                  </span>
                )
              })}
            </pre>
          </div>
          <div className="kd-preview" style={{ ['--d' as string]: `${(delay + 0.1).toFixed(2)}s` }}>
            <p className="kd-preview__bar">localhost:3000</p>
            <div className="kd-preview__card">
              <p className="kd-preview__k">{T(site.lang, 'Курс', 'Kurs', 'Course')} · 01</p>
              <p className="kd-preview__t">{card}</p>
              <span className="kd-preview__btn">{btn}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** О школе — pull request: снимок, описание, добавленные строки загораются за прокруткой. */
function About({ section: s, site, art }: SectionProps<'about'>) {
  const parts = s.text.split(/(?<=[.!?])\s+/).filter(Boolean)
  return (
    <Sec id={s.anchor} type="about" className="kd-about">
      <Head label={s.label} title={s.title} />
      <div className="kd-pr">
        <figure className="kd-pr__media" data-kd-media>
          <Media src={s.image} alt={s.title || site.name} seed={`${site.slug}-about`} colors={palette(site)} kind={art} className="media" />
        </figure>
        <div className="kd-pr__diff">
          <p className="kd-pr__head">
            <span className="kd-pr__badge">{T(site.lang, 'Открыт', 'Ochiq', 'Open')}</span>
            README.md <span className="tk-c">+{parts.length} −0</span>
          </p>
          {parts.map((p, i) => (
            <p key={i} className="kd-pr__add" data-kd-add>
              <span className="ln">{i + 1}</span>
              <span className="kd-pr__plus">+</span>
              <span>{p}</span>
            </p>
          ))}
        </div>
      </div>
    </Sec>
  )
}

/** Курсы — объекты в коде: название, срок и цена подсвечены как синтаксис. */
function Services({ section: s, site }: SectionProps<'services'>) {
  const k = {
    title: pick(site.lang, { ru: 'title', uz: 'nomi', en: 'title' }),
    length: pick(site.lang, { ru: 'duration', uz: 'muddat', en: 'duration' }),
    price: pick(site.lang, { ru: 'price', uz: 'narx', en: 'price' }),
  }
  return (
    <Sec id={s.anchor} type="services" className="orbit-courses-sec">
      <Head label={s.label} title={s.title}>
        {s.intro ? (
          <p className="s__intro" data-reveal="up">
            {s.intro}
          </p>
        ) : null}
      </Head>
      <div className="orbit-courses">
        {s.items.map((it, i) => (
          <article key={i} className="orbit-course" data-kd-course>
            <p className="orbit-course__file">
              <i aria-hidden="true" />
              course-{String(i + 1).padStart(2, '0')}.ts
            </p>
            <h3 className="orbit-course__name">{it.title}</h3>
            <pre className="orbit-course__code" aria-hidden="true">
              <code>
                <span className="ln">1</span>
                <span className="tk-k">const</span> <span className="tk-v">course</span> = {'{'}
                {'\n'}
                <span className="ln">2</span>
                {'  '}
                <span className="tk-p">{k.title}</span>: <span className="tk-s">{q(it.title)}</span>,{'\n'}
                {it.tag ? (
                  <>
                    <span className="ln">3</span>
                    {'  '}
                    <span className="tk-p">{k.length}</span>: <span className="tk-s">{q(it.tag)}</span>,{'\n'}
                  </>
                ) : null}
                {it.price ? (
                  <>
                    <span className="ln">4</span>
                    {'  '}
                    <span className="tk-p">{k.price}</span>: <span className="tk-n">{q(it.price)}</span>,{'\n'}
                  </>
                ) : null}
                <span className="ln">5</span>
                {'}'}
              </code>
            </pre>
            {it.text ? (
              <p className="orbit-course__text">
                <span className="tk-c">{'// '}</span>
                {it.text}
              </p>
            ) : null}
            <div className="orbit-course__foot">
              {it.tag ? <span className="orbit-chip">{it.tag}</span> : null}
              {it.price ? <span className="orbit-course__price">{it.price}</span> : null}
            </div>
          </article>
        ))}
      </div>
    </Sec>
  )
}

/** Программа — история коммитов: ветка, точки, хэши; точки загораются по очереди. */
function Process({ section: s }: SectionProps<'process'>) {
  return (
    <Sec id={s.anchor} type="process" className="orbit-log-sec">
      <Head label={s.label} title={s.title} />
      <ol className="orbit-log" data-kd-log>
        <i className="kd-branch" aria-hidden="true" />
        {s.items.map((it, i) => (
          <li key={i} className="orbit-commit" data-kd-commit>
            <span className="orbit-commit__dot" aria-hidden="true" />
            <p className="orbit-commit__meta">
              <span className="tk-n">{hash(it.title + i)}</span> <span className="orbit-commit__branch">{i === s.items.length - 1 ? 'main' : `step-${i + 1}`}</span>
            </p>
            <h3>{it.title}</h3>
            <p className="orbit-commit__text">{it.text}</p>
          </li>
        ))}
      </ol>
    </Sec>
  )
}

/** Цифры — индикаторы прогресса в духе терминала. */
function Stats({ section: s }: SectionProps<'stats'>) {
  return (
    <Sec id={s.anchor} type="stats" className="orbit-stats-sec">
      <Head label={s.label} title={s.title} />
      <dl className="orbit-stats">
        {s.items.map((it, i) => (
          <div key={i} className="orbit-stat" data-kd-stat>
            <dd>
              <span data-kd-count={it.value}>{it.value}</span>
              {it.suffix ? <small>{it.suffix}</small> : null}
            </dd>
            <span className="orbit-stat__bar" aria-hidden="true" style={{ ['--w' as string]: `${30 + ((i * 23) % 60)}%` }} />
            <dt>{it.label}</dt>
          </div>
        ))}
      </dl>
    </Sec>
  )
}

/** Оплата — пакеты: имя@версия, как в package.json; рекомендуемый подсвечен. */
function Pricing({ section: s }: SectionProps<'pricing'>) {
  return (
    <Sec id={s.anchor} type="pricing" className="kd-pricing">
      <Head label={s.label} title={s.title} />
      <div className="kd-pkgs">
        {s.items.map((it, i) => (
          <article key={i} className={`kd-pkg${it.featured ? ' is-featured' : ''}`} data-kd-pkg>
            <p className="kd-pkg__name">
              <span className="tk-k">npm i</span> plan-{i + 1}
              <span className="tk-c">@{it.featured ? 'latest' : `1.${i}.0`}</span>
            </p>
            <h3>{it.name}</h3>
            <p className="kd-pkg__price">
              {it.price}
              {it.period ? <small>{it.period}</small> : null}
            </p>
            <ul>
              {it.features.map((f, j) => (
                <li key={j}>
                  <span className="tk-s">✓</span> {f}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Sec>
  )
}

/** Менторы — участники репозитория: идентикон из имени, роль, стек; карточки встают по очереди. */
function Team({ section: s }: SectionProps<'team'>) {
  return (
    <Sec id={s.anchor} type="team" className="kd-team">
      <Head label={s.label} title={s.title} />
      <ul className="kd-contrib">
        {s.items.map((it, i) => {
          const h = parseInt(hash(it.name + i), 16)
          return (
            <li key={i} className="kd-contrib__item" data-kd-contrib>
              <span className="kd-ident" aria-hidden="true" style={{ ['--h' as string]: h % 360 }}>
                {Array.from({ length: 25 }, (_, k) => {
                  const col = k % 5
                  const row = Math.floor(k / 5)
                  const c = col > 2 ? 4 - col : col
                  const on = (h >> (row * 3 + c)) & 1
                  return <i key={k} className={on ? 'on' : ''} />
                })}
              </span>
              <h3>{it.name}</h3>
              <p className="tk-c">{it.role}</p>
            </li>
          )
        })}
      </ul>
    </Sec>
  )
}

/** Отзывы — комментарии код-ревью: «Approved», цитата, автор. */
function Testimonials({ section: s, site }: SectionProps<'testimonials'>) {
  return (
    <Sec id={s.anchor} type="testimonials" className="kd-reviews">
      <Head label={s.label} title={s.title} />
      <div className="kd-review__list">
        {s.items.map((it, i) => (
          <figure key={i} className="kd-review" data-kd-review>
            <p className="kd-review__head">
              <span className="kd-review__ok">✓ {T(site.lang, 'Одобрено', 'Tasdiqlandi', 'Approved')}</span>
              <span>{it.author}</span>
              {it.role ? <span className="tk-c">· {it.role}</span> : null}
            </p>
            <blockquote>{it.quote}</blockquote>
          </figure>
        ))}
      </div>
    </Sec>
  )
}

/** Вопросы — README: заголовки «##», ответ раскрывается по высоте. */
function Faq({ section: s }: SectionProps<'faq'>) {
  return (
    <Sec id={s.anchor} type="faq" className="kd-faq">
      <Head label={s.label} title={s.title} />
      <div className="kd-readme">
        <p className="kd-readme__file">FAQ.md</p>
        {s.items.map((it, i) => (
          <details key={i} className="kd-readme__item" data-kd-faq>
            <summary>
              <span className="tk-c">##</span>
              <span>{it.q}</span>
              <i aria-hidden="true" />
            </summary>
            <div className="kd-readme__a">
              <p>{it.a}</p>
            </div>
          </details>
        ))}
      </div>
    </Sec>
  )
}

/** Пробный урок — терминал: команда набирается за прокруткой, вывод — приглашение и кнопка. */
function Contact({ section: s, site }: SectionProps<'contact'>) {
  const b = site.business
  return (
    <Sec id={s.anchor} type="contact" className="kd-contact">
      <div className="kd-contact__grid">
        <div>
          <Head label={s.label} title={s.title} />
          {s.text ? <p className="s__intro kd-contact__text">{s.text}</p> : null}
        </div>
        <div className="orbit-term kd-run" data-kd-run>
          <div className="orbit-term__bar">
            <i />
            <i />
            <i />
            <span>zsh</span>
          </div>
          <div className="kd-run__body">
            <p className="kd-run__cmd">
              <span className="orbit-term__ps">~ $</span> <span className="kd-run__typed">npm run trial-lesson</span>
            </p>
            <p className="kd-run__out tk-c">&gt; {T(site.lang, 'ищем ближайший открытый урок…', 'eng yaqin ochiq dars qidirilmoqda…', 'finding the next open lesson…')}</p>
            <p className="kd-run__out tk-s">✓ {T(site.lang, 'место свободно', 'joy bor', 'seat available')}</p>
            <div className="kd-run__cta">
              {s.cta.label ? (
                <a className="orbit-btn" href={s.cta.href || (b.phone ? tel(b.phone) : '#')} data-magnetic>
                  {s.cta.label} <span aria-hidden="true">→</span>
                </a>
              ) : null}
              {b.phone ? (
                <a className="orbit-btn orbit-btn--ghost" href={tel(b.phone)}>
                  {b.phone}
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </Sec>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, about: About, services: Services, process: Process, stats: Stats, pricing: Pricing, team: Team, testimonials: Testimonials, faq: Faq, contact: Contact },
}
