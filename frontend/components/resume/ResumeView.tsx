import Seo from '../Seo'
import type { Resume } from '../../lib/resume/types'
import Profile from './Profile'
import Ledger from './Ledger'
import styles from './ResumeView.module.css'

/** /resume: sticky profile column beside the ledger on desktop; compact header above it on phones. */
export default function ResumeView({ resume }: { resume: Resume }) {
  return (
    <>
      <Seo title="Résumé" path="/resume" type="profile" image="/og/resume.png" description={`${resume.name}, ${resume.role.toLowerCase()}. ${resume.intro}`} />
      <div className={styles.resume}>
        <Profile resume={resume} />
        <div className={styles.ledgerWrap}>
          <Ledger resume={resume} />
        </div>
      </div>
    </>
  )
}
