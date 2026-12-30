import { useState } from 'react'
import { allProgress } from '@/quiz'
import { Button } from '@/components/ui/button'
import { useEffect } from 'react'
import {
  PAPER_IDS,
  trackName,
  makeSession,
  sessionKey,
  listQuestions,
  latestSession,
  type Cert,
  type Paper,
  type Mode,
  type Session,
} from '../quiz'
import { usePractice } from '../context/PracticeProvider'
import { useGo } from '../hooks/useGo'
import { Confirm } from '@/components/Confirm'
import { ModeDialog } from '../components/ModeDialog'
import { SectionHead } from '../components/dashboard/SectionHead'
import { SessionCard } from '../components/dashboard/SessionCard'
export function Dashboard({ cert }: { cert: Cert }) {
  const { bank, store, save, setCert } = usePractice(),
    go = useGo()
  useEffect(() => setCert(cert), [cert])
  const track = trackName(cert),
    qs = bank.filter((q) => q.cert === cert),
    topics = listQuestions(bank, cert, 'P'),
    domains = [...new Set(topics.map((q) => q.domain))],
    progress = allProgress(bank, store, cert)
  const [chooseMode, setChooseMode] = useState<{ paper: Paper; force: boolean } | null>(null)
  const [confirm, setConfirm] = useState<Session | null>(null)
  const resume = (s: Session) => {
    if (s.finished) go.results(s)
    else go.quiz(s)
  }
  function begin(paper: Paper, mode: Mode, domain = '', force = false) {
    const saved = store.sessions[sessionKey(cert, paper, mode, domain)]
    if (saved && !force) {
      resume(saved)
      return
    }
    const s = makeSession(cert, paper, mode, domain)
    if (saved && force) {
      setConfirm(s)
      return
    }
    save(s)
    go.quiz(s)
  }
  function start(paper: Paper, force = false) {
    const saved = latestSession(store, cert, paper)
    if (saved && !force) {
      resume(saved)
      return
    }
    if (paper === 'P') begin(paper, 'learn', '', force)
    else setChooseMode({ paper, force })
  }
  const stat = [
    [progress.answered + '/' + qs.length, 'Reviewed questions'],
    [
      progress.answered ? Math.round((progress.right / progress.answered) * 100) + '%' : '—',
      'Practice accuracy',
    ],
    [progress.completed + '/3', 'Completed sessions'],
  ]
  return (
    <>
      <section className="mb-6">
        <span className="mb-3 inline-block rounded bg-brand-soft px-2 py-1 text-xs font-bold text-brand">
          {track.code} · {track.role}
        </span>
        <h1>{track.name}</h1>
        <p className="mt-2 max-w-3xl text-muted">{track.desc}</p>
      </section>
      <section className="flex flex-col justify-between gap-5 rounded-2xl border-r-[6px] border-brand bg-ink p-6 text-white md:flex-row md:items-center">
        <div>
          <h2>Prepare with confidence.</h2>
          <p className="mt-1 text-sm text-white/75">
            Learn with detailed feedback or challenge yourself in a timed mock exam.
          </p>
        </div>
        <div className="flex gap-6">
          {[
            [qs.length, 'Questions'],
            [topics.length, 'Objectives'],
            [2, 'Mock exams'],
          ].map(([n, l]) => (
            <div key={l}>
              <strong className="block text-3xl">{n}</strong>
              <span className="text-xs text-white/70">{l}</span>
            </div>
          ))}
        </div>
      </section>
      <SectionHead title="Practice sessions" note="819 questions across five certifications" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PAPER_IDS.map((p) => (
          <SessionCard key={p} paper={p} cert={cert} onStart={(force) => start(p, force)} />
        ))}
      </div>
      <SectionHead title="Your progress" note="This certification · saved on this device" />
      <div className="grid gap-3 sm:grid-cols-3">
        {stat.map(([v, l]) => (
          <div key={l} className="rounded-xl border border-line bg-white p-4">
            <strong className="block text-2xl">{v}</strong>
            <span className="text-sm text-muted">{l}</span>
          </div>
        ))}
      </div>
      <SectionHead title="Practice by domain" note="Focus your revision" />
      <div className="divide-y divide-line rounded-xl border border-line bg-white">
        {domains.map((d) => {
          const items = topics.filter((q) => q.domain === d)
          return (
            <div className="flex flex-wrap items-center gap-3 px-4 py-3" key={d}>
              <div className="min-w-0 flex-1 basis-48">
                <strong>{items[0].domain_name}</strong>
                <small className="block text-muted">{d}</small>
              </div>
              <span className="text-xs text-muted">{items.length} questions</span>
              <Button variant="outline" size="sm" onClick={() => begin('P', 'learn', d)}>
                Practice
              </Button>
            </div>
          )
        })}
      </div>
      <p className="mt-5 text-xs text-muted">
        The questions are from the internal PDF 3 practice bank. These are independent study
        materials and not a guarantee of certification success.
      </p>
      {chooseMode && (
        <ModeDialog
          paper={chooseMode.paper}
          onClose={() => setChooseMode(null)}
          onStart={(m) => {
            const { paper, force } = chooseMode
            setChooseMode(null)
            begin(paper, m, '', force)
          }}
        />
      )}
      {confirm && (
        <Confirm
          title="Start a new attempt?"
          copy="This replaces your saved attempt in this mode. Other practice and mock sessions are kept."
          label="Start new attempt"
          onClose={() => setConfirm(null)}
          onConfirm={() => {
            const next = makeSession(confirm.cert, confirm.paper, confirm.mode, confirm.domain)
            save(next)
            setConfirm(null)
            go.quiz(next)
          }}
        />
      )}
    </>
  )
}
