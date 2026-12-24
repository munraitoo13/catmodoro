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
}

export interface TimerSnapshot {
  timerType: TimerType
  remainingSeconds: number
  totalSeconds: number
  currentRound: number
  isPaused: boolean
  config: AppConfig
}
