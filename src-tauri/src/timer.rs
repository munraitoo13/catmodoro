use crate::audio;
use crate::config::AppConfig;
use crate::tray;
use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter};
use tauri_plugin_notification::NotificationExt;

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub enum TimerType {
    Work,
    ShortBreak,
    LongBreak,
}

impl TimerType {
    pub fn label(self) -> &'static str {
        match self {
            TimerType::Work => "Focus",
            TimerType::ShortBreak => "Short Break",
            TimerType::LongBreak => "Long Break",
        }
    }

    pub fn notification_body(self) -> &'static str {
        match self {
            TimerType::Work => "Break is over. Time to focus!",
            TimerType::ShortBreak => "Good job! Take a short break.",
            TimerType::LongBreak => "Round complete! Enjoy a long break.",
        }
    }
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct TimerSnapshot {
    pub timer_type: TimerType,
    pub remaining_seconds: u32,
    pub total_seconds: u32,
    pub current_round: u32,
    pub is_paused: bool,
    pub config: AppConfig,
}

struct TimerInner {
    timer_type: TimerType,
    remaining_seconds: u32,
    total_seconds: u32,
    current_round: u32,
    is_paused: bool,
    last_tick: Option<Instant>,
    config: AppConfig,
}

impl TimerInner {
    fn duration_for(&self, timer_type: TimerType) -> u32 {
        match timer_type {
            TimerType::Work => self.config.work.saturating_mul(60),
            TimerType::ShortBreak => self.config.short_break.saturating_mul(60),
            TimerType::LongBreak => self.config.long_break.saturating_mul(60),
        }
    }

    fn snapshot(&self) -> TimerSnapshot {
        TimerSnapshot {
            timer_type: self.timer_type,
            remaining_seconds: self.remaining_seconds,
            total_seconds: self.total_seconds.max(1),
            current_round: self.current_round,
            is_paused: self.is_paused,
            config: self.config.clone(),
        }
    }

    fn reset(&mut self) {
        self.timer_type = TimerType::Work;
        let total = self.duration_for(TimerType::Work);
        self.total_seconds = total;
        self.remaining_seconds = total;
        self.current_round = 1;
        self.is_paused = true;
        self.last_tick = None;
    }

    fn advance_phase(&mut self) -> TimerType {
        match self.timer_type {
            TimerType::Work => {
                let next_type = if self.current_round >= self.config.rounds {
                    TimerType::LongBreak
                } else {
                    TimerType::ShortBreak
                };
                self.timer_type = next_type;
                let total = self.duration_for(next_type);
                self.total_seconds = total;
                self.remaining_seconds = total;
                if self.config.auto_start_breaks {
                    self.is_paused = false;
                    self.last_tick = Some(Instant::now());
                } else {
                    self.is_paused = true;
                    self.last_tick = None;
                }
            }
            TimerType::ShortBreak => {
                self.timer_type = TimerType::Work;
                let total = self.duration_for(TimerType::Work);
                self.total_seconds = total;
                self.remaining_seconds = total;
                self.current_round = self.current_round.saturating_add(1);
                self.is_paused = !self.config.auto_start_work;
                self.last_tick = if self.is_paused {
                    None
                } else {
                    Some(Instant::now())
                };
            }
            TimerType::LongBreak => {
                self.timer_type = TimerType::Work;
                let total = self.duration_for(TimerType::Work);
                self.total_seconds = total;
                self.remaining_seconds = total;
                self.current_round = 1;
                self.is_paused = !self.config.auto_start_work;
                self.last_tick = if self.is_paused {
                    None
                } else {
                    Some(Instant::now())
                };
            }
        }
        self.timer_type
    }
}

#[derive(Clone)]
pub struct TimerEngine {
    inner: Arc<Mutex<TimerInner>>,
}

impl TimerEngine {
    pub fn new(config: AppConfig) -> Self {
        let total = config.work.saturating_mul(60);
        Self {
            inner: Arc::new(Mutex::new(TimerInner {
                timer_type: TimerType::Work,
                remaining_seconds: total,
                total_seconds: total,
                current_round: 1,
                is_paused: true,
                last_tick: None,
                config,
            })),
        }
    }

