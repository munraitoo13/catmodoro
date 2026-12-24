use crate::i18n::Language;
use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

pub const CONFIG_FILE_NAME: &str = "settings.json";
const TASKS_FILE_NAME: &str = "tasks.json";
const STATS_FILE_NAME: &str = "stats.json";
const LOCATION_FILE_NAME: &str = "location.json";
const LEGACY_STORE_KEY: &str = "config";

#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct ShortcutsConfig {
    #[serde(default = "default_toggle_pause_key")]
    pub toggle_pause: String,
    #[serde(default = "default_reset_key")]
    pub reset: String,
    #[serde(default = "default_skip_key")]
    pub skip: String,
    #[serde(default = "default_mute_key")]
    pub mute: String,
}

fn default_toggle_pause_key() -> String {
    "Space".to_string()
}

fn default_reset_key() -> String {
    "KeyR".to_string()
}

fn default_skip_key() -> String {
    "KeyS".to_string()
}

fn default_mute_key() -> String {
    "KeyM".to_string()
}

impl Default for ShortcutsConfig {
    fn default() -> Self {
        Self {
            toggle_pause: default_toggle_pause_key(),
            reset: default_reset_key(),
            skip: default_skip_key(),
            mute: default_mute_key(),
        }
    }
}

fn default_true() -> bool {
    true
}

#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct AppConfig {
    pub work: u32,
    pub short_break: u32,
    pub long_break: u32,
    pub rounds: u32,
    pub volume: f64,
    pub notifications_enabled: bool,
    pub minimize_to_tray: bool,
    pub always_on_top: bool,
    #[serde(default = "default_true")]
    pub auto_start_breaks: bool,
    #[serde(default)]
    pub auto_start_work: bool,
    #[serde(default = "default_true")]
    pub shortcuts_enabled: bool,
    #[serde(default)]
    pub shortcuts: ShortcutsConfig,
    #[serde(default)]
    pub language: Language,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            work: 25,
            short_break: 5,
            long_break: 15,
            rounds: 4,
            volume: 0.5,
            notifications_enabled: true,
            minimize_to_tray: false,
            always_on_top: false,
            auto_start_breaks: true,
            auto_start_work: false,
            shortcuts_enabled: true,
            shortcuts: ShortcutsConfig::default(),
            language: Language::Auto,
        }
    }
}

impl AppConfig {
    pub fn sanitized(mut self) -> Self {
        self.work = self.work.max(1);
        self.short_break = self.short_break.max(1);
        self.long_break = self.long_break.max(1);
        self.rounds = self.rounds.max(1);
        self.volume = if self.volume.is_finite() {
            self.volume.clamp(0.0, 1.0)
        } else {
            0.5
        };
        if self.shortcuts.toggle_pause.trim().is_empty() {
            self.shortcuts.toggle_pause = default_toggle_pause_key();
        }
        if self.shortcuts.reset.trim().is_empty() {
            self.shortcuts.reset = default_reset_key();
        }
        if self.shortcuts.skip.trim().is_empty() {
            self.shortcuts.skip = default_skip_key();
        }
        if self.shortcuts.mute.trim().is_empty() {
            self.shortcuts.mute = default_mute_key();
        }
        self
    }
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct LocationPointer {
    custom_dir: String,
}

fn default_config_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_config_dir()
        .map_err(|e| format!("Failed to resolve app config directory: {e}"))?;
    std::fs::create_dir_all(&dir)
        .map_err(|e| format!("Failed to create app config directory: {e}"))?;
    Ok(dir)
}

fn location_pointer_path(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(default_config_dir(app)?.join(LOCATION_FILE_NAME))
}

pub fn config_dir_path(app: &AppHandle) -> Result<PathBuf, String> {
    let pointer_path = location_pointer_path(app)?;
    if let Ok(raw) = std::fs::read_to_string(&pointer_path) {
        if let Ok(pointer) = serde_json::from_str::<LocationPointer>(&raw) {
            let trimmed = pointer.custom_dir.trim();
            if !trimmed.is_empty() {
                return Ok(PathBuf::from(trimmed));
            }
        }
    }
    default_config_dir(app)
}

