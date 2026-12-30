import { useState } from 'react'
import {
  PAPERS,
  makeSession,
  questionsFor,
  chosen,
  correct,
  stats,
  type Question,
  type Session,
} from '../quiz'
import { usePractice } from '../context/PracticeProvider'
import { useGo } from '../hooks/useGo'
import { Confirm } from '@/components/Confirm'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
export function Results({ session: s }: { session: Session }) {
  const { bank, save, update } = usePractice(),
    go = useGo(),
    [filter, setFilter] = useState<'all' | 'missed'>('all'),
    [retake, setRetake] = useState(false)
  const qs = questionsFor(bank, s),
    st = stats(qs, s),
    missed = qs.filter((q) => !correct(q, chosen(s, q))),
    domains = [...new Set(qs.map((q) => q.domain))]
  const readiness =
    st.pct >= 90
      ? 'Strong result'
      : st.pct >= 85
        ? 'Promising result'
        : st.pct >= 70
          ? 'Review weak domains'
          : 'Keep practicing'
  function review(q: Question) {
    update(s.id, (prev) => ({
      ...prev,
      index: qs.findIndex((item) => item.id === q.id),
      updatedAt: Date.now(),
    }))
    go.quiz(s)
  }
  return (
    <>
      <h1>{PAPERS[s.paper]} results</h1>
      <p className="mb-5 text-muted">
        {s.mode === 'exam' ? 'Timed exam' : 'Learning mode'} · {qs.length} questions
        {s.timedOut ? ' · Time expired' : ''}
      </p>
      <Card className="items-center gap-5 p-5 sm:flex-row">
        <div className="grid size-32 shrink-0 place-items-center rounded-full border-8 border-brand text-3xl font-bold">
          {st.pct}%
        </div>
        <div>
          <h2>{readiness}</h2>
          <p className="text-sm text-muted">
            {st.pct >= 85
              ? 'Review incorrect and guessed answers before moving on.'
              : 'Review explanations and revisit weak topics in PDF 2.'}{' '}
            This is an internal practice score, not an official scaled exam score.
          </p>
          <p className="my-3 text-sm font-semibold">
            {st.right} correct · {st.wrong} incorrect or incomplete · {st.blank} unanswered
          </p>
          <div className="flex flex-wrap gap-2">
            <Button disabled={!missed.length} onClick={() => review(missed[0])}>
              Review mistakes
            </Button>
            <Button variant="outline" onClick={() => setRetake(true)}>
              Retake session
            </Button>
            <Button variant="ghost" onClick={() => go.home(s.cert)}>
              Dashboard
            </Button>
          </div>
        </div>
      </Card>
      <h2 className="mt-7">Domain performance</h2>
      <p className="mb-3 text-sm text-muted">Review areas scoring below 85%</p>
      <Card className="gap-4 p-4">
        {domains.map((d) => {
          const sub = qs.filter((q) => q.domain === d),
            n = sub.filter((q) => correct(q, chosen(s, q))).length,
            pct = Math.round((n / sub.length) * 100)
          return (
            <div key={d}>
              <p className="mb-1 flex justify-between gap-3 text-sm">
                <span>
                  {sub[0].domain_name} ({n}/{sub.length})
                </span>
                <b>{pct}%</b>
              </p>
              <Progress value={pct} aria-label={sub[0].domain_name} />
            </div>
          )
        })}
      </Card>
      <div className="mt-7 mb-3 flex flex-wrap justify-between gap-2">
        <h2>Review answers</h2>
        <div className="flex gap-2">
          {(['all', 'missed'] as const).map((x) => (
            <Button
              key={x}
              size="sm"
              variant={filter === x ? 'default' : 'outline'}
              aria-pressed={filter === x}
              onClick={() => setFilter(x)}
            >
              {x === 'all' ? 'All (' + qs.length + ')' : 'Missed (' + missed.length + ')'}
            </Button>
          ))}
        </div>
      </div>
      <Card className="gap-0 divide-y p-0">
        {(filter === 'missed' ? missed : qs).map((q) => {
          const a = chosen(s, q),
            right = correct(q, a)
          return (
            <button
              key={q.id}
              className="w-full min-w-0 p-4 text-left hover:bg-page"
              onClick={() => review(q)}
            >
              <strong
                className={'text-sm ' + (right ? 'text-ok' : a.length ? 'text-destructive' : '')}
              >
                Question {qs.indexOf(q) + 1} · {q.objective_id} ·{' '}
                {right ? 'Correct' : a.length ? 'Incorrect / incomplete' : 'Unanswered'}
              </strong>
              <span className="block truncate text-sm text-muted">{q.stem}</span>
            </button>
          )
        })}
        {filter === 'missed' && !missed.length && (
          <p className="p-6 text-center text-muted">No missed questions. Great work!</p>
        )}
      </Card>
      {retake && (
        <Confirm
          title="Retake this session?"
          copy="Your previous attempt in this mode will be replaced. Other sessions are kept."
          label="Retake session"
          onClose={() => setRetake(false)}
          onConfirm={() => {
            const next = makeSession(s.cert, s.paper, s.mode, s.domain)
            save(next)
            setRetake(false)
            go.quiz(next)
          }}
        />
      )}
    </>
  )
}
