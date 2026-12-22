'use client'
import { useEffect, useRef, useState } from 'react'
import {
  defaults,
  picture,
  modelRoot,
  modelCard,
  warnings,
  assetPath,
  type Model,
  type Site,
  type TextGroup,
  type Surface,
} from '@/lib/studio/schema'
import { changedAreas } from '@/lib/studio/navigation'
import { Icon, Fields, Modal, Photo, Preview } from './controls'
import css from './studio.module.css'

type RecordState = {
  highest: number
  revision: number
  site: Site
  base: Site
  local: boolean
  editable: boolean
  draft: boolean
  notes: string[]
  changed_at: string
  history: { version: number; date: string; title: string; models: number }[]
}
const sections = [
  ['home', 'דף הבית', 'עריכת הכותרות, הטקסטים והתצלומים בחמש הסצנות.'],
  ['gallery', 'הקולקציה', 'בחרו דגם לעריכה. סדר ההצגה אינו משנה את המספר או את הקישור שלו.'],
  ['contacts', 'פרטי קשר', 'פרטי החברה נפרדים מפרטי היועץ שמופיעים בכרטיס האישי.'],
  ['menu', 'תפריט ותחתית', 'עריכת נוסחי הניווט והקישורים הקבועים באתר.'],
  ['legal', 'נגישות ומשפטי', 'הצהרת הנגישות וההבהרה הכללית על תצלומי האתר.'],
  ['seo', 'חיפוש ושיתוף', 'הטקסטים והתמונות שיופיעו בתוצאות החיפוש ובשיתוף קישורים.'],
  ['history', 'גרסאות', 'שחזור טוען את התוכן לטיוטה לבדיקה לפני הפרסום.'],
] as const
type Panel = (typeof sections)[number][0]
const scenes = [
  ['first', 'פתיחה', '', ['hero']],
  ['second', 'התאמה אישית', '#personalisation', ['design']],
  ['third', 'היועץ האישי', '#consultation', ['table', 'phone', 'tablet', 'wide', 'portrait']],
  ['fourth', 'אספקה', '#supply', ['hand', 'boxes', 'liner']],
  ['fifth', 'לקוחות', '#company', []],
] as const
const groups = {
  contacts: [
    ['company', 'החברה'],
    ['consultant', 'היועץ האישי'],
    ['mail', 'הודעות מוכנות'],
  ],
  menu: [
    ['menu', 'תפריט ראשי'],
    ['footer', 'תחתית האתר'],
  ],
  legal: [['legal', 'הצהרת נגישות ומידע משפטי']],
  seo: [['seo', 'כותרות ותיאורים']],
} as const
const format = (date: string) =>
  new Date(date).getTime() === 0
    ? 'הגרסה המקורית'
    : new Date(date).toLocaleString('he-IL', { dateStyle: 'medium', timeStyle: 'short' })
