'use client'
import { destination } from '@/lib/studio/navigation'
import { useState, useEffect, useRef, type ReactNode } from 'react'
import {
  defaults,
  modelRoot,
  slots,
  type Slot,
  type TextGroup,
  type Site,
  type Surface,
} from '@/lib/studio/schema'
import css from './studio.module.css'

const strokes = {
  home: 'M3 10 12 3l9 7v10h-6v-6H9v6H3Z',
  gallery: 'M3 4h7v7H3zm11 0h7v7h-7zM3 15h7v6H3zm11 0h7v6h-7z',
  contacts: 'M3 5h18v14H3zM3 6l9 7 9-7',
  menu: 'M4 5h16M4 12h16M4 19h11',
  history: 'M4 6v5h5M4 10a8.5 8.5 0 1 1 1.9 8M12 7v6l3 2',
  seo: 'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z',
  legal: 'M5 2h10l4 5v15H5zM9 11h6M9 15h6M9 7h2',
  open: 'M5 19 19 5M6 5h13v13',
  plus: 'M4 12h16M12 4v16',
  close: 'M5 5l14 14M19 5 5 19',
  photo: 'M2 5h20v15H2zM2 17l6-6 5 5 3-3 6 6M16 8h.1',
  preview: 'M1 12Q12-4 23 12 12 28 1 12Zm15 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  logout: 'M11 4H4v16h7M10 12h11m-5-5 5 5-5 5',
}
export function Icon({ name }: { name: keyof typeof strokes }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      aria-hidden="true"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={strokes[name]} />
    </svg>
  )
}
export function Modal({
  title,
  children,
  close,
  large = false,
}: {
  title: string
  children: ReactNode
  close: () => void
  large?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      className={large ? css.large : css.modal}
    >
      <div className={css.modalHead}>
        <h2>{title}</h2>
        <button aria-label="סגירה" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
const labels: Record<string, string> = {
  title: 'כותרת',
  second: 'חלק שני',
  lead: 'משפט פתיחה',
  delivery: 'משפט אספקה',
  alt: 'תיאור תמונה לנגישות',
  italic: 'כותרת בכתב נטוי',
  action: 'נוסח הקישור',
  link: 'יעד הקישור',
  note: 'משפט הסבר',
  whatsapp: 'קישור לוואטסאפ',
  email: 'כתובת דוא״ל',
  detail: 'משפט מלווה',
  intro: 'משפט פתיחה',
  closing: 'כותרת הסיום',
  invitation: 'הזמנה לעיצוב אישי',
  name: 'שם',
  phone: 'טלפון',
  role: 'תפקיד',
  linkedin: 'עמוד LinkedIn',
  home: 'דף הבית',
  samples: 'בקשת דוגמאות',
  collection: 'קולקציה',
  contact: 'יצירת קשר',
  statement: 'הצהרת נגישות',
  privacy: 'פרטיות ומידע משפטי',
  privacyUrl: 'כתובת מסמך קיים בלבד • ריק להסתרה',
  rights: 'זכויות יוצרים',
  samplesSubject: 'נושא לבקשת דוגמאות',
  designSubject: 'נושא לבקשת עיצוב',
  design: 'בקשת עיצוב אישי',
  adviceSubject: 'נושא הפנייה ליועץ',
  advice: 'הודעת היועץ בדוא״ל ובוואטסאפ',
  accessSubject: 'נושא הפנייה לנגישות',
  access: 'פנייה בנושא נגישות',
  receivedSubject: 'נושא אישור קבלת פנייה',
  received: 'נוסח אישור קבלת פנייה',
  lastUpdated: 'עדכון אחרון',
  commitmentText: 'מחויבות',
  complianceTargetText: 'יעד התאימות',
  accessibilityMeasuresText: 'אמצעי נגישות',
  feedbackAssistanceText: 'משוב וסיוע',
  notice: 'הבהרה משפטית על התמונות',
  homeTitle: 'כותרת דף הבית',
  homeDescription: 'תיאור דף הבית',
  collectionTitle: 'כותרת הקולקציה',
  collectionDescription: 'תיאור הקולקציה',
  accessTitle: 'כותרת עמוד הנגישות',
  accessDescription: 'תיאור עמוד הנגישות',
}
export function Fields({
  site,
  group,
  update,
}: {
  site: Site
  group: TextGroup
  update: (value: Site) => void
}) {
  const set = (field: string, v: string) => update({ ...site, [group]: { ...site[group], [field]: v } })
  return (
    <div className={css.fields}>
      {Object.entries(site[group]).map(([k, value]) => {
        const label =
          group === 'third' && k === 'email'
            ? 'נוסח קישור הדוא״ל'
            : group === 'footer' && k === 'linkedin'
              ? 'נוסח הקישור לרשת'
              : group === 'consultant' && k === 'phone'
                ? 'טלפון ו־WhatsApp'
                : labels[k]
        const multi =
          ['lead', 'delivery', 'intro', 'detail', 'invitation', 'alt', 'note', 'notice'].includes(k) ||
          k.endsWith('Text') ||
          k.endsWith('Description') ||
          (group === 'mail' && !k.endsWith('Subject'))
        return (
          <label key={k}>
            {label}
            {k === 'link' ? (
              <select value={value} dir="ltr" onChange={(e) => set(k, e.target.value)}>
                <option value="/collection">The Collection</option>
                {site.models
                  .filter((m) => m.visible)
                  .map((m) => (
                    <option key={m.id} value={'/collection?model=' + m.id + '#' + m.id}>
                      {m.name}
                    </option>
                  ))}
              </select>
            ) : multi ? (
              <textarea
                dir="ltr"
                value={value}
                rows={group === 'mail' ? 5 : group === 'legal' || k === 'detail' ? 4 : 2}
                onChange={(e) => set(k, e.target.value)}
              />
            ) : (
              <input dir="ltr" value={value} onChange={(e) => set(k, e.target.value)} />
            )}
          </label>
        )
      })}
    </div>
  )
}
export function Photo({
  slot,
  src,
  onChange,
  revert,
  undo,
}: {
  slot: Slot
  src: string
  onChange: (id: string) => void
  revert?: () => void
  undo?: () => void
}) {
  const [picker, setPicker] = useState(false)
  const [file, setFile] = useState<File>(),
    [url, setUrl] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  const [x, setX] = useState(50),
    [y, setY] = useState(50),
    [zoom, setZoom] = useState(1)
  const [label, w, h] = slots[slot]
  const [size, setSize] = useState([0, 0])
  useEffect(() => {
    if (!file) return
    const u = URL.createObjectURL(file)
    setUrl(u)
    setSize([0, 0])
    setX(50)
    setY(50)
    setZoom(1)
    return () => URL.revokeObjectURL(u)
  }, [file])
  async function selectPhoto(source: string) {
    setBusy(true)
    setError('')
    try {
      const response = await fetch(source, { cache: 'no-store' })
      if (!response.ok) throw new Error()
      const bytes = await response.blob()
      if (bytes.type !== 'image/webp') throw new Error()
      setFile(new File([bytes], 'collection.webp', { type: 'image/webp' }))
      setPicker(false)
    } catch {
      setPicker(false)
      setError('התצלום שבחרתם אינו זמין כרגע')
    } finally {
      setBusy(false)
    }
  }
  function restoreImage(restore: () => void) {
    setError('')
    setFile(undefined)
    setUrl('')
    restore()
  }
  const scale = Math.max(w / size[0], h / size[1]) * zoom
  async function submit() {
    if (!file || busy) return
    setBusy(true)
    setError('')
    try {
      const r = await fetch('/api/admin/photo?slot=' + slot + '&x=' + x + '&y=' + y + '&zoom=' + zoom, {
        method: 'POST',
        body: file,
        headers: { 'Content-Type': file.type },
      })
      const res = await r.json()
      if (!r.ok) throw Error(res.message)
      onChange(res.id)
      setFile(undefined)
      setUrl('')
      setError(res.warning)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'העלאה נכשלה')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className={css.photo}>
      <div className={css.photoRow}>
        {src ? <img src={src} alt={label} /> : <Icon name="photo" />}
        <div>
          <strong>{label}</strong>
          <small dir="ltr">
            {w} × {h} px
          </small>
        </div>
        <label className={css.selectFile}>
          <input
            type="file"
            aria-label={(src ? 'החלפה' : 'העלאה') + ' · ' + label}
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              if (f.size > 33554432) {
                setError('עד 32 מ״ב לתמונה')
                return
              }
              setError('')
              setFile(f)
            }}
          />{' '}
          {src ? 'החלפה' : 'העלאה'}
        </label>
      </div>
      {slot === 'model' && (
        <button className={css.pick} onClick={() => setPicker(true)}>
          בחירה מתצלומי הקולקציה
        </button>
      )}
      {picker && (
        <Modal title="תצלומי הקולקציה המאושרים" close={() => setPicker(false)}>
          <div className={css.picker} dir="ltr">
            {defaults.models.map((m) => (
              <button key={m.id} disabled={busy} onClick={() => selectPhoto(modelRoot(m) + 'full.webp')}>
                <img alt="" src={modelRoot(m) + '320.webp'} />
                {m.name}
              </button>
            ))}
          </div>
        </Modal>
      )}
      <div className={css.actions}>
        {undo && <button onClick={() => restoreImage(undo)}>לתמונה הקודמת</button>}
        {revert && <button onClick={() => restoreImage(revert)}>למקור המאושר</button>}
      </div>
      {error && <p role="alert">{error}</p>}
      {file && (
        <Modal title={label} close={() => !busy && setFile(undefined)}>
          <div className={css.body}>
            <div
              style={{
                aspectRatio: w + '/' + h,
                width: '100%',
                maxWidth: Math.min(480, (305 * w) / h),
                margin: '0 auto',
                overflow: 'hidden',
                position: 'relative',
                background: '#efeae2',
              }}
            >
              {url && (
                <img
                  src={url}
                  alt="חיתוך התמונה"
                  onLoad={(e) => setSize([e.currentTarget.naturalWidth, e.currentTarget.naturalHeight])}
                  onError={() => {
                    setSize([0, 0])
                    setError('התמונה לא נפתחה')
                  }}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: x + '% ' + y + '%',
                    transform: 'scale(' + zoom + ')',
                    transformOrigin: x + '% ' + y + '%',
                  }}
                />
              )}
            </div>
            <p>המקור נשמר בנפרד. החיתוך יחול על עותקי התצוגה בלבד.</p>
            {slot !== 'model' && !slot.endsWith('OG') && (
              <p className={css.warning}>
                התבנית מחייבת התאמה לצילום המקורי. לאחר ההחלפה יש לבדוק שהשכבות מתחברות בכל מסך.
              </p>
            )}
            {size[0] > 0 && scale > 1.002 && <p role="alert">הרזולוציה בחיתוך הזה נמוכה מהמידה המומלצת.</p>}
            {(
              [
                ['מיקום אופקי', x, setX],
                ['מיקום אנכי', y, setY],
                ['הגדלה', zoom, setZoom],
              ] as const
            ).map(([t, v, fn], i) => (
              <label key={t} className={css.range}>
                {t}
                <input
                  type="range"
                  dir="ltr"
                  min={i === 2 ? 1 : 0}
                  max={i === 2 ? 3 : 100}
                  step={i === 2 ? 0.05 : 1}
                  value={v}
                  onChange={(e) => fn(+e.target.value)}
                />
              </label>
            ))}
            {error && <p role="alert">{error}</p>}
            <button className={css.primary} disabled={!size[0] || busy} onClick={submit}>
              {busy ? 'מכין גרסאות…' : 'שימוש בתמונה'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
export function Preview({
  surface,
  hash,
  rev,
  allow,
  confirm,
}: {
  surface: Surface
  hash: string
  rev: number
  allow: boolean
  confirm: () => void
}) {
  const [page, setPage] = useState<Surface>(surface)
  const [linkedModel, setLinkedModel] = useState('')
  const [view, setView] = useState(0),
    [issue, setIssue] = useState(''),
    [ready, setReady] = useState(false)
  const [w, h] = [
    [1440, 900],
    [820, 1180],
    [390, 844],
  ][view]
  const wrap = useRef<HTMLDivElement>(null),
    [scale, setScale] = useState(0.5)
  useEffect(() => {
    const node = wrap.current!
    const obs = new ResizeObserver(() =>
      setScale(
        Math.min(1, node.clientWidth / w, Math.max(210, window.innerHeight * 0.93 - (issue ? 306 : 235)) / h),
      ),
    )
    obs.observe(node)
    return () => obs.disconnect()
  }, [w, h, issue])
  const embedded = destination(
    page,
    rev,
    linkedModel && page === 'collection' ? '/collection?model=' + linkedModel : undefined,
  )
  const fragment = linkedModel && page === 'collection' ? '#' + linkedModel : page === surface ? hash : ''
  const url = embedded + fragment
  return (
    <div className={css.viewer}>
      <div className={css.actions}>
        <select
          className={css.previewPage}
          value={page}
          aria-label="עמוד בתצוגה הפרטית"
          onChange={(e) => {
            setReady(false)
            setIssue('')
            setLinkedModel('')
            setPage(e.target.value as Surface)
          }}
        >
          <option value="home">דף הבית</option>
          <option value="collection">הקולקציה</option>
          <option value="accessibility">הצהרת נגישות</option>
        </select>
        {['מחשב', 'טאבלט', 'נייד'].map((t, i) => (
          <button
            key={i}
            aria-pressed={i === view}
            onClick={() => {
              if (view !== i) {
                setView(i)
                setReady(false)
              }
            }}
          >
            {t}
          </button>
        ))}
        <a href={url} target="_blank" rel="noreferrer">
          מסך מלא ↗
        </a>
      </div>
      <div ref={wrap} style={{ height: h * scale, position: 'relative', overflow: 'hidden' }}>
        <iframe
          key={page + '-' + w}
          title="תצוגה מקדימה פרטית"
          src={page === 'collection' ? embedded : url}
          style={{
            width: w,
            height: h,
            position: 'absolute',
            left: '50%',
            marginLeft: -w / 2,
            transform: 'scale(' + scale + ')',
            transformOrigin: 'center top',
            maxWidth: 'none',
            background: 'white',
            border: 'none',
          }}
          onLoad={(e) => {
            const doc = e.currentTarget.contentDocument
            if (
              !doc?.querySelector('#main-content') ||
              !doc.querySelector('[data-preview-revision="' + rev + '"]') ||
              !doc.location.pathname.startsWith('/admin/preview/')
            ) {
              setIssue('יש לחזור לתצוגה הפרטית.')
              setReady(false)
              return
            }
            const shown = doc.location.pathname.split('/').pop() as Surface
            if (shown !== page && ['home', 'collection', 'accessibility'].includes(shown)) {
              setReady(false)
              const model = new URL(doc.location.href).searchParams.get('model')
              setLinkedModel(shown === 'collection' && model && /^[a-z0-9-]+$/.test(model) ? model : '')
              setPage(shown)
              return
            }
            const overflow = Array.from(
              doc.querySelectorAll<HTMLElement>('h1,h2,p,address,a,figcaption > div'),
            ).some((el) => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 4)
            setIssue(
              overflow || doc.documentElement.scrollWidth > w
                ? 'זוהתה חריגה אפשרית ברוחב הטקסט. בדקו את התוכן לפני אישור.'
                : '',
            )
            const win = doc.defaultView
            if (fragment && win) {
              const el = doc.getElementById(fragment.slice(1))
              if (el) {
                // Only scroll the frame. A native fragment also scrolls the containing dialog.
                const align = () => {
                  const top = win.scrollY + el.getBoundingClientRect().top
                  const inset = page === 'collection' ? Math.max(18, (h - el.offsetHeight) / 2) : 0
                  win.scrollTo({ top: Math.max(0, top - inset), behavior: 'instant' })
                }
                align()
                win.requestAnimationFrame(align)
              }
            }
            e.currentTarget.closest('dialog')?.scrollTo({ top: 0, behavior: 'instant' })
            setReady(true)
          }}
        />
      </div>
      {issue && <p role="alert">{issue}</p>}
      {allow && (
        <button className={css.primary} disabled={!ready} onClick={confirm}>
          בדקתי את התצוגה, המשך לאישור
        </button>
      )}
    </div>
  )
}
