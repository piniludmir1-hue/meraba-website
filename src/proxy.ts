import { NextRequest, NextResponse } from 'next/server'
import { adminSessionCookieName, getAdminSessionSecret, verifyAdminSessionToken } from '@/lib/adminAuth'

function protect(response: NextResponse, hidden: boolean) {
  const h = response.headers
  h.set('X-Frame-Options', 'SAMEORIGIN')
  h.set('X-Content-Type-Options', 'nosniff')
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()')
  if (!h.has('Content-Security-Policy'))
    h.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'")
  if (hidden) h.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
  return response
}
export async function proxy(req: NextRequest) {
  const p = req.nextUrl.pathname
  const api = p.startsWith('/api/')
  const admin =
    p === '/admin' || p.startsWith('/admin/') || p.startsWith('/api/admin/') || p.startsWith('/api/decap')
  const login = p === '/admin-login'
  const locked = admin && p !== '/api/admin/login' && p !== '/api/admin/logout'
  if (locked || login) {
    const valid = await verifyAdminSessionToken(
      req.cookies.get(adminSessionCookieName)?.value,
      getAdminSessionSecret(),
    )
    if (locked && !valid)
      return protect(
        api
          ? NextResponse.json({ message: 'Authentication required.' }, { status: 401 })
          : NextResponse.redirect(new URL('/admin-login', req.url)),
        true,
      )
    if (login && valid) return protect(NextResponse.redirect(new URL('/admin', req.url)), true)
  }
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const csp =
    "default-src 'self'; script-src 'self' 'nonce-" +
    nonce +
    "'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'none'; form-action 'self'"
  const headers = new Headers(req.headers)
  headers.set('Content-Security-Policy', csp)
  headers.set('x-meraba-nonce', nonce)
  const res = NextResponse.next({ request: { headers } })
  res.headers.set('Content-Security-Policy', csp)
  if (admin || login || api) res.headers.set('Cache-Control', 'private, no-store')
  return protect(
    res,
    admin ||
      api ||
      login ||
      process.env.MERABA_MODE !== 'live' ||
      process.env.MERABA_PUBLIC_INDEX !== 'enabled',
  )
}
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|brand/).*)'] }
