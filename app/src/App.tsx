import { useEffect, useMemo, useRef, useState } from 'react'
import allQuestionsRaw from './data/questions.json'
import { THEORY } from './data/theory'
import { ProgressDashboard } from './components/ProgressDashboard'
import { usePersistentStore } from './hooks/usePersistentStore'
import { buildShuffledOptions, formatTime, getCorrectIndices, getType, isAnswerCorrect, pickQuestions, shortName } from './lib/quiz'
import type { AnswerRecord, HistoryEntry, Mode, Question, QStat, Screen } from './types'

const ALL_QUESTIONS = allQuestionsRaw as Question[]
const MODULES = Array.from(new Map(ALL_QUESTIONS.map(q => [q.module, { num: q.module, title: q.moduleTitle }])).values()).sort((a, b) => a.num - b.num)
export default function App() {
  const { theme, setTheme, stats, setStats, history, setHistory, resetAllStats, resetModuleStats } = usePersistentStore()
  const [screen, setScreen] = useState<Screen>('home')
  const [mode, setMode] = useState<Mode>('study')
  const [selectedModules, setSelectedModules] = useState<number[]>(MODULES.map(m => m.num))
  const [count, setCount] = useState<number | 'all'>(20)
  const [includeExtras, setIncludeExtras] = useState(true)
  const [shuffleOptions, setShuffleOptions] = useState(true)
  const [onlyWeak, setOnlyWeak] = useState(false)
  const [onlyFlagged, setOnlyFlagged] = useState(false)
  const [examMinutes, setExamMinutes] = useState(30)
  const [typeFilter, setTypeFilter] = useState<'all' | 'single' | 'multi' | 'tf' | 'fill'>('all')

  const [quizQs, setQuizQs] = useState<Question[]>([])
  const [optOrders, setOptOrders] = useState<number[][]>([])
  const [qi, setQi] = useState(0)
  const [answers, setAnswers] = useState<Record<string, AnswerRecord>>({})
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null) // display index
  const [selectedMulti, setSelectedMulti] = useState<number[]>([]) // display indices
  const [fillValue, setFillValue] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [flaggedMap, setFlaggedMap] = useState<Record<string, boolean>>({})

  const [timeLeft, setTimeLeft] = useState(0)
  const [qStart, setQStart] = useState<number>(Date.now())
  const [elapsedTotal, setElapsedTotal] = useState(0)
  const tickRef = useRef<number | null>(null)
  const examRunningRef = useRef(false)


  useEffect(() => {
    if (screen !== 'quiz') return
    if (tickRef.current) window.clearInterval(tickRef.current)
    tickRef.current = window.setInterval(() => {
      if (mode === 'exam') {
        setTimeLeft(t => {
          if (t <= 1) { if (tickRef.current) window.clearInterval(tickRef.current); return 0 }
          return t - 1
        })
      } else {
        setElapsedTotal(t => t + 1)
      }
    }, 1000)
    return () => { if (tickRef.current) window.clearInterval(tickRef.current) }
  }, [screen, mode])

  useEffect(() => {
    if (screen === 'quiz' && mode === 'exam' && examRunningRef.current && timeLeft === 0 && quizQs.length > 0) {
      examRunningRef.current = false
      finishQuiz()
    }
  }, [timeLeft, screen, mode, quizQs.length])

  const currentQ = quizQs[qi]
  const currentOrder = optOrders[qi] || currentQ?.options.map((_, i) => i) || []
  const total = quizQs.length
  const answeredCount = Object.keys(answers).length
  const progressPct = total ? (answeredCount / total) * 100 : 0
  const correctCount = Object.values(answers).filter(a => a.correct).length
  const wrongCount = Object.values(answers).filter(a => !a.correct).length

  function toggleModule(n: number) {
    setSelectedModules(prev => prev.includes(n) ? (prev.length === 1 ? prev : prev.filter(x => x !== n)) : [...prev, n].sort((a, b) => a - b))
  }

  function startQuiz(overrides?: { mode?: Mode; onlyWeak?: boolean; onlyFlagged?: boolean; modules?: number[]; count?: number | 'all'; typeFilter?: typeof typeFilter }) {
    const m = overrides?.mode ?? mode
    const ow = overrides?.onlyWeak ?? onlyWeak
    const ofl = overrides?.onlyFlagged ?? onlyFlagged
    const mods = overrides?.modules ?? selectedModules
    const cnt = overrides?.count ?? count
    const tf = overrides?.typeFilter ?? typeFilter
    const qs = pickQuestions(ALL_QUESTIONS, { modules: mods, count: cnt, onlyWeak: ow, onlyFlagged: ofl, stats, includeExtras, types: tf === 'all' ? 'all' : [tf] })
    if (qs.length === 0) { alert('Aucune question ne correspond à ces filtres. Désactive "Questions faibles/marquées" ou élargis les modules.'); return }
    const orders = qs.map(q => {
      const t = getType(q)
      if (t === 'fill') return []
      // For TF keep order (Vrai/Faux) stable
      if (t === 'tf') return q.options.map((_, i) => i)
      return shuffleOptions ? buildShuffledOptions(q) : q.options.map((_, i) => i)
    })
    if (overrides?.mode) setMode(overrides.mode)
    if (overrides?.onlyWeak !== undefined) setOnlyWeak(overrides.onlyWeak)
    if (overrides?.onlyFlagged !== undefined) setOnlyFlagged(overrides.onlyFlagged)
    if (overrides?.modules) setSelectedModules(overrides.modules)
    if (overrides?.count !== undefined) setCount(overrides.count)
    if (overrides?.typeFilter) setTypeFilter(overrides.typeFilter)
    setQuizQs(qs)
    setOptOrders(orders)
    setQi(0)
    setAnswers({})
    setSelectedOpt(null)
    setSelectedMulti([])
    setFillValue('')
    setRevealed(false)
    setFlaggedMap({})
    setQStart(Date.now())
    setElapsedTotal(0)
    const secs = m === 'exam' ? examMinutes * 60 : 0
    setTimeLeft(secs)
    examRunningRef.current = m === 'exam'
    setScreen('quiz')
  }

  function recordAnswer(recBase: Partial<AnswerRecord> & { correct: boolean }) {
    if (!currentQ) return
    const timeSec = Math.max(1, Math.round((Date.now() - qStart) / 1000))
    const rec: AnswerRecord = { qid: currentQ.id, timeSec, flagged: !!flaggedMap[currentQ.id], ...recBase }
    setAnswers(prev => ({ ...prev, [currentQ.id]: rec }))
    setStats(prev => {
      const s = prev[currentQ.id] || { seen: 0, correct: 0, wrong: 0, lastWrong: false, streak: 0, totalTime: 0, flagged: false }
      const ns: QStat = {
        seen: s.seen + 1,
        correct: s.correct + (rec.correct ? 1 : 0),
        wrong: s.wrong + (rec.correct ? 0 : 1),
        lastWrong: !rec.correct,
        streak: rec.correct ? s.streak + 1 : 0,
        totalTime: s.totalTime + timeSec,
        flagged: !!flaggedMap[currentQ.id] || s.flagged,
      }
      return { ...prev, [currentQ.id]: ns }
    })
  }

  function commitSingle(displayIndex: number) {
    if (!currentQ || revealed) return
    const originalIndex = currentOrder[displayIndex]
    const correct = originalIndex === currentQ.correctIndex
    setSelectedOpt(displayIndex)
    setRevealed(true)
    recordAnswer({ selected: originalIndex, correct })
  }

  function toggleMulti(displayIndex: number) {
    if (!currentQ || revealed) return
    setSelectedMulti(prev => prev.includes(displayIndex) ? prev.filter(x => x !== displayIndex) : [...prev, displayIndex])
  }

  function commitMulti() {
    if (!currentQ || revealed) return
    const originalIndices = selectedMulti.map(di => currentOrder[di]).sort((a, b) => a - b)
    const correct = isAnswerCorrect(currentQ, { selectedIndices: originalIndices })
    setRevealed(true)
    recordAnswer({ selectedIndices: originalIndices, correct })
  }

  function commitFill() {
    if (!currentQ || revealed) return
    const correct = isAnswerCorrect(currentQ, { textAnswer: fillValue })
    setRevealed(true)
    recordAnswer({ textAnswer: fillValue, correct })
  }

  function goNext() {
    if (qi < total - 1) {
      setQi(qi + 1)
      setSelectedOpt(null)
      setSelectedMulti([])
      setFillValue('')
      setRevealed(false)
      setQStart(Date.now())
    } else {
      finishQuiz()
    }
  }

  function finishQuiz() {
    if (tickRef.current) window.clearInterval(tickRef.current)
    examRunningRef.current = false
    setScreen('results')
  }

  function quitToHome() {
    if (tickRef.current) window.clearInterval(tickRef.current)
    examRunningRef.current = false
    setScreen('home')
  }

  function toggleFlag() {
    if (!currentQ) return
    setFlaggedMap(prev => {
      const nv = { ...prev, [currentQ.id]: !prev[currentQ.id] }
      setStats(s => {
        const cur = s[currentQ.id] || { seen: 0, correct: 0, wrong: 0, lastWrong: false, streak: 0, totalTime: 0, flagged: false }
        return { ...s, [currentQ.id]: { ...cur, flagged: !!nv[currentQ.id] } }
      })
      return nv
    })
  }

  const finalizedRef = useRef(false)
  useEffect(() => {
    if (screen === 'results' && !finalizedRef.current && quizQs.length > 0) {
      finalizedRef.current = true
      const ans = Object.values(answers)
      const correct = ans.filter(a => a.correct).length
      const totalTime = ans.reduce((s, a) => s + a.timeSec, 0)
      const entry: HistoryEntry = { date: new Date().toISOString(), mode, total: quizQs.length, correct, totalTime, modules: selectedModules }
      setHistory(h => [entry, ...h].slice(0, 20))
    }
    if (screen !== 'results') finalizedRef.current = false
  }, [screen])

  const answerList = Object.values(answers)
  const unanswered = total - answerList.length
  const pct = total ? Math.round((correctCount / total) * 100) : 0
  const totalTimeSec = answerList.reduce((s, a) => s + a.timeSec, 0)
  const avgTime = answerList.length ? Math.round(totalTimeSec / answerList.length) : 0

  const moduleResults = useMemo(() => {
    return MODULES.map(m => {
      const qs = quizQs.filter(q => q.module === m.num)
      const totalM = qs.length
      const correctM = qs.filter(q => answers[q.id]?.correct).length
      const seenM = qs.filter(q => answers[q.id]).length
      return { ...m, total: totalM, correct: correctM, seen: seenM, pct: seenM ? Math.round((correctM / seenM) * 100) : (totalM ? 0 : -1) }
    }).filter((m: any) => m.total > 0)
  }, [quizQs, answers])

  const weakModules = moduleResults.filter(m => m.pct >= 0 && m.pct < 70)

  const problematic = useMemo(() => {
    const rows = quizQs.map(q => {
      const a = answers[q.id]
      const st = stats[q.id]
      const wrong = a ? (!a.correct ? 1 : 0) : 0
      return { q, wrong, time: a?.timeSec || 0, seen: st?.seen || 0, histWrong: st?.wrong || 0 }
    }).filter((r: any) => r.wrong > 0 || (r.histWrong >= 2 && (stats[r.q.id]?.correct || 0) <= r.histWrong))
    rows.sort((a: any, b: any) => (b.wrong - a.wrong) || (b.histWrong - a.histWrong) || (b.time - a.time))
    return rows.slice(0, 8)
  }, [quizQs, answers, stats])

  const recommendations = useMemo(() => {
    const recs: { icon: string; title: string; text: string; bullets?: string[] }[] = []
    if (weakModules.length > 0) {
      recs.push({
        icon: '◎', title: 'Modules à renforcer en priorité',
        text: `Tu es sous 70% sur ${weakModules.map(m => `M${m.num} (${m.pct}%)`).join(', ')}. Reprends ces modules en mode Étude, question par question.`,
        bullets: weakModules.map(m => `${shortName(m.num)} — relire les slides associées au module ${m.num}.`)
      })
    } else {
      recs.push({ icon: '✦', title: 'Bonne base', text: "Tes modules sont équilibrés. Passe en mode Examen chronométré pour tester la résistance au stress et la vitesse." })
    }
    const slow = answerList.filter(a => a.timeSec > 75)
    if (slow.length >= 3) recs.push({ icon: '◷', title: 'Gagne en vitesse', text: `${slow.length} réponses ont pris > 75s. En QCM, vise 45-60s par question. Repère les mots-clés (toujours/jamais, ordre exact, définition précise).` })
    recs.push({
      icon: '↻', title: 'Méthode recommandée (active recall)',
      text: 'La stratégie la plus efficace pour ce type de QCM :',
      bullets: [
        'Passe 1 (Étude) : fais module par module, lis chaque explication même quand tu as juste.',
        'Passe 2 (Pratique) : enchaîne sans pression pour ancrer les réflexes.',
        'Passe 3 (Erreurs) : relance uniquement "Questions faibles / ratées" jusqu\'à 0 erreur.',
        'Passe 4 (Examen) : 45 questions en 35-40 min, mélange de modules (interleaving).',
      ]
    })
    recs.push({
      icon: '▣', title: 'À mémoriser par cœur',
      text: 'Les points qui tombent souvent et se confondent :',
      bullets: [
        '5 garde-fous + "5 lignes / 1 page" + "ne remplace pas DPO/juridique".',
        '7 étapes (Cadrer → Cartographier → Choisir LLM → RAG/FT/Hybride → MCP → Déployer → Mesurer).',
        'BDI : B ← BRF(P,B), D ← options(B,I), I ← filter(B,D,I).',
        'SMA : pas de contrôle global, données décentralisées, calculs asynchrones.',
        'Acteur : mailbox FIFO + event loop + pas de mémoire mutable partagée ; asynchrone protège l\'émetteur.',
        'RAG = règle d\'or 2026 ; MCP ≈ LSP pour les outils ; kill switch + idempotence.',
      ]
    })
    return recs
  }, [weakModules, answerList])

  const letter = (i: number) => String.fromCharCode(65 + i)

  const qType = currentQ ? getType(currentQ) : 'single'
  const canValidateMulti = qType === 'multi' && selectedMulti.length > 0 && !revealed
  const canValidateFill = qType === 'fill' && fillValue.trim().length > 0 && !revealed
  const modeLabel = mode === 'exam' ? 'Mode Examen' : mode === 'practice' ? 'Mode Pratique' : 'Mode Étude'

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">◈</div>
          <div>
            <div className="brand-kicker">L3 Informatique — Révision</div>
            <h1>Agents IA <span>&</span> SMA</h1>
          </div>
        </div>
        <div className="topbar-actions">
          <div className="pill" title="Questions disponibles">
            <span className="dot" style={{ background: 'var(--sage)' }}></span>
            {ALL_QUESTIONS.length} questions (dont {ALL_QUESTIONS.filter(q => q.isExtra).length} extra)
          </div>
          <button className="pill" onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')} aria-label="Changer le thème">
            {theme === 'light' ? '☾  Mode sombre' : '☀  Mode clair'}
          </button>
        </div>
      </header>

      <div className="layout">
        <aside className="panel setup">
          <div className="panel-body">
            <div className="panel-title">Configuration</div>

            <div className="mode-cards mode-cards-3">
              <button className={`mode-card ${mode === 'study' ? 'selected' : ''}`} onClick={() => setMode('study')}>
                <div className="mode-card-top">
                  <span className="mode-name">Étude</span>
                  <span className="mode-tag">Apprendre</span>
                </div>
                <p className="mode-desc">Feedback immédiat + explications détaillées.</p>
              </button>
              <button className={`mode-card ${mode === 'practice' ? 'selected' : ''}`} onClick={() => setMode('practice')}>
                <div className="mode-card-top">
                  <span className="mode-name">Pratique</span>
                  <span className="mode-tag">Rythme</span>
                </div>
                <p className="mode-desc">Enchaîne les questions pour ancrer les réflexes.</p>
              </button>
              <button className={`mode-card ${mode === 'exam' ? 'selected' : ''}`} onClick={() => setMode('exam')}>
                <div className="mode-card-top">
                  <span className="mode-name">Examen</span>
                  <span className="mode-tag">Chrono</span>
                </div>
                <p className="mode-desc">Conditions de QCM avec chronomètre global.</p>
              </button>
            </div>

            <div className="field">
              <label>Modules</label>
              <div className="chips">
                {MODULES.map(m => (
                  <button key={m.num} className={`chip ${selectedModules.includes(m.num) ? 'selected' : ''}`} onClick={() => toggleModule(m.num)}>
                    M{m.num}
                  </button>
                ))}
              </div>
              <div className="field-hint">{selectedModules.length === MODULES.length ? 'Tous les modules sélectionnés.' : `${selectedModules.length} module(s) : ${selectedModules.map(n => `M${n}`).join(', ')}`}</div>
            </div>

            <div className="field">
              <label>Nombre de questions</label>
              <select value={String(count)} onChange={e => setCount(e.target.value === 'all' ? 'all' : Number(e.target.value))}>
                <option value="10">10 questions (rapide)</option>
                <option value="20">20 questions</option>
                <option value="30">30 questions</option>
                <option value="45">45 questions (demi-exam)</option>
                <option value="all">Toutes les questions du filtre</option>
              </select>
            </div>

            <div className="field">
              <label>Type de questions</label>
              <select value={typeFilter} onChange={e => setTypeFilter(e.target.value as any)}>
                <option value="all">Tous les types (mix)</option>
                <option value="single">QCM (choix unique)</option>
                <option value="multi">Choix multiple</option>
                <option value="tf">Vrai / Faux</option>
                <option value="fill">À compléter</option>
              </select>
            </div>

            {mode === 'exam' && (
              <div className="field">
                <label>Temps total (minutes)</label>
                <select value={examMinutes} onChange={e => setExamMinutes(Number(e.target.value))}>
                  <option value="15">15 minutes</option>
                  <option value="25">25 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="40">40 minutes</option>
                  <option value="60">60 minutes</option>
                </select>
                <div className="field-hint">Le chronomètre s'affiche pendant le quiz.</div>
              </div>
            )}

            <div className="field">
              <label>Options</label>
              <div className="toggle-row">
                <div className="toggle-label">Inclure les questions extra<small>Ajouts basés sur les slides (pièges utiles)</small></div>
                <button className={`switch ${includeExtras ? 'on' : ''}`} onClick={() => setIncludeExtras(v => !v)} aria-label="Inclure extra" />
              </div>
              <div className="toggle-row">
                <div className="toggle-label">Mélanger les réponses<small>Évite de mémoriser les positions A/B/C/D</small></div>
                <button className={`switch ${shuffleOptions ? 'on' : ''}`} onClick={() => setShuffleOptions(v => !v)} aria-label="Mélanger" />
              </div>
              <div className="toggle-row">
                <div className="toggle-label">Uniquement questions faibles<small>Questions ratées ou peu maîtrisées</small></div>
                <button className={`switch ${onlyWeak ? 'on' : ''}`} onClick={() => { setOnlyWeak(v => !v); if (!onlyWeak) setOnlyFlagged(false) }} aria-label="Faibles" />
              </div>
              <div className="toggle-row">
                <div className="toggle-label">Uniquement marquées<small>Questions que tu as signalées</small></div>
                <button className={`switch ${onlyFlagged ? 'on' : ''}`} onClick={() => { setOnlyFlagged(v => !v); if (!onlyFlagged) setOnlyWeak(false) }} aria-label="Marquées" />
              </div>
            </div>

            <button className="btn-primary" onClick={() => startQuiz()}>
              {screen === 'quiz' ? 'Recommencer une session' : 'Commencer la session'}
            </button>
            <button className="btn-secondary" style={{ width: '100%', marginTop: 10 }} onClick={() => setScreen('theory')}>
              Ouvrir le mode Théorie
            </button>
            {screen === 'quiz' && (
              <button className="btn-ghost" style={{ width: '100%', marginTop: 8 }} onClick={quitToHome}>Retour à l'accueil</button>
            )}
          </div>
        </aside>

        <main className="panel main-panel">
          {screen === 'home' && (
            <div className="home">
              <div className="home-hero">
                <div className="home-eyebrow">Prêt pour le QCM</div>
                <h2>Révise calmement,<br />vise le sans-faute.</h2>
                <p>
                  Un espace d'entraînement basé sur le cours de <strong>Dr. Robin Vivian, Ph.D, MCF en informatique</strong>.
                  Deux modes d'entraînement, un mode Théorie (fiches), des explications après chaque question, et un bilan clair.
                </p>
                <p className="course-link">
                  Support du cours :{' '}
                  <a href="http://robin.vivian.free.fr/Supports/index.html" target="_blank" rel="noreferrer">
                    robin.vivian.free.fr/Supports
                  </a>
                </p>
              </div>

              <div className="home-stats">
                <div className="home-stat">
                  <div className="num">{ALL_QUESTIONS.filter(q => !q.isExtra).length}</div>
                  <div className="lbl">questions de base (cours + QCM)</div>
                </div>
                <div className="home-stat">
                  <div className="num">+{ALL_QUESTIONS.filter(q => q.isExtra).length}</div>
                  <div className="lbl">questions extra (pièges / reformulations)</div>
                </div>
                <div className="home-stat">
                  <div className="num">{history.length > 0 ? `${Math.round(history.reduce((s, h) => s + (h.correct / h.total) * 100, 0) / history.length)}%` : '—'}</div>
                  <div className="lbl">moyenne sur tes dernières sessions</div>
                </div>
              </div>

              <div className="home-tips">
                <h3>Comment utiliser ce site (pour vraiment progresser)</h3>
                <div className="tip-list">
                  <div className="tip"><span className="tip-mark">1</span><span><strong>Mode Théorie :</strong> lis la fiche du module avant de te lancer (définitions, pièges, points clés).</span></div>
                  <div className="tip"><span className="tip-mark">2</span><span><strong>Mode Étude :</strong> fais un module à la fois. Lis l'explication même quand ta réponse est juste.</span></div>
                  <div className="tip"><span className="tip-mark">3</span><span><strong>Mode Pratique :</strong> enchaîne en mix (QCM, Vrai/Faux, multi-choix, à compléter) pour tester la vraie maîtrise.</span></div>
                  <div className="tip"><span className="tip-mark">4</span><span><strong>Mode Examen :</strong> lance 30-45 questions en chrono pour t'habituer à la pression.</span></div>
                  <div className="tip"><span className="tip-mark">5</span><span><strong>Cible les erreurs :</strong> relance "Questions faibles / ratées" jusqu'à ce que tu n'en aies plus.</span></div>
                </div>
              </div>

              <ProgressDashboard
                questions={ALL_QUESTIONS}
                stats={stats}
                history={history}
                modules={MODULES}
                onResetAll={resetAllStats}
                onResetModule={resetModuleStats}
              />
            </div>
          )}

          {screen === 'theory' && (
            <div className="theory">
              <div className="theory-hero">
                <div className="eyebrow">Mode Théorie</div>
                <h2>Fiches de révision par module</h2>
                <p>L'essentiel à retenir, avec les pièges fréquents. Utilise ces fiches juste avant une session de pratique.</p>
              </div>
              <div className="theory-grid">
                {MODULES.map(m => {
                  const t = THEORY[m.num]
                  return (
                    <article className="theory-card" key={m.num}>
                      <div className="theory-card-head">
                        <span className="badge sand">Module {m.num}</span>
                        <h3>{t?.title || shortName(m.num)}</h3>
                      </div>
                      <div className="theory-block">
                        <div className="theory-label">À retenir</div>
                        <ul className="theory-list">
                          {(t?.points || []).map((p, i) => <li key={i}>{p}</li>)}
                        </ul>
                      </div>
                      <div className="theory-block">
                        <div className="theory-label warn">Pièges fréquents</div>
                        <ul className="theory-list pitfalls">
                          {(t?.pitfalls || []).map((p, i) => <li key={i}>{p}</li>)}
                        </ul>
                      </div>
                      <div className="theory-actions">
                        <button className="btn-soft" onClick={() => startQuiz({ mode: 'study', modules: [m.num], count: 'all', onlyWeak: false, onlyFlagged: false, typeFilter: 'all' })}>
                          S'entraîner sur M{m.num}
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
              <div className="results-actions">
                <button className="btn-secondary" onClick={() => setScreen('home')}>Retour à l'accueil</button>
              </div>
            </div>
          )}
          {screen === 'quiz' && currentQ && (
            <>
              <div className="quiz-top">
                <div className="quiz-meta">
                  <span className="badge sand">{modeLabel}</span>
                  <span className="badge lilac">Module {currentQ.module} · {shortName(currentQ.module)}</span>
                  {currentQ.isExtra && <span className="badge">Extra</span>}
                  <span className="badge">{qType === 'multi' ? 'Choix multiple' : qType === 'tf' ? 'Vrai / Faux' : qType === 'fill' ? 'À compléter' : 'QCM'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  {mode === 'exam' ? (
                    <div className={`timer ${timeLeft <= 60 ? 'danger' : timeLeft <= 180 ? 'warn' : ''}`}>
                      <span className="timer-icon">◷</span>
                      <span>{formatTime(timeLeft)}</span>
                    </div>
                  ) : (
                    <div className="timer">
                      <span className="timer-icon" style={{ color: 'var(--ink-muted)' }}>◷</span>
                      <span style={{ color: 'var(--ink-soft)' }}>{formatTime(elapsedTotal)}</span>
                    </div>
                  )}
                  <button className="btn-ghost" onClick={finishQuiz} title="Terminer la session">Terminer</button>
                </div>
              </div>

              <div className="progress-wrap">
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${progressPct}%` }} /></div>
                <div className="progress-labels">
                  <span>Question {qi + 1} / {total}</span>
                  <span>{correctCount} correcte{correctCount > 1 ? 's' : ''} · {wrongCount} fausse{wrongCount > 1 ? 's' : ''}</span>
                </div>
              </div>

              <div className="question-area">
                <div className="q-module">
                  <span className="q-num">Q{currentQ.num}</span>
                  <span>·</span>
                  <span>{shortName(currentQ.module)}</span>
                </div>
                <h2 className="q-text">
                  {currentQ.question}
                  {currentQ.isExtra && <span className="q-extra">Extra</span>}
                </h2>

                {qType === 'fill' ? (
                  <div className="fill-block">
                    <label className="fill-label" htmlFor="fill-answer">Ta réponse</label>
                    <div className="fill-row">
                      <input
                        id="fill-answer"
                        className={`text-input fill-input ${revealed ? (answers[currentQ.id]?.correct ? 'is-correct' : 'is-wrong') : ''}`}
                        type="text"
                        placeholder="Écris le mot ou l'expression attendue..."
                        value={fillValue}
                        onChange={e => setFillValue(e.target.value)}
                        disabled={revealed}
                        onKeyDown={e => { if (e.key === 'Enter' && canValidateFill) commitFill() }}
                      />
                      {!revealed && (
                        <button className="btn-primary fill-validate" onClick={commitFill} disabled={!fillValue.trim()}>
                          Valider
                        </button>
                      )}
                    </div>
                    {revealed && !answers[currentQ.id]?.correct && (
                      <div className="fill-correct-answer">
                        Réponse attendue : <strong>{(currentQ.acceptedAnswers || [])[0]}</strong>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="options">
                    {currentOrder.map((origIdx, displayIdx) => {
                      const isCorrect = qType === 'multi'
                        ? getCorrectIndices(currentQ).includes(origIdx)
                        : origIdx === currentQ.correctIndex
                      const isSelected = qType === 'multi' ? selectedMulti.includes(displayIdx) : selectedOpt === displayIdx
                      let cls = 'option'
                      if (revealed) {
                        if (isCorrect) cls += ' correct'
                        else if (isSelected) cls += ' wrong'
                        else cls += ' dim'
                      } else if (isSelected) {
                        cls += ' selected'
                      }
                      return (
                        <button
                          key={displayIdx}
                          className={cls}
                          disabled={revealed}
                          onClick={() => qType === 'multi' ? toggleMulti(displayIdx) : commitSingle(displayIdx)}
                        >
                          <span className="option-letter">{qType === 'multi' ? (isSelected ? '☑' : '☐') : letter(displayIdx)}</span>
                          <span className="option-text">{currentQ.options[origIdx]}</span>
                        </button>
                      )
                    })}
                  </div>
                )}

                {qType === 'multi' && !revealed && (
                  <div className="multi-hint-row">
                    <span className="field-hint" style={{ margin: 0 }}>Plusieurs réponses possibles. Sélectionne toutes les bonnes réponses puis valide.</span>
                    <button className="btn-primary" style={{ width: 'auto', marginTop: 0 }} disabled={!canValidateMulti} onClick={commitMulti}>
                      Valider mon choix
                    </button>
                  </div>
                )}

                {revealed && (
                  <div className={`feedback ${answers[currentQ.id]?.correct ? 'correct' : 'wrong'}`}>
                    <div className="feedback-head">
                      <span className="feedback-icon">{answers[currentQ.id]?.correct ? '✓' : '✕'}</span>
                      <span>{answers[currentQ.id]?.correct ? 'Bonne réponse !' : 'Réponse incorrecte'}</span>
                    </div>
                    <div className="feedback-body">
                      {!answers[currentQ.id]?.correct && qType !== 'fill' && (
                        <p style={{ marginBottom: 8 }}>
                          <strong>Bonne réponse :</strong>{' '}
                          {qType === 'multi'
                            ? getCorrectIndices(currentQ).map(i => currentQ.options[i]).join(' | ')
                            : `${letter(currentOrder.findIndex(i => i === currentQ.correctIndex))}) ${currentQ.options[currentQ.correctIndex!]}`}
                        </p>
                      )}
                      <p><strong>Pourquoi :</strong> {currentQ.explanation}</p>
                      {currentQ.takeaway && <p style={{ marginTop: 10 }}><strong>À retenir :</strong> {currentQ.takeaway}</p>}
                      {currentQ.pitfall && <p style={{ marginTop: 8 }}><strong>Piège fréquent :</strong> {currentQ.pitfall}</p>}
                    </div>
                    <div className="feedback-meta">
                      <span className="badge">Slide {currentQ.slideRef}</span>
                      <span className="badge">Module {currentQ.module}</span>
                      {currentQ.isExtra && <span className="badge lilac">Question extra</span>}
                      <span className="badge">{qType === 'multi' ? 'Choix multiple' : qType === 'tf' ? 'Vrai / Faux' : qType === 'fill' ? 'À compléter' : 'QCM'}</span>
                    </div>
                  </div>
                )}

                <div className="question-actions">
                  <div className="question-actions-left">
                    <button className={`btn-ghost ${flaggedMap[currentQ.id] ? 'active' : ''}`} onClick={toggleFlag}>
                      {flaggedMap[currentQ.id] ? '★ Marquée' : '☆ Marquer'}
                    </button>
                    {!revealed && qType !== 'multi' && qType !== 'fill' && <span style={{ fontSize: 12, color: 'var(--ink-muted)', alignSelf: 'center' }}>Choisis une réponse pour voir l'explication.</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    {revealed && (
                      <button className="btn-primary" style={{ width: 'auto', marginTop: 0 }} onClick={goNext}>
                        {qi < total - 1 ? 'Question suivante →' : 'Voir les résultats →'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {screen === 'results' && (
            <div className="results">
              <div className="results-hero">
                <div className="eyebrow">Bilan de session</div>
                <div className="score-ring">
                  <svg width="140" height="140" viewBox="0 0 140 140">
                    <circle className="track" cx="70" cy="70" r="60" fill="none" strokeWidth="10" />
                    <circle className="fill" cx="70" cy="70" r="60" fill="none" strokeWidth="10"
                      strokeDasharray={`${2 * Math.PI * 60}`}
                      strokeDashoffset={`${2 * Math.PI * 60 * (1 - pct / 100)}`} />
                  </svg>
                  <div className="value">
                    <div className="pct">{pct}%</div>
                    <div className="pct-label">score</div>
                  </div>
                </div>
                <h2>{pct >= 85 ? 'Excellent travail.' : pct >= 70 ? 'Bon progrès, continue.' : pct >= 50 ? 'Base en cours de construction.' : 'On reprend les bases, calmement.'}</h2>
                <p>
                  {pct >= 85
                    ? "Tu es sur une très bonne trajectoire. Fais encore une session en mode Examen pour consolider la vitesse."
                    : pct >= 70
                      ? "Tu connais déjà une bonne partie du cours. Cible les modules faibles et refais tes erreurs."
                      : "Le plus important : comprendre pourquoi chaque réponse est juste. Utilise le mode Étude sur les modules les plus faibles."}
                </p>
              </div>

              <div className="stat-grid">
                <div className="stat-card">
                  <div className="stat-label">Score</div>
                  <div className={`stat-value ${pct >= 70 ? 'good' : pct < 50 ? 'bad' : ''}`}>{correctCount}/{total}</div>
                  <div className="stat-sub">{pct}% de bonnes réponses</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Correctes</div>
                  <div className="stat-value good">{correctCount}</div>
                  <div className="stat-sub">réponses justes</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">À retravailler</div>
                  <div className="stat-value bad">{wrongCount + unanswered}</div>
                  <div className="stat-sub">{wrongCount} fausses{unanswered > 0 ? ` + ${unanswered} non répondues` : ''}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Temps moyen</div>
                  <div className="stat-value">{avgTime}s</div>
                  <div className="stat-sub">par question répondue</div>
                </div>
              </div>

              <div className="section-block">
                <div className="section-head">
                  <div>
                    <h3>Performance par module</h3>
                    <p>Repère les zones à consolider en priorité (objectif : ≥ 80% par module).</p>
                  </div>
                </div>
                <div className="module-bars">
                  {moduleResults.map((m: any) => (
                    <div className="module-bar-row" key={m.num}>
                      <div className="module-bar-name">
                        <strong>Module {m.num}</strong>
                        {shortName(m.num)} <span style={{ color: 'var(--ink-muted)' }}>({m.correct}/{m.seen})</span>
                      </div>
                      <div className="bar-track">
                        <div className={`bar-fill ${m.pct >= 80 ? '' : m.pct >= 60 ? 'mid' : 'low'}`} style={{ width: `${m.pct}%` }} />
                      </div>
                      <div className="module-bar-pct">{m.pct}%</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="section-block">
                <div className="section-head">
                  <div>
                    <h3>Questions les plus problématiques</h3>
                    <p>Les questions ratées dans cette session (à refaire en priorité).</p>
                  </div>
                </div>
                {problematic.length === 0 ? (
                  <p style={{ color: 'var(--ink-soft)', fontSize: 14, padding: '10px 0' }}>Aucune erreur sur cette session. Excellent signe — refais un examen chronométré pour confirmer.</p>
                ) : (
                  <div className="problem-list">
                    {problematic.map(({ q, histWrong, time }: any) => (
                      <div className="problem-item" key={q.id}>
                        <div className="problem-q">Q{q.num}</div>
                        <div className="problem-body">
                          <div className="problem-text">{q.question}</div>
                          <div className="problem-meta">M{q.module} · {shortName(q.module)} · Slide {q.slideRef}{time ? ` · ${time}s` : ''}{histWrong > 1 ? ` · ratée ${histWrong}x au total` : ''}</div>
                        </div>
                        <div className="problem-count">À revoir</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="section-block">
                <div className="section-head">
                  <div>
                    <h3>Analyse & plan d'amélioration</h3>
                    <p>Des actions concrètes pour gagner des points au prochain QCM.</p>
                  </div>
                </div>
                <div className="reco-grid">
                  {recommendations.map((r: any, i: number) => (
                    <div className="reco-card" key={i}>
                      <div className="reco-icon">{r.icon}</div>
                      <h4>{r.title}</h4>
                      <p>{r.text}</p>
                      {r.bullets && <ul>{r.bullets.map((b: string, j: number) => <li key={j}>{b}</li>)}</ul>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="results-actions">
                <button className="btn-primary" onClick={() => startQuiz()}>Relancer une session</button>
                <button className="btn-soft" onClick={() => startQuiz({ onlyWeak: true, onlyFlagged: false, mode: 'study', modules: MODULES.map(m => m.num), count: 'all', typeFilter: 'all' })}>Réviser mes erreurs</button>
                <button className="btn-secondary" onClick={quitToHome}>Retour à l'accueil</button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
