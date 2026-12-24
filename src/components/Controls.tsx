import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import PauseIcon from '@mui/icons-material/Pause'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import SkipNextIcon from '@mui/icons-material/SkipNext'

interface ControlsProps {
  isPaused: boolean
  onTogglePause: () => void
  onReset: () => void
  onSkip: () => void
}

export default function Controls({ isPaused, onTogglePause, onReset, onSkip }: ControlsProps) {
  return (
    <div className="my-4 flex items-center">
      <button
        type="button"
        onClick={onReset}
        title="Reset (R)"
        aria-label="Reset timer"
        className="hover:cursor-pointer opacity-50 hover:opacity-100 scale-75 transition-opacity"
      >
        <RestartAltIcon />
      </button>

      <button
        type="button"
        onClick={onTogglePause}
        title={isPaused ? 'Play (Space)' : 'Pause (Space)'}
        aria-label={isPaused ? 'Start timer' : 'Pause timer'}
        className="hover:cursor-pointer hover:opacity-50 scale-150 mx-4 transition-opacity"
      >
        {isPaused ? <PlayArrowIcon /> : <PauseIcon />}
      </button>

      <button
        type="button"
        onClick={onSkip}
        title="Skip round (S)"
        aria-label="Skip round"
        className="hover:cursor-pointer opacity-50 hover:opacity-100 scale-75 transition-opacity"
      >
        <SkipNextIcon />
      </button>
    </div>
  )
}
