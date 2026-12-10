export type QuestionType = 'single' | 'tf' | 'multi' | 'fill'

export type Question = {
  id: string
  num: number
  module: number
  moduleTitle: string
  question: string
  options: string[]
  correctIndex?: number
  correctIndices?: number[]
  acceptedAnswers?: string[]
  explanation: string
  slideRef: string
  isExtra: boolean
  type?: QuestionType
  takeaway?: string
  pitfall?: string
}

export type Mode = 'exam' | 'study' | 'practice'
export type Screen = 'home' | 'quiz' | 'results' | 'theory'

export type AnswerRecord = {
  qid: string
  selected?: number
  selectedIndices?: number[]
  textAnswer?: string
  correct: boolean
  timeSec: number
  flagged: boolean
}

export type QStat = {
  seen: number
  correct: number
  wrong: number
  lastWrong: boolean
  streak: number
  totalTime: number
  flagged: boolean
}

export type HistoryEntry = {
  date: string
  mode: Mode
  total: number
  correct: number
  totalTime: number
  modules: number[]
}
