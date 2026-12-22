'use client'

import { useEffect, useRef } from 'react'
import styles from './consultation.module.css'

// One brief change of daylight. The still, type and contact card never move.
export default function Sunlight() {
  const light = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const layer = light.current
    const frame = layer?.parentElement
    if (!frame || !layer || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.45) return
      observer.disconnect()
      layer.dataset.lit = 'true'
    }, { threshold: 0.45 })
    observer.observe(frame)
    return () => observer.disconnect()
  }, [])

  return <span className={styles.light} ref={light} aria-hidden="true" />
}