    pub fn snapshot(&self) -> TimerSnapshot {
        self.inner.lock().expect("timer lock poisoned").snapshot()
    }

    pub fn toggle_pause(&self, app: &AppHandle) -> TimerSnapshot {
        let snapshot = {
            let mut inner = self.inner.lock().expect("timer lock poisoned");
            inner.is_paused = !inner.is_paused;
            inner.last_tick = if inner.is_paused {
                None
            } else {
                Some(Instant::now())
            };
            inner.snapshot()
        };
        emit_state(app, &snapshot);
        snapshot
    }

    pub fn reset(&self, app: &AppHandle) -> TimerSnapshot {
        let snapshot = {
            let mut inner = self.inner.lock().expect("timer lock poisoned");
            inner.reset();
            inner.snapshot()
        };
        emit_state(app, &snapshot);
        snapshot
    }

    pub fn skip_round(&self, app: &AppHandle) -> TimerSnapshot {
        let (snapshot, new_phase, notify, volume) = {
            let mut inner = self.inner.lock().expect("timer lock poisoned");
            let new_phase = inner.advance_phase();
            (
                inner.snapshot(),
                new_phase,
                inner.config.notifications_enabled,
                inner.config.volume,
            )
        };
        emit_phase_change(app, new_phase, notify, volume);
        emit_state(app, &snapshot);
        snapshot
    }

    pub fn update_config(&self, app: &AppHandle, new_config: AppConfig) -> TimerSnapshot {
        let snapshot = {
            let mut inner = self.inner.lock().expect("timer lock poisoned");
            let timing_changed = inner.config.work != new_config.work
                || inner.config.short_break != new_config.short_break
                || inner.config.long_break != new_config.long_break
                || inner.config.rounds != new_config.rounds;
            inner.config = new_config;
            if timing_changed {
                inner.reset();
            }
            inner.snapshot()
        };
        emit_state(app, &snapshot);
        snapshot
    }

    pub fn start_ticker(&self, app: AppHandle) {
        let inner = Arc::clone(&self.inner);
        tauri::async_runtime::spawn(async move {
            let mut interval = tokio::time::interval(Duration::from_millis(250));
            loop {
                interval.tick().await;
                let (maybe_snapshot, maybe_phase, notify, volume) = {
                    let mut guard = inner.lock().expect("timer lock poisoned");
                    if guard.is_paused {
                        continue;
                    }
                    let now = Instant::now();
                    let last = guard.last_tick.get_or_insert(now);
                    let elapsed = now.duration_since(*last).as_secs();
                    if elapsed == 0 {
                        continue;
                    }
                    *last += Duration::from_secs(elapsed);
                    let decrement = elapsed.min(u64::from(guard.remaining_seconds)) as u32;
                    guard.remaining_seconds = guard.remaining_seconds.saturating_sub(decrement);

                    if guard.remaining_seconds == 0 {
                        let new_phase = guard.advance_phase();
                        (
                            Some(guard.snapshot()),
                            Some(new_phase),
                            guard.config.notifications_enabled,
                            guard.config.volume,
                        )
                    } else {
                        (Some(guard.snapshot()), None, false, 0.0)
                    }
                };

                if let Some(phase) = maybe_phase {
                    emit_phase_change(&app, phase, notify, volume);
                }
                if let Some(snapshot) = maybe_snapshot {
                    emit_state(&app, &snapshot);
                }
            }
        });
    }
}

pub fn format_mmss(total_seconds: u32) -> String {
    let mins = total_seconds / 60;
    let secs = total_seconds % 60;
    format!("{mins:02}:{secs:02}")
}

fn emit_state(app: &AppHandle, snapshot: &TimerSnapshot) {
    let _ = app.emit("timer-state", snapshot);
    tray::update_tray(app, snapshot);
}

fn emit_phase_change(app: &AppHandle, phase: TimerType, send_notification: bool, volume: f64) {
    let _ = app.emit("timer-phase-changed", phase);
    audio::play_phase_sound(phase, volume);
    if send_notification {
        let _ = app
            .notification()
            .builder()
            .title(format!("Catmodoro — {}", phase.label()))
            .body(phase.notification_body())
            .show();
    }
}
