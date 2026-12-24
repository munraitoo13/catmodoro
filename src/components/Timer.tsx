import { useEffect, useMemo, useRef, useState } from 'react'

import { CircularProgressbarWithChildren, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'

import SettingsIcon from '@mui/icons-material/Settings'
import VolumeUpIcon from '@mui/icons-material/VolumeUp'
import VolumeOffIcon from '@mui/icons-material/VolumeOff'

import workMeow from '../assets/sounds/workMeow.mp3'
import shortBreakMeow from '../assets/sounds/shortBreakMeow.mp3'
import longBreakMeow from '../assets/sounds/longBreakMeow.mp3'

import Settings from './Settings'
import Controls from './Controls'
import { resetTimer, skipRound, togglePause, updateConfig } from '../lib/tauri'
import type { AppConfig, TimerSnapshot, TimerType } from '../types/timer'

interface TimerProps {
  snapshot: TimerSnapshot | null
  lastPhaseEvent: { phase: TimerType; seq: number } | null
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

function getTimerDescription(timerType: TimerType): string {
  switch (timerType) {
    case 'work':
      return 'Focus'
    case 'shortBreak':
      return 'Short Break'
    case 'longBreak':
      return 'Long Break'
  }
}

export default function Timer({ snapshot, lastPhaseEvent }: TimerProps) {
  const [isSettings, setIsSettings] = useState(false)
  const lastVolumeRef = useRef<number>(0.5)
  const lastPlayedSeqRef = useRef<number>(0)

  const audios = useMemo(
    () => ({
      work: new Audio(workMeow),
      shortBreak: new Audio(shortBreakMeow),
      longBreak: new Audio(longBreakMeow)
    }),
    []
  )

  const volume = snapshot?.config.volume ?? 0.5

  useEffect(() => {
    Object.values(audios).forEach((audio) => {
      audio.volume = Math.min(1, Math.max(0, volume))
    })
    if (volume > 0) {
      lastVolumeRef.current = volume
    }
  }, [audios, volume])

  useEffect(() => {
    if (!lastPhaseEvent || lastPhaseEvent.seq === lastPlayedSeqRef.current) return
    lastPlayedSeqRef.current = lastPhaseEvent.seq
    const sound = audios[lastPhaseEvent.phase]
    sound.currentTime = 0
    sound.play().catch(() => {
      // Ignore autoplay rejections when audio device is unavailable
    })
  }, [audios, lastPhaseEvent])

  const handleSaveConfig = async (nextConfig: AppConfig) => {
    await updateConfig(nextConfig)
    setIsSettings(false)
  }

  const handleVolumeChange = (nextVolume: number) => {
    if (!snapshot) return
    const clamped = Math.min(1, Math.max(0, nextVolume))
    updateConfig({ ...snapshot.config, volume: clamped }).catch(console.error)
  }

  const handleMuteToggle = () => {
    if (!snapshot) return
    const nextVolume = snapshot.config.volume === 0 ? lastVolumeRef.current || 0.5 : 0
    handleVolumeChange(nextVolume)
  }

  useEffect(() => {
    if (isSettings || !snapshot) return

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return
      }

      if (e.code === 'Space') {
        e.preventDefault()
        togglePause().catch(console.error)
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault()
        resetTimer().catch(console.error)
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault()
        skipRound().catch(console.error)
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault()
        const nextVolume = snapshot.config.volume === 0 ? lastVolumeRef.current || 0.5 : 0
        updateConfig({ ...snapshot.config, volume: nextVolume }).catch(console.error)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isSettings, snapshot])

  if (!snapshot) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-sm opacity-60">
        Loading...
      </div>
    )
  }

  if (isSettings) {
    return (
      <Settings
        config={snapshot.config}
        onSave={handleSaveConfig}
        onClose={() => setIsSettings(false)}
      />
    )
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen w-screen">
      <div className="w-44 h-44">
        <CircularProgressbarWithChildren
          value={snapshot.remainingSeconds}
          maxValue={Math.max(1, snapshot.totalSeconds)}
          strokeWidth={8}
          styles={buildStyles({
            textSize: '1rem',
            pathColor: getTimerColor(snapshot.timerType),
            trailColor: '#262626',
            textColor: 'white'
          })}
        >
          <div className="font-bold text-3xl tabular-nums">
            {formatSeconds(snapshot.remainingSeconds)}
          </div>
          <div className="text-sm">{getTimerDescription(snapshot.timerType)}</div>
        </CircularProgressbarWithChildren>
      </div>

      <Controls
        isPaused={snapshot.isPaused}
        onTogglePause={() => {
          togglePause().catch(console.error)
        }}
        onReset={() => {
          resetTimer().catch(console.error)
        }}
        onSkip={() => {
          skipRound().catch(console.error)
        }}
      />

      <div className="opacity-50 text-sm">
        {snapshot.currentRound} of {snapshot.config.rounds}
      </div>

      <button
        type="button"
        onClick={() => setIsSettings(true)}
        title="Settings"
        aria-label="Open settings"
        className="hover:cursor-pointer hover:opacity-50 m-5 fixed bottom-0 right-0 transition-opacity"
      >
        <SettingsIcon />
      </button>

      <div className="flex items-center fixed bottom-0 m-5 left-0 gap-2">
        <button
          type="button"
          onClick={handleMuteToggle}
          title="Mute / Unmute (M)"
          aria-label={volume === 0 ? 'Unmute' : 'Mute'}
          className="flex items-center cursor-pointer hover:opacity-75 transition-opacity"
        >
          {volume === 0 ? <VolumeOffIcon className="opacity-50" /> : <VolumeUpIcon />}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
          aria-label="Volume"
          className={
            volume === 0
              ? 'w-20 cursor-pointer rounded-lg appearance-none bg-neutral-800 accent-neutral-700 h-1.5'
              : 'w-20 cursor-pointer rounded-lg appearance-none bg-neutral-800 accent-white h-1.5'
          }
        />
      </div>
    </div>
  )
}
