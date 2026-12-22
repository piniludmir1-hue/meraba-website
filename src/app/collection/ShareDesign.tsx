'use client'

import { useEffect, useId, useRef, useState } from 'react'
import {modelCard} from '@/lib/studio/schema'
import { flushSync } from 'react-dom'
import { conceptLabel, designName, designTitle, type Design } from './design'
import styles from './collection.module.css'

const icons = {
  share: <path d="M6.8 8.5H4v13h16v-13h-2.8M12 15V2.5m-4.2 4.2L12 2.5l4.2 4.2" />,
  download: <path d="M12 2.5v12m-4.5-4.3 4.5 4.5 4.5-4.5M4 15v5.5h16V15" />,
  chat: <><path d="M3 21l1.3-5a9.2 9.2 0 1 1 3.6 3.6L3 21Z" /><path d="M8.6 7c-1.5.6-1.9 2.7-.3 5a12 12 0 0 0 4.6 4c1.7.7 3.5.5 4.1-1.5l-3-1.6-1.3 1.1a8 8 0 0 1-3-3L11 9.7 9.6 7z" strokeWidth="1.15" /></>,
  copy: <><rect x="8" y="8" width="12.5" height="13" rx="1" /><path d="M16 5V3H3.5v13H5" /></>,
  close: <path d="m5 5 14 14M19 5 5 19" />,
}

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>
}

type Method = 'file' | 'link' | 'copy'

function method(file: string): Method {
  if (typeof navigator.share !== 'function') return 'copy'
  try {
    const sample = new File(['photo'], file, { type: 'image/jpeg' })
    if (navigator.canShare?.({ files: [sample] })) return 'file'
  } catch { /* Some mobile browsers support URLs only. */ }
  return 'link'
}

export default function ShareDesign({ model }: { model: Design }) {
  const id = useId()
  const anchor = useRef<HTMLButtonElement>(null)
  const popup = useRef<HTMLDialogElement>(null)
  const manual = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<Method>('copy')
  const [link, setLink] = useState('')
  const [file, setFile] = useState<File>()
  const [copy, setCopy] = useState<'ready' | 'done' | 'manual'>('ready')
  const title = 'MERABA — ' + designTitle(model)
  const image = modelCard(model,'share')

  function show() {
    const url = new URL('/collection', location.origin)
    url.searchParams.set('model', model.id)
    url.hash = model.id
    setLink(url.href)
    setMode(method(model.share))
    setCopy('ready')
    setOpen(true)
    // The browser restores focus before dispatching the queued close event.
    // A second activation in that frame must reopen the same native dialog.
    if (open && popup.current && !popup.current.open) popup.current.showModal()
  }

  useEffect(() => {
    if (!open) return
    const panel = popup.current!
    const trigger = anchor.current!
    const place = () => {
      const rect = trigger.getBoundingClientRect()
      const height = panel.offsetHeight
      const top = rect.bottom + height + 24 <= innerHeight ? rect.bottom + 8 : rect.top - height - 8
      panel.style.top = Math.max(12, Math.min(innerHeight - height - 12, top)) + 'px'
      panel.style.left = Math.max(14, Math.min(innerWidth - panel.offsetWidth - 14, rect.right - panel.offsetWidth)) + 'px'
    }
    panel.showModal()
    place()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(place) : null
    observer?.observe(panel)
    window.addEventListener('resize', place)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', place)
      panel.close()
    }
  }, [open])

  // Fetch only the selected card, before the user activates the native sheet.
  // This keeps navigator.share inside a trusted click even on mobile Safari.
  useEffect(() => {
    if (!open || mode !== 'file' || file) return
    const controller = new AbortController()
    const timer = window.setTimeout(() => { controller.abort(); setMode('link') }, 15000)
    fetch(image, { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error()
      const blob = await response.blob()
      if (blob.type !== 'image/jpeg' || !blob.size) throw new Error()
      const card = new File([blob], model.share, { type: blob.type })
      if (!navigator.canShare({ files: [card] })) throw new Error()
      if (!controller.signal.aborted) setFile(card)
    }).catch(() => { if (!controller.signal.aborted) setMode('link') })
    .finally(() => window.clearTimeout(timer))
    return () => { window.clearTimeout(timer); controller.abort() }
  }, [open, mode, image, model.share, file])

  async function share() {
    if (mode === 'copy') {
      try {
        await navigator.clipboard.writeText(link)
        setCopy('done')
      } catch {
        // Keep the field selected if the browser denies automatic copying.
        flushSync(() => setCopy('manual'))
        manual.current?.focus({ preventScroll: true })
        manual.current?.select()
        try {
          if (document.execCommand('copy')) {
            popup.current?.querySelector<HTMLButtonElement>('[data-copy]')?.focus({ preventScroll: true })
            setCopy('done')
          }
        } catch { /* Manual copying remains available. */ }
      }
      return
    }
    try {
      if (mode === 'file' && file) await navigator.share({ files: [file], title })
      else await navigator.share({ title, url: link })
      popup.current?.close()
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return
      setMode(mode === 'file' ? 'link' : 'copy')
    }
  }

  return (
    <>
      <button type="button" className={styles.share} ref={anchor} aria-label={'Share or save ' + designName(model)}
        onClick={show} aria-haspopup="dialog" aria-controls={id} aria-expanded={open}>
        <Icon name="share" />
      </button>
      <dialog id={id} ref={popup} aria-label={'Share ' + designName(model)} className={styles.options}
        onClick={event => { if (event.target === event.currentTarget) popup.current?.close() }}
        onClose={event => {
          if (event.currentTarget.open) return
          setOpen(false)
          setFile(undefined)
          anchor.current?.focus({ preventScroll: true })
        }}>
        {open && <div className={styles.paper}>
          <div className={styles.shareTitle}>
            <span>{model.name}{model.concept && <small>{conceptLabel}</small>}</span>
            <button type="button" aria-label="Close sharing options" onClick={() => popup.current?.close()}>
              <Icon name="close" />
            </button>
          </div>
          <a href={'https://wa.me/?text=' + encodeURIComponent(title + '\n' + link)}
            target="_blank" rel="noopener noreferrer" onClick={() => window.setTimeout(() => popup.current?.close(), 0)}>
            <Icon name="chat" />Share via WhatsApp
          </a>
          <button type="button" data-copy onClick={share} disabled={mode === 'file' && !file}>
            <Icon name={mode === 'copy' ? 'copy' : 'share'} />
            <span aria-live="polite">{mode === 'file' ? file ? 'Share image' : 'Preparing image…'
              : mode === 'link' ? 'Share link' : copy === 'done' ? 'Link copied' : copy === 'manual' ? 'Select link' : 'Copy link'}</span>
          </button>
          {copy === 'manual' && <input aria-label="Link to this design" ref={manual} readOnly value={link}
            onFocus={event => event.currentTarget.select()} />}
          <a href={image} download={model.share}>
            <Icon name="download" />Download image
          </a>
        </div>}
      </dialog>
    </>
  )
}
