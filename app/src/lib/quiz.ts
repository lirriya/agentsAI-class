import type { Question, QuestionType, QStat } from '../types'

export function shuffle<T>(arr: T[], rnd: () => number = Math.random): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function formatTime(sec: number) {
  const s = Math.max(0, Math.floor(sec))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${String(r).padStart(2, '0')}`
}

export function normalizeText(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function getType(q: Question): QuestionType {
  if (q.type) return q.type
  if (q.acceptedAnswers && q.acceptedAnswers.length > 0) return 'fill'
  if (q.correctIndices && q.correctIndices.length > 0) return 'multi'
  if (q.options.length === 2 && /vrai|faux/i.test(q.options.join(' '))) return 'tf'
  return 'single'
}

export function getCorrectIndices(q: Question): number[] {
  if (q.correctIndices && q.correctIndices.length > 0) return [...q.correctIndices].sort((a, b) => a - b)
  if (typeof q.correctIndex === 'number') return [q.correctIndex]
  return []
}

export function isAnswerCorrect(
  q: Question,
  rec: { selected?: number | null; selectedIndices?: number[]; textAnswer?: string },
): boolean {
  const t = getType(q)
  if (t === 'fill') {
    const ans = normalizeText(rec.textAnswer || '')
    const accepted = (q.acceptedAnswers || []).map(normalizeText)
    return accepted.some(a => a === ans || (a.length > 3 && ans === a))
  }
  if (t === 'multi') {
    const sel = [...(rec.selectedIndices || [])].sort((a, b) => a - b)
    const cor = getCorrectIndices(q)
    return sel.length === cor.length && sel.every((v, i) => v === cor[i])
  }
  return typeof rec.selected === 'number' && rec.selected === q.correctIndex
}

export function shortName(num: number) {
  const map: Record<number, string> = {
    1: 'Fondements & garde-fous',
    2: 'SMA : propriétés & comparaisons',
    3: 'Architectures & algorithmes',
    4: 'SMA avancé & concurrence',
    5: 'Déploiement en 7 étapes',
    6: 'Outils, labs & C',
  }
  return map[num] || `Module ${num}`
}

export function pickQuestions(
  all: Question[],
  opts: {
    modules: number[]
    count: number | 'all'
    onlyWeak: boolean
    onlyFlagged: boolean
    stats: Record<string, QStat>
    includeExtras: boolean
    types?: QuestionType[] | 'all'
  },
  rnd: () => number = Math.random,
): Question[] {
  let pool = all.filter(q => opts.modules.includes(q.module))
  if (!opts.includeExtras) pool = pool.filter(q => !q.isExtra)
  if (opts.types && opts.types !== 'all') pool = pool.filter(q => opts.types!.includes(getType(q)))
  if (opts.onlyWeak) pool = pool.filter(q => {
    const s = opts.stats[q.id]
    return s && (s.wrong > 0 || s.lastWrong || (s.seen > 0 && s.correct / s.seen < 0.7))
  })
  if (opts.onlyFlagged) pool = pool.filter(q => opts.stats[q.id]?.flagged)
  const shuffled = shuffle(pool, rnd)
  if (opts.count === 'all') return shuffled
  return shuffled.slice(0, Math.min(opts.count, shuffled.length))
}

export function buildShuffledOptions(q: Question, rnd: () => number = Math.random) {
  const indices = q.options.map((_, i) => i)
  return shuffle(indices, rnd)
}

export function masteryForQuestion(stat?: QStat): 'unseen' | 'weak' | 'learning' | 'mastered' {
  if (!stat || stat.seen === 0) return 'unseen'
  const acc = stat.correct / stat.seen
  if (stat.lastWrong || acc < 0.6 || stat.wrong >= 2) return 'weak'
  if (acc >= 0.85 && stat.streak >= 2) return 'mastered'
  return 'learning'
}
