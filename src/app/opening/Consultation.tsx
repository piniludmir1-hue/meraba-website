import {picture,type Site} from '@/lib/studio/schema'
import Lines from './Lines'
import Image from 'next/image'
import SceneMedia from './SceneMedia'
import {contacts} from './contactLinks'
import Sunlight from './Sunlight'
import styles from './consultation.module.css'

function OutwardArrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M2 14 14 2M3 2h11v11" />
    </svg>
  )
}

export default function Consultation({site}:{site:Site}) {
  const {consultantWhatsAppHref,consultantEmailHref}=contacts(site)
  return (
    <section className={styles.consultation} id="consultation" aria-labelledby="consultation-title">
      <figure className={styles.table}>
        <SceneMedia scene={3}>
          <picture>
            <source
              media="(max-width: 540px) and (max-aspect-ratio: 6/5), (max-width: 1024px) and (max-aspect-ratio: 7/12)"
              srcSet={picture(site,'phone')}
              width={827}
              height={1902}
            />
            <source
              media="(max-width: 1024px) and (max-aspect-ratio: 6/5), (pointer: coarse) and (max-aspect-ratio: 6/5)"
              srcSet={picture(site,'tablet')}
              width={1024}
              height={1536}
            />
            <source
              media="(max-width: 960px) and (min-aspect-ratio: 5/3)"
              srcSet={picture(site,'wide')}
              width={1962}
              height={801}
            />
            <source
              media="(max-aspect-ratio: 5/8)"
              srcSet={picture(site,'portrait')}
              width={887}
              height={1774}
            />
            <Image
              src={picture(site,'table')}
              width={1536}
              height={1024}
              loading="eager"
              unoptimized
              alt={site.third.alt}
            />
          </picture>
        </SceneMedia>
        <Sunlight />
      </figure>

      <div className={styles.card}>
        <Image
          className={styles.emboss}
          src="/brand/opening/icon.png"
          width={1115}
          height={781}
          unoptimized
          alt="MERABA"
        />
        <h2 id="consultation-title" className={styles.title}>
          {site.third.title}{' '}
          <em>{site.third.italic}</em>
        </h2>
        <p className={styles.note}>
          <Lines text={site.third.note} space /></p>
        <address className={styles.signature}>
          <div>
            <p className={styles.name}>{site.consultant.name}</p>
            <p className={styles.role}>{site.consultant.role}</p>
          </div>
          <div className={styles.contacts}>
            <a href={consultantWhatsAppHref} target="_blank" rel="noopener noreferrer">
              {site.third.whatsapp} <OutwardArrow />
            </a>
            <a href={consultantEmailHref}>
              {site.third.email} <OutwardArrow />
            </a>
          </div>
        </address>
      </div>
    </section>
  )
}
