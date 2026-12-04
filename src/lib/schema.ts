import { z } from 'zod'
import { brandSchema } from './brand'
import { craftSchema } from './craft'

/*
 * Один сайт = один JSON. Шаблон решает, КАК выглядит секция, данные решают, ЧТО в ней.
 * Поэтому любую секцию можно перенести в другой шаблон без потерь: поля у всех одинаковые.
 */

const text = z.string().default('')
/** Ссылка из админки: только http(s), почта, телефон, мессенджеры, якорь или путь сайта. «javascript:» и
 *  прочие схемы молча становятся пустыми — иначе владелец одного сайта мог бы подложить скрипт тому,
 *  кто откроет его страницу в админке конструктора (у сайтов и админки общий адрес). */
const SAFE_HREF = /^(https?:\/\/|mailto:|tel:|sms:|tg:|whatsapp:|#|\/(?!\/)|\?)/i
const href = z.string().default('').transform((v) => { const t = v.trim(); return t === '' || SAFE_HREF.test(t) ? t : '' })
const SAFE_IMG = /^(https?:\/\/|\/(?!\/)|data:image\/(png|jpe?g|webp|gif|avif);)/i
const image = z.string().default('').transform((v) => { const t = v.trim(); return t === '' || SAFE_IMG.test(t) ? t : '' })
const link = z.object({ label: text, href }).default({ label: '', href: '' })
/** видео — только свои файлы /media/… (scripts/media.py: стоки и генерация), чужие адреса не принимаются */
const video = z.string().default('').transform((v) => { const t = v.trim(); return /^\/media\/[a-z0-9-]+\.(mp4|webm)$/.test(t) ? t : '' })

const base = {
  id: z.string(),
  enabled: z.boolean().default(true),
  /** якорь в меню; пусто — секции нет в навигации */
  anchor: text,
  label: text,
  title: text,
}

export const sectionSchemas = {
  hero: z.object({
    ...base,
    type: z.literal('hero'),
    eyebrow: text,
    subtitle: text,
    cta: link,
    ctaSecondary: link,
    image: image,
    /** фоновое видео первого экрана (без звука, по кругу); постер — image */
    video,
    /** второй слой того же предмета — карандашный эскиз (шаблон «Эскиз» проявляет из него фото) */
    sketch: image,
    words: z.array(z.string()).default([]),
    /** карточки слов первого экрана (шаблон «play»): слово, перевод/подсказка, фото предмета */
    cards: z.array(z.object({ word: text, note: text, image })).default([]),
  }),
  marquee: z.object({ ...base, type: z.literal('marquee'), items: z.array(z.string()).default([]) }),
  about: z.object({ ...base, type: z.literal('about'), text, image: image, video }),
  services: z.object({
    ...base,
    type: z.literal('services'),
    intro: text,
    items: z.array(z.object({ title: text, text, price: text, tag: text, image })).default([]),
  }),
  works: z.object({
    ...base,
    type: z.literal('works'),
    items: z.array(z.object({ title: text, category: text, year: text, text, image, href })).default([]),
  }),
  stats: z.object({
    ...base,
    type: z.literal('stats'),
    items: z.array(z.object({ value: text, suffix: text, label: text })).default([]),
  }),
  process: z.object({
    ...base,
    type: z.literal('process'),
    items: z.array(z.object({ title: text, text })).default([]),
  }),
  testimonials: z.object({
    ...base,
    type: z.literal('testimonials'),
    items: z.array(z.object({ quote: text, author: text, role: text })).default([]),
  }),
  team: z.object({
    ...base,
    type: z.literal('team'),
    items: z.array(z.object({ name: text, role: text, image: image })).default([]),
  }),
  pricing: z.object({
    ...base,
    type: z.literal('pricing'),
    items: z
      .array(
        z.object({ name: text, price: text, period: text, features: z.array(z.string()).default([]), featured: z.boolean().default(false) }),
      )
      .default([]),
  }),
  menu: z.object({
    ...base,
    type: z.literal('menu'),
    groups: z
      .array(z.object({ name: text, items: z.array(z.object({ name: text, text, price: text, image: image })).default([]) }))
      .default([]),
  }),
  gallery: z.object({
    ...base,
    type: z.literal('gallery'),
    items: z.array(z.object({ caption: text, image: image })).default([]),
  }),
  faq: z.object({
    ...base,
    type: z.literal('faq'),
    items: z.array(z.object({ q: text, a: text })).default([]),
  }),
  contact: z.object({ ...base, type: z.literal('contact'), text, cta: link, image }),
  /** Интернет-магазин: товары с ценой в сумах, корзина и заказ в Telegram владельца. */
  shop: z.object({
    ...base,
    type: z.literal('shop'),
    text,
    items: z
      .array(
        z.object({
          name: text,
          text,
          /** цена в сумах целым числом; 0 — «цена по запросу», в корзину не кладётся */
          price: z.number().int().min(0).default(0),
          oldPrice: z.number().int().min(0).default(0),
          image: image,
          category: text,
          badge: text,
          /** «шт», «кг», «м²», «250 г» — пусто, если очевидно */
          unit: text,
        }),
      )
      .default([]),
  }),
} as const

export type SectionType = keyof typeof sectionSchemas
export const SECTION_TYPES = Object.keys(sectionSchemas) as SectionType[]

export const sectionSchema = z.discriminatedUnion('type', [
  sectionSchemas.hero,
  sectionSchemas.marquee,
  sectionSchemas.about,
  sectionSchemas.services,
  sectionSchemas.works,
  sectionSchemas.stats,
  sectionSchemas.process,
  sectionSchemas.testimonials,
  sectionSchemas.team,
  sectionSchemas.pricing,
  sectionSchemas.menu,
  sectionSchemas.gallery,
  sectionSchemas.faq,
  sectionSchemas.contact,
  sectionSchemas.shop,
])

export type Section = z.infer<typeof sectionSchema>
export type SectionOf<T extends SectionType> = Extract<Section, { type: T }>

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'цвет в формате #RRGGBB')

