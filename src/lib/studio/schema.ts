import collection from '@/content/collection.json'
import statement from '@/content/accessibility-page.json'
import settings from '@/content/site-settings.json'
import footer from '@/content/footer.json'

export const slots = {
  hero: ['תמונת הפתיחה', 1536, 1024, 'silver-burgundy.webp'],
  design: ['הצלחת והגל', 1536, 1024, 'clear-teal.webp'],
  table: ['השולחן במחשב', 1536, 1024, 'place-setting.webp'],
  phone: ['השולחן בנייד', 827, 1902, 'place-setting-phone.webp'],
  tablet: ['השולחן בטאבלט', 1024, 1536, 'place-setting-tablet.webp'],
  wide: ['השולחן במסך רחב', 1962, 801, 'place-setting-wide.webp'],
  portrait: ['השולחן במסך צר', 887, 1774, 'place-setting-portrait.webp'],
  hand: ['היד והזוג הארוז', 810, 1080, 'supply-inspection.webp'],
  boxes: ['הקרטונים', 669, 596, 'supply-open-cartons.webp'],
  liner: ['פנים הקרטון', 810, 1080, 'supply-lined-carton.webp'],
  homeOG: ['שיתוף דף הבית', 1200, 630, ''],
  collectionOG: ['שיתוף הקולקציה', 1200, 630, ''],
  accessOG: ['שיתוף הצהרת הנגישות', 1200, 630, ''],
  model: ['תמונת הדגם', 1254, 1254, ''],
} as const
export type Slot = keyof typeof slots
export const photoSizes = [320, 400, 480, 560, 640, 720, 840, 1024, 1120, 1254]
export const assetPath = (id: string, name: string) => '/media/' + id + '/' + name
export type Model = {
  id: string
  number: string
  name: string
  alt: string
  visible: boolean
  concept: boolean
  photo: string
  share: string
  asset: string
  card: string
}
export const defaults = {
  first: {
    title: 'Salt',
    second: 'Pepper',
    lead: 'Single-serve shakers\ntailored to your brand.',
    delivery: 'Filled, packed and delivered\non your schedule.',
    alt: 'Silver salt and pepper shakers with two burgundy lines matching the rim of the plate.',
  },
  second: {
    title: 'Your brand',
    italic: 'is our brief.',
    action: 'Explore the collection',
    link: '/collection',
    alt: 'Clear salt and pepper shakers echoing the green wave around the rim of a porcelain plate.',
  },
  third: {
    title: 'Let’s find the right pair',
    italic: 'for your table.',
    note: 'I’ll help you choose samples to try\nwith your own tableware.',
    whatsapp: 'WhatsApp',
    email: 'Email',
    alt: 'A white porcelain plate with two fine burgundy lines, a linen napkin and silver cutlery.',
  },
  fourth: {
    title: 'From one pair',
    italic: 'to thousands.',
    detail:
      'We coordinate approvals, handle the paperwork and manage production. We also offer on-demand delivery from local stock, which we replenish based on your usage.',
    alt: 'A hand lifts a silver salt and pepper set in its clear wrapper above open cartons of individually packed pairs.',
  },
  fifth: {
    title: 'You’ll be in good company.',
    detail: 'We work with boutique caterers, event venues, hotels and airlines.',
  },
  images: {
    hero: '',
    design: '',
    table: '',
    phone: '',
    tablet: '',
    wide: '',
    portrait: '',
    hand: '',
    boxes: '',
    liner: '',
    homeOG: '',
    collectionOG: '',
    accessOG: '',
  },
  gallery: {
    title: collection.title,
    intro: collection.intro,
    closing: collection.closing,
    invitation: collection.invitation,
    action: collection.action,
  },
  models: collection.models.map((m) => ({ ...m, concept: !!m.concept, asset: '', card: '' })) as Model[],
  company: {
    name: settings.companyName,
    email: settings.mainEmail,
    phone: settings.phone,
    linkedin: footer.linkedinUrl,
  },
  consultant: {
    name: settings.productConsultantName,
    role: settings.productConsultantTitle,
    email: settings.productConsultantEmail,
    phone: settings.productConsultantPhone,
  },
  menu: { home: 'Home', samples: 'Request Samples', collection: 'The Collection', contact: 'Contact' },
  footer: {
    linkedin: 'LinkedIn',
    statement: 'Accessibility Statement',
    privacy: 'Privacy & Legal',
    privacyUrl: footer.privacyLegalUrl,
    rights: 'All rights reserved.',
  },
  mail: {
    samplesSubject: 'MERABA — Sample Request',
    samples:
      "Hello MERABA team,\n\nI'd like to request samples of your salt and pepper shakers.\n\nCould you please advise on the next steps?",
    designSubject: 'MERABA — Custom Design Preview',
    design:
      "Hello MERABA team,\n\nI'd love to see how our branding could look on a pair of MERABA shakers.\n\nWhat would you need from us to create a design preview?",
    adviceSubject: 'MERABA — Product Consultation',
    advice:
      "Hi Pini,\n\nI'd appreciate your advice on choosing the right salt and pepper shakers for our service.",
    accessSubject: 'MERABA — Accessibility Assistance',
    access:
      'Hello MERABA team,\n\nI’d like to share feedback or request assistance with accessibility on your website.\n\n',
    receivedSubject: 'We received your request | MERABA',
    received:
      'Thank you for contacting MERABA. We’ll review your salt and pepper shaker request and get back to you shortly.',
  },
  legal: {
    title: statement.title,
    lastUpdated: statement.lastUpdated,
    commitmentText: statement.commitmentText,
    complianceTargetText: statement.complianceTargetText,
    accessibilityMeasuresText: statement.accessibilityMeasuresText,
    feedbackAssistanceText: statement.feedbackAssistanceText,
    notice: 'Images are for illustrative purposes only.',
  },
  seo: {
    homeTitle: 'Single-Serve Salt & Pepper Shakers — MERABA',
    homeDescription:
      'Single-serve salt and pepper shakers tailored to your brand. Filled, packed and delivered on your schedule.',
    collectionTitle: 'The Collection — MERABA',
    collectionDescription: collection.intro,
    accessTitle: 'Accessibility Statement — MERABA',
    accessDescription: 'Accessibility at MERABA, including feedback and assistance.',
  },
}
export type Site = typeof defaults
export type TextGroup = Exclude<keyof Site, 'models' | 'images'>
export type Surface = 'home' | 'collection' | 'accessibility'
export function picture(c: Site, key: keyof Site['images']) {
  const id = c.images[key]
  return id
    ? assetPath(id, 'full.webp')
    : slots[key][3]
      ? '/brand/opening/' + slots[key][3]
      : '/brand/collection/preview/' + collection.models[0].share
}
export const modelRoot = (m: Model) =>
  m.asset ? '/media/' + m.asset + '/' : '/brand/collection/' + m.photo + '/'
