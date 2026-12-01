import { Fragment } from 'react'
import { jobRange, monthYear, parseMarks, type Resume } from '../../lib/resume/types'
import styles from './Ledger.module.css'

/** A bullet with its **bold** and {{figure}} marks rendered. */
function Marked({ text }: { text: string }) {
  return (
    <>
      {parseMarks(text).map((s, i) =>
        s.kind === 'bold' ? (
          <b key={i}>{s.text}</b>
        ) : s.kind === 'figure' ? (
          <b key={i} className={styles.fig}>
            {s.text}
          </b>
        ) : (
          <Fragment key={i}>{s.text}</Fragment>
        ),
      )}
    </>
  )
}

function SectionHead({ n, children }: { n: string; children: string }) {
  return (
    <h2 className={styles.h}>
      <span className={styles.hn} aria-hidden="true">
        {n}
      </span>
      {children}
    </h2>
  )
}

/** The résumé ledger: experience first, each role line carrying its date range, then skills, education, publications. */
export default function Ledger({ resume }: { resume: Resume }) {
  return (
    <div className={styles.ledger}>
      <p className={styles.intro}>{resume.intro}</p>

      <section aria-labelledby="r-exp">
        <SectionHead n="01">Experience</SectionHead>
        {resume.experience.map((job) => {
          const { from, to } = jobRange(job)
          return (
            <article key={`${job.company}-${job.start}`} className={styles.job}>
              <p className={styles.when}>
                <span>{from}</span>
                <span className={styles.sep}> to </span>
                <span className={styles.to}>{to}</span>
              </p>
              <div className={styles.main}>
                <h3 className={styles.role}>{job.role}</h3>
                <p className={styles.org}>
                  {job.company} <span>{job.context}</span>
                </p>
                <ul className={styles.ul}>
                  {job.bullets.map((b) => (
                    <li key={b}>
                      <Marked text={b} />
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          )
        })}
      </section>

      <section>
        <SectionHead n="02">Skills</SectionHead>
        <dl className={styles.rows}>
          {resume.skills.map((s) => (
            <div key={s.group} className={styles.row}>
              <dt>{s.group}</dt>
              <dd className={styles.chips}>
                {s.items.map((it) => (
                  <span key={it}>{it}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <SectionHead n="03">Education</SectionHead>
        <dl className={styles.rows}>
          {resume.education.map((e) => (
            <div key={e.degree} className={styles.row}>
              <dt>{e.year}</dt>
              <dd className={styles.edu}>
                <b>{e.degree}</b> <span>{e.school}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <SectionHead n="04">Publications</SectionHead>
        <dl className={styles.rows}>
          {resume.publications.map((p) => (
            <div key={p.url} className={styles.row}>
              <dt>{monthYear(p.date)}</dt>
              <dd className={styles.pub}>
                <a href={p.url} rel="noopener">
                  {p.title}
                </a>
                <span>{p.venue}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <SectionHead n="05">Outside work</SectionHead>
        <p className={styles.out}>{resume.outside}</p>
      </section>
    </div>
  )
}
