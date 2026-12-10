import { useEffect, useState } from 'react'
import { loadStore, saveStore } from '../lib/storage'
import type { HistoryEntry, QStat } from '../types'

export function usePersistentStore() {
  const initial = loadStore()
  const [theme, setTheme] = useState<'light' | 'dark'>(initial.theme === 'dark' ? 'dark' : 'light')
  const [stats, setStats] = useState<Record<string, QStat>>(initial.stats || {})
  const [history, setHistory] = useState<HistoryEntry[]>((initial.history as HistoryEntry[]) || [])

  useEffect(() => { document.documentElement.setAttribute('data-theme', theme); saveStore({ theme }) }, [theme])
  useEffect(() => { saveStore({ stats }) }, [stats])
  useEffect(() => { saveStore({ history }) }, [history])

  function resetAllStats() {
    if (!confirm('Réinitialiser toutes les statistiques et l’historique ?')) return
    setStats({})
    setHistory([])
  }

  function resetModuleStats(moduleNum: number, questionIds: string[]) {
    if (!confirm(`Réinitialiser les stats du module ${moduleNum} ?`)) return
    setStats(prev => {
      const next = { ...prev }
      for (const id of questionIds) delete next[id]
      return next
    })
  }

  return { theme, setTheme, stats, setStats, history, setHistory, resetAllStats, resetModuleStats }
}
