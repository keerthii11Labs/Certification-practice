import { Button } from '@/components/ui/button'
import { PAPERS, listQuestions, stats, latestSession, type Cert, type Paper } from '../../quiz'
import { usePractice } from '../../context/PracticeProvider'
import { Progress } from '@/components/ui/progress'
export function SessionCard({
  paper: p,
  cert,
  onStart,
}: {
  paper: Paper
  cert: Cert
  onStart: (force?: boolean) => void
}) {
  const { bank, store } = usePractice()
  const list = listQuestions(bank, cert, p),
    prev = latestSession(store, cert, p),
    done = prev ? stats(list, prev).answered : 0,
    practice = p === 'P'
  return (
    <article
      className={
        'flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-white p-5 ' +
        (practice ? 'border-t-[3px] border-t-brand' : '')
      }
    >
      <div className="text-xs font-bold text-muted">
        {practice ? 'Learn by topic' : 'Full-length exam'}
      </div>
      <h3>{PAPERS[p]}</h3>
      <p className="text-sm text-muted">
        {practice
          ? 'Study each objective with instant explanations, at your own pace.'
          : p === 'M1'
            ? 'Apply your knowledge to an objective-aligned examination.'
            : 'Test yourself with a fresh set after reviewing the first mock.'}
      </p>
      <div className="mt-auto flex flex-wrap gap-x-4 text-xs">
        <span>
          <b>{list.length}</b> questions
        </span>
        <span>{practice ? 'Untimed' : '120 minutes (timed mode)'}</span>
      </div>
      <Progress value={(done / list.length) * 100} aria-label="Questions answered" />
      <div className="flex justify-between gap-2 text-xs text-muted">
        <span>
          {done}/{list.length} answered
        </span>
        <span>
          {prev?.finished
            ? 'Completed'
            : prev
              ? prev.mode === 'exam'
                ? 'Timed exam'
                : 'Learning mode'
              : 'Not started'}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        <Button variant={practice ? 'default' : 'outline'} onClick={() => onStart()}>
          {prev
            ? prev.finished
              ? 'View results'
              : 'Resume session'
            : practice
              ? 'Start practice'
              : 'Start mock'}
        </Button>
        {prev && (
          <Button variant="ghost" size="sm" onClick={() => onStart(true)}>
            Start new attempt
          </Button>
        )}
      </div>
    </article>
  )
}
