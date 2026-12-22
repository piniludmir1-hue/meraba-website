import type { Site, Surface } from './schema'

// The private preview must never silently switch to the published edition.
export function destination(surface: Surface, revision?: number, modelLink?: string) {
  if (revision === undefined) {
    return modelLink || (surface === 'home' ? '/' : '/' + surface)
  }
  const suffix = modelLink?.startsWith('/collection?model=')
    ? '&' + modelLink.slice('/collection?'.length)
    : ''
  return '/admin/preview/' + surface + '?version=' + revision + suffix
}

export function changedAreas(site: Site, base: Site) {
  const names = {
    first: 'פתיחה',
    second: 'התאמה אישית',
    third: 'כרטיס היועץ',
    fourth: 'אספקה',
    fifth: 'לקוחות',
    gallery: 'מבוא וסיום הקולקציה',
    models: 'דגמים וסדר תצוגה',
    menu: 'תפריט',
    footer: 'תחתית האתר',
    company: 'פרטי החברה',
    consultant: 'פרטי היועץ',
    mail: 'הודעות מוכנות',
    legal: 'נגישות ומידע משפטי',
    seo: 'חיפוש ושיתוף',
  } satisfies Record<Exclude<keyof Site, 'images'>, string>
  // Object key order is not stable after a JSONB round trip.
  const signature = (obj: object) =>
    JSON.stringify(Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)))
  const changes = (Object.keys(names) as (keyof typeof names)[])
    .filter((key) => {
      if (key === 'models')
        return (
          site.models.length !== base.models.length ||
          site.models.some((m, i) => signature(m) !== signature(base.models[i]))
        )
      return signature(site[key]) !== signature(base[key])
    })
    .map((key): string => names[key])
  if (signature(site.images) !== signature(base.images)) changes.push('תמונות האתר והשיתוף')
  return changes
}
