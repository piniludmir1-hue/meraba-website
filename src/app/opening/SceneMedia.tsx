'use client'

import { createContext, type ReactNode, useContext, useLayoutEffect, useState } from 'react'

const RequestedThrough = createContext(1)

// Keep every scene in the document at its final size. Sequence only the
// photographs, with one set of listeners for the entire page.
export function OpeningContent({ children }: { children: ReactNode }) {
  const [through, setThrough] = useState(1)
  const done = through === 4
  const trial = typeof window !== 'undefined' &&
    window.frameElement?.ownerDocument.location.pathname === '/desktop-trial'

  useLayoutEffect(() => {
    if (done) return
    const advance = (scene: 2 | 3 | 4) => setThrough(current => Math.max(current, scene))
    const all = () => advance(4)
    // Mount the original picture sources before the trial locks its viewport.
    if (trial || location.hash || window.scrollY > 0) {
      all()
      return
    }

    const controller = new AbortController()
    const { signal } = controller
    let nextTimer: number | undefined
    const design = () => {
      if (nextTimer !== undefined) return
      advance(2)
      // On a slow connection give the next photo a head start too.
      nextTimer = window.setTimeout(() => advance(3), 1000)
    }
    const onImage = ({ target }: Event) => {
      if (!(target instanceof HTMLImageElement)) return
      if (target.dataset.photo === 'opening') design()
      if (target.dataset.photo === 'design') all()
    }
    const onKey = (event: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', 'End', ' ', 'Tab'].includes(event.key)) all()
    }
    // Begin on intent. A fast swipe releases the whole queue, while a short
    // scroll still leaves bandwidth for the two photos nearest the visitor.
    const onScroll = () => advance(window.scrollY >= window.innerHeight / 2 ? 4 : 3)
    document.addEventListener('load', onImage, { signal, capture: true })
    document.addEventListener('error', onImage, { signal, capture: true })
    window.addEventListener('touchstart', design, { signal, passive: true, once: true })
    window.addEventListener('wheel', design, { signal, passive: true, once: true })
    window.addEventListener('scroll', onScroll, { signal, passive: true })
    window.addEventListener('hashchange', all, { signal })
    window.addEventListener('keydown', onKey, { signal })
    const fallback = window.setTimeout(all, 6000)
    if (document.querySelector<HTMLImageElement>('img[data-photo="opening"]')?.complete) design()

    return () => {
      controller.abort()
      window.clearTimeout(fallback)
      window.clearTimeout(nextTimer)
    }
  }, [done, trial])

  return (
    <RequestedThrough.Provider value={through}>
      <main id="main-content" data-staged={done && !trial ? '' : undefined}>{children}</main>
    </RequestedThrough.Provider>
  )
}

export default function SceneMedia({ scene, children }: { scene: 2 | 3 | 4; children: ReactNode }) {
  return useContext(RequestedThrough) >= scene ? children : <noscript data-scene-media="">{children}</noscript>
}
