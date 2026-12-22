import 'server-only'
import { defaults, phoneDigits, isAsset, type Site, type Model } from './schema'
import { Issue } from './store'
import { renderCard, checkAsset } from './photos'

function valid(value: unknown, msg = 'יש למלא את כל השדות הנדרשים'): asserts value {
  if (!value) throw new Issue(msg)
}
const email = /^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/
const number = (s: string) =>
  s.startsWith('+') && /^\+[\d ()-]{8,23}$/.test(s) && /^[1-9]\d{7,14}$/.test(phoneDigits(s))
const plain = (s: unknown, max = 500) =>
  typeof s === 'string' && s.length <= max && !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(s)
export async function clean(
  input: Site,
  previous: Site,
  registered: Model[],
  highest: number,
): Promise<Site> {
  valid(
    input &&
      typeof input === 'object' &&
      Array.isArray(input.models) &&
      input.models.length >= 1 &&
      input.models.length <= 120,
  )
  const data = structuredClone(defaults)
  for (const key of Object.keys(defaults) as (keyof Site)[]) {
    if (key === 'models') continue
    valid(input[key] && typeof input[key] === 'object')
    const out: Record<string, string> = data[key],
      src: Record<string, string> = input[key]
    for (const [field, original] of Object.entries(out)) {
      const s = src[field]
      valid(
        plain(
          s,
          key === 'legal'
            ? 5000
            : key === 'mail'
              ? 2000
              : field === 'alt'
                ? 450
                : Math.max(80, original.length * 3),
        ),
      )
      valid(key === 'images' || field === 'privacyUrl' || s.trim())
      if (key === 'images') valid(!s || isAsset(s))
      if (
        ['first', 'second', 'third', 'fourth', 'fifth', 'menu', 'gallery', 'consultant', 'footer'].includes(
          key,
        ) &&
        !['link', 'email', 'alt', 'privacyUrl', 'linkedin', 'phone'].includes(field)
      ) {
        valid(
          s.length <= Math.ceil(original.length * 1.85) + 5 &&
            s.split('\n').length <= original.split('\n').length + 1,
          'הטקסט ארוך מדי לתבנית. קצרו את ״' + s.slice(0, 32) + '״',
        )
      }
      if (field.endsWith('Subject')) valid(!/[\r\n]/.test(s) && s.length <= 150)
      out[field] = s
    }
  }
  valid(
    email.test(data.consultant.email) &&
      email.test(data.company.email) &&
      data.consultant.email.toLowerCase() !== data.company.email.toLowerCase(),
    'נדרשות כתובות דואר שונות לחברה וליועץ',
  )
  valid(
    number(data.company.phone) &&
      number(data.consultant.phone) &&
      phoneDigits(data.company.phone) !== phoneDigits(data.consultant.phone),
    'נדרשים שני מספרים בינלאומיים נפרדים',
  )
  valid(
    /^https:\/\/(www\.)?linkedin\.com\/company\/[a-z0-9_-]+\/?$/i.test(data.company.linkedin),
    'דרוש עמוד חברה תקין ב־LinkedIn',
  )
  valid(
    !data.footer.privacyUrl || /^https:\/\/meraba\.co\/[\w/-]+$/.test(data.footer.privacyUrl),
    'אפשר לקשר רק למסמך קיים ב־meraba.co',
  )
  valid(
    /^\/collection(?:\?model=[a-z0-9-]+(?:#[a-z0-9-]+)?)?$/.test(data.second.link),
    'יש לבחור קישור לקולקציה',
  )
  valid(data.legal.notice.includes(defaults.legal.notice), 'יש להשאיר את ההבהרה על התמונות')
  const seen = new Set<string>(),
    numbers = new Set<string>()
  data.models = []
  for (const m of input.models) {
    valid(
      m &&
        typeof m.id === 'string' &&
        /^[a-z][a-z0-9-]{1,58}$/.test(m.id) &&
        typeof m.number === 'string' &&
        /^\d{2,4}$/.test(m.number),
      'מזהה או מספר דגם אינו תקין',
    )
    valid(!seen.has(m.id) && !numbers.has(m.number), 'המספר והמזהה חייבים להיות ייחודיים')
    seen.add(m.id)
    numbers.add(m.number)
    valid(
      typeof m.visible === 'boolean' &&
        typeof m.concept === 'boolean' &&
        plain(m.name, 24) &&
        m.name.trim() &&
        !m.name.includes('\n') &&
        plain(m.alt, 450) &&
        m.alt.trim(),
      'לכל דגם נדרשים שם קצר ותיאור תמונה',
    )
    const fixed = registered.find((t) => t.id === m.id || t.number === m.number)
    valid(
      fixed
        ? fixed.id === m.id && fixed.number === m.number
        : /^model-[a-f0-9]{12}$/.test(m.id) && Number(m.number) > highest && !/^0/.test(m.number),
      'זהות הדגם שמורה ואינה ניתנת לשינוי',
    )
    valid(typeof m.asset === 'string' && (!m.asset || isAsset(m.asset)))
    if (m.asset) await checkAsset(m.asset, 'model', false)
    const base = defaults.models.find((t) => t.id === m.id)
    const model: Model = {
      id: m.id,
      number: m.number,
      name: m.name.trim(),
      visible: m.visible,
      concept: m.concept,
      alt: m.alt.trim(),
      asset: m.asset,
      card: '',
      photo: base?.photo || m.id,
      share: base?.share || 'MERABA-' + m.number + '.jpg',
    }
    model.card = await renderCard(
      model,
      previous.models.find((t) => t.id === model.id),
    )
    data.models.push(model)
  }
  valid(
    data.models.some((m) => m.visible) && previous.models.every((t) => seen.has(t.id)),
    'אפשר להסתיר דגם, אך אין למחוק אותו או להסתיר את כל הקולקציה',
  )
  if (data.second.link !== '/collection')
    valid(
      data.models.some((m) => m.visible && data.second.link === '/collection?model=' + m.id + '#' + m.id),
      'דגם היעד מוסתר',
    )
  return data
}
