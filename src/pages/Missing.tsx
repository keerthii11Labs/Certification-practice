import { Button } from '@/components/ui/button'

import { usePractice } from '../context/PracticeProvider'
import { useGo } from '../hooks/useGo'

export function Missing() {
  const go = useGo(),
    { store } = usePractice()
  return (
    <div className="space-y-3 p-12 text-center text-muted">
      <h2>Session not found</h2>
      <p>Start a practice session on this device.</p>
      <Button variant="default" onClick={() => go.home(store.cert)}>
        Dashboard
      </Button>
    </div>
  )
}
