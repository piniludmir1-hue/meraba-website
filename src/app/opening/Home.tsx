import ResponsivePhoto from './ResponsivePhoto'
import {type Site} from '@/lib/studio/schema'
import {contacts} from './contactLinks'
import Lines from './Lines'
import Image from 'next/image'
import { OpeningContent } from './SceneMedia'
import OpeningMenu from './OpeningMenu'
import Personalisation from './Personalisation'
import Consultation from './Consultation'
import Supply from './Supply'
import Company from './Company'
import OpeningFooter from './OpeningFooter'
import styles from './opening.module.css'

function PlateRim() {
  return (
    <svg
      className={styles.rim}
      viewBox="0 0 646 128"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path className={styles.sweep} d="M647 -.483 C439.28 99.846 219.64 127.57 -4 127.57" />
      <path className={styles.shortSweep} d="M650 -1.93 Q319 64 -4 125" />
    </svg>
  )
}

export default function Home({site,revision}:{site:Site;revision?:number}) {
  const {first,company,menu}=site
  const {samplesHref}=contacts(site)
  const word=first.title
    const main = (
    <OpeningContent>
      <section className={styles.opening} aria-label={word+" & "+first.second}>
        <div className={styles.spread}>
          <header className={styles.masthead}>
            <Image
              className={styles.logo}
              src="/brand/opening/wordmark.png"
              width={1600}
              height={206}
              alt="MERABA"
              unoptimized
              preload
            />
            <OpeningMenu revision={revision} email={company.email} labels={menu} samplesHref={samplesHref} />
          </header>

          <h1 id="content-start" tabIndex={-1} className={styles.title} aria-label={word+" & "+first.second}>
            <span>{word==='Salt'?<>S<span className={styles.letterA}>a</span>lt</>:word}</span>{' '}
            <em>&amp;</em>{' '}
            <span>{first.second}</span>
          </h1>

          <figure className={styles.scene}>
            <div className={styles.crop}>
              <ResponsivePhoto site={site} slot="hero" className={styles.photograph}/>
            </div>
            <div className={styles.lines} aria-hidden="true">
              <PlateRim />
              <PlateRim />
            </div>
          </figure>

          <div className={styles.copy}>
            <p className={styles.lead}>
              <Lines text={first.lead} />
            </p>
            <p className={styles.delivery}>
              <Lines text={first.delivery} />
            </p>
          </div>
        </div>
      </section>
      <Personalisation revision={revision} site={site} />
      <Consultation site={site} />
      <Supply site={site} />
      <Company site={site} />
    </OpeningContent>
  )

  return (
    <>
      {main}
      <OpeningFooter revision={revision} site={site} />
    </>
  )
}
