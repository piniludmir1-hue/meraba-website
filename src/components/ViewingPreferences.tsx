'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { defaultSettings, useAccessibilitySettings } from './AccessibilityWidget'
import './viewing-preferences.css'

const options = [
  ['highContrast', 'High contrast'],
  ['readableFont', 'Readable font'],
  ['underlineLinks', 'Underline links'],
  ['reduceMotion', 'Reduce motion'],
] as const

type Option = (typeof options)[number][0]

function Person() {
  return (
    <svg className="meraba-person" aria-hidden="true" viewBox="0 0 28 28" fill="none"
      stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="14" cy="14" r="12" />
      <circle cx="14" cy="8.1" r="1.65" fill="currentColor" stroke="none" />
      <path d="M7.4 11q6.6 1.8 13.2 0M14 12v4.1l-3.3 5.3M14 16.1l3.3 5.3" strokeWidth="1.85" />
    </svg>
  )
}

function Symbol({ name }: { name: Option | 'text' | 'close' | 'reset' | 'arrow' }) {
  const marks = {
    text: <path d="M3 7V4h13v3M9.5 4v16M6.6 20h5.8M15 11h7m-3.5 0v9m-1.7 0h3.4" />,
    highContrast: <><circle cx="12" cy="12" r="8.6" /><path fill="currentColor" stroke="none" d="M12 3.4a8.6 8.6 0 0 1 0 17.2Z" /></>,
    readableFont: <path d="M12 6.4C9.5 4.8 6 4 2.5 4.5v14c3.6-.6 6.8.1 9.5 1.6 2.7-1.5 5.9-2.2 9.5-1.6v-14c-3.5-.5-7 .3-9.5 1.9v13.7" />,
    underlineLinks: <path d="M10 13.6a4.2 4.2 0 0 0 6.4.3l3.2-3.2a4.2 4.2 0 0 0-6-6l-2 2m2.4 2.7a4.2 4.2 0 0 0-6.4-.3l-3.2 3.2a4.2 4.2 0 0 0 6 6l2-2M3 22h18" />,
    reduceMotion: <path d="M3 8h10a2.6 2.6 0 1 0-2.5-3M2 12h17a2.7 2.7 0 1 0-2.6-3.3M5 16h8a2.65 2.65 0 1 1-2.6 3.1" />,
    close: <path d="m5 5 14 14M5 19 19 5" />,
    reset: <path d="M4 5v6h6M4.3 11a8.1 8.1 0 1 1 1.2 6" />,
    arrow: <path d="M5 19 19 5M6 5h13v13" />,
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{marks[name]}</svg>
  )
}

const sizes = ['Smaller', 'Original', 'Large', 'Larger']

export default function ViewingPreferences({ statementHref = '/accessibility' }: { statementHref?: string }) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const statement = useRef<HTMLAnchorElement>(null)
  const [open, setOpen] = useState(false)
  const [settings, setSettings] = useAccessibilitySettings()
  const [message, announce] = useState('')
  const size = settings.textSize

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-a11y-focus', '')
    return () => root.removeAttribute('data-a11y-focus')
  }, [])

  useLayoutEffect(() => {
    const dialog = panel.current
    const button = trigger.current
    if (!open || !dialog || !button) return
    const position = () => {
      const edge = button.closest('header')?.getBoundingClientRect().right ?? window.innerWidth
      dialog.style.setProperty('--anchor-right', Math.max(0, window.innerWidth - edge) + 'px')
      dialog.style.setProperty('--anchor-top', button.getBoundingClientRect().bottom + 12 + 'px')
    }
    position()
    dialog.showModal()
    dialog.scrollTop = 0
    close.current?.focus({ preventScroll: true })
    window.addEventListener('resize', position)
    return () => window.removeEventListener('resize', position)
  }, [open])

  function dismiss() {
    const dialog = panel.current
    if (!dialog?.open || dialog.hasAttribute('data-leaving')) return
    if (settings.reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !dialog.animate) {
      dialog.close()
      return
    }
    dialog.setAttribute('data-leaving', '')
    const exit = dialog.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-4px)' }],
      { duration: 200, easing: 'ease-in' })
    exit.onfinish = exit.oncancel = () => dialog.close()
  }

  function resizeText(value: number) {
    if (value < -1 || value > 2) return
    setSettings(current => ({ ...current, textSize: value }))
    announce('Text size: ' + sizes[value + 1])
  }

  return (
    <>
      <button type="button" className="meraba-access" ref={trigger}
        aria-label="Accessibility" aria-haspopup="dialog" aria-expanded={open} aria-controls={id}
        onClick={() => setOpen(true)}>
        <Person />
      </button>
      <dialog ref={panel} id={id} className="meraba-preferences" aria-label={open ? undefined : 'Accessibility'} aria-labelledby={open ? id + '-title' : undefined}
        aria-describedby={open ? id + '-summary' : undefined} aria-modal="true"
        onCancel={event => { event.preventDefault(); dismiss() }}
        onClose={event => {
          event.currentTarget.removeAttribute('data-leaving')
          setOpen(false)
          announce('')
          trigger.current?.focus({ preventScroll: true })
        }}
        onKeyDown={event => {
          if (event.key !== 'Tab') return
          if (event.shiftKey && event.target === close.current) {
            event.preventDefault()
            statement.current?.focus()
          } else if (!event.shiftKey && event.target === statement.current) {
            event.preventDefault()
            close.current?.focus()
          }
        }}
        onClick={event => {
          if (event.target === event.currentTarget) dismiss()
        }}>
        {open && (
          <div className="mp-paper">
            <div className="mp-heading">
              <h2 id={id + '-title'}>Accessibility</h2>
              <button type="button" ref={close} onClick={dismiss} aria-label="Close accessibility options">
                <Symbol name="close" />
              </button>
            </div>
            <p id={id + '-summary'}>Adjust your viewing preferences.</p>
            <div className="mp-row mp-size" role="group" aria-labelledby={id + '-size'}>
              <span id={id + '-size'}><Symbol name="text" />Text size</span>
              <div className="mp-type">
                <button type="button" aria-label="A− Decrease text size" aria-disabled={size === -1}
                  aria-current={size < 0} onClick={() => resizeText(size - 1)}>A−</button>
                <button type="button" aria-label="A Original text size"
                  aria-current={size === 0} onClick={() => resizeText(0)}>A</button>
                <button type="button" aria-label="A+ Increase text size" aria-disabled={size === 2}
                  aria-current={size > 0} onClick={() => resizeText(size + 1)}>A+</button>
              </div>
            </div>
            {options.map(([key, label]) => (
              <button type="button" key={key} className="mp-row" role="switch"
                aria-checked={settings[key]}
                onClick={() => setSettings(current => ({ ...current, [key]: !current[key] }))}>
                <span><Symbol name={key} />{label}</span>
                <span className="mp-switch" aria-hidden="true" />
              </button>
            ))}
            <div className="mp-bottom">
              <button type="button" onClick={() => {
                setSettings(defaultSettings)
                announce('Settings reset to defaults.')
              }}><Symbol name="reset" />Reset settings</button>
              <a ref={statement} href={statementHref}>Accessibility statement <Symbol name="arrow" /></a>
            </div>
            <span className="sr-only" role="status">{message}</span>
          </div>
        )}
      </dialog>
    </>
  )
}
