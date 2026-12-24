import { useEffect, useRef } from 'react'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import PauseIcon from '@mui/icons-material/Pause'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import SkipNextIcon from '@mui/icons-material/SkipNext'
import type { Translations } from '../i18n/translations'

interface ControlsProps {
  isPaused: boolean
  resetSeq: number
  skipSeq: number
  t: Translations
  onTogglePause: () => void
  onReset: () => void
  onSkip: () => void
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export default function Controls({
  isPaused,
  resetSeq,
  skipSeq,
  t,
  onTogglePause,
  onReset,
  onSkip
}: ControlsProps) {
  const resetIconRef = useRef<HTMLSpanElement | null>(null)
  const skipIconRef = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    if (resetSeq === 0 || prefersReducedMotion()) return
    resetIconRef.current?.animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-360deg)' }],
      { duration: 360, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
    )
  }, [resetSeq])

  useEffect(() => {
    if (skipSeq === 0 || prefersReducedMotion()) return
    skipIconRef.current?.animate(
      [
        { transform: 'translateX(0) scale(1)' },
        { transform: 'translateX(3px) scale(1.12)', offset: 0.45 },
        { transform: 'translateX(0) scale(1)' }
      ],
      { duration: 200, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }
    )
  }, [skipSeq])

  return (
    <div className="my-4 flex items-center">
      <button
        type="button"
        onClick={onReset}
        title={t.controls.reset}
        aria-label={t.controls.reset}
        className="pressable hover:cursor-pointer opacity-50 hover:opacity-100 scale-75 flex items-center justify-center"
      >
        <span ref={resetIconRef} className="inline-flex items-center justify-center">
          <RestartAltIcon />
        </span>
      </button>

      <button
        type="button"
        onClick={onTogglePause}
        title={isPaused ? t.controls.play : t.controls.pause}
        aria-label={isPaused ? t.controls.play : t.controls.pause}
        className="pressable hover:cursor-pointer hover:opacity-75 scale-150 mx-4 relative w-6 h-6 flex items-center justify-center"
      >
        <PlayArrowIcon
          className={`!absolute transition-[opacity,transform,scale] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
            isPaused ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'
          }`}
        />
        <PauseIcon
          className={`!absolute transition-[opacity,transform,scale] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
            !isPaused ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'
          }`}
        />
      </button>

      <button
        type="button"
        onClick={onSkip}
        title={t.controls.skip}
        aria-label={t.controls.skip}
        className="pressable hover:cursor-pointer opacity-50 hover:opacity-100 scale-75 flex items-center justify-center"
      >
        <span ref={skipIconRef} className="inline-flex items-center justify-center">
          <SkipNextIcon />
        </span>
      </button>
    </div>
  )
}