export const modelCard = (m: Model, kind: 'preview' | 'share') =>
  m.card ? assetPath(m.card, kind + '.jpg') : '/brand/collection/' + kind + '/' + m.share
export const isAsset = (s: string) => /^[a-f0-9]{32}$/.test(s)
export const phoneDigits = (s: string) => s.replace(/\D/g, '')
export function warnings(c: Site) {
  const items: string[] = []
  for (const key of [
    'first',
    'second',
    'third',
    'fourth',
    'fifth',
    'gallery',
    'menu',
    'consultant',
    'footer',
    'company',
  ] as const) {
    for (const [field, val] of Object.entries(c[key])) {
      if (['alt', 'link', 'linkedin', 'privacyUrl'].includes(field)) continue
      const base = (defaults[key] as Record<string, string>)[field]
      if (
        val.split('\n').length > base.split('\n').length ||
        Math.max(...val.split('\n').map((l) => l.length)) >
          Math.max(...base.split('\n').map((l) => l.length)) * 1.15
      )
        items.push('יש לבדוק את שבירת השורות בטקסט ״' + val.slice(0, 42) + '״')
    }
  }
  if (c.models.some((m) => m.name.length > 12)) items.push('שם דגם ארוך עלול לחרוג מתמונת השיתוף')
  if (c.models.filter((m) => m.visible && m.concept).length !== 5)
    items.push('מספר הקונספטים הגלויים שונה מחמשת הדגמים שאושרו')
  return items
}