export const themeSchema = z.object({
  bg: hex,
  fg: hex,
  accent: hex,
  muted: hex,
  surface: hex,
  line: hex,
  display: z.string(),
  body: z.string(),
  /** 0 — без движения, 1 — как задумано шаблоном, 2 — смелее */
  motion: z.number().min(0).max(2).default(1),
  /** «герой» первого экрана (components/niche/actors.ts); пусто — по нише сайта, «none» — без него */
  actor: z.string().regex(/^[a-z]*$/).optional(),
})
export type Theme = z.infer<typeof themeSchema>

export const BUSINESS_TYPES = [
  'Organization',
  'LocalBusiness',
  'ProfessionalService',
  'Restaurant',
  'Bakery',
  'CafeOrCoffeeShop',
  'Dentist',
  'MedicalClinic',
  'RealEstateAgent',
  'ExerciseGym',
  'Hotel',
  'LegalService',
  'Store',
  'EnergyStore',
  'SoftwareCompany',
  'AutoDealer',
  'AutoRepair',
  'BeautySalon',
  'EducationalOrganization',
  'ClothingStore',
  'DaySpa',
  'FinancialService',
  'NightClub',
  'VeterinaryCare',
  'MovingCompany',
  'HomeAndConstructionBusiness',
  'EventVenue',
  'ChildCare',
  'DiagnosticLab',
  'JewelryStore',
  'AutoRental',
  'HairSalon',
  'ArtGallery',
  'ShoeStore',
  'Optician',
  'ElectronicsStore',
  'SportsActivityLocation',
  'TravelAgency',
  'BookStore',
  'AccountingService',
  'InsuranceAgency',
  'TattooParlor',
  'MovieTheater',
  'EntertainmentBusiness',
  'PerformingArtsTheater',
  'GroceryStore',
  'FurnitureStore',
  'HomeGoodsStore',
] as const

export const businessSchema = z.object({
  type: z.enum(BUSINESS_TYPES).default('LocalBusiness'),
  legalName: text,
  phone: text,
  email: text,
  street: text,
  city: text,
  region: text,
  country: z.string().default('UZ'),
  postalCode: text,
  lat: text,
  lng: text,
  /** «Mo-Fr 09:00-18:00», по строке на правило — формат schema.org openingHours */
  hours: z.array(z.string()).default([]),
  priceRange: text,
  founded: text,
  areaServed: text,
  socials: z.array(z.object({ name: text, url: href })).default([]),
})
export type Business = z.infer<typeof businessSchema>

export const seoSchema = z.object({
  title: text,
  description: text,
  keywords: z.array(z.string()).default([]),
  ogImage: image,
  /** AEO: короткий фактический ответ «что это и для кого». Показывается вверху страницы и в llms.txt. */
  answer: text,
  index: z.boolean().default(true),
})

/** Карточка в каталоге готовых сайтов: то, что видит покупатель до покупки. */
export const listingSchema = z.object({
  /** «12 900 000 сум» или пусто — тогда «цена по запросу» */
  price: text,
  /** два-три предложения: для кого сайт и чем он хорош */
  description: text,
  /** функционал вручную; пусто — собирается из сайта автоматически (lib/listing.ts) */
  features: z.array(z.string()).default([]),
  /** показывать в каталоге */
  forSale: z.boolean().default(true),
})
export type Listing = z.infer<typeof listingSchema>

/** Форма заявки на сайте. Токен бота здесь не хранится — он в хранилище (bot:<slug>) и в браузер не уходит. */
export const leadsSchema = z.object({
  enabled: z.boolean().default(false),
  /** заказ (еда, товар) или запись (услуга по времени) — меняет поля формы и тексты */
  kind: z.enum(['order', 'booking']).default('booking'),
  /** заголовок формы; пусто — «Оставить заявку» / «Записаться» */
  title: text,
  /** что увидит человек после отправки; пусто — стандартный текст */
  thanks: text,
})
export type Leads = z.infer<typeof leadsSchema>

export const siteSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/, 'только латиница, цифры и дефис'),
  template: z.string(),
  name: z.string().min(1),
  tagline: text,
  niche: text,
  lang: z.string().default('ru'),
  domains: z.array(z.string()).default([]),
  theme: themeSchema,
  business: businessSchema,
  seo: seoSchema,
  nav: z.object({ cta: link }).default({ cta: { label: '', href: '' } }),
  listing: listingSchema.default({ price: '', description: '', features: [], forSale: true }),
  leads: leadsSchema.default({ enabled: false, kind: 'booking', title: '', thanks: '' }),
  sections: z.array(sectionSchema),
  /** бренд и айдентика (lib/brand.ts); пусто — у шаблона его собственная надпись */
  brand: brandSchema.optional(),
  craft: craftSchema.optional(),
  /** авторы фото со стоков (Unsplash требует подпись) — строка «Фото: …» под подвалом */
  credits: z.array(z.object({ by: text, url: href })).default([]),
  updatedAt: z.string().default(''),
  /** основной язык сайта; заполняется только у языковой версии (перевод поверх основного) */
  baseLang: z.string().optional(),
})

export type Site = z.infer<typeof siteSchema>
export type SiteInput = z.input<typeof siteSchema>
