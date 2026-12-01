import View from '../../components/shell/View'
import ViewHead from '../../components/shell/ViewHead'
import Resume from '../../components/Resume'

// Interim: the existing résumé component inside the new shell. The ledger layout is P-ROB-46.
export default function ResumeIndex() {
  return (
    <View title="Résumé">
      <ViewHead number="04" title="Résumé" />
      <div className="mt-6">
        <Resume />
      </div>
    </View>
  )
}
