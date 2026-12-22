import { destination } from '@/lib/studio/navigation'
import type {Site} from '@/lib/studio/schema'
import Image from 'next/image'
import {contacts} from '../opening/contactLinks'
import ViewingPreferences from '@/components/ViewingPreferences'
import styles from './statement.module.css'

export default function Statement({site,revision}:{site:Site;revision?:number}){
  const statement=site.legal
  const email=contacts(site).access
  const sections = [
    ['accessibility-commitment', 'Commitment', statement.commitmentText],
    ['accessibility-target', 'Compliance target', statement.complianceTargetText],
    ['accessibility-measures', 'Accessibility measures', statement.accessibilityMeasuresText],
    ['accessibility-feedback', 'Feedback and assistance', statement.feedbackAssistanceText],
  ]
  const split = statement.title.lastIndexOf(' ')

  return (
    <div className={styles.page}>
      <header className={styles.masthead}>
        <a href={destination('home',revision)} aria-label="MERABA home">
          <Image src="/brand/opening/wordmark.png" alt="MERABA" width={1600} height={206} unoptimized />
        </a>
        <div className="meraba-header-tools">
          <ViewingPreferences statementHref={destination('accessibility',revision)} />
          <nav aria-label="Main">
            <a href={destination('home',revision)}><span aria-hidden="true">←</span> {site.menu.home}</a>
          </nav>
        </div>
      </header>

      <main id="main-content" className={styles.content}>
        <div className={styles.intro}>
          <h1 id="content-start" tabIndex={-1}>{split > 0 ? (
            <>{statement.title.slice(0, split)} <em>{statement.title.slice(split + 1)}</em></>
          ) : statement.title}</h1>
          <p>Last updated: {statement.lastUpdated}</p>
        </div>
        <div className={styles.sections}>
          {sections.map(([id, heading, text]) => (
            <section key={id} aria-labelledby={id}>
              <h2 id={id}>{heading}</h2>
              {text.split('\n\n').map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </section>
          ))}
          <section aria-labelledby="accessibility-contact">
            <h2 id="accessibility-contact">Accessibility assistance</h2>
            <p>For accessibility feedback or assistance, contact MERABA at{' '}
              <a href={email}>{site.company.email}</a>.
            </p>
          </section>
        </div>
      </main>

      <footer className={styles.note}>{statement.notice}</footer>
    </div>
  )
}
