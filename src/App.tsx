import { useEffect, useState } from 'react'
import Titlebar from './components/Titlebar'
import Timer from './components/Timer'
import { getState, onTimerPhaseChanged, onTimerState } from './lib/tauri'
import type { TimerSnapshot, TimerType } from './types/timer'

export default function App() {
  const [snapshot, setSnapshot] = useState<TimerSnapshot | null>(null)
  const [lastPhaseEvent, setLastPhaseEvent] = useState<{ phase: TimerType; seq: number } | null>(
    null
  )

  useEffect(() => {
    let mounted = true
    let unlistenState: (() => void) | undefined
    let unlistenPhase: (() => void) | undefined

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

    onTimerPhaseChanged((phase) => {
      if (mounted) {
        setLastPhaseEvent((prev) => ({ phase, seq: (prev?.seq ?? 0) + 1 }))
      }
    }).then((fn) => {
      unlistenPhase = fn
    })

    return () => {
      mounted = false
      unlistenState?.()
      unlistenPhase?.()
    }
  }, [])

  return (
    <>
      <Titlebar alwaysOnTop={snapshot?.config.alwaysOnTop ?? false} />
      <Timer snapshot={snapshot} lastPhaseEvent={lastPhaseEvent} />
    </>
  )
}
