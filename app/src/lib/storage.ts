import type { HistoryEntry, QStat } from '../types'

export const STORE_KEY = 'ia-revision-v1'

export type StoreShape = {
  theme?: 'light' | 'dark'
  stats?: Record<string, QStat>
  history?: HistoryEntry[]
}

export function loadStore(): StoreShape {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || '{}')
  } catch {
    return {}
  }
}

export function saveStore(patch: Partial<StoreShape>) {
  const cur = loadStore()
  localStorage.setItem(STORE_KEY, JSON.stringify({ ...cur, ...patch }))
}
