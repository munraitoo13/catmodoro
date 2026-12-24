import { useEffect, useState } from 'react'
import KeyboardReturnIcon from '@mui/icons-material/KeyboardReturn'
import { disable as disableAutostart, enable as enableAutostart, isEnabled as isAutostartEnabled } from '@tauri-apps/plugin-autostart'
import { getConfigPath } from '../lib/tauri'
import type { AppConfig } from '../types/timer'

interface SettingsProps {
  config: AppConfig
  onSave: (config: AppConfig) => Promise<void>
  onClose: () => void
}

function parsePositiveInt(raw: string, fallback: number): number {
  const parsed = Number.parseInt(raw, 10)
  if (Number.isNaN(parsed) || parsed < 1) return fallback
  return parsed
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
      <h2 className="text-xl font-semibold mb-4">Timer settings</h2>

      <div className="grid grid-cols-2 gap-3 w-full max-w-[260px] mb-5">
        <label className="flex flex-col gap-1 text-xs opacity-80">
          <span>Work (min)</span>
          <input
            type="number"
            min={1}
            value={draft.work}
            onChange={(e) => setDraft({ ...draft, work: parsePositiveInt(e.target.value, 1) })}
            className="rounded-md bg-neutral-800 px-3 py-1.5 text-sm text-center focus:outline-none focus:ring-1 focus:ring-red-400"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs opacity-80">
          <span>Short break (min)</span>
          <input
            type="number"
            min={1}
            value={draft.shortBreak}
            onChange={(e) =>
              setDraft({ ...draft, shortBreak: parsePositiveInt(e.target.value, 1) })
            }
            className="rounded-md bg-neutral-800 px-3 py-1.5 text-sm text-center focus:outline-none focus:ring-1 focus:ring-green-400"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs opacity-80">
          <span>Long break (min)</span>
          <input
            type="number"
            min={1}
            value={draft.longBreak}
            onChange={(e) => setDraft({ ...draft, longBreak: parsePositiveInt(e.target.value, 1) })}
            className="rounded-md bg-neutral-800 px-3 py-1.5 text-sm text-center focus:outline-none focus:ring-1 focus:ring-blue-400"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs opacity-80">
          <span>Rounds</span>
          <input
            type="number"
            min={1}
            value={draft.rounds}
            onChange={(e) => setDraft({ ...draft, rounds: parsePositiveInt(e.target.value, 1) })}
            className="rounded-md bg-neutral-800 px-3 py-1.5 text-sm text-center focus:outline-none focus:ring-1 focus:ring-white/40"
          />
        </label>
      </div>

      <div className="flex flex-col gap-2.5 w-full max-w-[260px] text-sm">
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
          className="mt-4 text-[10px] opacity-40 text-center break-all max-w-[280px] select-text"
          title={configPath}
        >
          {configPath}
        </p>
      )}

      <div className="fixed bottom-0 left-0 right-0 h-14 bg-neutral-900 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={onClose}
          title="Cancel"
          aria-label="Cancel"
          className="text-xs opacity-50 hover:opacity-100 cursor-pointer transition-opacity"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          title="Save and return"
          aria-label="Save settings and return"
          className="hover:cursor-pointer hover:opacity-60 transition-opacity disabled:opacity-30 flex items-center gap-1 text-sm font-medium"
        >
          <KeyboardReturnIcon fontSize="small" />
          <span>Save</span>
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
      className="flex items-center justify-between w-full px-3 py-2 rounded-md bg-neutral-800/70 hover:bg-neutral-800 transition-colors cursor-pointer"
    >
      <span className="text-xs opacity-90">{label}</span>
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
