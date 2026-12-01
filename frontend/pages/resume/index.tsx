import type { GetStaticProps } from 'next'
import View from '../../components/shell/View'
import ViewHead from '../../components/shell/ViewHead'
import { loadResume } from '../../lib/resume/load'
import { jobRange, type Resume } from '../../lib/resume/types'

// Interim: renders every job from the structured data. The ledger (ROB-146) and profile column (ROB-147) replace this markup.
export default function ResumePage({ resume }: { resume: Resume }) {
  return (
    <View title="Résumé">
      <ViewHead number="04" title="Résumé" />
      <ol className="mt-6 grid gap-6">
        {resume.experience.map((job) => {
          const { from, to } = jobRange(job)
          return (
            <li key={`${job.company}-${job.start}`}>
              <p className="font-mono text-hint uppercase text-gold-text">
                {from} to {to}
              </p>
              <h2 className="text-2xl font-extrabold">{job.role}</h2>
              <p className="text-sea-text">
                {job.company} <span className="text-muted">· {job.context}</span>
              </p>
              <ul className="mt-2 list-disc pl-5">
                {job.bullets.map((b) => (
                  <li key={b}>{b.replace(/\*\*|\{\{|\}\}/g, '')}</li>
                ))}
              </ul>
            </li>
          )
        })}
      </ol>
    </View>
  )
}

export const getStaticProps: GetStaticProps<{ resume: Resume }> = async () => ({
  props: { resume: loadResume() },
})
