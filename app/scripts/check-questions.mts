import fs from 'node:fs'
import path from 'node:path'

type Q = any

const file = path.resolve(process.cwd(), 'src/data/questions.json')
const raw = fs.readFileSync(file, 'utf8')
const questions: Q[] = JSON.parse(raw)

const errors: string[] = []
const warnings: string[] = []

const ids = new Set<string>()
const nums = new Set<number>()
const seenQuestionText = new Map<string, string>()

function norm(s: string) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function getType(q: Q) {
  if (q.type) return q.type
  if (Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0) return 'fill'
  if (Array.isArray(q.correctIndices) && q.correctIndices.length > 0) return 'multi'
  if (Array.isArray(q.options) && q.options.length === 2 && /vrai|faux/i.test(q.options.join(' '))) return 'tf'
  return 'single'
}

for (const q of questions) {
  const where = `id=${q?.id ?? '?'} num=${q?.num ?? '?'}`
  const required = ['id', 'num', 'module', 'moduleTitle', 'question', 'options', 'explanation', 'slideRef', 'isExtra']
  for (const k of required) {
    if (!(k in q)) errors.push(`[missing] ${where} missing field "${k}"`)
  }

  if (typeof q.id !== 'string' || !q.id) errors.push(`[id] ${where} invalid id`)
  if (typeof q.num !== 'number') errors.push(`[num] ${where} num must be number`)
  if (typeof q.module !== 'number' || q.module < 1 || q.module > 6) errors.push(`[module] ${where} invalid module`)
  if (typeof q.question !== 'string' || !q.question.trim()) errors.push(`[question] ${where} empty question`)
  if (typeof q.explanation !== 'string' || !q.explanation.trim()) errors.push(`[explanation] ${where} empty explanation`)
  if (typeof q.slideRef !== 'string' || !q.slideRef.trim()) errors.push(`[slideRef] ${where} empty slideRef`)
  if (typeof q.isExtra !== 'boolean') errors.push(`[isExtra] ${where} isExtra must be boolean`)
  if (!Array.isArray(q.options)) errors.push(`[options] ${where} options must be array`)

  if (ids.has(q.id)) errors.push(`[dup-id] duplicate id ${q.id}`)
  ids.add(q.id)
  if (nums.has(q.num)) warnings.push(`[dup-num] duplicate num ${q.num} (${q.id})`)
  nums.add(q.num)

  const qn = norm(q.question)
  if (qn) {
    const prev = seenQuestionText.get(qn)
    if (prev) warnings.push(`[dup-question] ${q.id} duplicates question text of ${prev}`)
    else seenQuestionText.set(qn, q.id)
  }

  const t = getType(q)
  const opts = Array.isArray(q.options) ? q.options : []
  if (t !== 'fill' && opts.length < 2) errors.push(`[options] ${where} needs >=2 options`)
  if (t === 'fill') {
    if (!Array.isArray(q.acceptedAnswers) || q.acceptedAnswers.length === 0 || q.acceptedAnswers.some((a: any) => typeof a !== 'string' || !a.trim())) {
      errors.push(`[fill] ${where} fill question needs acceptedAnswers[]`)
    }
  } else if (t === 'multi') {
    const idxs = Array.isArray(q.correctIndices) ? q.correctIndices : []
    if (idxs.length < 2) errors.push(`[multi] ${where} multi needs >=2 correctIndices`)
    for (const i of idxs) {
      if (!Number.isInteger(i) || i < 0 || i >= opts.length) errors.push(`[multi] ${where} correctIndices out of range (${i})`)
    }
    const uniq = new Set(idxs)
    if (uniq.size !== idxs.length) errors.push(`[multi] ${where} duplicate correctIndices`)
  } else {
    // single / tf
    if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= opts.length) {
      errors.push(`[single] ${where} correctIndex out of range`)
    }
    if (t === 'tf') {
      if (opts.length !== 2) warnings.push(`[tf] ${where} TF should have 2 options`)
    }
  }

  // option quality
  const seenOpt = new Set<string>()
  for (const [i, o] of opts.entries()) {
    if (typeof o !== 'string' || !o.trim()) errors.push(`[option-empty] ${where} option ${i} empty`)
    const on = norm(o)
    if (seenOpt.has(on)) warnings.push(`[dup-option] ${where} has duplicate option text`) 
    seenOpt.add(on)
  }

  // length bias check
  if ((t === 'single' || t === 'tf') && Number.isInteger(q.correctIndex) && opts[q.correctIndex]) {
    const correctLen = String(opts[q.correctIndex]).length
    const others = opts.filter((_: any, i: number) => i !== q.correctIndex).map((o: any) => String(o).length)
    const avg = others.reduce((a: number, b: number) => a + b, 0) / Math.max(1, others.length)
    if (avg > 0 && correctLen > avg * 1.7 && correctLen - avg > 45) {
      warnings.push(`[length-bias] ${where} correct answer is much longer than distractors (${correctLen} vs avg ${Math.round(avg)})`)
    }
  }

  // explanation richness hint
  if (typeof q.explanation === 'string' && q.explanation.length < 25) {
    warnings.push(`[explanation-short] ${where} explanation is very short`)
  }
}

// distribution summary
const byModule: Record<string, number> = {}
const byType: Record<string, number> = {}
for (const q of questions) {
  byModule[String(q.module)] = (byModule[String(q.module)] || 0) + 1
  const t = getType(q)
  byType[t] = (byType[t] || 0) + 1
}

console.log('Question check summary')
console.log('  total:', questions.length)
console.log('  byModule:', byModule)
console.log('  byType:', byType)
console.log('  errors:', errors.length)
console.log('  warnings:', warnings.length)

if (warnings.length) {
  console.log('\nWarnings:')
  for (const w of warnings.slice(0, 80)) console.log(' - ' + w)
  if (warnings.length > 80) console.log(` - ... ${warnings.length - 80} more`)
}
if (errors.length) {
  console.log('\nErrors:')
  for (const e of errors) console.log(' - ' + e)
  process.exit(1)
}
