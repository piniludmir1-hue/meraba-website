import { destination } from '@/lib/studio/navigation'
import ResponsivePhoto from './ResponsivePhoto'
import {type Site} from '@/lib/studio/schema'
import SceneMedia from './SceneMedia'
import styles from './personalisation.module.css'

export default function Personalisation({site,revision}:{site:Site;revision?:number}) {
  return (
    <section className={styles.personalisation} aria-labelledby="design-title" id="personalisation">
      <div className={styles.composition}>
        <h2 className={styles.heading} id="design-title">
          <span>{site.second.title}</span>{' '}
          <em>{site.second.italic}</em>
        </h2>

        <figure className={styles.setting}>
          <div className={styles.print}>
            <SceneMedia scene={2}>
              <ResponsivePhoto site={site} slot="design" className={styles.image}/>
            </SceneMedia>
          </div>

          <svg className={styles.wave} viewBox="0 0 640 60" preserveAspectRatio="none" aria-hidden="true">
            <path
              className={styles.longWave}
              d="M-1 5 C67 5 82 50 150 50 S235 5 303 5 388 50 456 50 542 5 610 5 Q632 5 650 11"
            />
            <path className={styles.shortWave} d="M-4 5 C210 5 405 27 648 50" />
          </svg>
        </figure>

        <div className={styles.invitation}>
          <a className={styles.action} href={destination('collection',revision,site.second.link)}>{site.second.action}
            <svg viewBox="0 0 38 18" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M0 9h36.5M29.25 1.75 36.5 9l-7.25 7.25" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}
