use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use tauri::{AppHandle, Manager};
use tauri_plugin_store::StoreExt;

pub const CONFIG_FILE_NAME: &str = "settings.json";
const CONFIG_STORE_KEY: &str = "config";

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
        self
    }
}

pub fn config_file_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_config_dir()
        .map_err(|e| format!("Failed to resolve app config directory: {e}"))?;
    std::fs::create_dir_all(&dir)
        .map_err(|e| format!("Failed to create app config directory: {e}"))?;
    Ok(dir.join(CONFIG_FILE_NAME))
}

pub fn load_config(app: &AppHandle) -> AppConfig {
    let Ok(path) = config_file_path(app) else {
        return AppConfig::default();
    };
    let Ok(store) = app.store(path) else {
        return AppConfig::default();
    };
    store
        .get(CONFIG_STORE_KEY)
        .and_then(|value| serde_json::from_value::<AppConfig>(value).ok())
        .map(AppConfig::sanitized)
        .unwrap_or_default()
}

pub fn save_config(app: &AppHandle, config: &AppConfig) -> Result<(), String> {
    let path = config_file_path(app)?;
    let store = app
        .store(path)
        .map_err(|e| format!("Failed to open settings store: {e}"))?;
    let serialized = serde_json::to_value(config)
        .map_err(|e| format!("Failed to serialize settings: {e}"))?;
    store.set(CONFIG_STORE_KEY, serialized);
    store
        .save()
        .map_err(|e| format!("Failed to save settings store: {e}"))?;
    Ok(())
}
