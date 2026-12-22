import type { Metadata } from 'next'
import styles from './not-found.module.css'
export const metadata: Metadata = {
  title: 'Page not found — MERABA',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <main id="main-content" className={styles.page}>
      <img src="/brand/opening/wordmark.png" width="1600" height="206" alt="MERABA" />
      <h1 id="content-start" tabIndex={-1}>
        Page not found.
      </h1>
      <nav aria-label="Main">
        <a href="/">Home</a>
        <a href="/collection">The Collection</a>
      </nav>
    </main>
  )
}
