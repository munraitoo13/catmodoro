import { invoke } from '@tauri-apps/api/core'
import { listen, type UnlistenFn } from '@tauri-apps/api/event'
import type { AppConfig, TimerSnapshot, TimerType } from '../types/timer'

export const getState = (): Promise<TimerSnapshot> => invoke<TimerSnapshot>('get_state')

export const togglePause = (): Promise<TimerSnapshot> => invoke<TimerSnapshot>('toggle_pause')

export const resetTimer = (): Promise<TimerSnapshot> => invoke<TimerSnapshot>('reset_timer')

export const skipRound = (): Promise<TimerSnapshot> => invoke<TimerSnapshot>('skip_round')

export const updateConfig = (config: AppConfig): Promise<TimerSnapshot> =>
  invoke<TimerSnapshot>('update_config', { config })

export const toggleAlwaysOnTop = (): Promise<TimerSnapshot> =>
  invoke<TimerSnapshot>('toggle_always_on_top')

export const minimizeWindow = (): Promise<void> => invoke<void>('minimize_window')

export const closeWindow = (): Promise<void> => invoke<void>('close_window')

export const getConfigPath = (): Promise<string> => invoke<string>('get_config_path')

export const onTimerState = (handler: (snapshot: TimerSnapshot) => void): Promise<UnlistenFn> =>
  listen<TimerSnapshot>('timer-state', (event) => handler(event.payload))

export const onTimerPhaseChanged = (handler: (phase: TimerType) => void): Promise<UnlistenFn> =>
  listen<TimerType>('timer-phase-changed', (event) => handler(event.payload))
