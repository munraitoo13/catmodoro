import { useEffect, useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import {
  disable as disableAutostart,
  enable as enableAutostart,
  isEnabled as isAutostartEnabled
} from '@tauri-apps/plugin-autostart'
import { getConfigPath } from '../lib/tauri'
import type { AppConfig } from '../types/timer'

interface SettingsProps {
  config: AppConfig
  onSave: (config: AppConfig) => Promise<void>
  onClose: () => void
}

export default function Settings({ config, onSave, onClose }: SettingsProps) {
  const [draft, setDraft] = useState<AppConfig>(config)
  const [autostart, setAutostart] = useState(false)
  const [configPath, setConfigPath] = useState<string>('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setDraft(config)
  }, [config])

  useEffect(() => {
    isAutostartEnabled()
      .then(setAutostart)
      .catch(() => setAutostart(false))
    getConfigPath()
      .then(setConfigPath)
      .catch(() => setConfigPath(''))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      await onSave({
        ...draft,
        work: Math.max(1, draft.work),
        shortBreak: Math.max(1, draft.shortBreak),
        longBreak: Math.max(1, draft.longBreak),
        rounds: Math.max(1, draft.rounds)
      })
    } finally {
      setSaving(false)
    }
  }

  const handleAutostartToggle = async () => {
    const next = !autostart
    try {
      if (next) {
        await enableAutostart()
      } else {
        await disableAutostart()
      }
      setAutostart(next)
    } catch (err) {
      console.error('Failed to update autostart:', err)
    }
  }

  return (
    <div className="flex flex-col items-center w-screen h-screen pt-12 pb-16 px-6 overflow-y-auto">
      <h2 className="text-lg font-medium tracking-tight mb-5 text-white">Timer settings</h2>

      <div className="grid grid-cols-2 gap-3 w-full max-w-[268px] mb-5">
        <NumberStepper
          label="Work (min)"
          value={draft.work}
          accentClass="focus-within:border-red-400/60"
          onChange={(work) => setDraft({ ...draft, work })}
        />
        <NumberStepper
          label="Short break (min)"
          value={draft.shortBreak}
          accentClass="focus-within:border-green-400/60"
          onChange={(shortBreak) => setDraft({ ...draft, shortBreak })}
        />
        <NumberStepper
          label="Long break (min)"
          value={draft.longBreak}
          accentClass="focus-within:border-blue-400/60"
          onChange={(longBreak) => setDraft({ ...draft, longBreak })}
        />
        <NumberStepper
          label="Rounds"
          value={draft.rounds}
          accentClass="focus-within:border-white/30"
          onChange={(rounds) => setDraft({ ...draft, rounds })}
        />
      </div>

      <div className="flex flex-col gap-2 w-full max-w-[268px]">
        <ToggleRow
          label="Native notifications"
          checked={draft.notificationsEnabled}
          onChange={(checked) => setDraft({ ...draft, notificationsEnabled: checked })}
        />
        <ToggleRow
          label="Minimize to tray on close"
          checked={draft.minimizeToTray}
          onChange={(checked) => setDraft({ ...draft, minimizeToTray: checked })}
        />
        <ToggleRow
          label="Always on top"
          checked={draft.alwaysOnTop}
          onChange={(checked) => setDraft({ ...draft, alwaysOnTop: checked })}
        />
        <ToggleRow
          label="Launch at startup"
          checked={autostart}
          onChange={handleAutostartToggle}
        />
      </div>

      {configPath && (
        <p
          className="mt-4 text-[10px] text-neutral-500 text-center break-all max-w-[268px] select-text"
          title={configPath}
        >
          {configPath}
        </p>
      )}

      <div className="fixed bottom-0 left-0 right-0 h-14 bg-neutral-900/95 backdrop-blur-sm border-t border-white/5 px-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={onClose}
          className="h-8 min-w-[96px] px-4 rounded-lg text-xs font-medium flex items-center justify-center transition-colors cursor-pointer bg-neutral-800/70 text-neutral-300 hover:bg-neutral-800 hover:text-white"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="h-8 min-w-[96px] px-4 rounded-lg text-xs font-medium flex items-center justify-center transition-colors cursor-pointer bg-white text-neutral-900 hover:bg-neutral-200 disabled:opacity-40"
        >
          Save
        </button>
      </div>
    </div>
  )
}

interface NumberStepperProps {
  label: string
  value: number
  min?: number
  accentClass: string
  onChange: (value: number) => void
}

function NumberStepper({ label, value, min = 1, accentClass, onChange }: NumberStepperProps) {
  const [text, setText] = useState(String(value))

  useEffect(() => {
    setText(String(value))
  }, [value])

  const commit = (raw: string) => {
    const parsed = Number.parseInt(raw, 10)
    const next = Number.isNaN(parsed) || parsed < min ? min : parsed
    onChange(next)
    setText(String(next))
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs text-neutral-400">{label}</span>
      <div
        className={`flex items-center justify-between rounded-lg bg-neutral-800/80 border border-white/5 px-1.5 py-1 transition-colors ${accentClass}`}
      >
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="w-6 h-6 shrink-0 flex items-center justify-center rounded-md text-neutral-400 hover:text-white hover:bg-white/10 disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-neutral-400 transition-colors cursor-pointer text-[14px]"
        >
          <RemoveIcon fontSize="inherit" />
        </button>

        <input
          type="text"
          inputMode="numeric"
          value={text}
          aria-label={label}
          onChange={(e) => {
            const digitsOnly = e.target.value.replace(/\D/g, '')
            setText(digitsOnly)
            const parsed = Number.parseInt(digitsOnly, 10)
            if (!Number.isNaN(parsed) && parsed >= min) {
              onChange(parsed)
            }
          }}
          onBlur={() => commit(text)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') {
              e.preventDefault()
              onChange(value + 1)
            } else if (e.key === 'ArrowDown') {
              e.preventDefault()
              onChange(Math.max(min, value - 1))
            } else if (e.key === 'Enter') {
              e.currentTarget.blur()
            }
          }}
          className="w-full bg-transparent text-center text-sm font-medium tabular-nums text-white focus:outline-none"
        />

        <button
          type="button"
          onClick={() => onChange(value + 1)}
          aria-label={`Increase ${label}`}
          className="w-6 h-6 shrink-0 flex items-center justify-center rounded-md text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-[14px]"
        >
          <AddIcon fontSize="inherit" />
        </button>
      </div>
    </div>
  )
}

interface ToggleRowProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

function ToggleRow({ label, checked, onChange }: ToggleRowProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center justify-between w-full px-3 py-2 rounded-lg bg-neutral-800/70 hover:bg-neutral-800 transition-colors cursor-pointer"
    >
      <span className="text-xs text-neutral-200">{label}</span>
      <span
        className={`w-8 h-4 rounded-full p-0.5 transition-colors flex items-center ${
          checked ? 'bg-red-400 justify-end' : 'bg-neutral-600 justify-start'
        }`}
      >
        <span className="w-3 h-3 rounded-full bg-white block" />
      </span>
    </button>
  )
}
