import { isAsset } from '@/lib/studio/schema'
import { published, permits, getFile } from '@/lib/studio/store'
import { signedIn } from '@/lib/studio/access'
export const dynamic = 'force-dynamic'
export async function GET(req: Request, { params }: { params: Promise<{ id: string; file: string }> }) {
  const { id, file } = await params
  const missing = () => new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
  if (!isAsset(id) || !/^((full|\d{3,4})\.webp|(share|preview)\.jpg)$/.test(file)) return missing()
  const allowed = permits(await published(), id, file)
  if (!allowed && !(await signedIn())) return missing()
  try {
    const bytes = await getFile(id, file)
    return new Response(new Uint8Array(bytes), {
      headers: {
        'Content-Type': file.endsWith('.jpg') ? 'image/jpeg' : 'image/webp',
        'Cache-Control': allowed ? 'public, max-age=300, must-revalidate' : 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'Cross-Origin-Resource-Policy': 'same-origin',
        'X-Robots-Tag': 'noindex',
      },
    })
  } catch {
    return missing()
  }
}
