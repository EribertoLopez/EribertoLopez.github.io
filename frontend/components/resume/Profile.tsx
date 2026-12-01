import ThemeToggle from '../shell/ThemeToggle'
import type { Resume } from '../../lib/resume/types'
import { ArrowIcon, DownIcon, GitHubIcon, LinkedInIcon, MailIcon, PersonPlusIcon, UpRightIcon } from './icons'
import styles from './Profile.module.css'

/**
 * The résumé profile. Desktop: a full-height sticky column (photo, name, role, summary, then the buttons).
 * Phone: a compact header (small photo beside the name, theme toggle) with the buttons in a grid.
 * The name is the page's h1 and takes focus after client-side navigation.
 */
export default function Profile({ resume }: { resume: Resume }) {
  const { name, role, summary, photo, links } = resume
  const [first, ...rest] = name.split(' ')
  const pdfName = links.pdf.split('/').pop()

  return (
    <aside className={styles.prof} aria-label="Profile">
      <div className={styles.top}>
        <figure className={styles.photo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} decoding="async" />
        </figure>
        <div className={styles.id}>
          <h1 className={styles.name} tabIndex={-1} data-view-heading>
            <span>{first}</span> <span>{rest.join(' ')}</span>
          </h1>
          <p className={styles.role}>{role}</p>
          <p className={styles.sum}>{summary}</p>
        </div>
        <div className={styles.toggle}>
          <ThemeToggle />
        </div>
      </div>

      <div className={styles.btns}>
        <a className={`${styles.btn} ${styles.save}`} href={links.vcard} download="eriberto-lopez.vcf">
          <PersonPlusIcon />
          <span>Save contact</span>
          <DownIcon className={styles.ar} />
        </a>
        <a className={`${styles.btn} ${styles.pdf}`} href={links.pdf} download={pdfName} type="application/pdf">
          <DownIcon />
          <span>Download PDF</span>
          <DownIcon className={styles.ar} />
        </a>
        <a className={`${styles.btn} ${styles.mail}`} href={`mailto:${links.email}`}>
          <MailIcon />
          <span>Email me</span>
          <ArrowIcon className={styles.ar} />
        </a>
        <a className={`${styles.btn} ${styles.half}`} href={links.linkedin} rel="noopener">
          <LinkedInIcon />
          <span>LinkedIn</span>
          <UpRightIcon className={styles.ar} />
        </a>
        <a className={`${styles.btn} ${styles.half} ${styles.gh}`} href={links.github} rel="noopener">
          <GitHubIcon />
          <span>GitHub</span>
          <UpRightIcon className={styles.ar} />
        </a>
      </div>
    </aside>
  )
}
