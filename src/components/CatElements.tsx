import type { TimerType } from '../types/timer'

export function CatRingEars({ color }: { color: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 176 44"
      fill="none"
      className="pointer-events-none absolute -top-3.5 left-0 w-full h-11 z-0"
    >
      <path
        d="M28 40 L20 12 C19 8 24 6 27 9 L50 26"
        fill="#262626"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-[stroke] duration-300 ease-out"
      />
      <path
        d="M148 40 L156 12 C157 8 152 6 149 9 L126 26"
        fill="#262626"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-[stroke] duration-300 ease-out"
      />
    </svg>
  )
}

export function CatCompanion({
  timerType,
  isPaused,
  color
}: {
  timerType: TimerType
  isPaused: boolean
  color: string
}) {
  const isSleeping = timerType === 'longBreak'
  const isHappy = timerType === 'shortBreak' && !isPaused
  const isResting = isPaused && !isSleeping

  return (
    <div className="relative flex items-center justify-center mb-1" aria-hidden="true">
      <svg viewBox="0 0 44 22" fill="none" className="w-10 h-5">
        {isSleeping ? (
          <>
            <path
              d="M11 10 C12.5 13 15.5 13 17 10"
              stroke={color}
              strokeWidth="1.8"
              strokeLinecap="round"
              className="transition-[stroke] duration-300"
            />
            <path
              d="M27 10 C28.5 13 31.5 13 33 10"
              stroke={color}
              strokeWidth="1.8"
              strokeLinecap="round"
              className="transition-[stroke] duration-300"
            />
          </>
        ) : isHappy ? (
          <>
            <path
              d="M11 11.5 C12.5 8 15.5 8 17 11.5"
              stroke={color}
              strokeWidth="1.8"
              strokeLinecap="round"
              className="transition-[stroke] duration-300"
            />
            <path
              d="M27 11.5 C28.5 8 31.5 8 33 11.5"
              stroke={color}
              strokeWidth="1.8"
              strokeLinecap="round"
              className="transition-[stroke] duration-300"
            />
            <circle cx="9.5" cy="14.5" r="1.4" fill={color} fillOpacity="0.45" />
            <circle cx="34.5" cy="14.5" r="1.4" fill={color} fillOpacity="0.45" />
          </>
        ) : isResting ? (
          <>
            <line
              x1="11.5"
              y1="10.5"
              x2="16.5"
              y2="10.5"
              stroke="#a3a3a3"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <line
              x1="27.5"
              y1="10.5"
              x2="32.5"
              y2="10.5"
              stroke="#a3a3a3"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="14" cy="10" r="2" fill={color} className="transition-[fill] duration-300" />
            <circle cx="30" cy="10" r="2" fill={color} className="transition-[fill] duration-300" />
          </>
        )}

        {/* Tiny cat nose/mouth (w) */}
        <path
          d="M19 14.5 C19.8 16.2 21.4 16.2 22 14.5 C22.6 16.2 24.2 16.2 25 14.5"
          stroke={isResting ? '#a3a3a3' : '#e5e5e5'}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {isSleeping && (
        <span
          className="cat-zzz absolute -top-2 right-0 text-[9px] font-medium select-none"
          style={{ color }}
        >
          z
        </span>
      )}
    </div>
  )
}

function MiniCatIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 18" fill="currentColor" className={className} aria-hidden="true">
      <path d="M3.2 7.5 L2.5 2.4 C2.4 1.6 3.3 1.2 3.9 1.7 L7.2 4.3 C8.1 4.1 9 4 10 4 C11 4 11.9 4.1 12.8 4.3 L16.1 1.7 C16.7 1.2 17.6 1.6 17.5 2.4 L16.8 7.5 C17.5 8.6 18 9.9 18 11.2 C18 14.8 14.4 17 10 17 C5.6 17 2 14.8 2 11.2 C2 9.9 2.5 8.6 3.2 7.5 Z" />
    </svg>
  )
}

export function CatRoundTracker({
  currentRound,
  totalRounds,
  color,
  title
}: {
  currentRound: number
  totalRounds: number
  color: string
  title: string
}) {
  if (totalRounds > 8) {
    return (
      <div className="flex items-center gap-1.5 text-sm text-neutral-400" title={title}>
        <span style={{ color }}>
          <MiniCatIcon className="w-3.5 h-3.5" />
        </span>
        <span className="tabular-nums text-xs">
          {currentRound} / {totalRounds}
        </span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1.5" title={title} aria-label={title}>
      {Array.from({ length: totalRounds }, (_, index) => {
        const round = index + 1
        const isDone = round < currentRound
        const isCurrent = round === currentRound
        return (
          <span
            key={round}
            style={{
              color: isDone ? color : isCurrent ? color : '#404040',
              opacity: isDone ? 1 : isCurrent ? 0.55 : 0.7
            }}
            className={`inline-flex transition-[color,opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
              isCurrent ? 'scale-110' : 'scale-100'
            }`}
          >
            <MiniCatIcon className="w-3.5 h-3.5" />
          </span>
        )
      })}
    </div>
  )
}

export function PawIcon({ className = 'w-3 h-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="7" cy="9" r="2.2" />
      <circle cx="11.5" cy="6.2" r="2.2" />
      <circle cx="16.2" cy="7.8" r="2.1" />
      <circle cx="18.6" cy="12" r="1.9" />
      <path d="M12.2 11.4 C9 11.4 6.5 14 6.5 16.8 C6.5 18.8 8 20.2 10 20.2 C11.1 20.2 11.8 19.6 12.6 19.6 C13.4 19.6 14.1 20.2 15.2 20.2 C17 20.2 18.2 18.9 18.2 17 C18.2 14.1 15.4 11.4 12.2 11.4 Z" />
    </svg>
  )
}
