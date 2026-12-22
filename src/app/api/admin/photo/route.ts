import { requireUser, sameOrigin, bounded, answer, failure } from '@/lib/studio/access'
import { Issue, writer } from '@/lib/studio/store'
import { processPhoto } from '@/lib/studio/photos'
import type { Slot } from '@/lib/studio/schema'
export const runtime = 'nodejs'
let active = false
export async function POST(req: Request) {
  try {
    await requireUser()
    if (!sameOrigin(req) || !writer()) throw new Issue('הפעולה אינה מורשית', 403)
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(req.headers.get('content-type') || ''))
      throw new Issue('סוג הקובץ אינו נתמך', 415)
    if (active) throw new Issue('תמונה אחרת בעיבוד. נסו בעוד רגע.', 429)
    const q = new URL(req.url).searchParams
    active = true
    try {
      const input = await bounded(req, 32 * 1024 * 1024)
      const prepared = await processPhoto(
        input,
        q.get('slot') as Slot,
        Number(q.get('x') ?? 50),
        Number(q.get('y') ?? 50),
        Number(q.get('zoom') ?? 1),
      )
      return answer(prepared)
    } finally {
      active = false
    }
  } catch (e) {
    return failure(e)
  }
}
