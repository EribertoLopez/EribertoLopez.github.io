import type { GetStaticProps } from 'next'
import View from '../../components/shell/View'
import ViewHead from '../../components/shell/ViewHead'
import Ledger from '../../components/resume/Ledger'
import { loadResume } from '../../lib/resume/load'
import type { Resume } from '../../lib/resume/types'

// Interim header: the sticky profile column (ROB-147) replaces the view head.
export default function ResumePage({ resume }: { resume: Resume }) {
  return (
    <View title="Résumé">
      <ViewHead number="04" title="Résumé" />
      <div className="mt-6 max-w-[980px]">
        <Ledger resume={resume} />
      </div>
    </View>
  )
}

export const getStaticProps: GetStaticProps<{ resume: Resume }> = async () => ({
  props: { resume: loadResume() },
})
