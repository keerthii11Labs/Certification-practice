export const TRACKS = [
  {
    id: 'A',
    code: 'CCAO-F',
    name: 'Associate Foundations',
    short: 'AF',
    desc: 'Use Claude confidently in business workflows, prompting, evaluation and responsible AI.',
    role: 'Business & operations',
  },
  {
    id: 'B',
    code: 'CCDV-F',
    name: 'Developer Foundations',
    short: 'DF',
    desc: 'Build Claude-powered applications, agents, tools and reliable developer workflows.',
    role: 'Software developers',
  },
  {
    id: 'C',
    code: 'CCAR-F',
    name: 'Architect Foundations',
    short: 'AR',
    desc: 'Design agentic architectures, tool integrations and effective Claude Code workflows.',
    role: 'Technical leads & architects',
  },
  {
    id: 'D',
    code: 'CCDV-P',
    name: 'Developer Professional',
    short: 'DP',
    desc: 'Operate production-grade Claude systems with reliability, security and evaluation at scale.',
    role: 'Experienced developers',
  },
  {
    id: 'E',
    code: 'CCAR-P',
    name: 'Architect Professional',
    short: 'AP',
    desc: 'Design and govern enterprise Claude solutions through architecture, delivery and lifecycle trade-offs.',
    role: 'Senior architects',
  },
] as const
export type Cert = (typeof TRACKS)[number]['id']
export type Paper = 'P' | 'M1' | 'M2'
export type Mode = 'learn' | 'exam'
export const PAPERS: Record<Paper, string> = {
  P: 'Topic-wise practice',
  M1: 'Mock exam 1',
  M2: 'Mock exam 2',
}
export const PAPER_IDS: Paper[] = ['P', 'M1', 'M2']
export const STORAGE = 'i11labs-claude-practice.v1'
export const THEMES: Record<string, [string, string]> = {
  S: [
    'Customer support resolution',
    'A customer support service retrieves authorized policies and ticket evidence. Refunds and other side effects require current tenant authorization and approved scope. Each question is an independent situation.',
  ],
  R: [
    'Multi-agent research',
    'Specialist agents investigate authorized sources and return typed findings to a coordinator. Independent evidence may conflict; failures must not silently become empty results. Each question is independent.',
  ],
  C: [
    'Claude Code in CI',
    'An engineering organization uses Claude Code in CI for controlled investigations, checks and proposed fixes. Actual command results and independent approval govern acceptance. Each question is independent.',
  ],
  X: [
    'Structured document extraction',
    'An intake service extracts typed fields, checks business rules and source evidence, and refers unresolved cases for review. Individual questions provide all necessary assumptions.',
  ],
  G: [
    'Code generation',
    'A team uses Claude to generate and review targeted code changes. Respect existing interfaces, inspect relevant files, validate proposed changes, and handle uncertainty and permissions. Each question is independent.',
  ],
  P: [
    'Developer productivity',
    'Developers use assistants for repository research, debugging, planning and iteration. Context, reusable instructions, scoped tools, and independent verification matter. Each question is independent.',
  ],
}
export type Answer = { letter: string; text: string; rationale: string; correct: boolean }
export type Question = {
  id: string
  cert: Cert
  num: number
  objective_id: string
  domain: string
  domain_name: string
  level: string
  stem: string
  theme?: string
  num_select: number
  answers: Answer[]
  key: string
  reason: string
  chapter: string
}
export type Session = {
  id: string
  cert: Cert
  paper: Paper
  mode: Mode
  domain: string
  answers: Record<string, string[]>
  checked: Record<string, boolean>
  flags: Record<string, boolean>
  index: number
  startedAt: number
  endAt: number | null
  finished: boolean
  updatedAt: number
  finishedAt?: number
  timedOut?: boolean
}
export type Store = { sessions: Record<string, Session>; cert: Cert; open: string | null }
export const defaultStore = (): Store => ({ sessions: {}, cert: 'A', open: null })
export const isCert = (id: string): id is Cert => TRACKS.some((t) => t.id === id)
export const trackName = (id: Cert) => TRACKS.find((t) => t.id === id)!
export const display = (s: string) => s.replace(/\\n/g, '\n')
export function parseStore(raw: string | null): Store {
  try {
    const data = JSON.parse(raw || 'null')
    if (!data || typeof data.sessions !== 'object' || !data.sessions) return defaultStore()
    const sessions: Record<string, Session> = {}
    for (const [id, val] of Object.entries(data.sessions)) {
      const s = val as Session
      if (
        s &&
        s.id === id &&
        isCert(s.cert) &&
        PAPER_IDS.includes(s.paper) &&
        ['learn', 'exam'].includes(s.mode) &&
        s.answers &&
        s.checked &&
        s.flags &&
        Number.isInteger(s.index) &&
        (s.mode !== 'exam' || typeof s.endAt === 'number')
      )
        sessions[id] = s
    }
    return {
      sessions,
      cert: isCert(data.cert) ? data.cert : 'A',
      open: typeof data.open === 'string' && sessions[data.open] ? data.open : null,
    }
  } catch {
    return defaultStore()
  }
}
export const sessionKey = (c: Cert, p: Paper, m: Mode, d = '') => [c, p, m, d || 'all'].join(':')
export function makeSession(
  cert: Cert,
  paper: Paper,
  mode: Mode,
  domain = '',
  now = Date.now(),
): Session {
  return {
    id: sessionKey(cert, paper, mode, domain),
    cert,
    paper,
    mode,
    domain,
    answers: {},
    checked: {},
    flags: {},
    index: 0,
    startedAt: now,
    endAt: mode === 'exam' ? now + 120 * 60 * 1000 : null,
    finished: false,
    updatedAt: now,
  }
}
export function listQuestions(bank: Question[], cert: Cert, paper: Paper, domain = '') {
  return bank
    .filter(
      (q) =>
        q.cert === cert && q.id.startsWith(cert + '-' + paper) && (!domain || q.domain === domain),
    )
    .sort((a, b) => a.num - b.num)
}
export const questionsFor = (bank: Question[], s: Session) =>
  listQuestions(bank, s.cert, s.paper, s.domain)
