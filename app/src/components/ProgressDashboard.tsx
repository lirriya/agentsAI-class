import type { Question, QStat, HistoryEntry } from '../types'
import { masteryForQuestion, shortName } from '../lib/quiz'

type Props = {
  questions: Question[]
  stats: Record<string, QStat>
  history: HistoryEntry[]
  modules: { num: number; title: string }[]
  onResetAll: () => void
  onResetModule: (moduleNum: number, questionIds: string[]) => void
}

export function ProgressDashboard({ questions, stats, history, modules, onResetAll, onResetModule }: Props) {
  const recent = history.slice(0, 8)
  const maxPct = 100

  return (
    <div className="section-block dashboard">
      <div className="section-head">
        <div>
          <h3>Tableau de progression</h3>
          <p>Maîtrise par module, tendance récente et remise à zéro ciblée.</p>
        </div>
        <button className="btn-ghost danger-text" onClick={onResetAll}>Réinitialiser tout</button>
      </div>

      <div className="mastery-grid">
        {modules.map(m => {
          const qs = questions.filter(q => q.module === m.num)
          const counts = { unseen: 0, weak: 0, learning: 0, mastered: 0 }
          for (const q of qs) counts[masteryForQuestion(stats[q.id])]++
          const seen = qs.length - counts.unseen
          const pctSeen = qs.length ? Math.round((seen / qs.length) * 100) : 0
          return (
            <div className="mastery-card" key={m.num}>
              <div className="mastery-card-top">
                <div>
                  <div className="mastery-module">Module {m.num}</div>
                  <div className="mastery-name">{shortName(m.num)}</div>
                </div>
                <button className="btn-ghost small" onClick={() => onResetModule(m.num, qs.map(q => q.id))} title="Réinitialiser ce module">Reset</button>
              </div>
              <div className="mastery-bar" aria-label={`Progression module ${m.num}`}>
                <span className="seg mastered" style={{ width: `${(counts.mastered / Math.max(1, qs.length)) * 100}%` }} />
                <span className="seg learning" style={{ width: `${(counts.learning / Math.max(1, qs.length)) * 100}%` }} />
                <span className="seg weak" style={{ width: `${(counts.weak / Math.max(1, qs.length)) * 100}%` }} />
              </div>
              <div className="mastery-legend">
                <span><i className="dot mastered" />Maîtrisées {counts.mastered}</span>
                <span><i className="dot learning" />En cours {counts.learning}</span>
                <span><i className="dot weak" />Faibles {counts.weak}</span>
                <span><i className="dot unseen" />Non vues {counts.unseen}</span>
              </div>
              <div className="mastery-foot">{seen}/{qs.length} vues ({pctSeen}%)</div>
            </div>
          )
        })}
      </div>

      <div className="trend-block">
        <div className="trend-head">
          <h4>Tendance (dernières sessions)</h4>
          <span className="field-hint" style={{ margin: 0 }}>{history.length ? `${history.length} session(s) enregistrée(s)` : 'Aucune session enregistrée pour l’instant.'}</span>
        </div>
        {recent.length > 0 ? (
          <div className="trend-chart">
            {recent.slice().reverse().map((h, i) => {
              const pct = h.total ? Math.round((h.correct / h.total) * 100) : 0
              return (
                <div className="trend-col" key={`${h.date}-${i}`}>
                  <div className="trend-pct">{pct}%</div>
                  <div className="trend-bar-wrap">
                    <div className="trend-bar" style={{ height: `${Math.max(6, (pct / maxPct) * 100)}%` }} />
                  </div>
                  <div className="trend-label">{new Date(h.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}</div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="trend-empty">Lance une session pour voir ta progression ici.</div>
        )}
      </div>
    </div>
  )
}
