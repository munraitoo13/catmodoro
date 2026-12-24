export type Language = 'auto' | 'en' | 'pt-BR'
export type ResolvedLocale = 'en' | 'pt-BR'

export type TimerType = 'work' | 'shortBreak' | 'longBreak'

export interface ShortcutsConfig {
  togglePause: string
  reset: string
  skip: string
  mute: string
}

export interface AppConfig {
  work: number
  shortBreak: number
  longBreak: number
  rounds: number
  volume: number
  notificationsEnabled: boolean
  minimizeToTray: boolean
  alwaysOnTop: boolean
  autoStartBreaks: boolean
  autoStartWork: boolean
  shortcutsEnabled: boolean
  shortcuts: ShortcutsConfig
  language: Language
}

export interface TimerSnapshot {
  timerType: TimerType
  remainingSeconds: number
  totalSeconds: number
  currentRound: number
  isPaused: boolean
  config: AppConfig
}

export interface TaskItem {
  id: string
  title: string
  estimatedPomodoros: number
  completedPomodoros: number
  completed: boolean
}

export interface TasksSnapshot {
  items: TaskItem[]
  activeTaskId: string | null
}

export interface DailyStats {
  date: string
  completedFocus: number
}
