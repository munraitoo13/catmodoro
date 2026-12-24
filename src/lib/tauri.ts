import { invoke } from '@tauri-apps/api/core'
import { listen, type UnlistenFn } from '@tauri-apps/api/event'
import type { AppConfig, DailyStats, TasksSnapshot, TimerSnapshot, TimerType } from '../types/timer'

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

export const openConfigFolder = (): Promise<void> => invoke<void>('open_config_folder')

export const moveConfigDir = (newDir: string): Promise<string> =>
  invoke<string>('move_config_dir', { newDir })

export const testSound = (volume: number): Promise<void> => invoke<void>('test_sound', { volume })

export const testNotification = (): Promise<void> => invoke<void>('test_notification')

export const resetDefaults = (): Promise<TimerSnapshot> => invoke<TimerSnapshot>('reset_defaults')

export const getTasks = (): Promise<TasksSnapshot> => invoke<TasksSnapshot>('get_tasks')

export const addTask = (title: string, estimatedPomodoros: number): Promise<TasksSnapshot> =>
  invoke<TasksSnapshot>('add_task', { title, estimatedPomodoros })

export const toggleTask = (id: string): Promise<TasksSnapshot> =>
  invoke<TasksSnapshot>('toggle_task', { id })

export const setActiveTask = (id: string | null): Promise<TasksSnapshot> =>
  invoke<TasksSnapshot>('set_active_task', { id })

export const updateTaskEstimate = (
  id: string,
  estimatedPomodoros: number
): Promise<TasksSnapshot> => invoke<TasksSnapshot>('update_task_estimate', { id, estimatedPomodoros })

export const deleteTask = (id: string): Promise<TasksSnapshot> =>
  invoke<TasksSnapshot>('delete_task', { id })

export const clearCompletedTasks = (): Promise<TasksSnapshot> =>
  invoke<TasksSnapshot>('clear_completed_tasks')

export const getStats = (): Promise<DailyStats> => invoke<DailyStats>('get_stats')

export const syncStatsDate = (date: string): Promise<DailyStats> =>
  invoke<DailyStats>('sync_stats_date', { date })

export const onTimerState = (handler: (snapshot: TimerSnapshot) => void): Promise<UnlistenFn> =>
  listen<TimerSnapshot>('timer-state', (event) => handler(event.payload))

export const onTimerPhaseChanged = (handler: (phase: TimerType) => void): Promise<UnlistenFn> =>
  listen<TimerType>('timer-phase-changed', (event) => handler(event.payload))

export const onTasksState = (handler: (snapshot: TasksSnapshot) => void): Promise<UnlistenFn> =>
  listen<TasksSnapshot>('tasks-state', (event) => handler(event.payload))

export const onStatsState = (handler: (stats: DailyStats) => void): Promise<UnlistenFn> =>
  listen<DailyStats>('stats-state', (event) => handler(event.payload))
