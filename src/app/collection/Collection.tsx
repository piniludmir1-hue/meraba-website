import { destination } from '@/lib/studio/navigation'
import type {Site} from '@/lib/studio/schema'
import Image from 'next/image'
import {contacts} from '../opening/contactLinks'
import OpeningMenu from '../opening/OpeningMenu'
import OpeningFooter from '../opening/OpeningFooter'
import CollectionGrid from './CollectionGrid'
import styles from './collection.module.css'

export default function Collection({site,model,revision}:{site:Site;model?:string;revision?:number}){
  const {company,gallery:copy,menu}=site
  const models=site.models.filter(m=>m.visible)
  const {samplesHref,designHref}=contacts(site)
  const start = models.find(item => item.id === model)?.id
  return (
    <>
      <main className={styles.collection} id="main-content">
        <header className={styles.masthead}>
          <a href={destination('home',revision)} aria-label="MERABA home">
            <Image src="/brand/opening/wordmark.png" width={1600} height={206}
              alt="MERABA" unoptimized preload />
          </a>
          <OpeningMenu revision={revision} collection labels={menu} email={company.email} samplesHref={samplesHref} />
        </header>
        <div className={styles.intro}>
          <h1 id="content-start" tabIndex={-1}>{copy.title}</h1>
          <p>{copy.intro}</p>
        </div>
        <CollectionGrid models={models} start={start} />
        <section className={styles.close} aria-labelledby="beyond">
          <h2 id="beyond">{copy.closing}</h2>
          <p>{copy.invitation}</p>
          <a href={designHref}>
            {copy.action}
            <svg viewBox="0 0 38 18" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M0 9h36.5M29.25 1.75 36.5 9l-7.25 7.25" />
            </svg>
          </a>
        </section>
      </main>
      <OpeningFooter revision={revision} site={site} />
    </>
  )
}
