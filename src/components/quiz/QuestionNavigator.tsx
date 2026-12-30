import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { chosen, correct, revealed, stats, type Question, type Session } from '../../quiz'
import { useGo } from '../../hooks/useGo'
export function QuestionNavigator({
  session: s,
  qs,
  index,
  disclose,
  onJump: jump,
  onSubmit,
}: {
  session: Session
  qs: Question[]
  index: number
  disclose: boolean
  onJump: (i: number) => void
  onSubmit: () => void
}) {
  const tone: Record<string, string> = {
    right: 'bg-ok-soft text-ok',
    incorrect: 'bg-bad-soft text-destructive',
    answered: 'bg-blue-100 text-blue-800',
  }
  const go = useGo(),
    st = stats(qs, s)
  return (
    <Card className="gap-3 p-4 xl:sticky xl:top-0">
      <h3>Question navigator</h3>
      <p className="text-xs text-muted">
        {disclose ? st.right + ' correct · ' + st.wrong + ' incorrect' : st.answered + ' answered'}{' '}
        · {st.unanswered} left
      </p>
      <div className="grid max-h-72 grid-cols-[repeat(auto-fill,minmax(2.25rem,1fr))] gap-1.5 overflow-y-auto p-1">
        {qs.map((item, i) => {
          const a = chosen(s, item),
            state =
              revealed(s, item) && a.length
                ? correct(item, a)
                  ? 'right'
                  : 'incorrect'
                : a.length
                  ? 'answered'
                  : ''
          return (
            <button
              key={item.id}
              className={
                'relative aspect-square rounded-md border text-xs font-semibold ' +
                (tone[state] ?? 'bg-page') +
                (i === index ? ' ring-2 ring-brand' : '')
              }
              aria-label={
                'Question ' +
                (i + 1) +
                (state ? ', ' + state : '') +
                (s.flags[item.id] ? ', flagged' : '')
              }
              onClick={() => jump(i)}
            >
              {i + 1}
              {s.flags[item.id] && (
                <span className="absolute top-0.5 right-0.5 size-1.5 rounded-full bg-amber-500" />
              )}
            </button>
          )
        })}
      </div>
      {!s.finished ? (
        <>
          <Button onClick={onSubmit}>Submit session</Button>
          <Button variant="outline" onClick={() => go.home(s.cert)}>
            Save & exit
          </Button>
        </>
      ) : (
        <Button onClick={() => go.results(s)}>Back to results</Button>
      )}
    </Card>
  )
}
