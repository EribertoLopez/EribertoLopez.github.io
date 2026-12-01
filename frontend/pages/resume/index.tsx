import type { GetStaticProps } from 'next'
import ResumeView from '../../components/resume/ResumeView'
import { loadResume } from '../../lib/resume/load'
import type { Resume } from '../../lib/resume/types'

export default function ResumePage({ resume }: { resume: Resume }) {
  return <ResumeView resume={resume} />
}

export const getStaticProps: GetStaticProps<{ resume: Resume }> = async () => ({
  props: { resume: loadResume() },
})
