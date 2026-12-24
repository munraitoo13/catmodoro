import { useEffect, useRef, useState } from 'react'

import { CircularProgressbarWithChildren, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'

import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted'
import SettingsIcon from '@mui/icons-material/Settings'
import VolumeUpIcon from '@mui/icons-material/VolumeUp'
import VolumeOffIcon from '@mui/icons-material/VolumeOff'

import Settings from './Settings'
import Controls from './Controls'
import Tasks from './Tasks'
import { CatCompanion, CatRingEars, CatRoundTracker } from './CatElements'
import type { Translations } from '../i18n/translations'
import { resetTimer, skipRound, togglePause, updateConfig } from '../lib/tauri'
import type { AppConfig, TasksSnapshot, TimerSnapshot, TimerType } from '../types/timer'

type ActiveView = 'timer' | 'settings' | 'tasks'

interface TimerProps {
  snapshot: TimerSnapshot | null
  tasks: TasksSnapshot
  t: Translations
}

function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

function getTimerColor(timerType: TimerType): string {
  switch (timerType) {
    case 'work':
      return '#f87171'
    case 'shortBreak':
      return '#4ade80'
    case 'longBreak':
      return '#60a5fa'
  }
}

export default function Timer({ snapshot, tasks, t }: TimerProps) {
  const [view, setView] = useState<ActiveView>('timer')
  const [resetSeq, setResetSeq] = useState(0)
  const [skipSeq, setSkipSeq] = useState(0)
  const [isDraggingVolume, setIsDraggingVolume] = useState(false)
  const [isVolumeHovered, setIsVolumeHovered] = useState(false)
  const [dragPercent, setDragPercent] = useState<number | null>(null)
  const lastVolumeRef = useRef<number>(0.5)

  const volume = snapshot?.config.volume ?? 0.5
  const volumePercent = dragPercent ?? Math.round(volume * 100)
  const isVolumeOpen = isVolumeHovered || isDraggingVolume

  useEffect(() => {
    if (!isDraggingVolume) return
    const stopDragging = () => {
      setIsDraggingVolume(false)
      setDragPercent(null)
    }
    window.addEventListener('pointerup', stopDragging)
    window.addEventListener('pointercancel', stopDragging)
    return () => {
      window.removeEventListener('pointerup', stopDragging)
      window.removeEventListener('pointercancel', stopDragging)
    }
  }, [isDraggingVolume])

  useEffect(() => {
    if (volume > 0) {
      lastVolumeRef.current = volume
    }
  }, [volume])

  const handleReset = () => {
    setResetSeq((n) => n + 1)
    resetTimer().catch(console.error)
  }

  const handleSkip = () => {
    setSkipSeq((n) => n + 1)
    skipRound().catch(console.error)
  }

  const handleSaveConfig = async (nextConfig: AppConfig) => {
    await updateConfig(nextConfig)
    setView('timer')
  }

  const handleVolumeChange = (nextPercent: number) => {
    if (!snapshot) return
    const clampedPercent = Math.min(100, Math.max(0, Math.round(nextPercent)))
    if (isDraggingVolume) {
      setDragPercent(clampedPercent)
    }
    updateConfig({ ...snapshot.config, volume: clampedPercent / 100 }).catch(console.error)
  }

  const handleMuteToggle = () => {
    if (!snapshot) return
    const nextPercent =
      volumePercent === 0 ? Math.round((lastVolumeRef.current || 0.5) * 100) : 0
    handleVolumeChange(nextPercent)
  }

  useEffect(() => {
    if (view !== 'timer' || !snapshot || !snapshot.config.shortcutsEnabled) return

    const { shortcuts } = snapshot.config

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return
      }

      if (e.code === shortcuts.togglePause) {
        e.preventDefault()
        togglePause().catch(console.error)
      } else if (e.code === shortcuts.reset) {
        e.preventDefault()
        setResetSeq((n) => n + 1)
        resetTimer().catch(console.error)
      } else if (e.code === shortcuts.skip) {
        e.preventDefault()
        setSkipSeq((n) => n + 1)
        skipRound().catch(console.error)
      } else if (e.code === shortcuts.mute) {
        e.preventDefault()
        const nextVolume = snapshot.config.volume === 0 ? lastVolumeRef.current || 0.5 : 0
        updateConfig({ ...snapshot.config, volume: nextVolume }).catch(console.error)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [view, snapshot])

  if (!snapshot) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-sm opacity-60">
        {t.loading}
      </div>
    )
  }

  if (view === 'settings') {
    return (
      <Settings
        config={snapshot.config}
        t={t}
        onSave={handleSaveConfig}
        onClose={() => setView('timer')}
      />
    )
  }

  if (view === 'tasks') {
    return <Tasks tasks={tasks} t={t} onClose={() => setView('timer')} />
  }

  const activeTask =
    tasks.items.find((item) => item.id === tasks.activeTaskId && !item.completed) ??
    tasks.items.find((item) => !item.completed) ??
    null

  const phaseColor = getTimerColor(snapshot.timerType)

  return (
    <div className="view-enter flex flex-col items-center justify-center h-screen w-screen">
      <div className="relative w-44 h-44 mt-2">
        <CatRingEars color={phaseColor} />
        <div className="relative z-10 w-full h-full">
          <CircularProgressbarWithChildren
            value={snapshot.remainingSeconds}
            maxValue={Math.max(1, snapshot.totalSeconds)}
            strokeWidth={8}
            styles={buildStyles({
              textSize: '1rem',
              pathColor: phaseColor,
              trailColor: '#262626',
              textColor: 'white'
            })}
          >
            <CatCompanion
              timerType={snapshot.timerType}
              isPaused={snapshot.isPaused}
              color={phaseColor}
            />
            <div className="font-bold text-3xl tabular-nums leading-tight">
              {formatSeconds(snapshot.remainingSeconds)}
            </div>
            <div className="text-xs opacity-80">{t.phases[snapshot.timerType]}</div>
          </CircularProgressbarWithChildren>
        </div>
      </div>

      <Controls
        isPaused={snapshot.isPaused}
        resetSeq={resetSeq}
        skipSeq={skipSeq}
        t={t}
        onTogglePause={() => {
          togglePause().catch(console.error)
        }}
        onReset={handleReset}
        onSkip={handleSkip}
      />

      <CatRoundTracker
        currentRound={snapshot.currentRound}
        totalRounds={snapshot.config.rounds}
        color={phaseColor}
        title={t.roundOf(snapshot.currentRound, snapshot.config.rounds)}
      />

      <button
        type="button"
        onClick={() => setView('tasks')}
        title={t.tasks.title}
        className="pressable mt-3.5 max-w-[220px] h-7 px-3 rounded-full bg-neutral-800/70 hover:bg-neutral-800 border border-white/5 flex items-center gap-2 cursor-pointer"
      >
        {activeTask ? (
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
            <span className="text-[11px] text-neutral-200 truncate">{activeTask.title}</span>
            <span className="text-[10px] tabular-nums text-neutral-400 shrink-0">
              {activeTask.completedPomodoros}/{activeTask.estimatedPomodoros}
            </span>
          </>
        ) : (
          <>
            <FormatListBulletedIcon className="!w-3.5 !h-3.5 text-neutral-400" />
            <span className="text-[11px] text-neutral-300">{t.tasks.title}</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => setView('settings')}
        title={t.controls.settings}
        aria-label={t.controls.settings}
        className="settings-gear-btn pressable hover:cursor-pointer hover:opacity-75 m-5 fixed bottom-0 right-0 flex items-center justify-center"
      >
        <SettingsIcon />
      </button>

      <div
        onMouseLeave={() => setIsVolumeHovered(false)}
        className={`flex items-center fixed bottom-0 m-5 left-0 ${
          isVolumeOpen ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
        }`}
      >
        <button
          type="button"
          onClick={handleMuteToggle}
          onMouseEnter={() => setIsVolumeHovered(true)}
          title={volumePercent === 0 ? t.controls.unmute : t.controls.mute}
          aria-label={volumePercent === 0 ? t.controls.unmute : t.controls.mute}
          className="pressable pointer-events-auto flex items-center cursor-pointer hover:opacity-75"
        >
          {volumePercent === 0 ? <VolumeOffIcon className="opacity-50" /> : <VolumeUpIcon />}
        </button>

        <div
          className={`relative pl-2.5 cursor-pointer flex items-center origin-left transition-[opacity,transform,translate,scale] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
            isVolumeOpen
              ? 'opacity-100 translate-x-0 scale-100 pointer-events-auto'
              : 'opacity-0 -translate-x-2 scale-95 pointer-events-none'
          }`}
        >
          <div className="relative flex items-center">
            <div
              aria-hidden="true"
              style={{ left: `calc(${volumePercent}% + ${6 - volumePercent * 0.12}px)` }}
              className="pointer-events-none absolute -top-7 -translate-x-1/2"
            >
              <div
                className={`origin-bottom px-1.5 py-0.5 rounded-md bg-neutral-800 border border-white/10 text-[10px] font-medium tabular-nums text-white shadow-sm transition-[opacity,transform,translate,scale] duration-[150ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
                  isDraggingVolume
                    ? 'opacity-100 translate-y-0 scale-100'
                    : 'opacity-0 translate-y-1 scale-95'
                }`}
              >
                {volumePercent}%
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={volumePercent}
              data-muted={volumePercent === 0}
              onPointerDown={() => {
                setIsDraggingVolume(true)
                setDragPercent(volumePercent)
              }}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              aria-label={t.controls.volume}
              style={{
                background: `linear-gradient(to right, ${volumePercent === 0 ? '#525252' : '#ffffff'} 0%, ${volumePercent === 0 ? '#525252' : '#ffffff'} ${volumePercent}%, #262626 ${volumePercent}%, #262626 100%)`
              }}
              className="volume-slider w-28 cursor-pointer rounded-full appearance-none h-1.5 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
