import { useEffect, useMemo, useState } from 'react'
import Titlebar from './components/Titlebar'
import Timer from './components/Timer'
import { resolveLocale, translations } from './i18n/translations'
import {
  getState,
  getTasks,
  onStatsState,
  onTasksState,
  onTimerState,
  syncStatsDate
} from './lib/tauri'
import type { DailyStats, TasksSnapshot, TimerSnapshot } from './types/timer'

const EMPTY_TASKS: TasksSnapshot = {
  items: [],
  activeTaskId: null
}

function localDateKey(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export default function App() {
  const [snapshot, setSnapshot] = useState<TimerSnapshot | null>(null)
  const [tasks, setTasks] = useState<TasksSnapshot>(EMPTY_TASKS)
  const [stats, setStats] = useState<DailyStats>({ date: localDateKey(), completedFocus: 0 })

  useEffect(() => {
    let mounted = true
    let unlistenState: (() => void) | undefined
    let unlistenTasks: (() => void) | undefined
    let unlistenStats: (() => void) | undefined

    getState()
      .then((initial) => {
        if (mounted) setSnapshot(initial)
      })
      .catch(console.error)

    getTasks()
      .then((initial) => {
        if (mounted) setTasks(initial)
      })
      .catch(console.error)

    syncStatsDate(localDateKey())
      .then((initial) => {
        if (mounted) setStats(initial)
      })
      .catch(console.error)

    onTimerState((next) => {
      if (mounted) setSnapshot(next)
    }).then((fn) => {
      unlistenState = fn
    })

    onTasksState((next) => {
      if (mounted) setTasks(next)
    }).then((fn) => {
      unlistenTasks = fn
    })

    onStatsState((next) => {
      if (mounted) setStats(next)
    }).then((fn) => {
      unlistenStats = fn
    })

    return () => {
      mounted = false
      unlistenState?.()
      unlistenTasks?.()
      unlistenStats?.()
    }
  }, [])

  const t = useMemo(() => {
    const locale = resolveLocale(snapshot?.config.language ?? 'auto')
    return translations[locale]
  }, [snapshot?.config.language])

  return (
    <>
      <Titlebar
        alwaysOnTop={snapshot?.config.alwaysOnTop ?? false}
        todayFocusCount={stats.completedFocus}
        t={t}
      />
      <Timer snapshot={snapshot} tasks={tasks} t={t} />
    </>
  )
}