const genId = () => 'model-' + crypto.randomUUID().replaceAll('-', '').slice(0, 12)
export default function Studio() {
  const [record, setRecord] = useState<RecordState>(),
    [site, setSite] = useState<Site>()
  const [tab, setTab] = useState<Panel>('home'),
    [scene, setScene] = useState(0),
    [model, setModel] = useState<Model>(),
    [copy, setCopy] = useState(false)
  const [dialog, setDialog] = useState<'preview' | 'approve' | 'discard' | 'logout' | ''>(''),
    [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(''),
    [error, setError] = useState(''),
    [hash, setHash] = useState('')
  const [previous, setPrevious] = useState<Record<string, string>>({})
  const main = useRef<HTMLElement>(null)
  function load(r: RecordState) {
    setRecord(r)
    setSite(r.site)
    setDirty(false)
  }
  useEffect(() => {
    fetch('/api/decap', { cache: 'no-store' })
      .then(async (r) => {
        if (r.status === 401) {
          location.replace('/admin-login')
          return
        }
        if (!r.ok) throw Error()
        load(await r.json())
      })
      .catch(() => setError('לא ניתן לקרוא את התוכן כרגע. העריכה נעצרה כדי למנוע דריסה.'))
  }, [])
  useEffect(() => {
    if (!dirty && !model) return
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty, model])
  if (!site || !record)
    return (
      <main id="main-content" className={css.login} dir="rtl" lang="he">
        <p role={error ? 'alert' : 'status'} id="content-start" tabIndex={-1}>
          {error || 'טוען את התוכן…'}
        </p>
        {error && <button onClick={() => location.reload()}>ניסיון נוסף</button>}
      </main>
    )
  const local = record.local
  const [group, title, anchor, photos] = scenes[scene]
  const panel = sections.find((item) => item[0] === tab)!
  const surface: Surface = tab === 'gallery' ? 'collection' : tab === 'legal' ? 'accessibility' : 'home'
  const show = site.models.filter((m) => m.visible)
  const canEdit = !busy && record.editable
  const change = (v: Site) => {
    setSite(v)
    setDirty(true)
    setMessage('')
    setError('')
  }
  async function run(action: string, version?: number, override?: Site) {
    if (busy) return false
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const res = await fetch('/api/decap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          site: action === 'draft' ? override || site : undefined,
          revision: record!.revision,
          version,
          approved: action === 'publish' ? record!.revision : undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw Error(data.message || 'השמירה נכשלה')
      load(data)
      setMessage(
        action === 'publish'
          ? local
            ? 'העדכון מופיע באתר הבדיקה בלבד'
            : 'הגרסה פורסמה'
          : action === 'restore'
            ? 'הגרסה נטענה כטיוטה'
            : action === 'discard'
              ? 'חזרתם לגרסה המוצגת'
              : 'הטיוטה נשמרה',
      )
      if (action === 'publish' || action === 'discard' || action === 'restore') setPrevious({})
      return true
    } catch (e) {
      setError(e instanceof Error ? e.message : 'לא ניתן לשמור')
      return false
    } finally {
      setBusy(false)
    }
  }
  async function preview() {
    if (dirty && !(await run('draft'))) return
    setHash(tab === 'home' ? anchor : tab === 'gallery' ? hash : '')
    setDialog('preview')
  }
  function newModel() {
    const n =
      1 +
      Math.max(
        ...site!.models.map((m) => +m.number),
        ...record!.base.models.map((m) => +m.number),
        record!.highest,
        14,
      )
    const id = genId()
    setModel({
      name: '',
      id,
      number: String(n),
      visible: true,
      concept: false,
      asset: '',
      card: '',
      photo: id,
      share: 'MERABA-' + n + '.jpg',
      alt: '',
    })
  }
  function swap(i: number, by: number) {
    const a = [...site!.models],
      j = i + by
    if (j < 0 || j >= a.length) return
    ;[a[i], a[j]] = [a[j], a[i]]
    change({ ...site!, models: a })
  }
  function replace(m: Model) {
    const models = site!.models.some((v) => v.id === m.id)
      ? site!.models.map((v) => (v.id === m.id ? m : v))
      : [...site!.models, m]
    change({ ...site!, models })
    setModel(undefined)
    setHash(m.visible ? '#' + m.id : '')
  }
  const fields = (key: TextGroup) => <Fields group={key} site={site} update={change} />
  function photo(slot: keyof Site['images']) {
    const val = site!.images[slot]
    const set = (id: string) => {
      setPrevious({ ...previous, [slot]: val })
      change({ ...site!, images: { ...site!.images, [slot]: id } })
    }
    const before = previous[slot] ?? record!.base.images[slot]
    return (
      <Photo
        key={slot}
        slot={slot}
        src={picture(site!, slot)}
        onChange={set}
        undo={before !== val ? () => set(before) : undefined}
        revert={val && before !== '' ? () => set('') : undefined}
      />
    )
  }
  const notes = dirty ? warnings(site) : record.notes
  const prior = model ? site.models.find((m) => m.id === model.id) : null
  const oldAsset = model
    ? (previous[model.id] ?? record.base.models.find((m) => m.id === model.id)?.asset)
    : undefined
  const env = local ? 'סביבת בדיקה' : 'אתר פעיל'
  const action = local ? 'פרסום לבדיקה' : 'פרסום באתר'
  const changes = changedAreas(site, record.base)
  const publish = canEdit && !dirty && record.draft && changes.length > 0
  return (
    <div className={css.studio} dir="rtl" lang="he">
      <header className={css.bar}>
        <div className={css.identity}>
          <img width="146" src="/brand/opening/wordmark.png" alt="MERABA" />
          <span>ניהול האתר</span>
        </div>
        <div className={css.tools}>
          <span className={css.env}>{env}</span>
          <a target="_blank" rel="noreferrer" href="/">
            פתיחת האתר <Icon name="open" />
          </a>
          <button onClick={() => setDialog('logout')}>
            <Icon name="logout" />
            יציאה
          </button>
        </div>
      </header>
      <div className={css.workspace}>
        <nav className={css.side} aria-label="ניהול התוכן">
          {sections.map(([id, label], i) => (
            <button
              key={id}
              aria-current={tab === id ? 'page' : undefined}
              onClick={() => {
                setTab(id)
                setHash('')
                main.current?.focus()
                window.scrollTo(0, 0)
              }}
            >
              <Icon name={id} />
              {label}
            </button>
          ))}
          <small>תוכן האתר נכתב באנגלית</small>
        </nav>
        <main id="main-content" ref={main} tabIndex={-1} className={css.main}>
          <div className={css.head}>
            <div>
              <h1 id="content-start" tabIndex={-1}>
                {panel[1]}
              </h1>
              <p>{panel[2]}</p>
            </div>
            <div className={css.actions}>
              <button onClick={preview} disabled={busy}>
                <Icon name="preview" />
                תצוגה מקדימה
              </button>
              <button className={css.primary} disabled={!dirty || !canEdit} onClick={() => run('draft')}>
                {busy ? 'שומר…' : 'שמירת טיוטה'}
              </button>
            </div>
          </div>
          <div className={css.status}>
            <span role="status">
              {busy
                ? 'שומר את השינויים…'
                : dirty
                  ? 'יש שינויים שטרם נשמרו'
                  : message || (record.draft ? 'טיוטה פרטית' : 'הגרסה המוצגת באתר')}
            </span>
            {dirty || record.draft ? (
              <div className={css.actions}>
                <button disabled={!canEdit} onClick={() => setDialog('discard')}>
                  ביטול שינויים
                </button>
                {publish && (
                  <button disabled={busy} className={css.primary} onClick={preview}>
                    {action}
                  </button>
                )}
              </div>
            ) : (
              <small>{format(record.changed_at)}</small>
            )}
          </div>
          {error && <p role="alert">{error}</p>}
          {record.draft && !dirty && changes.length === 0 && (
            <p role="status">הטיוטה זהה לגרסה המוצגת באתר. אפשר לבטל אותה.</p>
          )}
          {notes.length > 0 && (
            <div className={css.warning}>
              {notes.map((s, i) => (
                <p key={i}>{s}</p>
              ))}
            </div>
          )}
          <fieldset disabled={!canEdit}>
            {tab === 'home' && (
              <>
                <div className={css.tabs}>
                  {scenes.map(([k, n], i) => (
                    <button key={k} aria-pressed={scene === i} onClick={() => setScene(i)}>
                      <b>0{i + 1}</b>
                      {n}
                    </button>
                  ))}
                </div>
                <div className={css.spread}>
                  <section className={css.edit}>
                    <h2>{title}</h2>
                    {fields(group)}
                    {scene === 2 && <p>פרטי היועץ ויעדי הקישורים מנוהלים תחת ״פרטי קשר״.</p>}
                  </section>
                  <aside>
                    <button onClick={preview} className={css.proof} aria-label="פתיחת תצוגת הסצנה">
                      {photos.length > 0 ? (
                        <img src={picture(site, photos[0]!)} alt={title} />
                      ) : (
                        <span dir="ltr">
                          {site.fifth.title}
                          <small>{site.fifth.detail}</small>
                        </span>
                      )}
                    </button>
                    {photos.length > 0 && (
                      <div className={css.media}>
                        {photos.map(photo)}
                        <p>
                          {scene === 2
                            ? 'בדקו בכל יחס מסך שהכרטיס ממורכז בצלחת. כל זווית היא תבנית נפרדת.'
                            : scene === 3
                              ? 'היד והקרטונים מחוברים במסכות קבועות. החלפה דורשת הכנה גרפית באותה זווית.'
                              : 'יש להתאים את מיקום שפת הצלחת לקו שממשיך מחוץ לתצלום.'}{' '}
                          התצוגה המקדימה מציגה את ההרכב המלא.
                        </p>
                      </div>
                    )}
                  </aside>
                </div>
              </>
            )}
            {tab === 'gallery' && (
              <>
                <div className={css.galleryBar}>
                  <h2>
                    {show.length} דגמים מוצגים{' '}
                    <small>· {show.filter((m) => m.concept).length} קונספטים</small>
                  </h2>
                  <div className={css.actions}>
                    <button onClick={() => setCopy(!copy)} aria-expanded={copy}>
                      טקסטים בעמוד
                    </button>
                    <button onClick={newModel}>
                      <Icon name="plus" />
                      הוספת דגם
                    </button>
                  </div>
                </div>
                {copy && <section className={css.edit}>{fields('gallery')}</section>}
                <div className={css.grid} dir="ltr">
                  {site.models.map((m, i) => (
                    <article key={m.id} className={!m.visible ? css.hidden : undefined}>
                      <button className={css.tile} onClick={() => setModel(m)} aria-label={'עריכת ' + m.name}>
                        <img loading="lazy" src={modelRoot(m) + '480.webp'} alt={m.alt} />
                        <span>
                          <strong>{m.name}</strong>
                          <small>
                            No. {m.number}
                            {m.concept ? ' · Design Concept' : ''}
                          </small>
                        </span>
                      </button>
                      <div className={css.reorder}>
                        <button disabled={i === 0} aria-label={'הקדמת ' + m.name} onClick={() => swap(i, -1)}>
                          ←
                        </button>
                        <button
                          disabled={i === site.models.length - 1}
                          aria-label={'דחיית ' + m.name}
                          onClick={() => swap(i, 1)}
                        >
                          →
                        </button>
                        <button dir="rtl" onClick={() => replace({ ...m, visible: !m.visible })}>
                          {m.visible ? 'הסתרה' : 'הצגה מחדש'}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
            {tab === 'history' && (
              <section className={css.edit}>
                <h2>גרסאות קודמות</h2>
                {!record.history.length && <p>לאחר הפרסום הראשון, הגרסה הנוכחית תישמר כאן.</p>}
                {record.history.map((v) => (
                  <div className={css.history} key={v.version}>
                    <div>
                      <strong dir="ltr">{v.title}</strong>
                      <small>
                        {format(v.date)} · {v.models} דגמים
                      </small>
                    </div>
                    <button disabled={dirty || record.draft} onClick={() => run('restore', v.version)}>
                      שחזור לטיוטה
                    </button>
                  </div>
                ))}
                {(dirty || record.draft) && <p>יש לסיים את הטיפול בטיוטה לפני שחזור גרסה.</p>}
              </section>
            )}
            {tab !== 'home' && tab !== 'gallery' && tab !== 'history' && (
              <div className={css.groupGrid}>
                {groups[tab].map(([k, n]) => (
                  <section key={k} className={css.edit}>
                    <h2>{n}</h2>
                    {fields(k)}
                  </section>
                ))}
                {tab === 'seo' && (
                  <div className={css.edit}>
                    <h2>תמונות שיתוף</h2>
                    {photo('homeOG')}
                    {photo('collectionOG')}
                    {photo('accessOG')}
                  </div>
                )}
              </div>
            )}
          </fieldset>
        </main>
      </div>
      {model && (
        <Modal
          title={prior ? 'עריכת דגם · ' + model.number : 'דגם חדש · ' + model.number}
          close={() => setModel(undefined)}
        >
          <div className={css.body}>
            <Photo
              slot="model"
              src={
                model.asset
                  ? assetPath(model.asset, '480.webp')
                  : defaults.models.some((m) => m.id === model.id)
                    ? modelRoot(model) + '480.webp'
                    : ''
              }
              onChange={(id) => {
                if (model.asset || prior) setPrevious({ ...previous, [model.id]: model.asset })
                setModel({ ...model, asset: id, card: '' })
              }}
              undo={
                oldAsset !== undefined && oldAsset !== model.asset
                  ? () => setModel({ ...model, asset: oldAsset })
                  : undefined
              }
              revert={
                model.asset && defaults.models.some((m) => m.id === model.id)
                  ? () => setModel({ ...model, asset: '' })
                  : undefined
              }
            />
            <div className={css.fields}>
              <label>
                שם הדגם
                <input
                  maxLength={24}
                  dir="ltr"
                  value={model.name}
                  onChange={(e) => setModel({ ...model, name: e.target.value })}
                />
              </label>
              <label>
                תיאור תמונה לנגישות
                <textarea
                  rows={3}
                  dir="ltr"
                  value={model.alt}
                  onChange={(e) => setModel({ ...model, alt: e.target.value })}
                />
              </label>
            </div>
            <label>
              <input
                type="checkbox"
                checked={model.concept}
                onChange={(e) => setModel({ ...model, concept: e.target.checked })}
              />{' '}
              סימון Design Concept
            </label>
            <label>
              <input
                type="checkbox"
                checked={model.visible}
                onChange={(e) => setModel({ ...model, visible: e.target.checked })}
              />{' '}
              הצגה בקולקציה
            </label>
            {prior &&
              !dirty &&
              model.asset === prior.asset &&
              model.name === prior.name &&
              model.concept === prior.concept && (
                <div className={css.cards}>
                  <a target="_blank" rel="noreferrer" href={modelCard(prior, 'preview')}>
                    תצוגת קישור ↗
                  </a>
                  <a href={modelCard(prior, 'share')} download={prior.share}>
                    הורדת תמונת שיתוף ↓
                  </a>
                </div>
              )}
            <p>שמירת הטיוטה תעדכן גם את התמונה להורדה ואת תצוגת הקישור. המספר והמזהה נשארים קבועים.</p>
            <button
              className={css.primary}
              disabled={
                !model.name.trim() ||
                !model.alt.trim() ||
                (!model.asset && !defaults.models.some((m) => m.id === model.id))
              }
              onClick={() => replace(model)}
            >
              החלת השינויים
            </button>
          </div>
        </Modal>
      )}
      {dialog === 'preview' && (
        <Modal large title="תצוגה פרטית" close={() => setDialog('')}>
          <Preview
            rev={record.revision}
            hash={hash}
            surface={surface}
            allow={publish}
            confirm={() => setDialog('approve')}
          />
        </Modal>
      )}
      {dialog && dialog !== 'preview' && (
        <Modal
          title={dialog === 'approve' ? action : dialog === 'logout' ? 'יציאה מהניהול' : 'ביטול השינויים'}
          close={() => setDialog('')}
        >
          <div className={css.body}>
            <p>
              {dialog === 'approve'
                ? local
                  ? 'הטיוטה תוצג באתר הבדיקה בלבד. האתר החי יישאר ללא שינוי.'
                  : 'הטיוטה תוצג לכל המבקרים באתר. הגרסה הקודמת תישמר לשחזור.'
                : dialog === 'logout'
                  ? 'שינויים שלא נשמרו יאבדו ביציאה.'
                  : 'הטיוטה והשינויים שלא נשמרו יבוטלו. התוכן המוצג יישאר ללא שינוי.'}
            </p>
            {dialog === 'approve' && (
              <p>
                האישור כולל את כל השינויים בטיוטה {record.revision} בכל העמודים. האזורים שהשתנו הם{' '}
                {changes.join(' · ')}.
              </p>
            )}
            {dialog === 'approve' &&
              record.notes.map((msg, i) => (
                <p className={css.warning} key={i}>
                  {msg}
                </p>
              ))}
            <div className={css.actions}>
              <button onClick={() => setDialog('')}>חזרה לעריכה</button>
              <button
                className={css.primary}
                onClick={async () => {
                  setDialog('')
                  if (dialog === 'logout') {
                    const r = await fetch('/api/admin/logout', { method: 'POST' }).catch(() => null)
                    if (r?.ok) {
                      setDirty(false)
                      window.location.replace('/admin-login')
                    } else setError('היציאה לא הושלמה')
                    return
                  }
                  if (dialog === 'discard' && !record.draft) {
                    setPrevious({})
                    load(record)
                    setMessage('')
                    setError('')
                    return
                  }
                  await run(dialog === 'approve' ? 'publish' : 'discard')
                }}
              >
                {dialog === 'approve' ? 'אישור ' + action : dialog === 'logout' ? 'יציאה' : 'ביטול השינויים'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
