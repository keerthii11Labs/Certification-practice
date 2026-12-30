import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  makeSession,
  selectAnswer,
  checkAnswer,
  finishSession,
  stats,
  optionState,
  chosen,
  correct,
  revealed,
  parseStore,
  listQuestions,
  expired,
  type Question,
} from './quiz.ts'
const bank: Question[] = JSON.parse(
  readFileSync(new URL('../public/questions.json', import.meta.url), 'utf8'),
)
const single = bank.find((q) => q.cert === 'A' && q.num_select === 1)!
const multi = bank.find((q) => q.cert === 'A' && q.num_select === 2)!
test('all 819 source questions, 139 practice objectives, answer and rationale integrity', () => {
  assert.equal(bank.length, 819)
  assert.equal(new Set(bank.map((q) => q.id)).size, 819)
  assert.equal(bank.filter((q) => /^[A-E]-P/.test(q.id)).length, 139)
  assert.equal(new Set(bank.map((q) => q.objective_id)).size, 139)
  for (const q of bank) {
    assert.equal(
      q.answers
        .filter((a) => a.correct)
        .map((a) => a.letter)
        .sort()
        .join(''),
      q.key,
    )
    assert.equal(q.key.length, q.num_select)
    assert.ok(q.reason.length > 0 && q.answers.every((a) => a.rationale.length > 0))
  }
  for (const c of ['A', 'B', 'C', 'D', 'E'] as const)
    for (const p of ['M1', 'M2'] as const)
      assert.equal(listQuestions(bank, c, p).length, c === 'C' ? 60 : 70)
})
test('single selection turns correct answer green and locks response', () => {
  const s = selectAnswer(makeSession('A', 'P', 'learn'), single, single.key)
  assert.ok(revealed(s, single))
  assert.equal(
    optionState(
      s,
      single,
      single.answers.find((a) => a.correct)!,
    ),
    'correct',
  )
  assert.equal(stats([single], s).right, 1)
  assert.equal(selectAnswer(s, single, single.answers.find((a) => !a.correct)!.letter), s)
})
test('wrong choice red and correct answer green', () => {
  const s = selectAnswer(
    makeSession('A', 'P', 'learn'),
    single,
    single.answers.find((a) => !a.correct)!.letter,
  )
  assert.equal(
    optionState(
      s,
      single,
      single.answers.find((a) => a.letter === chosen(s, single)[0])!,
    ),
    'wrong',
  )
  assert.equal(
    optionState(
      s,
      single,
      single.answers.find((a) => a.correct)!,
    ),
    'correct',
  )
  assert.equal(stats([single], s).wrong, 1)
})
test('multi-answer requires complete selection and check', () => {
  let s = makeSession('A', 'P', 'learn')
  const [a, b] = multi.key.split('')
  s = selectAnswer(s, multi, a)
  assert.equal(checkAnswer(s, multi), s)
  s = selectAnswer(s, multi, b)
  assert.equal(revealed(s, multi), false)
  s = checkAnswer(s, multi)
  assert.ok(revealed(s, multi) && correct(multi, chosen(s, multi)))
})
test('exam does not reveal answers before submission and expires accurately', () => {
  let s = makeSession('A', 'M1', 'exam', '', 1000)
  s = selectAnswer(s, single, single.key, 2000)
  assert.equal(
    optionState(
      s,
      single,
      single.answers.find((a) => a.correct)!,
    ),
    'selected',
  )
  assert.equal(stats([single], s).right, 0)
  assert.equal(expired(s, s.endAt!), true)
  const final = finishSession(s, s.endAt!)
  assert.ok(final.timedOut && revealed(final, single))
  assert.equal(stats([single], final).right, 1)
})
test('completed incorrect response and blank scored separately', () => {
  const s = finishSession(
    selectAnswer(
      makeSession('A', 'P', 'learn'),
      single,
      single.answers.find((a) => !a.correct)!.letter,
    ),
  )
  assert.deepEqual(stats([single, multi], s), {
    total: 2,
    answered: 1,
    right: 0,
    wrong: 1,
    blank: 1,
    unanswered: 1,
    pct: 0,
  })
})
test('local progress roundtrip', () => {
  const s = selectAnswer(makeSession('A', 'P', 'learn'), single, single.key)
  const restored = parseStore(JSON.stringify({ sessions: { [s.id]: s }, cert: 'A', open: s.id }))
  assert.deepEqual(restored.sessions[s.id], s)
  assert.equal(restored.open, s.id)
  assert.equal(parseStore('corrupt').cert, 'A')
})
