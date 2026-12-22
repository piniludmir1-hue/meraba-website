import 'server-only'
import { cookies } from 'next/headers'
import { adminSessionCookieName, getAdminSessionSecret, verifyAdminSessionToken } from '@/lib/adminAuth'
import { Issue, local } from './store'
export async function signedIn() {
  return verifyAdminSessionToken(
    (await cookies()).get(adminSessionCookieName)?.value,
    getAdminSessionSecret(),
  )
}
export async function requireUser() {
  if (!(await signedIn())) throw new Issue('יש להתחבר מחדש', 401)
}
export function sameOrigin(req: Request) {
  const expected = local()
    ? process.env.MERABA_ORIGIN
    : process.env.MERABA_MODE === 'live'
      ? 'https://meraba.co'
      : process.env.MERABA_ORIGIN
  return (
    !!expected &&
    req.headers.get('origin') === expected &&
    (!req.headers.get('sec-fetch-site') || req.headers.get('sec-fetch-site') === 'same-origin')
  )
}
export async function bounded(req: Request, max: number) {
  const len = Number(req.headers.get('content-length'))
  if (len > max || !req.body) throw new Issue('הקובץ או הבקשה גדולים מדי', 413)
  const reader = req.body.getReader(),
    chunks: Buffer[] = []
  let size = 0
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    size += value.length
    if (size > max) {
      await reader.cancel()
      throw new Issue('חריגה ממגבלת הגודל', 413)
    }
    chunks.push(Buffer.from(value))
  }
  return Buffer.concat(chunks)
}
export async function jsonInput(req: Request, limit = 512000) {
  if (req.headers.get('content-type')?.split(';')[0] !== 'application/json') throw new Issue('נדרש JSON', 415)
  const bytes = await bounded(req, limit)
  try {
    const value = JSON.parse(bytes.toString('utf8'))
    if (value && typeof value === 'object' && !Array.isArray(value)) return value
  } catch {}
  throw new Issue('בקשה לא תקינה')
}
export function answer(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  })
}
export function failure(err: unknown) {
  return err instanceof Issue
    ? answer({ message: err.message }, err.status)
    : answer({ message: 'הפעולה לא הושלמה. בדקו את החיבור ואת תקינות הקובץ.' }, 503)
}
