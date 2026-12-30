import { useState, useRef } from 'react'
import { questionsFor } from '@/quiz'
import { useEffect, useMemo } from 'react'
import {
  PAPERS,
  THEMES,
  trackName,
  chosen,
  revealed,
  selectAnswer,
  checkAnswer,
  finishSession,
  stats,
  optionState,
  display,
  type Session,
} from '../quiz'
import { usePractice } from '../context/PracticeProvider'
import { useGo } from '../hooks/useGo'
import { Feedback } from '../components/quiz/Feedback'
import { Timer } from '../components/quiz/Timer'
import { QuestionNavigator } from '../components/quiz/QuestionNavigator'
import { Confirm } from '@/components/Confirm'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
export function Quiz({ session: s }: { session: Session }) {
  const { bank, update } = usePractice(),
    go = useGo()
  const qs = useMemo(() => questionsFor(bank, s), [bank, s.cert, s.paper, s.domain])
  const index = Math.min(Math.max(0, s.index), qs.length - 1),
    q = qs[index]
  const [confirm, setConfirm] = useState(false),
    [message, setMessage] = useState('')
  const msgTime = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (msgTime.current) clearTimeout(msgTime.current)
    },
    [],
  )
  const tell = (str: string) => {
    setMessage(str)
    if (msgTime.current) clearTimeout(msgTime.current)
    msgTime.current = setTimeout(() => setMessage(''), 2500)
  }
  function submit() {
    setConfirm(false)
    update(s.id, (prev) => finishSession(prev))
    go.results(s)
  }
  if (!q)
    return (
      <div className="space-y-3 p-12 text-center text-muted">
        No questions available.{' '}
        <Button variant="outline" onClick={() => go.home(s.cert)}>
          Dashboard
        </Button>
      </div>
    )
  const st = stats(qs, s),
    answers = chosen(s, q),
    show = revealed(s, q),
    isExam = s.mode === 'exam',
    disclose = !isExam || s.finished,
    multi = q.num_select > 1
  const title = PAPERS[s.paper] + (s.domain ? ' · ' + q.domain_name : '')
  function jump(i: number) {
    if (i < 0 || i >= qs.length) return
    update(s.id, (prev) => ({ ...prev, index: i, updatedAt: Date.now() }))
    document.getElementById('main')?.scrollTo({ top: 0, behavior: 'instant' })
  }
  function select(letter: string) {
    if (multi && !answers.includes(letter) && answers.length === q.num_select) {
      tell('Deselect an option before choosing another.')
      return
    }
    update(s.id, (prev) => selectAnswer(prev, q, letter))
  }
  const unchecked =
    s.mode === 'learn'
      ? qs.filter((q) => chosen(s, q).length === q.num_select && !s.checked[q.id]).length
      : 0
  const copy =
    (st.unanswered
      ? 'You have ' +
        st.unanswered +
        ' unanswered or incomplete question(s). They will not earn a point.'
      : 'You have answered every question.') +
    (unchecked
      ? ' ' + unchecked + ' complete unchecked response(s) will be scored at submission.'
      : '') +
    ' Submit to view the results and review every answer.'
  const tone: Record<string, string> = {
    selected: 'border-ring bg-blue-50',
    correct: 'border-ok bg-ok-soft',
    wrong: 'border-destructive bg-bad-soft',
  }
  const last = index === qs.length - 1
  return (
    <>
      <Button variant="link" className="px-0" onClick={() => go.home(s.cert)}>
        ← {trackName(s.cert).name}
      </Button>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="md:text-3xl">{title}</h1>
          <p className="text-sm text-muted">
            {s.finished
              ? 'Review mode · all explanations visible'
              : isExam
                ? 'Timed exam · feedback after submission'
                : 'Learning mode · instant feedback'}
          </p>
        </div>
        {isExam && !s.finished && s.endAt !== null ? (
          <Timer endAt={s.endAt} onExpire={submit} />
        ) : s.finished ? (
          <Button variant="outline" onClick={() => go.results(s)}>
            Results
          </Button>
        ) : null}
      </div>
      <p className="mb-2 text-xs text-muted">
        {st.answered} of {qs.length} answered
      </p>
      <Progress value={(st.answered / qs.length) * 100} aria-label="Questions answered" />
      <div className="mt-5 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_260px]">
        <Card key={q.id} className="min-w-0 gap-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            {disclose &&
              [q.objective_id, q.domain_name, q.level].map((x, i) => (
                <Badge key={i} variant="secondary">
                  {x}
                </Badge>
              ))}
            <span className="ml-auto text-xs text-muted">
              Question {index + 1} of {qs.length}
            </span>
          </div>
          {q.theme && THEMES[q.theme] && (
            <details className="rounded-md border-l-4 bg-page p-3 text-sm">
              <summary className="font-semibold">Scenario: {THEMES[q.theme][0]}</summary>
              <p className="mt-2">{THEMES[q.theme][1]}</p>
            </details>
          )}
          <div className="text-lg font-semibold whitespace-pre-wrap wrap-anywhere">
            {display(q.stem)}
          </div>
          <p className="text-sm text-muted">
            {multi ? 'Select exactly ' + q.num_select + ' answers.' : 'Select one answer.'}
          </p>
          <div className="flex flex-col gap-2" aria-label="Answer options">
            {q.answers.map((o) => {
              const selected = answers.includes(o.letter),
                state = optionState(s, q, o)
              return (
                <button
                  key={o.letter}
                  className={
                    'flex w-full flex-wrap items-start gap-3 rounded-lg border p-3 text-left ' +
                    (tone[state] ?? 'hover:bg-page')
                  }
                  aria-pressed={selected}
                  disabled={show}
                  onClick={() => select(o.letter)}
                >
                  <b>{o.letter}</b>
                  <span className="min-w-0 flex-1 text-sm whitespace-pre-wrap wrap-anywhere">
                    {display(o.text)}
                  </span>
                  {(state === 'correct' || state === 'wrong') && (
                    <span className="text-xs font-bold">
                      {state === 'wrong'
                        ? '✕ Your answer'
                        : selected
                          ? '✓ Correct'
                          : '✓ Correct answer'}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          {!show && multi && (
            <div className="flex items-center gap-3">
              {!isExam && (
                <Button
                  disabled={answers.length !== q.num_select}
                  onClick={() => update(s.id, (prev) => checkAnswer(prev, q))}
                >
                  Check answer
                </Button>
              )}
              <span className="text-xs text-muted">
                {answers.length}/{q.num_select} selected
              </span>
            </div>
          )}
          {show && <Feedback q={q} answers={answers} />}
          <div className="flex flex-wrap justify-between gap-2 border-t pt-4">
            <Button variant="outline" disabled={index === 0} onClick={() => jump(index - 1)}>
              Previous
            </Button>
            <div className="flex gap-2">
              {!s.finished && (
                <Button
                  variant="outline"
                  aria-pressed={!!s.flags[q.id]}
                  onClick={() =>
                    update(s.id, (prev) => ({
                      ...prev,
                      flags: { ...prev.flags, [q.id]: !prev.flags[q.id] },
                      updatedAt: Date.now(),
                    }))
                  }
                >
                  {s.flags[q.id] ? '★ Flagged' : '☆ Flag'}
                </Button>
              )}
              <Button
                onClick={() =>
                  !last ? jump(index + 1) : s.finished ? go.results(s) : setConfirm(true)
                }
              >
                {!last ? 'Next' : s.finished ? 'Results' : 'Finish'}
              </Button>
            </div>
          </div>
        </Card>
        <QuestionNavigator
          session={s}
          qs={qs}
          index={index}
          disclose={disclose}
          onJump={jump}
          onSubmit={() => setConfirm(true)}
        />
      </div>
      {confirm && !s.finished && (
        <Confirm
          title="Submit this session?"
          copy={copy}
          label="Submit session"
          onConfirm={submit}
          onClose={() => setConfirm(false)}
        />
      )}
      <div
        role="status"
        className={
          message
            ? 'fixed inset-x-4 bottom-4 mx-auto max-w-sm rounded-lg bg-ink p-3 text-center text-sm text-white'
            : 'sr-only'
        }
      >
        {message}
      </div>
    </>
  )
}
