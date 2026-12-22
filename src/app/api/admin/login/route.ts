import { scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { NextResponse } from 'next/server'
import {
  adminSessionCookieName,
  adminSessionDurationMs,
  createAdminSessionToken,
  getAdminSessionSecret,
  isSecureCookieEnvironment,
} from '@/lib/adminAuth'
import { answer, failure, jsonInput, sameOrigin } from '@/lib/studio/access'
import { writer } from '@/lib/studio/store'

const attempts = new Map<string, { count: number; until: number }>()
const derive = promisify(scrypt)
export async function POST(req: Request) {
  try {
    if (!sameOrigin(req) || !writer()) return answer({ message: 'הגישה חסומה' }, 403)
    const now = Date.now()
    const peer =
      process.env.MERABA_TRUST_PROXY === '1'
        ? req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'default'
        : 'default'
    for (const [key, v] of attempts) if (v.until <= now) attempts.delete(key)
    const bucket = attempts.get(peer) || { count: 0, until: now + 900000 }
    if (bucket.count >= 5 || attempts.size > 5000)
      return answer({ message: 'יש להמתין לפני ניסיון נוסף' }, 429)
    attempts.set(peer, { ...bucket, count: bucket.count + 1 })
    const { username, password } = await jsonInput(req, 4096)
    const secret = getAdminSessionSecret(),
      expected = process.env.ADMIN_USERNAME
    const [salt, hash] = (process.env.ADMIN_PASSWORD_SCRYPT || '').split(':')
    if (!expected || secret.length < 32 || !/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(hash))
      return answer({ message: 'יש להשלים את הגדרות הניהול' }, 503)
    const derived = (await derive(typeof password === 'string' ? password : '', salt, 64)) as Buffer
    if (!timingSafeEqual(Buffer.from(hash, 'hex'), derived) || expected !== username)
      return answer({ message: 'שם המשתמש או הסיסמה אינם נכונים' }, 401)
    attempts.delete(peer)
    const response = NextResponse.json(
      { redirectTo: '/admin' },
      { headers: { 'Cache-Control': 'private,no-store' } },
    )
    response.cookies.set(adminSessionCookieName, await createAdminSessionToken(secret), {
      httpOnly: true,
      secure: isSecureCookieEnvironment(),
      sameSite: 'strict',
      path: '/',
      maxAge: adminSessionDurationMs / 1000,
    })
    return response
  } catch (err) {
    return failure(err)
  }
}
