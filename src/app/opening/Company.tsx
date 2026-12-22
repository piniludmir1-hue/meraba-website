import {type Site} from '@/lib/studio/schema'
import styles from './company.module.css'

export default function Company({site}:{site:Site}) {
  return (
    <section id="company" className={styles.company} aria-labelledby="company-title">
      <h2 id="company-title"><span id="why-meraba">{site.fifth.title}</span></h2>
      <p>{site.fifth.detail}</p>
    </section>
  )
}
