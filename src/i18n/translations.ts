import type { Language, ResolvedLocale } from '../types/timer'

export function resolveLocale(language: Language): ResolvedLocale {
  if (language === 'en' || language === 'pt-BR') {
    return language
  }
  if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('pt')) {
    return 'pt-BR'
  }
  return 'en'
}

export interface Translations {
  loading: string
  phases: {
    work: string
    shortBreak: string
    longBreak: string
  }
  roundOf: (current: number, total: number) => string
  todayFocus: (count: number) => string
  titlebar: {
    github: string
    pin: string
    unpin: string
    minimize: string
    close: string
  }
  controls: {
    play: string
    pause: string
    reset: string
    skip: string
    mute: string
    unmute: string
    volume: string
    settings: string
  }
  settings: {
    title: string
    generalTab: string
    advancedTab: string
    workMin: string
    shortBreakMin: string
    longBreakMin: string
    rounds: string
    language: string
    langAuto: string
    notifications: string
    closeToTray: string
    alwaysOnTop: string
    startOnLogin: string
    autoStartBreaks: string
    autoStartWork: string
    shortcutsSection: string
    shortcutsToggle: string
    shortcutPlayPause: string
    shortcutReset: string
    shortcutSkip: string
    shortcutMute: string
    pressKey: string
    spaceKey: string
    diagnosticsSection: string
    testSound: string
    testNotification: string
    configFileSection: string
    open: string
    copy: string
    copied: string
    move: string
    resetDefaults: string
    confirmReset: string
    cancel: string
    save: string
    statusNotificationSent: string
    statusNotificationFailed: string
    statusConfigMoved: string
    statusConfigMoveFailed: string
    statusCopyFailed: string
    statusOpenFailed: string
    statusDefaultsRestored: string
    statusResetFailed: string
  }
  tasks: {
    title: string
    addTask: string
    placeholder: string
    add: string
    clearDone: string
    filterAll: string
    filterPending: string
    filterCompleted: string
    emptyTitle: string
    emptyHint: string
    emptyPending: string
    emptyCompleted: string
    doneSection: string
    back: string
    deleteTask: string
    setActive: string
    estimateTitle: string
    markDone: string
    markUndone: string
  }
}

