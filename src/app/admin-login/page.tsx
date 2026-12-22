'use client'
import { useState } from 'react'
import css from '../admin/studio.module.css'
export default function Login() {
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  return (
    <main id="main-content" lang="he" dir="rtl" className={css.login}>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          setBusy(true)
          setError('')
          try {
            const data = Object.fromEntries(new FormData(e.currentTarget))
            const res = await fetch('/api/admin/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(data),
            })
            if (res.ok) {
              window.location.replace('/admin')
              return
            }
            setError((await res.json()).message)
          } catch {
            setError('החיבור לשרת לא הושלם')
          }
          setBusy(false)
        }}
      >
        <img width={164} src="/brand/opening/wordmark.png" alt="MERABA" />
        <h1 id="content-start" tabIndex={-1}>כניסה לניהול האתר</h1>
        <label>
          שם משתמש
          <input name="username" dir="ltr" autoComplete="username" required />
        </label>
        <label>
          סיסמה
          <input type="password" name="password" dir="ltr" autoComplete="current-password" required />
        </label>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className={css.primary}>
          {busy ? 'מתחבר…' : 'כניסה'}
        </button>
        <a href="/">חזרה לאתר</a>
      </form>
    </main>
  )
}
