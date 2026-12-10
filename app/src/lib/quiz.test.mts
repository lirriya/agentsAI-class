import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeText, shuffle, getType, getCorrectIndices, isAnswerCorrect, pickQuestions, masteryForQuestion } from './quiz.ts'
import type { Question } from '../types.ts'

const mk = (over: Partial<Question>): Question => ({
  id: 'q1', num: 1, module: 1, moduleTitle: 'M1', question: 'Q?', options: ['A', 'B', 'C', 'D'],
  correctIndex: 0, explanation: 'exp', slideRef: '1', isExtra: false, ...over,
})

test('normalizeText folds accents, case and punctuation', () => {
  assert.equal(normalizeText('  Éléments-clés ! '), 'elements cles')
  assert.equal(normalizeText('Réponse:  A2A'), 'reponse a2a')
})

test('shuffle keeps same items and is deterministic with rnd', () => {
  const arr = [1, 2, 3, 4, 5]
  const out = shuffle(arr, () => 0) // always swap with 0
  assert.deepEqual([...out].sort(), [...arr].sort())
  assert.equal(out.length, arr.length)
  assert.deepEqual(arr, [1, 2, 3, 4, 5]) // original untouched
})

test('getType detects question types', () => {
  assert.equal(getType(mk({ type: 'tf' })), 'tf')
  assert.equal(getType(mk({ acceptedAnswers: ['x'], options: [] })), 'fill')
  assert.equal(getType(mk({ correctIndices: [0, 2] })), 'multi')
  assert.equal(getType(mk({ options: ['Vrai', 'Faux'], correctIndex: 1 })), 'tf')
  assert.equal(getType(mk({})), 'single')
})

test('getCorrectIndices returns sorted indices', () => {
  assert.deepEqual(getCorrectIndices(mk({ correctIndices: [2, 0] })), [0, 2])
  assert.deepEqual(getCorrectIndices(mk({ correctIndex: 3 })), [3])
  assert.deepEqual(getCorrectIndices(mk({ correctIndex: undefined })), [])
})

test('isAnswerCorrect handles single/tf', () => {
  const q = mk({ correctIndex: 2 })
  assert.equal(isAnswerCorrect(q, { selected: 2 }), true)
  assert.equal(isAnswerCorrect(q, { selected: 1 }), false)
  assert.equal(isAnswerCorrect(q, { selected: null }), false)
})

test('isAnswerCorrect handles multi', () => {
  const q = mk({ type: 'multi', correctIndices: [0, 2], correctIndex: undefined })
  assert.equal(isAnswerCorrect(q, { selectedIndices: [2, 0] }), true)
  assert.equal(isAnswerCorrect(q, { selectedIndices: [0] }), false)
  assert.equal(isAnswerCorrect(q, { selectedIndices: [0, 1, 2] }), false)
})

test('isAnswerCorrect handles fill with normalization', () => {
  const q = mk({ type: 'fill', options: [], correctIndex: undefined, acceptedAnswers: ['cinq', '5'] })
  assert.equal(isAnswerCorrect(q, { textAnswer: '  Cinq  ' }), true)
  assert.equal(isAnswerCorrect(q, { textAnswer: '5' }), true)
  assert.equal(isAnswerCorrect(q, { textAnswer: 'six' }), false)
})

test('pickQuestions filters by module/type/weak/flagged and respects count', () => {
  const qs = [
    mk({ id: 'a', module: 1, type: 'single' }),
    mk({ id: 'b', module: 2, type: 'tf', options: ['Vrai', 'Faux'], correctIndex: 0 }),
    mk({ id: 'c', module: 1, type: 'multi', correctIndices: [0, 1], correctIndex: undefined }),
  ]
  const stats = { a: { seen: 2, correct: 0, wrong: 2, lastWrong: true, streak: 0, totalTime: 10, flagged: true } }
  const onlyM1 = pickQuestions(qs, { modules: [1], count: 'all', onlyWeak: false, onlyFlagged: false, stats: {}, includeExtras: true, types: 'all' }, () => 0)
  assert.deepEqual(onlyM1.map(q => q.id).sort(), ['a', 'c'])

  const onlyWeak = pickQuestions(qs, { modules: [1, 2], count: 'all', onlyWeak: true, onlyFlagged: false, stats, includeExtras: true, types: 'all' }, () => 0)
  assert.deepEqual(onlyWeak.map(q => q.id), ['a'])

  const onlyFlagged = pickQuestions(qs, { modules: [1, 2], count: 'all', onlyWeak: false, onlyFlagged: true, stats, includeExtras: true, types: 'all' }, () => 0)
  assert.deepEqual(onlyFlagged.map(q => q.id), ['a'])

  const onlyTf = pickQuestions(qs, { modules: [1, 2], count: 'all', onlyWeak: false, onlyFlagged: false, stats: {}, includeExtras: true, types: ['tf'] }, () => 0)
  assert.deepEqual(onlyTf.map(q => q.id), ['b'])

  const limited = pickQuestions(qs, { modules: [1, 2], count: 1, onlyWeak: false, onlyFlagged: false, stats: {}, includeExtras: true, types: 'all' }, () => 0)
  assert.equal(limited.length, 1)
})

test('masteryForQuestion classifies stats', () => {
  assert.equal(masteryForQuestion(undefined), 'unseen')
  assert.equal(masteryForQuestion({ seen: 0, correct: 0, wrong: 0, lastWrong: false, streak: 0, totalTime: 0, flagged: false }), 'unseen')
  assert.equal(masteryForQuestion({ seen: 3, correct: 1, wrong: 2, lastWrong: true, streak: 0, totalTime: 0, flagged: false }), 'weak')
  assert.equal(masteryForQuestion({ seen: 3, correct: 3, wrong: 0, lastWrong: false, streak: 3, totalTime: 0, flagged: false }), 'mastered')
  // 50% accuracy is below the 60% weak threshold
  assert.equal(masteryForQuestion({ seen: 2, correct: 1, wrong: 1, lastWrong: false, streak: 1, totalTime: 0, flagged: false }), 'weak')
  assert.equal(masteryForQuestion({ seen: 5, correct: 4, wrong: 1, lastWrong: false, streak: 2, totalTime: 0, flagged: false }), 'learning')
})
