'use client'

import { destination } from '@/lib/studio/navigation'
import { useId, useRef, useState } from 'react'
import type {Site} from '@/lib/studio/schema'
import ViewingPreferences from '@/components/ViewingPreferences'
import styles from './opening.module.css'

type MenuProps = { labels:Site["menu"]; email: string; samplesHref: string; collection?: boolean; revision?:number }

export default function OpeningMenu({ labels, email, samplesHref, revision, collection = false }: MenuProps) {
  const menu = useRef<HTMLDialogElement>(null)
  const id = useId()
  const [open, setOpen] = useState(false)

  return (
    <div className="meraba-header-tools">
      <ViewingPreferences statementHref={destination('accessibility',revision)} />
      <button
        type="button"
        aria-label="Menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={id}
        className={styles.menu}
        onClick={() => {
          menu.current?.showModal()
          setOpen(true)
        }}
      >
        <span>Menu</span>
        <i aria-hidden="true" />
      </button>
      <dialog
        ref={menu}
        className={styles.panel}
        id={id}
        aria-label="Menu"
        onClose={() => setOpen(false)}
        onClick={event => {
          if (event.target === menu.current) menu.current?.close()
        }}
      >
        <nav>
          <button type="button" aria-label="Close menu" onClick={() => menu.current?.close()}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M4 4l16 16M20 4 4 20" />
            </svg>
          </button>
          {collection && <a href={destination('home',revision)}>{labels.home}</a>}
          <a href={samplesHref} onClick={() => menu.current?.close()}>{labels.samples}</a>
          {!collection && <a href={destination('collection',revision)}>{labels.collection}</a>}
          <a href="#contact" onClick={() => menu.current?.close()}>{labels.contact}</a>
          <a href={`mailto:${email}`}>{email}</a>
          
        </nav>
      </dialog>
    </div>
  )
}
