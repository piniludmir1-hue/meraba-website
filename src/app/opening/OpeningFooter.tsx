import { destination } from '@/lib/studio/navigation'
import {type Site} from '@/lib/studio/schema'
import Image from 'next/image'
import styles from './footer.module.css'

export default function OpeningFooter({site,revision}:{site:Site;revision?:number}) {
  const {company,footer}=site
  const phone = company.phone?.trim()
  const linkedin = company.linkedin?.trim()
  const privacy = footer.privacyUrl?.trim()

  return (
    <footer className={styles.footer} id="contact" tabIndex={-1} aria-label="Company contact">
      <div className={styles.inner}>
        <div className={styles.primary}>
          <a className={styles.brand} href="#main-content" aria-label="MERABA — Back to top">
            <Image
              src="/brand/opening/wordmark.png"
              alt="MERABA"
              width={1600}
              height={206}
              unoptimized
            />
          </a>
          <address className={styles.contacts}>
            <a href={`mailto:${company.email}`}>{company.email}</a>
            {phone && <a dir="ltr" href={`tel:+${phone.replace(/\D/g, '')}`}>{phone}</a>}
            {linkedin && (
              <a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label="MERABA on LinkedIn (opens in a new tab)">
                {footer.linkedin} <span aria-hidden="true">↗</span>
              </a>
            )}
          </address>
        </div>
        <div className={styles.secondary}>
          <nav aria-label="Site information">
            <a href={destination('accessibility',revision)}>{footer.statement}</a>
            {privacy && <a href={privacy}>{footer.privacy}</a>}
          </nav>
          <p>© <time>{new Date().getFullYear()}</time> {company.name}. {footer.rights}</p>
        </div>
      </div>
    </footer>
  )
}
