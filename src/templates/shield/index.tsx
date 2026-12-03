import type { Site } from '@/lib/schema'
import { Logo } from '@/components/brand/Logo'
import { MobileMenu } from '@/motion/widgets'
import { Head, Shell as Sec, humanHours } from '@/components/sections'
import { navLinks, type SectionProps, type TemplateDef } from '../types'
import { meta } from './meta'
import { pick, ui } from '@/lib/i18n'
import { Picker } from './client'
import { KafolatMotion } from './motion'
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
      <KafolatMotion />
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

const pad2 = (n: number) => String(n).padStart(2, '0')
const T = (lang: string, ru: string, uz: string, en: string) => pick(lang, { ru, uz, en })

/** Этапы — переписка: каждое сообщение сначала «печатается» (три точки), потом встаёт пузырём; время у каждого своё. */
function Process({ section: s, site }: SectionProps<'process'>) {
  return (
    <section id={s.anchor || undefined} className="s s-process kf-chat-sec">
      <div className="kf-wrap kf-split">
        <header className="kf-head">
          {s.label ? <p className="kf-label">{s.label}</p> : null}
          {s.title ? <h2 className="kf-h2">{s.title}</h2> : null}
          <p className="kf-note">{T(site.lang, 'Без визита в офис: всё — в одном чате.', 'Ofisga bormasdan: hammasi bitta chatda.', 'No office visit: everything in one chat.')}</p>
        </header>
        <div className="kf-chat" data-kf-chat>
          <div className="kf-chat__top">
            <span className="kf-chat__ava" aria-hidden="true">
              {site.name.replace(/[«»"]/g, '').slice(0, 1)}
            </span>
            <div>
              <b>{site.name}</b>
              <small>{T(site.lang, 'в сети', 'onlayn', 'online')}</small>
            </div>
          </div>
          <ol className="kf-chat__list">
            {s.items.map((it, i) => (
              <li key={i} className={`kf-msg${i % 2 ? ' kf-msg--me' : ''}`} data-kf-msg>
                <span className="kf-msg__typing" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <div className="kf-msg__bubble">
                  <b>{it.title}</b>
                  <span>{it.text}</span>
                  <time aria-hidden="true">{`10:${pad2(12 + i * 3)}`}</time>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/** Цифры — как строки договора: название, отточие и значение; отточие протягивается слева направо. */
function Stats({ section: s }: SectionProps<'stats'>) {
  return (
    <section id={s.anchor || undefined} className="s s-stats kf-terms-sec">
      <div className="kf-wrap">
        <dl className="kf-terms" data-kf-terms>
          {s.items.map((it, i) => (
            <div key={i} className="kf-term">
              <dt>
                <span className="kf-term__no">{pad2(i + 1)}</span>
                {it.label}
              </dt>
              <i className="kf-term__dots" aria-hidden="true" />
              <dd>
                <span>{it.value}</span>
                {it.suffix ? <small>{it.suffix}</small> : null}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/** Отзывы — письма клиентов: лежат стопкой и раскладываются веером при прокрутке. */
function Testimonials({ section: s }: SectionProps<'testimonials'>) {
  return (
    <section id={s.anchor || undefined} className="s s-testimonials kf-letters-sec">
      <div className="kf-wrap">
        <header className="kf-head">
          {s.label ? <p className="kf-label">{s.label}</p> : null}
          {s.title ? <h2 className="kf-h2">{s.title}</h2> : null}
        </header>
        <div className="kf-letters" data-kf-letters>
          {s.items.map((it, i) => (
            <figure key={i} className="kf-letter" style={{ ['--i' as string]: i }}>
              <span className="kf-letter__no" aria-hidden="true">
                № {pad2(i + 1)}
              </span>
              <blockquote>{it.quote}</blockquote>
              <figcaption>
                <b>{it.author}</b>
                {it.role ? <span>{it.role}</span> : null}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Вопросы — пункты договора: номер, вопрос, ответ раскрывается по высоте. */
function Faq({ section: s }: SectionProps<'faq'>) {
  return (
    <section id={s.anchor || undefined} className="s s-faq kf-faq-sec">
      <div className="kf-wrap kf-split">
        <header className="kf-head">
          {s.label ? <p className="kf-label">{s.label}</p> : null}
          {s.title ? <h2 className="kf-h2">{s.title}</h2> : null}
        </header>
        <div className="kf-faq">
          {s.items.map((it, i) => (
            <details key={i} className="kf-faq__item" data-kf-faq open={i === 0}>
              <summary>
                <span className="kf-faq__no">п. {i + 1}</span>
                <span className="kf-faq__q">{it.q}</span>
                <i aria-hidden="true" />
              </summary>
              <div className="kf-faq__a">
                <p>{it.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Связь — подпись под полисом: заголовок, кнопка, и подпись пером прорисовывается под ними. */
function Contact({ section: s, site }: SectionProps<'contact'>) {
  const b = site.business
  return (
    <section id={s.anchor || undefined} className="s s-contact kf-sign-sec" data-kf-sign>
      <div className="kf-wrap kf-sign">
        {s.label ? <p className="kf-label">{s.label}</p> : null}
        {s.title ? <h2 className="kf-h2 kf-sign__title">{s.title}</h2> : null}
        {s.text ? <p className="kf-sign__text">{s.text}</p> : null}
        <div className="kf-sign__row">
          {s.cta.label ? (
            <a className="shield-btn shield-btn--xl" href={s.cta.href || (b.phone ? tel(b.phone) : '#')} data-magnetic>
              {s.cta.label}
            </a>
          ) : null}
          <div className="kf-sign__line">
            <svg viewBox="0 0 320 90" aria-hidden="true">
              <path d="M8 62 C 30 20, 46 20, 44 52 C 42 78, 64 70, 78 44 C 90 22, 96 64, 112 58 C 128 52, 130 30, 146 34 C 160 38, 150 66, 170 62 C 196 56, 206 30, 226 40 C 244 50, 250 66, 312 48" pathLength={1} />
            </svg>
            <small>{T(site.lang, 'подпись клиента · полис действует с сегодняшнего дня', 'mijoz imzosi · polis bugundan amal qiladi', 'client signature · policy valid from today')}</small>
          </div>
        </div>
      </div>
    </section>
  )
}

export const template: TemplateDef = {
  ...meta,
  Shell,
  sections: { hero: Hero, services: Services, process: Process, stats: Stats, testimonials: Testimonials, faq: Faq, contact: Contact },
}
