import 'server-only'
import { randomUUID, createHash } from 'node:crypto'
import sharp from 'sharp'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { getFile, putFile, Issue } from './store'
import { slots, photoSizes, defaults, type Site, type Slot, type Model, isAsset } from './schema'

const newKey = () => randomUUID().replaceAll('-', '')
const checksum = (data: Buffer) => createHash('sha256').update(data).digest('hex')
const staticRead = (file: string) => readFile(path.join(process.cwd(), 'public', 'brand', file))
const meta = (id: string) => getFile(id, 'meta.json').then((b) => JSON.parse(b.toString()))
async function saveSet(id: string, files: Record<string, Buffer>, info: object) {
  const checks: Record<string, string> = {}
  for (const [name, data] of Object.entries(files)) {
    checks[name] = checksum(data)
    await putFile(id, name, data)
  }
  await putFile(id, 'meta.json', Buffer.from(JSON.stringify({ ...info, checks })))
}
export async function processPhoto(source: Buffer, slot: Slot, x: number, y: number, zoom: number) {
  if (
    !Object.hasOwn(slots, slot) ||
    ![x, y, zoom].every(Number.isFinite) ||
    x < 0 ||
    x > 100 ||
    y < 0 ||
    y > 100 ||
    zoom < 1 ||
    zoom > 3
  )
    throw new Issue('החיתוך או התבנית אינם תקינים')
  const ok =
    ['ffd8ff', '89504e470d0a1a0a'].some((s) => source.subarray(0, 8).toString('hex').startsWith(s)) ||
    (source.subarray(0, 4).toString() === 'RIFF' && source.subarray(8, 12).toString() === 'WEBP')
  if (!ok) throw new Issue('יש לבחור קובץ JPEG, PNG או WebP אמיתי')
  const original = sharp(source, { limitInputPixels: 60000000, failOn: 'warning' })
  const details = await original.metadata().catch(() => null)
  if (!details || !['png', 'jpeg', 'webp'].includes(details.format) || (details.pages || 1) !== 1)
    throw new Issue('נדרשת תמונה יחידה ותקינה, עד 60 מיליון פיקסלים')
  const [, w, h] = slots[slot],
    size = details.autoOrient
  const sw = size.width,
    sh = size.height,
    scale = Math.min(sw / w, sh / h) / zoom
  const width = Math.round(w * scale),
    height = Math.round(h * scale)
  if (width < 1 || height < 1 || scale < 0.48)
    throw new Issue('רזולוציה נמוכה מדי. דרושה תמונה בגודל ' + w + ' × ' + h + ' או יותר')
  const left = Math.round(((sw - width) * x) / 100),
    top = Math.round(((sh - height) * y) / 100)
  const image = await original
    .autoOrient()
    .extract({ left, top, width, height })
    .resize(w, h, { fit: 'fill' })
    .toColourspace('srgb')
    .webp({ lossless: true, effort: 3 })
    .toBuffer()
    .catch(() => null)
  if (!image) throw new Issue('לא ניתן לפענח את התמונה במלואה')
  const id = newKey(),
    files: Record<string, Buffer> = { source, 'full.webp': image }
  const widths = slot === 'model' ? photoSizes.slice(0, -1) : [720, 1024].filter((v) => v < w)
  for (const v of widths)
    files[v + '.webp'] = await sharp(image).resize(v).webp({ lossless: true, effort: 3 }).toBuffer()
  const warning = scale < 0.998 ? 'רזולוציית החיתוך נמוכה מהתבנית. מומלץ מקור גדול יותר.' : ''
  await saveSet(id, files, { slot, x, y, zoom, sw, sh, warning })
  return { id, warning, width: sw, height: sh }
}
const xml = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const text = (s: string, x: number, y: number, size: number, serif = false, align = 'middle', spacing = 0) =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${align}" fill="${serif ? '#601220' : '#102638'}" font-family="${serif ? 'Didot, Bodoni 72, Times New Roman, serif' : 'Helvetica Neue, Helvetica, Arial, sans-serif'}" letter-spacing="${spacing}">${xml(s)}</text>`
const lettering = (w: number, h: number, content: string) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${content}</svg>`,
  )
const ivory = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: '#f9f6ee' } })
const jpg = { quality: 100, chromaSubsampling: '4:4:4' }
const cardKey = (m: Model) => JSON.stringify([m.id, m.name, m.number, m.concept, m.asset])
export async function renderCard(m: Model, prior?: Model) {
  const ref = defaults.models.find((a) => a.id === m.id)
  if (!m.asset && !ref) throw new Issue('יש להעלות תמונה לדגם החדש')
  if (ref && cardKey(m) === cardKey(ref)) return ''
  if (prior?.card && cardKey(prior) === cardKey(m)) return prior.card
  const input = m.asset
    ? await getFile(m.asset, 'full.webp')
    : await staticRead('collection/' + ref!.photo + '/full.webp')
  const logo = await staticRead('opening/wordmark.png')
  const note = 'No. ' + m.number + (m.concept ? '  ·  Design Concept' : '')
  const band = lettering(
    1254,
    188,
    text(m.name, 627, 91, Math.min(53, 500 / m.name.length), true, 'middle', -1.6) +
      text(note, 627, 134, 23, false, 'middle', 0.55) +
      text('meraba.co', 1194, 107, 28, false, 'end', 0.4),
  )
  const title = lettering(
    570,
    630,
    text(m.name, 285, 358, Math.min(74, 595 / m.name.length), true, 'middle', -1.5) +
      text(note, 285, 426, 26, false, 'middle', 0.42),
  )
  const share = await ivory(1254, 1442)
    .composite([
      { input, left: 0, top: 0 },
      { input: await sharp(logo).resize(236).png().toBuffer(), left: 54, top: 1333 },
      { input: band, left: 0, top: 1254 },
    ])
    .jpeg(jpg)
    .toBuffer()
  const preview = await ivory(1200, 630)
    .composite([
      { input: await sharp(input).resize(630).png().toBuffer(), left: 570, top: 0 },
      { input: await sharp(logo).resize(252).png().toBuffer(), left: 159, top: 192 },
      { input: title, left: 0, top: 0 },
    ])
    .jpeg(jpg)
    .toBuffer()
  const id = newKey()
  await saveSet(id, { 'share.jpg': share, 'preview.jpg': preview }, { slot: 'card', signature: cardKey(m) })
  return id
}
export async function checkAsset(id: string, slot: Slot | 'card', verify: boolean, model?: Model) {
  if (!isAsset(id)) throw new Issue('מזהה תמונה אינו תקין')
  const details = await meta(id).catch(() => null)
  if (!details || details.slot !== slot || (model && details.signature !== cardKey(model)))
    throw new Issue('התמונה אינה מתאימה לתבנית')
  if (verify) {
    const names =
      slot === 'card'
        ? ['share.jpg', 'preview.jpg']
        : [
            'full.webp',
            'source',
            ...(slot === 'model'
              ? photoSizes.slice(0, -1)
              : [720, 1024].filter((v) => v < slots[slot][1])
            ).map((w) => w + '.webp'),
          ]
    for (const name of names) {
      if (details.checks[name] !== checksum(await getFile(id, name)))
        throw new Issue('חסר קובץ תקין לתמונה. הפרסום נעצר.')
    }
  }
  return String(details.warning || '')
}
export async function validateImages(data: Site, full: boolean) {
  const notes: string[] = []
  if (full) {
    const manifest = (await import('@/content/artwork.json')).default
    // No request paths or CMS input enter the filesystem check.
    for (const [file, hash] of Object.entries(manifest)) {
      if (checksum(await staticRead(file)) !== hash)
        throw new Issue('אחד מקובצי הבסיס חסר או השתנה. הפרסום נעצר.')
    }
  }
  for (const [key, id] of Object.entries(data.images)) {
    if (id) {
      const msg = await checkAsset(id, key as Slot, full)
      if (msg) notes.push(slots[key as Slot][0] + ': ' + msg)
    }
  }
  for (const m of data.models) {
    if (m.asset) {
      const msg = await checkAsset(m.asset, 'model', full)
      if (msg) notes.push(m.name + ' · ' + msg)
    }
    if (m.card) await checkAsset(m.card, 'card', full, m)
  }
  return notes
}