export const translations: Record<ResolvedLocale, Translations> = {
  en: {
    loading: 'Loading...',
    phases: {
      work: 'Focus',
      shortBreak: 'Short Break',
      longBreak: 'Long Break'
    },
    roundOf: (current, total) => `${current} of ${total}`,
    todayFocus: (count) =>
      count === 1 ? '1 focus session today' : `${count} focus sessions today`,
    titlebar: {
      github: 'GitHub',
      pin: 'Keep on top',
      unpin: 'Unpin window',
      minimize: 'Minimize',
      close: 'Close'
    },
    controls: {
      play: 'Play',
      pause: 'Pause',
      reset: 'Reset',
      skip: 'Skip round',
      mute: 'Mute',
      unmute: 'Unmute',
      volume: 'Volume',
      settings: 'Settings'
    },
    settings: {
      title: 'Settings',
      generalTab: 'General',
      advancedTab: 'Advanced',
      workMin: 'Work (min)',
      shortBreakMin: 'Short break (min)',
      longBreakMin: 'Long break (min)',
      rounds: 'Rounds',
      language: 'Language',
      langAuto: 'Auto',
      notifications: 'Notifications',
      closeToTray: 'Close to tray',
      alwaysOnTop: 'Always on top',
      startOnLogin: 'Start on login',
      autoStartBreaks: 'Auto-start breaks',
      autoStartWork: 'Auto-start focus',
      shortcutsSection: 'Shortcuts',
      shortcutsToggle: 'Keyboard shortcuts',
      shortcutPlayPause: 'Play / Pause',
      shortcutReset: 'Reset',
      shortcutSkip: 'Skip round',
      shortcutMute: 'Mute / Unmute',
      pressKey: 'Press key...',
      spaceKey: 'Space',
      diagnosticsSection: 'Diagnostics',
      testSound: 'Test sound',
      testNotification: 'Test notification',
      configFileSection: 'Config file',
      open: 'Open',
      copy: 'Copy',
      copied: 'Copied',
      move: 'Move',
      resetDefaults: 'Reset to defaults',
      confirmReset: 'Confirm reset?',
      cancel: 'Cancel',
      save: 'Save',
      statusNotificationSent: 'Notification sent',
      statusNotificationFailed: 'Notification failed',
      statusConfigMoved: 'Config moved',
      statusConfigMoveFailed: 'Failed to move config',
      statusCopyFailed: 'Failed to copy path',
      statusOpenFailed: 'Failed to open',
      statusDefaultsRestored: 'Defaults restored',
      statusResetFailed: 'Reset failed'
    },
    tasks: {
      title: 'Tasks',
      addTask: 'Add task',
      placeholder: 'What are you focusing on?',
      add: 'Add',
      clearDone: 'Clear done',
      filterAll: 'All',
      filterPending: 'Pending',
      filterCompleted: 'Completed',
      emptyTitle: 'No tasks yet',
      emptyHint: 'Your cat is waiting — tasks auto-complete after focus rounds.',
      emptyPending: 'No pending tasks',
      emptyCompleted: 'No completed tasks',
      doneSection: 'Completed',
      back: 'Back',
      deleteTask: 'Delete task',
      setActive: 'Focus on this task',
      estimateTitle: 'Pomodoro target',
      markDone: 'Mark as done',
      markUndone: 'Mark as pending'
    }
  },
  'pt-BR': {
    loading: 'Carregando...',
    phases: {
      work: 'Foco',
      shortBreak: 'Pausa curta',
      longBreak: 'Pausa longa'
    },
    roundOf: (current, total) => `${current} de ${total}`,
    todayFocus: (count) => (count === 1 ? '1 foco concluído hoje' : `${count} focos concluídos hoje`),
    titlebar: {
      github: 'GitHub',
      pin: 'Fixar no topo',
      unpin: 'Desafixar janela',
      minimize: 'Minimizar',
      close: 'Fechar'
    },
    controls: {
      play: 'Iniciar',
      pause: 'Pausar',
      reset: 'Reiniciar',
      skip: 'Pular rodada',
      mute: 'Silenciar',
      unmute: 'Ativar som',
      volume: 'Volume',
      settings: 'Configurações'
    },
    settings: {
      title: 'Configurações',
      generalTab: 'Geral',
      advancedTab: 'Avançado',
      workMin: 'Foco (min)',
      shortBreakMin: 'Pausa curta (min)',
      longBreakMin: 'Pausa longa (min)',
      rounds: 'Rodadas',
      language: 'Idioma',
      langAuto: 'Auto',
      notifications: 'Notificações',
      closeToTray: 'Fechar para bandeja',
      alwaysOnTop: 'Sempre no topo',
      startOnLogin: 'Iniciar com sistema',
      autoStartBreaks: 'Iniciar pausas auto',
      autoStartWork: 'Iniciar foco auto',
      shortcutsSection: 'Atalhos',
      shortcutsToggle: 'Atalhos de teclado',
      shortcutPlayPause: 'Iniciar / Pausar',
      shortcutReset: 'Reiniciar',
      shortcutSkip: 'Pular rodada',
      shortcutMute: 'Silenciar / Som',
      pressKey: 'Pressione...',
      spaceKey: 'Espaço',
      diagnosticsSection: 'Diagnóstico',
      testSound: 'Testar som',
      testNotification: 'Testar notificação',
      configFileSection: 'Arquivo de config',
      open: 'Abrir',
      copy: 'Copiar',
      copied: 'Copiado',
      move: 'Mover',
      resetDefaults: 'Restaurar padrão',
      confirmReset: 'Confirmar reset?',
      cancel: 'Cancelar',
      save: 'Salvar',
      statusNotificationSent: 'Notificação enviada',
      statusNotificationFailed: 'Falha na notificação',
      statusConfigMoved: 'Configuração movida',
      statusConfigMoveFailed: 'Falha ao mover',
      statusCopyFailed: 'Falha ao copiar',
      statusOpenFailed: 'Falha ao abrir',
      statusDefaultsRestored: 'Padrão restaurado',
      statusResetFailed: 'Falha ao restaurar'
    },
    tasks: {
      title: 'Tarefas',
      addTask: 'Adicionar tarefa',
      placeholder: 'No que você vai focar?',
      add: 'Adicionar',
      clearDone: 'Limpar feitas',
      filterAll: 'Todas',
      filterPending: 'Pendentes',
      filterCompleted: 'Concluídas',
      emptyTitle: 'Nenhuma tarefa ainda',
      emptyHint: 'Seu gatinho está esperando — tarefas completam ao fim do foco.',
      emptyPending: 'Nenhuma tarefa pendente',
      emptyCompleted: 'Nenhuma tarefa concluída',
      doneSection: 'Concluídas',
      back: 'Voltar',
      deleteTask: 'Remover tarefa',
      setActive: 'Focar nesta tarefa',
      estimateTitle: 'Meta de pomodoros',
      markDone: 'Marcar como feita',
      markUndone: 'Marcar como pendente'
    }
  }
}
