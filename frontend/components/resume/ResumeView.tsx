import Head from 'next/head'
import { SITE_NAME } from '../shell/View'
import type { Resume } from '../../lib/resume/types'
import Profile from './Profile'
import Ledger from './Ledger'
import styles from './ResumeView.module.css'

/** /resume: sticky profile column beside the ledger on desktop; compact header above it on phones. */
export default function ResumeView({ resume }: { resume: Resume }) {
  return (
    <>
      <Head>
        <title>{`Résumé | ${SITE_NAME}`}</title>
        <meta name="description" content={`${resume.name}, ${resume.role.toLowerCase()}. ${resume.intro}`} />
      </Head>
      <div className={styles.resume}>
        <Profile resume={resume} />
        <div className={styles.ledgerWrap}>
          <Ledger resume={resume} />
        </div>
      </div>
    </>
  )
}
