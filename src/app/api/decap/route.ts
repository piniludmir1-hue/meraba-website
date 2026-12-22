import { requireUser, sameOrigin, jsonInput, answer, failure } from '@/lib/studio/access'
import { edition, persist, Issue, writer, local, type Edition } from '@/lib/studio/store'
import { clean } from '@/lib/studio/validate'
import { validateImages } from '@/lib/studio/photos'
import { warnings } from '@/lib/studio/schema'
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function summary(state: Edition, notes: string[] = []) {
  const { revision, published, draft, changed_at } = state
  return {
    highest: Math.max(
      state.highest || 14,
      ...published.models.map((m) => +m.number),
      ...state.history.flatMap((v) => v.data.models.map((m) => +m.number)),
    ),
    revision,
    site: draft ?? published,
    base: published,
    draft: !!draft,
    changed_at,
    local: local() || process.env.MERABA_MODE === 'staging',
    editable: writer(),
    notes: [...warnings(draft ?? published), ...notes],
    history: state.history.map((v) => ({
      version: v.version,
      date: v.date,
      title: v.data.first.title + ' & ' + v.data.first.second,
      models: v.data.models.filter((m) => m.visible).length,
    })),
  }
}
export async function GET() {
  try {
    await requireUser()
    const s = await edition()
    return answer(summary(s))
  } catch (e) {
    return failure(e)
  }
}
// This proxy can no longer write arbitrary files, legacy CMS documents or Git refs.
export async function POST(req: Request) {
  try {
    await requireUser()
    if (!writer() || !sameOrigin(req)) throw new Issue('הפעולה אינה מורשית', 403)
    const { action, revision, site, version, approved } = await jsonInput(req)
    const s = await edition()
    if (revision !== s.revision) throw new Issue('התוכן עודכן מאז פתיחת המסך. יש לרענן כדי למנוע דריסה.', 409)
    const now = new Date().toISOString(),
      current = s.draft ?? s.published
    let notes: string[] = []
    switch (action) {
      case 'draft': {
        const registered = [
          ...s.published.models,
          ...current.models,
          ...s.history.flatMap((v) => v.data.models),
        ]
        s.draft = await clean(site, current, registered, s.highest || 14)
        notes = await validateImages(s.draft, false)
        break
      }
      case 'restore': {
        const selected = s.history.find((h) => h.version === version)
        if (!selected) throw new Issue('לא נמצאה גרסה')
        s.draft = selected.data
        notes = await validateImages(s.draft, true)
        break
      }
      case 'discard':
        s.draft = null
        break
      case 'publish': {
        if (!s.draft || approved !== s.revision) throw new Issue('נדרש אישור לגרסת הטיוטה הנוכחית')
        notes = await validateImages(s.draft, true)
        s.history = [{ version: s.revision, date: s.changed_at, data: s.published }, ...s.history].slice(
          0,
          40,
        )
        s.highest = Math.max(s.highest || 14, ...s.draft.models.map((m) => Number(m.number)))
        s.published = s.draft
        s.draft = null
        break
      }
      default:
        throw new Issue('פעולה לא מוכרת')
    }
    s.revision++
    s.changed_at = now
    await persist(s, revision)
    return answer(summary(s, notes))
  } catch (e) {
    return failure(e)
  }
}
