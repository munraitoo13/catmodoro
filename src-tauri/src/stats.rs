use crate::config;
use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use tauri::{AppHandle, Emitter};

pub const STATS_FILE_NAME: &str = "stats.json";

#[derive(Serialize, Deserialize, Clone, Debug, Default)]
#[serde(rename_all = "camelCase")]
pub struct DailyStats {
    pub date: String,
    pub completed_focus: u32,
}

fn stats_file_path(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(config::config_dir_path(app)?.join(STATS_FILE_NAME))
}

fn load_stats(app: &AppHandle) -> DailyStats {
    let Ok(path) = stats_file_path(app) else {
        return DailyStats::default();
    };
    let Ok(raw) = std::fs::read_to_string(&path) else {
        return DailyStats::default();
    };
    serde_json::from_str::<DailyStats>(&raw).unwrap_or_default()
}

fn save_stats(app: &AppHandle, stats: &DailyStats) -> Result<(), String> {
    let path = stats_file_path(app)?;
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent)
            .map_err(|e| format!("Failed to create stats directory: {e}"))?;
    }
    let json = serde_json::to_string_pretty(stats)
        .map_err(|e| format!("Failed to serialize stats: {e}"))?;
    std::fs::write(&path, json).map_err(|e| format!("Failed to write stats file: {e}"))?;
    Ok(())
}

fn emit_stats(app: &AppHandle, stats: &DailyStats) {
    let _ = app.emit("stats-state", stats);
}

#[derive(Clone)]
pub struct StatsStore {
    inner: Arc<Mutex<DailyStats>>,
}

impl StatsStore {
    pub fn load(app: &AppHandle) -> Self {
        Self {
            inner: Arc::new(Mutex::new(load_stats(app))),
        }
    }

    pub fn snapshot(&self) -> DailyStats {
        self.inner.lock().expect("stats lock poisoned").clone()
    }

    pub fn sync_date(&self, app: &AppHandle, local_date: String) -> DailyStats {
        let (stats, changed) = {
            let mut guard = self.inner.lock().expect("stats lock poisoned");
            if guard.date != local_date {
                guard.date = local_date;
                guard.completed_focus = 0;
                (guard.clone(), true)
            } else {
                (guard.clone(), false)
            }
        };

        if changed {
            if let Err(err) = save_stats(app, &stats) {
                log::warn!("Failed to persist daily stats on date sync: {err}");
            }
            emit_stats(app, &stats);
        }

        stats
    }

    pub fn record_focus(&self, app: &AppHandle) {
        let stats = {
            let mut guard = self.inner.lock().expect("stats lock poisoned");
            guard.completed_focus = guard.completed_focus.saturating_add(1);
            guard.clone()
        };

        if let Err(err) = save_stats(app, &stats) {
            log::warn!("Failed to persist daily stats: {err}");
        }
        emit_stats(app, &stats);
    }
}
