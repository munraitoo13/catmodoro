import { useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import CheckIcon from '@mui/icons-material/Check'
import CloseIcon from '@mui/icons-material/Close'
import RemoveIcon from '@mui/icons-material/Remove'
import type { Translations } from '../i18n/translations'
import {
  addTask,
  clearCompletedTasks,
  deleteTask,
  setActiveTask,
  toggleTask,
  updateTaskEstimate
} from '../lib/tauri'
import type { TaskItem, TasksSnapshot } from '../types/timer'

type TaskFilter = 'all' | 'pending' | 'completed'

interface TasksProps {
  tasks: TasksSnapshot
  t: Translations
  onClose: () => void
}

export default function Tasks({ tasks, t, onClose }: TasksProps) {
  const [title, setTitle] = useState('')
  const [estimate, setEstimate] = useState(1)
  const [filter, setFilter] = useState<TaskFilter>('all')

  const pending = tasks.items.filter((item) => !item.completed)
  const completed = tasks.items.filter((item) => item.completed)

  const filterOptions: { value: TaskFilter; label: string; count: number }[] = [
    { value: 'all', label: t.tasks.filterAll, count: tasks.items.length },
    { value: 'pending', label: t.tasks.filterPending, count: pending.length },
    { value: 'completed', label: t.tasks.filterCompleted, count: completed.length }
  ]

  const filterIndex = filter === 'all' ? 0 : filter === 'pending' ? 1 : 2
  const showPending = filter !== 'completed' && pending.length > 0
  const showCompleted = filter !== 'pending' && completed.length > 0
  const isEmpty =
    (filter === 'all' && tasks.items.length === 0) ||
    (filter === 'pending' && pending.length === 0) ||
    (filter === 'completed' && completed.length === 0)

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    try {
      await addTask(trimmed, estimate)
      setTitle('')
      setEstimate(1)
    } catch (err) {
      console.error('Failed to add task:', err)
    }
  }

  return (
    <div className="view-enter flex flex-col w-screen h-screen pt-10 overflow-hidden">
      <div className="shrink-0 flex flex-col items-center px-5 pb-3">
        <div className="w-full max-w-[288px] flex items-center justify-between mb-3">
          <h2 className="text-base font-medium tracking-tight text-white">{t.tasks.title}</h2>
          {completed.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearCompletedTasks().catch(console.error)
              }}
              className="pressable text-[11px] text-neutral-400 hover:text-white cursor-pointer"
            >
              {t.tasks.clearDone}
            </button>
          )}
        </div>

        <form onSubmit={handleAdd} className="w-full max-w-[288px] flex flex-col gap-2">
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.tasks.placeholder}
            aria-label={t.tasks.placeholder}
            className="flex-1 min-w-0 h-8 rounded-lg bg-neutral-800/80 border border-white/5 px-3 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-red-400/60"
          />

          <div
            title={t.tasks.estimateTitle}
            className="flex items-center rounded-lg bg-neutral-800/80 border border-white/5 p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => setEstimate((v) => Math.max(1, v - 1))}
              disabled={estimate <= 1}
              aria-label="-"
              className="pressable w-6 h-6 flex items-center justify-center rounded-md text-neutral-400 hover:text-white hover:bg-white/10 disabled:opacity-25 cursor-pointer text-[13px]"
            >
              <RemoveIcon fontSize="inherit" />
            </button>
            <span className="w-5 text-center text-xs font-medium tabular-nums text-white">
              {estimate}
            </span>
            <button
              type="button"
              onClick={() => setEstimate((v) => Math.min(99, v + 1))}
              aria-label="+"
              className="pressable w-6 h-6 flex items-center justify-center rounded-md text-neutral-400 hover:text-white hover:bg-white/10 cursor-pointer text-[13px]"
            >
              <AddIcon fontSize="inherit" />
            </button>
          </div>

          <button
            type="submit"
            disabled={!title.trim()}
            title={t.tasks.add}
            aria-label={t.tasks.add}
            className="pressable w-8 h-8 shrink-0 rounded-lg bg-white text-neutral-900 hover:bg-neutral-200 disabled:opacity-30 flex items-center justify-center cursor-pointer text-[16px]"
          >
            <AddIcon fontSize="inherit" />
          </button>
        </div>
      </form>

        <div className="relative grid grid-cols-3 w-full max-w-[288px] mt-3 bg-neutral-800/70 p-0.5 rounded-lg border border-white/5">
          <span
            aria-hidden="true"
            style={{ transform: `translateX(${filterIndex * 100}%)` }}
            className="absolute top-0.5 bottom-0.5 left-0.5 w-[calc((100%-4px)/3)] rounded-md bg-neutral-700/90 transition-[transform] duration-[200ms] ease-[cubic-bezier(0.77,0,0.175,1)]"
          />
          {filterOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFilter(opt.value)}
              className={`relative z-10 h-6 rounded-md text-[11px] font-medium transition-colors duration-150 cursor-pointer flex items-center justify-center gap-1 ${
                filter === opt.value ? 'text-white' : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <span>{opt.label}</span>
              {opt.count > 0 && (
                <span
                  className={`text-[10px] tabular-nums ${
                    filter === opt.value ? 'text-neutral-300' : 'text-neutral-500'
                  }`}
                >
                  {opt.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-4 flex flex-col items-center">
      {isEmpty ? (
        <div className="w-full max-w-[288px] flex-1 flex flex-col items-center justify-center text-center px-4 opacity-70">
          {filter === 'all' ? (
            <>
              <p className="text-xs font-medium text-neutral-300 mb-1">{t.tasks.emptyTitle}</p>
              <p className="text-[11px] text-neutral-500">{t.tasks.emptyHint}</p>
            </>
          ) : filter === 'pending' ? (
            <p className="text-xs font-medium text-neutral-400">{t.tasks.emptyPending}</p>
          ) : (
            <p className="text-xs font-medium text-neutral-400">{t.tasks.emptyCompleted}</p>
          )}
        </div>
      ) : (
        <div className="w-full max-w-[288px] flex flex-col gap-3">
          {showPending && (
            <div className="flex flex-col gap-1.5">
              {pending.map((item) => (
                <TaskRow
                  key={item.id}
                  item={item}
                  isActive={tasks.activeTaskId === item.id}
                  t={t}
                />
              ))}
            </div>
          )}

          {showCompleted && (
            <div className="flex flex-col gap-1.5">
              {filter === 'all' && (
                <span className="text-[11px] font-medium text-neutral-500 px-0.5">
                  {t.tasks.doneSection} ({completed.length})
                </span>
              )}
              {completed.map((item) => (
                <TaskRow key={item.id} item={item} isActive={false} t={t} />
              ))}
            </div>
          )}
        </div>
      )}
      </div>

      <div className="shrink-0 h-14 bg-neutral-900 border-t border-white/5 px-6 flex items-center justify-center">
        <button
          type="button"
          onClick={onClose}
          className="pressable h-8 min-w-[112px] px-4 rounded-lg text-xs font-medium flex items-center justify-center cursor-pointer bg-neutral-800/80 text-neutral-200 hover:bg-neutral-800 hover:text-white"
        >
          {t.tasks.back}
        </button>
      </div>
    </div>
  )
}

function TaskRow({
  item,
  isActive,
  t
}: {
  item: TaskItem
  isActive: boolean
  t: Translations
}) {
  return (
    <div
      className={`group flex items-center gap-2 rounded-lg px-2.5 py-2 border transition-colors ${
        isActive
          ? 'bg-neutral-800/90 border-red-400/40'
          : 'bg-neutral-800/55 border-white/5 hover:bg-neutral-800/80'
      }`}
    >
      <button
        type="button"
        onClick={() => {
          toggleTask(item.id).catch(console.error)
        }}
        title={item.completed ? t.tasks.markUndone : t.tasks.markDone}
        aria-label={item.completed ? t.tasks.markUndone : t.tasks.markDone}
        className={`pressable w-4 h-4 shrink-0 rounded-full border flex items-center justify-center cursor-pointer text-[11px] ${
          item.completed
            ? 'bg-red-400 border-red-400 text-neutral-900'
            : isActive
              ? 'border-red-400/80 hover:bg-red-400/15'
              : 'border-neutral-500 hover:border-white'
        }`}
      >
        {item.completed && <CheckIcon fontSize="inherit" />}
      </button>

      <button
        type="button"
        onClick={() => {
          if (!item.completed) {
            setActiveTask(item.id).catch(console.error)
          }
        }}
        title={item.completed ? undefined : t.tasks.setActive}
        className={`flex-1 min-w-0 text-left text-xs truncate cursor-pointer ${
          item.completed ? 'line-through text-neutral-500 cursor-default' : 'text-neutral-100'
        }`}
      >
        {item.title}
      </button>

      <div className="flex items-center gap-0.5 shrink-0">
        {!item.completed && isActive && (
          <button
            type="button"
            onClick={() => {
              const next = Math.max(1, item.estimatedPomodoros - 1)
              updateTaskEstimate(item.id, next).catch(console.error)
            }}
            aria-label="-"
            className="pressable w-4 h-4 flex items-center justify-center rounded text-neutral-500 hover:text-white hover:bg-white/10 cursor-pointer text-[11px]"
          >
            <RemoveIcon fontSize="inherit" />
          </button>
        )}

        <span
          className={`text-[10px] tabular-nums px-1 ${
            item.completed ? 'text-neutral-600' : isActive ? 'text-red-300' : 'text-neutral-400'
          }`}
        >
          {item.completedPomodoros}/{item.estimatedPomodoros}
        </span>

        {!item.completed && isActive && (
          <button
            type="button"
            onClick={() => {
              const next = Math.min(99, item.estimatedPomodoros + 1)
              updateTaskEstimate(item.id, next).catch(console.error)
            }}
            aria-label="+"
            className="pressable w-4 h-4 flex items-center justify-center rounded text-neutral-500 hover:text-white hover:bg-white/10 cursor-pointer text-[11px]"
          >
            <AddIcon fontSize="inherit" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => {
          deleteTask(item.id).catch(console.error)
        }}
        title={t.tasks.deleteTask}
        aria-label={t.tasks.deleteTask}
        className="pressable w-5 h-5 shrink-0 flex items-center justify-center rounded text-neutral-500 opacity-50 group-hover:opacity-100 hover:text-red-400 cursor-pointer text-[13px]"
      >
        <CloseIcon fontSize="inherit" />
      </button>
    </div>
  )
}
