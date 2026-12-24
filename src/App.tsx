import { useEffect, useState } from 'react'
import Titlebar from './components/Titlebar'
import Timer from './components/Timer'
import { getState, onTimerState } from './lib/tauri'
import type { TimerSnapshot } from './types/timer'

export default function App() {
  const [snapshot, setSnapshot] = useState<TimerSnapshot | null>(null)

  useEffect(() => {
    let mounted = true
    let unlistenState: (() => void) | undefined

    getState()
      .then((initial) => {
        if (mounted) setSnapshot(initial)
      })
      .catch(console.error)

    onTimerState((next) => {
      if (mounted) setSnapshot(next)
    }).then((fn) => {
      unlistenState = fn
    })

    return () => {
      mounted = false
      unlistenState?.()
    }
  }, [])

  return (
    <>
      <Titlebar alwaysOnTop={snapshot?.config.alwaysOnTop ?? false} />
      <Timer snapshot={snapshot} />
    </>
  )
}
