export type TimerType = 'work' | 'shortBreak' | 'longBreak'

export interface AppConfig {
  work: number
  shortBreak: number
  longBreak: number
  rounds: number
  volume: number
  notificationsEnabled: boolean
  minimizeToTray: boolean
  alwaysOnTop: boolean
}

export interface TimerSnapshot {
  timerType: TimerType
  remainingSeconds: number
  totalSeconds: number
  currentRound: number
  isPaused: boolean
  config: AppConfig
}