pub fn config_file_path(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(config_dir_path(app)?.join(CONFIG_FILE_NAME))
}

pub fn load_config(app: &AppHandle) -> AppConfig {
    let Ok(path) = config_file_path(app) else {
        return AppConfig::default();
    };
    let Ok(raw) = std::fs::read_to_string(&path) else {
        return AppConfig::default();
    };

    if let Ok(cfg) = serde_json::from_str::<AppConfig>(&raw) {
        return cfg.sanitized();
    }

    // Backward compatibility with legacy tauri-plugin-store wrapper: { "config": { ... } }
    if let Ok(value) = serde_json::from_str::<serde_json::Value>(&raw) {
        if let Some(inner) = value.get(LEGACY_STORE_KEY) {
            if let Ok(cfg) = serde_json::from_value::<AppConfig>(inner.clone()) {
                return cfg.sanitized();
            }
        }
    }

    AppConfig::default()
}

pub fn save_config(app: &AppHandle, config: &AppConfig) -> Result<(), String> {
    let path = config_file_path(app)?;
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent)
            .map_err(|e| format!("Failed to create config directory: {e}"))?;
    }
    let json = serde_json::to_string_pretty(config)
        .map_err(|e| format!("Failed to serialize settings: {e}"))?;
    std::fs::write(&path, json).map_err(|e| format!("Failed to write settings file: {e}"))?;
    Ok(())
}

pub fn move_config_dir(
    app: &AppHandle,
    new_dir: PathBuf,
    current_config: &AppConfig,
) -> Result<PathBuf, String> {
    let default_dir = default_config_dir(app)?;
    let old_path = config_file_path(app)?;
    let new_path = new_dir.join(CONFIG_FILE_NAME);

    if old_path == new_path {
        return Ok(new_path);
    }

    std::fs::create_dir_all(&new_dir)
        .map_err(|e| format!("Failed to create destination folder: {e}"))?;

    let json = serde_json::to_string_pretty(current_config)
        .map_err(|e| format!("Failed to serialize settings: {e}"))?;
    std::fs::write(&new_path, json)
        .map_err(|e| format!("Failed to write settings to new folder: {e}"))?;

    if old_path.exists() {
        std::fs::remove_file(&old_path)
            .map_err(|e| format!("Failed to remove old settings file: {e}"))?;
    }

    if let Some(old_dir) = old_path.parent() {
        let old_tasks = old_dir.join(TASKS_FILE_NAME);
        let new_tasks = new_dir.join(TASKS_FILE_NAME);
        if old_tasks.exists() && old_tasks != new_tasks {
            std::fs::copy(&old_tasks, &new_tasks)
                .map_err(|e| format!("Failed to copy tasks to new folder: {e}"))?;
            let _ = std::fs::remove_file(&old_tasks);
        }

        let old_stats = old_dir.join(STATS_FILE_NAME);
        let new_stats = new_dir.join(STATS_FILE_NAME);
        if old_stats.exists() && old_stats != new_stats {
            std::fs::copy(&old_stats, &new_stats)
                .map_err(|e| format!("Failed to copy stats to new folder: {e}"))?;
            let _ = std::fs::remove_file(&old_stats);
        }
    }

    let pointer_path = location_pointer_path(app)?;
    if new_dir == default_dir {
        if pointer_path.exists() {
            let _ = std::fs::remove_file(&pointer_path);
        }
    } else {
        let pointer = LocationPointer {
            custom_dir: new_dir.to_string_lossy().to_string(),
        };
        let pointer_json = serde_json::to_string_pretty(&pointer)
            .map_err(|e| format!("Failed to serialize config location: {e}"))?;
        std::fs::write(&pointer_path, pointer_json)
            .map_err(|e| format!("Failed to save config location: {e}"))?;
    }

    Ok(new_path)
}
