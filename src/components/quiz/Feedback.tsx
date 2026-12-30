import { correct, display, type Question } from '../../quiz'
export function Feedback({ q, answers }: { q: Question; answers: string[] }) {
  const right = correct(q, answers)
  return (
    <section
      aria-live="polite"
      className={
        'mt-5 rounded-xl border p-4 wrap-anywhere ' +
        (right ? 'border-ok/50 bg-ok-soft' : 'border-destructive/40 bg-bad-soft')
      }
    >
      <h3 className={right ? 'text-ok' : 'text-destructive'}>
        {right ? '✓ Correct!' : answers.length ? '! Incorrect' : '! Not answered'}
      </h3>
      <p className="text-sm">
        Correct answer{q.num_select > 1 ? 's' : ''}: <b>{q.key.split('').join(', ')}</b>
        {answers.length ? ' · Your answer: ' + answers.join(', ') : ''}
      </p>
      <p className="my-3 whitespace-pre-wrap">{display(q.reason)}</p>
      <h4 className="border-t pt-3 text-sm font-bold">Why each option is right or wrong</h4>
      {q.answers.map((a) => (
        <p key={a.letter} className="mt-2 text-sm">
          <b className={a.correct ? 'text-ok' : 'text-destructive'}>
            {a.letter}. {a.correct ? 'Correct' : 'Incorrect'}.
          </b>{' '}
          {display(a.rationale)}
        </p>
      ))}
      <p className="mt-3 border-t pt-2 text-xs text-muted">
        Study reference: PDF 2 · Chapter{String(q.chapter).includes(',') ? 's' : ''} {q.chapter} ·{' '}
        {q.objective_id}
      </p>
    </section>
  )
}