export const chosen = (s: Session, q: Question) =>
  Array.isArray(s.answers[q.id]) ? s.answers[q.id] : []
export const correct = (q: Question, a: string[]) => a.slice().sort().join('') === q.key
export const revealed = (s: Session, q: Question) =>
  s.finished || (s.mode === 'learn' && !!s.checked[q.id])
export const expired = (s: Session, now = Date.now()) =>
  !s.finished && s.mode === 'exam' && s.endAt !== null && now >= s.endAt
export function selectAnswer(s: Session, q: Question, letter: string, now = Date.now()): Session {
  if (
    s.finished ||
    expired(s, now) ||
    revealed(s, q) ||
    !q.answers.some((o) => o.letter === letter)
  )
    return s
  const a = chosen(s, q)
  let next: string[]
  if (q.num_select === 1) next = [letter]
  else if (a.includes(letter)) next = a.filter((x) => x !== letter)
  else if (a.length < q.num_select) next = [...a, letter]
  else return s
  return {
    ...s,
    answers: { ...s.answers, [q.id]: next },
    checked: s.mode === 'learn' && q.num_select === 1 ? { ...s.checked, [q.id]: true } : s.checked,
    updatedAt: now,
  }
}
export function checkAnswer(s: Session, q: Question, now = Date.now()): Session {
  if (s.finished || s.mode !== 'learn' || revealed(s, q) || chosen(s, q).length !== q.num_select)
    return s
  return { ...s, checked: { ...s.checked, [q.id]: true }, updatedAt: now }
}
export function finishSession(s: Session, now = Date.now()): Session {
  return s.finished
    ? s
    : { ...s, finished: true, finishedAt: now, timedOut: expired(s, now), updatedAt: now }
}
export function stats(qs: Question[], s: Session) {
  let answered = 0,
    right = 0,
    wrong = 0,
    blank = 0
  for (const q of qs) {
    const a = chosen(s, q)
    if (a.length === q.num_select) answered++
    if (!a.length) blank++
    if (revealed(s, q) && a.length) {
      if (correct(q, a)) right++
      else wrong++
    }
  }
  return {
    total: qs.length,
    answered,
    right,
    wrong,
    blank,
    unanswered: qs.length - answered,
    pct: qs.length ? Math.round((right / qs.length) * 100) : 0,
  }
}
export function latestSession(store: Store, c: Cert, p: Paper, d = '') {
  return Object.values(store.sessions)
    .filter((s) => s.cert === c && s.paper === p && s.domain === d)
    .sort((a, b) => b.updatedAt - a.updatedAt)[0]
}
export function allProgress(bank: Question[], store: Store, c: Cert) {
  const seen = new Map<string, { right: boolean; at: number }>()
  const completed = new Set<Paper>()
  for (const s of Object.values(store.sessions)) {
    if (s.cert !== c) continue
    for (const q of questionsFor(bank, s)) {
      const a = chosen(s, q)
      if (
        revealed(s, q) &&
        a.length === q.num_select &&
        (!seen.has(q.id) || s.updatedAt >= seen.get(q.id)!.at)
      )
        seen.set(q.id, { right: correct(q, a), at: s.updatedAt })
    }
    if (s.finished && !s.domain) completed.add(s.paper)
  }
  return {
    answered: seen.size,
    right: [...seen.values()].filter((x) => x.right).length,
    completed: completed.size,
  }
}
export function optionState(s: Session, q: Question, o: Answer) {
  const selected = chosen(s, q).includes(o.letter)
  if (revealed(s, q)) return o.correct ? 'correct' : selected ? 'wrong' : ''
  return selected ? 'selected' : ''
}
