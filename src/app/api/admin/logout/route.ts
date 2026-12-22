import { NextResponse } from 'next/server'
import { adminSessionCookieName, isSecureCookieEnvironment } from '@/lib/adminAuth'

import { sameOrigin, answer } from '@/lib/studio/access'
export async function POST(req: Request) {
  if (!sameOrigin(req)) return answer({}, 403)
  const response = NextResponse.json({ redirectTo: '/admin-login' })

  response.cookies.set(adminSessionCookieName, '', {
    httpOnly: true,
    secure: isSecureCookieEnvironment(),
    sameSite: 'strict',
    maxAge: 0,
    path: '/',
  })

  return response
}
