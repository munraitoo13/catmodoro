import { useEffect, useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import {
  disable as disableAutostart,
  enable as enableAutostart,
  isEnabled as isAutostartEnabled
} from '@tauri-apps/plugin-autostart'
import { open } from '@tauri-apps/plugin-dialog'
import type { Translations } from '../i18n/translations'
import {
  getConfigPath,
  moveConfigDir,
  openConfigFolder,
  resetDefaults,
  testNotification,
  testSound
} from '../lib/tauri'
import type { AppConfig, Language, ShortcutsConfig } from '../types/timer'

type SettingsTab = 'general' | 'advanced'
type ShortcutAction = keyof ShortcutsConfig

const MODIFIER_CODES = new Set([
  'ShiftLeft',
  'ShiftRight',
  'ControlLeft',
  'ControlRight',
  'AltLeft',
  'AltRight',
  'MetaLeft',
  'MetaRight'
])

function formatKeyCode(code: string, spaceLabel: string): string {
  if (code === 'Space') return spaceLabel
  if (code.startsWith('Key')) return code.slice(3)
  if (code.startsWith('Digit')) return code.slice(5)
  if (code.startsWith('Arrow')) return code.slice(5)
  return code
}

interface SettingsProps {
  config: AppConfig
  t: Translations
  onSave: (config: AppConfig) => Promise<void>
  onClose: () => void
}

export default function Settings({ config, t, onSave, onClose }: SettingsProps) {
  const [tab, setTab] = useState<SettingsTab>('general')
  const [draft, setDraft] = useState<AppConfig>(config)
  const [autostart, setAutostart] = useState(false)
  const [configPath, setConfigPath] = useState('')
  const [saving, setSaving] = useState(false)
  const [recordingAction, setRecordingAction] = useState<ShortcutAction | null>(null)
  const [copied, setCopied] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const shortcutLabels: { key: ShortcutAction; label: string }[] = [
    { key: 'togglePause', label: t.settings.shortcutPlayPause },
    { key: 'reset', label: t.settings.shortcutReset },
    { key: 'skip', label: t.settings.shortcutSkip },
    { key: 'mute', label: t.settings.shortcutMute }
  ]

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

  useEffect(() => {
    if (!recordingAction) return

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault()
      e.stopPropagation()

      if (e.code === 'Escape') {
        setRecordingAction(null)
        return
      }
      if (MODIFIER_CODES.has(e.code)) {
        return
      }

      setDraft((prev) => ({
        ...prev,
        shortcuts: {
          ...prev.shortcuts,
          [recordingAction]: e.code
        }
      }))
      setRecordingAction(null)
    }

    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [recordingAction])

  const showStatus = (msg: string) => {
    setStatusMessage(msg)
    window.setTimeout(() => {
      setStatusMessage((current) => (current === msg ? null : current))
    }, 2200)
  }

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

  const handleCopyPath = async () => {
    if (!configPath) return
    try {
      await navigator.clipboard.writeText(configPath)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      showStatus(t.settings.statusCopyFailed)
    }
  }

  const handleChangeFolder = async () => {
    try {
      const selected = await open({ directory: true, multiple: false })
      if (typeof selected === 'string' && selected.length > 0) {
        const nextPath = await moveConfigDir(selected)
        setConfigPath(nextPath)
        showStatus(t.settings.statusConfigMoved)
      }
    } catch (err) {
      console.error('Failed to move config folder:', err)
      showStatus(t.settings.statusConfigMoveFailed)
    }
  }

  const handleResetDefaults = async () => {
    if (!confirmReset) {
      setConfirmReset(true)
      window.setTimeout(() => setConfirmReset(false), 3000)
      return
    }
    try {
      const next = await resetDefaults()
      setDraft(next.config)
      setConfirmReset(false)
      showStatus(t.settings.statusDefaultsRestored)
    } catch (err) {
      console.error('Failed to reset defaults:', err)
      showStatus(t.settings.statusResetFailed)
    }
  }

  const languageOptions: { value: Language; label: string }[] = [
    { value: 'auto', label: t.settings.langAuto },
    { value: 'en', label: 'EN' },
    { value: 'pt-BR', label: 'PT' }
  ]

  return (
    <div className="view-enter flex flex-col w-screen h-screen pt-10 overflow-hidden">
      <div className="shrink-0 flex flex-col items-center px-5 pb-3">
        <div className="w-full max-w-[280px] flex flex-col items-center">
          <h2 className="text-base font-medium tracking-tight mb-3 text-white">{t.settings.title}</h2>

          <div className="relative grid grid-cols-2 w-full bg-neutral-800/70 p-0.5 rounded-lg border border-white/5">
            <span
              aria-hidden="true"
              className={`absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-md bg-neutral-700/90 transition-[transform] duration-[200ms] ease-[cubic-bezier(0.77,0,0.175,1)] ${
                tab === 'advanced' ? 'translate-x-full' : 'translate-x-0'
              }`}
            />
            <TabButton active={tab === 'general'} onClick={() => setTab('general')}>
              {t.settings.generalTab}
            </TabButton>
            <TabButton active={tab === 'advanced'} onClick={() => setTab('advanced')}>
              {t.settings.advancedTab}
            </TabButton>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-4 flex flex-col items-center">

      {tab === 'general' ? (
        <div className="w-full max-w-[280px] flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <NumberStepper
              label={t.settings.workMin}
              value={draft.work}
              accentClass="focus-within:border-red-400/60"
              onChange={(work) => setDraft({ ...draft, work })}
            />
            <NumberStepper
              label={t.settings.shortBreakMin}
              value={draft.shortBreak}
              accentClass="focus-within:border-green-400/60"
              onChange={(shortBreak) => setDraft({ ...draft, shortBreak })}
            />
            <NumberStepper
              label={t.settings.longBreakMin}
              value={draft.longBreak}
              accentClass="focus-within:border-blue-400/60"
              onChange={(longBreak) => setDraft({ ...draft, longBreak })}
            />
            <NumberStepper
              label={t.settings.rounds}
              value={draft.rounds}
              accentClass="focus-within:border-white/30"
              onChange={(rounds) => setDraft({ ...draft, rounds })}
            />
          </div>

          <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-neutral-800/70">
            <span className="text-xs text-neutral-200">{t.settings.language}</span>
            <div className="flex items-center gap-0.5 bg-neutral-900/70 p-0.5 rounded-md border border-white/5">
              {languageOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDraft({ ...draft, language: opt.value })}
                  className={`pressable h-6 px-2 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                    draft.language === opt.value
                      ? 'bg-neutral-700 text-white'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <ToggleRow
              label={t.settings.notifications}
              checked={draft.notificationsEnabled}
              onChange={(checked) => setDraft({ ...draft, notificationsEnabled: checked })}
            />
            <ToggleRow
              label={t.settings.closeToTray}
              checked={draft.minimizeToTray}
              onChange={(checked) => setDraft({ ...draft, minimizeToTray: checked })}
            />
            <ToggleRow
              label={t.settings.alwaysOnTop}
              checked={draft.alwaysOnTop}
              onChange={(checked) => setDraft({ ...draft, alwaysOnTop: checked })}
            />
            <ToggleRow
              label={t.settings.startOnLogin}
              checked={autostart}
              onChange={handleAutostartToggle}
            />
            <ToggleRow
              label={t.settings.autoStartBreaks}
              checked={draft.autoStartBreaks}
              onChange={(checked) => setDraft({ ...draft, autoStartBreaks: checked })}
            />
            <ToggleRow
              label={t.settings.autoStartWork}
              checked={draft.autoStartWork}
              onChange={(checked) => setDraft({ ...draft, autoStartWork: checked })}
            />
          </div>
        </div>
      ) : (
        <div className="w-full max-w-[280px] flex flex-col gap-4 pb-2">
          <section className="flex flex-col gap-1.5">
            <SectionTitle>{t.settings.shortcutsSection}</SectionTitle>
            <ToggleRow
              label={t.settings.shortcutsToggle}
              checked={draft.shortcutsEnabled}
              onChange={(checked) => setDraft({ ...draft, shortcutsEnabled: checked })}
            />
            {draft.shortcutsEnabled && (
              <div className="flex flex-col gap-1.5 mt-0.5">
                {shortcutLabels.map(({ key, label }) => {
                  const isRecording = recordingAction === key
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between w-full px-3 py-1.5 rounded-lg bg-neutral-800/60 border border-white/5"
                    >
                      <span className="text-xs text-neutral-300">{label}</span>
                      <button
                        type="button"
                        onClick={() => setRecordingAction(isRecording ? null : key)}
                        className={`min-w-[68px] h-6 px-2 rounded-md text-[11px] font-medium tabular-nums transition-colors cursor-pointer border ${
                          isRecording
                            ? 'bg-red-400/20 border-red-400/60 text-red-300'
                            : 'bg-neutral-900/80 border-white/10 text-neutral-200 hover:bg-neutral-700/80'
                        }`}
                      >
                        {isRecording
                          ? t.settings.pressKey
                          : formatKeyCode(draft.shortcuts[key], t.settings.spaceKey)}
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          <section className="flex flex-col gap-1.5">
            <SectionTitle>{t.settings.diagnosticsSection}</SectionTitle>
            <div className="grid grid-cols-2 gap-2">
              <ActionButton
                onClick={() => {
                  testSound(draft.volume > 0 ? draft.volume : 0.5).catch(console.error)
                }}
              >
                {t.settings.testSound}
              </ActionButton>
              <ActionButton
                onClick={() => {
                  testNotification()
                    .then(() => showStatus(t.settings.statusNotificationSent))
                    .catch(() => showStatus(t.settings.statusNotificationFailed))
                }}
              >
                {t.settings.testNotification}
              </ActionButton>
            </div>
          </section>

          <section className="flex flex-col gap-1.5">
            <SectionTitle>{t.settings.configFileSection}</SectionTitle>
            <div
              className="rounded-lg bg-neutral-800/60 border border-white/5 px-2.5 py-2 text-[10px] text-neutral-400 break-all select-text leading-relaxed"
              title={configPath}
            >
              {configPath || t.loading}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <ActionButton
                onClick={() => {
                  openConfigFolder().catch(() => showStatus(t.settings.statusOpenFailed))
                }}
              >
                {t.settings.open}
              </ActionButton>
              <ActionButton onClick={handleCopyPath}>
                {copied ? t.settings.copied : t.settings.copy}
              </ActionButton>
              <ActionButton onClick={handleChangeFolder}>{t.settings.move}</ActionButton>
            </div>
          </section>

          <section className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={handleResetDefaults}
              className={`pressable w-full h-8 rounded-lg text-xs font-medium cursor-pointer border ${
                confirmReset
                  ? 'bg-red-500/20 border-red-400/50 text-red-300 hover:bg-red-500/30'
                  : 'bg-neutral-800/60 border-white/5 text-neutral-300 hover:bg-neutral-800 hover:text-white'
              }`}
            >
              {confirmReset ? t.settings.confirmReset : t.settings.resetDefaults}
            </button>
          </section>

          {statusMessage && (
            <p className="text-[11px] text-neutral-400 text-center">{statusMessage}</p>
          )}
        </div>
      )}
      </div>

      <div className="shrink-0 h-14 bg-neutral-900 border-t border-white/5 px-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={onClose}
          className="pressable h-8 min-w-[96px] px-4 rounded-lg text-xs font-medium flex items-center justify-center cursor-pointer bg-neutral-800/70 text-neutral-300 hover:bg-neutral-800 hover:text-white"
        >
          {t.settings.cancel}
        </button>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="pressable h-8 min-w-[96px] px-4 rounded-lg text-xs font-medium flex items-center justify-center cursor-pointer bg-white text-neutral-900 hover:bg-neutral-200 disabled:opacity-40"
        >
          {t.settings.save}
        </button>
      </div>
    </div>
  )
}

function SectionTitle({ children }: { children: string }) {
  return <span className="text-[11px] font-medium text-neutral-500 px-0.5">{children}</span>
}

function TabButton({
  active,
  onClick,
  children
}: {
  active: boolean
  onClick: () => void
  children: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative z-10 h-7 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer ${
        active ? 'text-white' : 'text-neutral-400 hover:text-neutral-200'
      }`}
    >
      {children}
    </button>
  )
}

function ActionButton({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="pressable h-7 px-2 rounded-lg text-[11px] font-medium bg-neutral-800/70 border border-white/5 text-neutral-300 hover:bg-neutral-800 hover:text-white cursor-pointer"
    >
      {children}
    </button>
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
        className={`flex items-center justify-between rounded-lg bg-neutral-800/80 border border-white/5 p-1 transition-colors ${accentClass}`}
      >
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="pressable w-6 h-6 shrink-0 flex items-center justify-center rounded-md text-neutral-400 hover:text-white hover:bg-white/10 disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-neutral-400 cursor-pointer text-[14px]"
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
          className="pressable w-6 h-6 shrink-0 flex items-center justify-center rounded-md text-neutral-400 hover:text-white hover:bg-white/10 cursor-pointer text-[14px]"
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
      className="flex items-center justify-between w-full px-3 py-2 rounded-lg bg-neutral-800/70 hover:bg-neutral-800 transition-colors duration-150 cursor-pointer"
    >
      <span className="text-xs text-neutral-200">{label}</span>
      <span
        className={`relative w-8 h-4 rounded-full p-0.5 transition-[background-color] duration-[180ms] ease-out flex items-center ${
          checked ? 'bg-red-400' : 'bg-neutral-600'
        }`}
      >
        <span
          className={`w-3 h-3 rounded-full bg-white block transition-[transform] duration-[180ms] ease-[cubic-bezier(0.77,0,0.175,1)] ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  )
}
