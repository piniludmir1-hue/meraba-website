'use client'

import { useEffect, useRef, useState } from 'react'
import { conceptLabel, designName, type Design } from './design'
import ShareDesign from './ShareDesign'
import styles from './collection.module.css'

// Mirror the gallery gutters and gaps before the browser selects a source.
const gap = 'clamp(1.25rem, 2.36vw, 3.625rem)'
const landscape = '100vw - 2 * min(5.27778vw, 9svh)'
const sizes = [
  '(max-width: 37.49rem) and (orientation: portrait) 84.616vw',
  '(max-width: 37.49rem) calc(' + landscape + ')',
  '(max-width: 63.99rem) and (orientation: portrait) calc((84.616vw - ' + gap + ') / 2)',
  '(max-width: 63.99rem) calc((' + landscape + ' - ' + gap + ') / 2)',
  '(orientation: portrait) calc((84.616vw - 2 * ' + gap + ') / 3)',
  'calc((' + landscape + ' - 2 * ' + gap + ') / 3)',
  '30vw',
].join(', ')
import {modelRoot as pathFor,photoSizes as widths} from '@/lib/studio/schema'
const sources = (model: Design) => widths.map(width =>
  pathFor(model) + (width === 1254 ? 'full' : width) + '.webp ' + width + 'w').join(', ')

const previewMedia = '(scripting: enabled) and (min-resolution: 1.5dppx)'

function useGallerySources(models: Design[]) {
  const grid = useRef<HTMLDivElement>(null)
  const [nearby, setNearby] = useState<Set<string>>(() => new Set())

  useEffect(() => {
    if (!grid.current || !('IntersectionObserver' in window)) return
    // Let a small lossless copy finish first. The browser holds it on screen until
    // the sharper source is decoded. The first or directly linked image skips this step.
    const first = grid.current.querySelector<HTMLImageElement>('img[fetchpriority="high"]')
    const initial = first?.decode().catch(() => undefined)
    const ready = new Set<HTMLImageElement>()
    const inRange = new Set<HTMLImageElement>()
    let timer = 0
    let deferUntil = 0
    let lastTime = performance.now()
    let lastY = window.scrollY
    // During a fast swipe leave bandwidth for the next photographs. Only upgrade
    // the rows still near the viewport when the visitor slows down or stops.
    const onScroll = () => {
      const now = performance.now()
      if (now - lastTime < 50) return
      const pixelsPerSecond = Math.abs(window.scrollY - lastY) * 1000 / (now - lastTime)
      if (pixelsPerSecond > 900) deferUntil = now + 160
      lastY = window.scrollY
      lastTime = now
    }
    const promote = () => {
      window.clearTimeout(timer)
      const delay = deferUntil - performance.now()
      if (delay > 0) {
        timer = window.setTimeout(promote, delay)
        return
      }
      const ids: string[] = []
      for (const image of ready) {
        if (!inRange.has(image)) continue
        ids.push(image.id)
        observer.unobserve(image)
        ready.delete(image)
        inRange.delete(image)
      }
      if (ids.length) setNearby(current => new Set([...current, ...ids]))
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const image = entry.target
        if (!(image instanceof HTMLImageElement)) continue
        if (!entry.isIntersecting) {
          inRange.delete(image)
          ready.delete(image)
          continue
        }
        inRange.add(image)
        Promise.allSettled([initial, image.decode()]).then(() => {
          if (!inRange.has(image)) return
          ready.add(image)
          promote()
        })
      }
    }, { root: document, rootMargin: Math.ceil(window.innerHeight * .8) + 'px 0px' })
    grid.current.querySelectorAll('picture source + img').forEach(image => observer.observe(image))
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.clearTimeout(timer)
      inRange.clear()
      observer.disconnect()
    }
  }, [models])

  return { grid, nearby }
}

export default function CollectionGrid({ models, start }: {
  models: Design[]
  start?: string
}) {
  const viewer = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const [view, setView] = useState<{ design: Design, current: string } | null>(null)
  const { grid, nearby } = useGallerySources(models)

  useEffect(() => {
    if (!start || (window.location.hash && window.location.hash !== '#' + start)) return
    document.getElementById(start)?.scrollIntoView({ behavior: 'instant', block: 'start' })
  }, [start])

  useEffect(() => {
    const panel = viewer.current
    if (!view || !panel) return
    panel.showModal()
    return () => panel.close()
  }, [view])

  return (
    <>
      <div className={styles.grid} ref={grid}>
        {models.map((model, index) => {
          const first = start ? model.id === start : index === 0
          const id = model.id + '-image'
          return (
            <figure key={model.id} id={model.id}>
              <button type="button" className={styles.enlarge}
                aria-label={'Enlarge ' + designName(model)} aria-haspopup="dialog"
                aria-describedby={id}
                onClick={event => {
                  trigger.current = event.currentTarget
                  const image = event.currentTarget.querySelector('img')!
                  setView({ design: model, current: image.currentSrc || image.src })
                }}>
                <picture>
                  {!first && !nearby.has(id) &&
                    <source media={previewMedia}
                      srcSet={pathFor(model) + '320.webp'} />}
                  {/* Render the regular source set directly on 1× screens and without JavaScript. */}
                  <img id={id} width="1254" height="1254"
                    alt={model.alt} src={pathFor(model) + '640.webp'} srcSet={sources(model)}
                    sizes={first ? sizes : 'auto, ' + sizes} loading={first ? 'eager' : 'lazy'}
                    fetchPriority={first ? 'high' : !start && index < 3 ? 'auto' : 'low'} decoding="async" />
                </picture>
              </button>
              <figcaption>
                <div className={styles.identity}>
                  <h2>{model.name}</h2>
                  <span className={styles.number}>
                    No.&nbsp;{model.number}
                    {model.concept && <span className={styles.concept}>
                      <span aria-hidden="true">·</span>{conceptLabel}
                    </span>}
                  </span>
                </div>
                <ShareDesign model={model} />
              </figcaption>
            </figure>
          )
        })}
      </div>
      <dialog className={styles.detail} ref={viewer} aria-label={view ? designName(view.design) : undefined}
        onClick={event => { if (event.target === event.currentTarget) viewer.current?.close() }}
        onClose={event => {
          if (event.currentTarget.open) return
          setView(null)
          trigger.current?.focus({ preventScroll: true })
        }}>
        {view && <>
          <button type="button" className={styles.dismiss} aria-label="Close enlarged image"
            onClick={() => viewer.current?.close()}>
            <svg width="24" height="24" aria-hidden="true" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 4l16 16M20 4 4 20" /></svg>
          </button>
          <div className={styles.print}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={view.design.alt} src={view.current} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={view.design.id} alt="" aria-hidden="true" src={pathFor(view.design) + 'full.webp'}
              decoding="async" onError={event => { event.currentTarget.hidden = true }} />
          </div>
        </>}
      </dialog>
    </>
  )
}
