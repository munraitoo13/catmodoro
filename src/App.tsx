import { useEffect, useMemo, useState } from 'react'
import Titlebar from './components/Titlebar'
import Timer from './components/Timer'
import { resolveLocale, translations } from './i18n/translations'
import { getState, getTasks, onTasksState, onTimerState } from './lib/tauri'
import type { TasksSnapshot, TimerSnapshot } from './types/timer'

const EMPTY_TASKS: TasksSnapshot = {
  items: [],
  activeTaskId: null
}

export default function App() {
  const [snapshot, setSnapshot] = useState<TimerSnapshot | null>(null)
  const [tasks, setTasks] = useState<TasksSnapshot>(EMPTY_TASKS)

  useEffect(() => {
    let mounted = true
    let unlistenState: (() => void) | undefined
    let unlistenTasks: (() => void) | undefined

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

    return () => {
      mounted = false
      unlistenState?.()
      unlistenTasks?.()
    }
  }, [])

  const t = useMemo(() => {
    const locale = resolveLocale(snapshot?.config.language ?? 'auto')
    return translations[locale]
  }, [snapshot?.config.language])

  return (
    <>
      <Titlebar alwaysOnTop={snapshot?.config.alwaysOnTop ?? false} t={t} />
      <Timer snapshot={snapshot} tasks={tasks} t={t} />
    </>
  )
}
