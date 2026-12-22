import 'server-only'
import { cache } from 'react'
import { promises as fs } from 'node:fs'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { defaults, type Site } from './schema'

export class Issue extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message)
  }
}
export const local = () => process.env.MERABA_MODE === 'isolated'
export const live = () => process.env.MERABA_MODE === 'live' && process.env.MERABA_PUBLIC_INDEX === 'enabled'
export const writer = () =>
  local() ||
  (['staging', 'live'].includes(process.env.MERABA_MODE || '') && process.env.MERABA_EDITOR === 'enabled')
export type Version = { version: number; date: string; data: Site }
export type Edition = {
  highest: number
  revision: number
  published: Site
  draft: Site | null
  history: Version[]
  changed_at: string
}
function initial(): Edition {
  return {
    highest: 14,
    revision: 0,
    published: defaults,
    draft: null,
    history: [],
    changed_at: new Date(0).toISOString(),
  }
}
function directory() {
  const dir = process.env.MERABA_DATA_DIR || ''
  if (
    !local() ||
    !path.isAbsolute(dir) ||
    path.resolve(dir).startsWith(process.cwd() + path.sep) ||
    dir === process.cwd()
  )
    throw Error('Separate data directory required')
  return dir
}
async function request(endpoint: string, init: RequestInit = {}) {
  const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '')
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (
    local() ||
    !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) ||
    !key ||
    !['live', 'staging'].includes(process.env.MERABA_MODE || '')
  )
    throw Error('Storage unavailable')
  if (
    process.env.MERABA_MODE === 'live' &&
    process.env.MERABA_PRODUCTION_PROJECT !== new URL(url).hostname.split('.')[0]
  )
    throw Error('Production project not verified')
  if (
    process.env.MERABA_MODE === 'staging' &&
    (new URL(url).hostname.split('.')[0] === process.env.MERABA_PRODUCTION_PROJECT ||
      !process.env.MERABA_PRODUCTION_PROJECT ||
      process.env.MERABA_STAGING_PROJECT !== new URL(url).hostname.split('.')[0])
  )
    throw Error('Dedicated staging project required')
  const response = await fetch(url + endpoint, {
    ...init,
    redirect: 'error',
    signal: AbortSignal.timeout(endpoint.endsWith('&select=published') ? 2500 : 12000),
    cache: 'no-store',
    headers: {
      apikey: key,
      ...(!key.startsWith('sb_secret_') ? { Authorization: 'Bearer ' + key } : {}),
      ...init.headers,
    },
  })
  if (response.status === 409) throw new Issue('הגרסה השתנתה. יש לרענן את מסך הניהול.', 409)
  if (!response.ok) throw Error('Private storage error')
  return response
}
const table = '/rest/v1/meraba_editions'
const bucket = '/storage/v1/object/meraba-studio-private/'
function fileKey(id: string, name: string) {
  if (
    !/^[a-f0-9]{32}$/.test(id) ||
    !/^(\d+\.webp|full\.webp|share\.jpg|preview\.jpg|source|meta\.json)$/.test(name)
  )
    throw new Issue('קובץ לא תקין')
  return id + '/' + name
}
export async function putFile(id: string, name: string, buf: Buffer) {
  const key = fileKey(id, name)
  if (!writer()) throw Error('Read only')
  if (local()) {
    await fs.mkdir(path.join(directory(), id), { recursive: true, mode: 0o700 })
    await fs.writeFile(path.join(directory(), key), buf, { flag: 'wx', mode: 0o600 })
  } else
    await request(bucket + key, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream', 'x-upsert': 'false' },
      body: new Uint8Array(buf),
    })
}
export async function getFile(id: string, name: string) {
  const key = fileKey(id, name)
  return local()
    ? fs.readFile(path.join(directory(), key))
    : Buffer.from(await (await request(bucket + key)).arrayBuffer())
}
async function disk(): Promise<Edition> {
  try {
    return JSON.parse(await fs.readFile(path.join(directory(), 'edition.json'), 'utf8'))
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return initial()
    throw e
  }
}
export async function edition(): Promise<Edition> {
  if (local()) return disk()
  const [row] = await (
    await request(table + '?id=eq.1&select=highest,revision,published,draft,history,changed_at')
  ).json()
  return row || initial()
}
export const published = cache(async (): Promise<Site> => {
  try {
    const site: Site = local()
      ? (await disk()).published
      : (await (await request(table + '?id=eq.1&select=published')).json())[0]?.published
    if (site?.first?.title && site?.models?.length && site?.seo && site?.images && site?.legal?.notice)
      return site
  } catch {
    console.error('MERABA new catalogue unavailable, using the approved built-in edition.')
  }
  return defaults
})
export async function persist(state: Edition, base: number) {
  if (!writer()) throw new Issue('העריכה אינה זמינה', 403)
  const conflict = () => new Issue('הגרסה השתנתה בחלון אחר. יש לרענן לפני שמירה.', 409)
  if (state.revision !== base + 1) throw conflict()
  if (local()) {
    const dir = directory()
    await fs.mkdir(dir, { recursive: true, mode: 0o700 })
    const lock = path.join(dir, 'write.lock')
    try {
      await fs.mkdir(lock, { mode: 0o700 })
    } catch {
      throw conflict()
    }
    try {
      if ((await disk()).revision !== base) throw conflict()
      const file = path.join(dir, 'snapshot-' + state.revision + '-' + randomUUID() + '.json')
      await fs.writeFile(file, JSON.stringify(state), { mode: 0o600, flag: 'wx', flush: true })
      const tmp = path.join(dir, randomUUID() + '.new')
      await fs.copyFile(file, tmp)
      await fs.rename(tmp, path.join(dir, 'edition.json'))
    } finally {
      await fs.rmdir(lock)
    }
    return
  }
  const res = await request(
    table + (base ? '?id=eq.1&revision=eq.' + base + '&select=revision' : '?select=revision'),
    {
      method: base ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify({ ...state, id: 1 }),
    },
  )
  if ((await res.json()).length !== 1) throw conflict()
}
export function permits(c: Site, id: string, name: string) {
  if (Object.values(c.images).includes(id))
    return name === 'full.webp' || name === '720.webp' || name === '1024.webp'
  return c.models.some(
    (m) =>
      m.visible &&
      ((m.asset === id && /^(full|\d+)\.webp$/.test(name)) ||
        (m.card === id && /^(share|preview)\.jpg$/.test(name))),
  )
}
