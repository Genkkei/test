import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { Picker } from './client'
import { Icon } from './icons'

/*
 * ЩИТ — страхование в духе Lemonade, Oscar, Hippo: дружелюбно, крупно, розовый на тёплом белом.
 * Первый экран — щит, который прорисовывается и наполняется, вокруг плавают виды страховок;
 * услуги — выбор «что защитить» с карточкой полиса; этапы — переписка, как в их чат-боте.
 */

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`

function Shell({ site, children }: { site: Site; children: React.ReactNode }) {
  const links = navLinks(site)
  const b = site.business
  return (
    <>
      <header className="shield-header">
        <a href="#top" className="shield-logo" aria-label={`${site.name} — ${ui(site.lang, 'toTop').toLowerCase()}`}>
          {site.brand?.logo ? (
            <Logo site={site} />
          ) : (
            <>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.5 20 5.5v6c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10v-6l8-3Z" />
          </svg>
          {site.name}
            </>
          )}
        </a>
        <nav className="shield-nav" aria-label={ui(site.lang, 'sections')}>
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="shield-header__side">
          {site.nav.cta.label ? (
            <a className="shield-btn shield-btn--sm" href={site.nav.cta.href}>
              {site.nav.cta.label}
            </a>
          ) : null}
          <MobileMenu links={links} cta={site.nav.cta} lang={site.lang} />
        </div>
      </header>
      <main id="top">{children}</main>
      <footer className="shield-footer">
        <div className="shield-footer__card">
          <p className="shield-footer__name">{site.brand?.logo ? <Logo site={site} variant="footer" /> : site.name}</p>
          <p className="shield-footer__tag">{site.tagline}</p>
          <ul className="shield-footer__facts">
            {b.phone ? (
              <li>
                <small>{ui(site.lang, 'phone')}</small>
                <a href={tel(b.phone)}>{b.phone}</a>
              </li>
            ) : null}
            {b.email ? (
              <li>
                <small>{ui(site.lang, 'email')}</small>
                <a href={`mailto:${b.email}`}>{b.email}</a>
              </li>
            ) : null}
            {b.street ? (
              <li>
                <small>{ui(site.lang, 'address')}</small>
                {[b.street, b.city].filter(Boolean).join(', ')}
              </li>
            ) : null}
            {b.hours.length ? (
              <li>
                <small>{ui(site.lang, 'hours')}</small>
                {b.hours.map((h) => humanHours(h, site.lang)).join(' · ')}
              </li>
            ) : null}
          </ul>
          <div className="shield-footer__bottom">
            <span>
              © {new Date().getFullYear()} {b.legalName || site.name}
            </span>
            <span className="shield-footer__social">
              {b.socials.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener me">
                  {s.name}
                </a>
              ))}
            </span>
          </div>
        </div>
      </footer>
    </>
  )
}

/* Строки мелкого шрифта, которые маркер вычёркивает на входе (язык страницы). */
const FINE: Record<string, string[]> = {
  ru: ['п. 4.2.1 Страховщик вправе отказать в выплате в случаях, предусмотренных разделом 9, за исключением', 'случаев, указанных в приложении 3 к настоящим Правилам, если иное не установлено договором', 'п. 7.1.4 Франшиза применяется к каждому страховому случаю, если стороны не согласовали иное', 'Срок рассмотрения заявления исчисляется с даты предоставления полного комплекта документов', 'п. 9.3 Не является страховым случаем событие, произошедшее вне территории страхования', 'Выплата производится за вычетом амортизационного износа заменяемых частей и деталей', 'п. 11.2 Договор может быть расторгнут досрочно с удержанием части страховой премии', 'Подробные условия — в Правилах страхования, размещённых на сайте Страховщика'],
  uz: ['4.2.1-band. Sug‘urtalovchi 9-bo‘limda nazarda tutilgan hollarda to‘lovdan bosh tortishga haqli', 'ushbu Qoidalarning 3-ilovasida ko‘rsatilgan hollar bundan mustasno, agar shartnomada boshqacha belgilanmagan bo‘lsa', '7.1.4-band. Franshiza har bir sug‘urta hodisasiga nisbatan qo‘llaniladi', 'Arizani ko‘rib chiqish muddati hujjatlar to‘liq taqdim etilgan kundan boshlab hisoblanadi', '9.3-band. Sug‘urta hududidan tashqarida yuz bergan voqea sug‘urta hodisasi hisoblanmaydi', 'To‘lov almashtiriladigan qismlarning eskirishi chegirilgan holda amalga oshiriladi', '11.2-band. Shartnoma sug‘urta mukofotining bir qismini ushlab qolgan holda muddatidan oldin bekor qilinishi mumkin', 'Batafsil shartlar — Sug‘urtalovchi saytidagi Sug‘urta qoidalarida'],
  en: ['4.2.1 The Insurer may refuse payment in the cases provided for in Section 9, except for the cases', 'listed in Appendix 3 to these Rules, unless otherwise stipulated by the contract', '7.1.4 The deductible applies to each insured event unless the parties have agreed otherwise', 'The review period starts from the date the complete set of documents is provided', '9.3 An event that occurred outside the territory of cover is not an insured event', 'Payment is made less depreciation of the parts and components being replaced', '11.2 The contract may be terminated early with part of the premium withheld', 'Full terms are in the Rules of Insurance published on the Insurer’s website'],
}

/*
 * Без мелкого шрифта (отпечаток kafolat): экран начинается с листа договора, забитого мелким
 * шрифтом. Розовый маркер вычёркивает строку за строкой, и строки исчезают — остаётся крупный
 * заголовок слева, справа поднимается снимок, и на него ложится штамп «Полис оформлен».
 */
function Hero({ section: s, site }: SectionProps<'hero'>) {
  const chips = s.words.slice(0, 6)
  const fine = FINE[site.lang] || FINE.ru
  // строки длиной во весь экран: по три пункта подряд, сорок строк — лист закрыт целиком
  const lines = Array.from({ length: 40 }, (_, i) => [0, 3, 5].map((k) => fine[(i + k) % fine.length]).join(' '))
  return (
    <section id={s.anchor || undefined} className="s s-hero kf-hero">
      <div className="kf-fine" aria-hidden="true">
        {lines.map((l, i) => (
          <p key={i} className="kf-line" style={{ ['--i' as string]: i }}>
            <span>{l}</span>
          </p>
        ))}
      </div>
      <div className="kf-grid">
        <div className="kf-text">
          {s.eyebrow ? <p className="shield-hero__eyebrow kf-up kf-up--eye">{s.eyebrow}</p> : null}
          <h1 className="kf-title" aria-label={s.title || site.name}>
            {(s.title || site.name).split(' ').map((w, i) => (
              <span key={i} className="kf-title__mask" aria-hidden="true">
                <span className="kf-title__word" style={{ ['--i' as string]: i }}>
                  {w}
                </span>
              </span>
            ))}
          </h1>
          {s.subtitle ? <p className="shield-hero__sub kf-up">{s.subtitle}</p> : null}
          <div className="shield-hero__ctas kf-up">
            {s.cta.label ? (
              <a className="shield-btn shield-btn--xl" href={s.cta.href || '#'} data-magnetic>
                {s.cta.label}
              </a>
            ) : null}
            {s.ctaSecondary.label ? (
              <a className="shield-link" href={s.ctaSecondary.href || '#'}>
                {s.ctaSecondary.label} →
              </a>
            ) : null}
          </div>
          {chips.length ? (
            <ul className="kf-chips kf-up">
              {chips.map((w, i) => (
                <li key={i} style={{ ['--i' as string]: i }}>
                  <Icon i={i} />
                  {w}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <figure className="kf-card" aria-hidden="true">
          {s.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.image} alt="" fetchPriority="high" decoding="async" />
          ) : null}
          <span className="kf-stamp">
            <svg viewBox="0 0 20 20">
              <path d="M4 10.5 8.2 14.5 16 6" pathLength={1} />
            </svg>
            {pick(site.lang, { ru: 'Полис оформлен', uz: 'Polis rasmiylashtirildi', en: 'Policy issued' })}
          </span>
        </figure>
      </div>
    </section>
  )
}

function Services({ section: s, site }: SectionProps<'services'>) {
  return (
    <Sec id={s.anchor} type="services" className="shield-pick-sec">
      <Head label={s.label} title={s.title} center>
        {s.intro ? (
          <p className="s__intro" data-reveal="up">
            {s.intro}
          </p>
        ) : null}
      </Head>
      <div data-reveal="up">
        <Picker items={s.items} cta={site.nav.cta.label || pick(site.lang, { ru: 'Оформить', uz: 'Rasmiylashtirish', en: 'Get covered' })} ctaHref={site.nav.cta.href || '#contact'} fromLabel={pick(site.lang, { ru: 'Стоимость полиса', uz: 'Polis narxi', en: 'Policy price' })} />
      </div>
    </Sec>
  )
}

/** Этапы — переписка: сообщение «печатается», потом появляется пузырь. */
function Process({ section: s, site }: SectionProps<'process'>) {
  return (
    <Sec id={s.anchor} type="process" className="shield-chat-sec">
      <Head label={s.label} title={s.title} />
      <div className="shield-chat">
        <div className="shield-chat__top">
          <span className="shield-chat__avatar" aria-hidden="true">
            {site.name.slice(0, 1)}
          </span>
          <div>
            <b>{site.name}</b>
            <small>{pick(site.lang, { ru: 'в сети', uz: 'onlayn', en: 'online' })}</small>
          </div>
        </div>
        <ol className="shield-chat__list">
          {s.items.map((it, i) => (
            <li key={i} className={`shield-msg${i % 2 ? ' shield-msg--me' : ''}`} data-reveal="up" data-delay={String(i * 0.35)}>
              <span className="shield-msg__typing" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <div className="shield-msg__bubble">
                <b>{it.title}</b>
                <span>{it.text}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Sec>
  )
}

function Stats({ section: s }: SectionProps<'stats'>) {
  return (
    <Sec id={s.anchor} type="stats" className="shield-stats-sec">
      <Head label={s.label} title={s.title} />
      <dl className="shield-stats">
        {s.items.map((it, i) => (
          <div key={i} className="shield-stat" data-reveal="scale" data-delay={String(i * 0.08)}>
            <dd>
              <span data-count>{it.value}</span>
              {it.suffix ? <span className="shield-stat__suffix">{it.suffix}</span> : null}
            </dd>
            <dt>{it.label}</dt>
          </div>
        ))}
      </dl>
    </Sec>
  )
}

function Testimonials({ section: s }: SectionProps<'testimonials'>) {
  return (
    <Sec id={s.anchor} type="testimonials" className="shield-reviews-sec">
      <Head label={s.label} title={s.title} />
      <div className="shield-reviews">
        {s.items.map((it, i) => (
          <figure key={i} className="shield-review" data-reveal="up" data-delay={String(i * 0.1)} style={{ ['--tilt' as string]: `${[-1.5, 1, -0.6][i % 3]}deg` }}>
            <blockquote>{it.quote}</blockquote>
            <figcaption>
              <span className="shield-review__ava" aria-hidden="true">
                {it.author.slice(0, 1)}
              </span>
              <span>
                <b>{it.author}</b>
                {it.role ? <small>{it.role}</small> : null}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </Sec>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, services: Services, process: Process, stats: Stats, testimonials: Testimonials },
}
