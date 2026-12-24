mod audio;
mod config;
mod i18n;
mod stats;
mod tasks;
mod timer;
mod tray;

use config::{config_file_path, load_config, save_config, AppConfig};
use stats::{DailyStats, StatsStore};
use std::path::PathBuf;
use tasks::{TasksSnapshot, TasksStore};
use tauri::{AppHandle, Manager, State, WindowEvent};
use tauri_plugin_notification::NotificationExt;
use tauri_plugin_opener::OpenerExt;
use timer::{TimerEngine, TimerSnapshot, TimerType};

#[tauri::command]
fn get_state(engine: State<'_, TimerEngine>) -> TimerSnapshot {
    engine.snapshot()
}

#[tauri::command]
fn toggle_pause(app: AppHandle, engine: State<'_, TimerEngine>) -> TimerSnapshot {
    engine.toggle_pause(&app)
}

#[tauri::command]
fn reset_timer(app: AppHandle, engine: State<'_, TimerEngine>) -> TimerSnapshot {
    engine.reset(&app)
}

#[tauri::command]
fn skip_round(app: AppHandle, engine: State<'_, TimerEngine>) -> TimerSnapshot {
    engine.skip_round(&app)
}

#[tauri::command]
fn update_config(
    app: AppHandle,
    engine: State<'_, TimerEngine>,
    config: AppConfig,
) -> Result<TimerSnapshot, String> {
    let clean = config.sanitized();
    save_config(&app, &clean)?;
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.set_always_on_top(clean.always_on_top);
    }
    Ok(engine.update_config(&app, clean))
}

#[tauri::command]
fn toggle_always_on_top(
    app: AppHandle,
    engine: State<'_, TimerEngine>,
) -> Result<TimerSnapshot, String> {
    let mut cfg = engine.snapshot().config;
    cfg.always_on_top = !cfg.always_on_top;
    save_config(&app, &cfg)?;
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.set_always_on_top(cfg.always_on_top);
    }
    Ok(engine.update_config(&app, cfg))
}

#[tauri::command]
fn minimize_window(app: AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.minimize();
    }
}

#[tauri::command]
fn close_window(app: AppHandle, engine: State<'_, TimerEngine>) {
    if let Some(window) = app.get_webview_window("main") {
        if engine.snapshot().config.minimize_to_tray {
            let _ = window.hide();
        } else {
            let _ = window.close();
        }
    }
}

#[tauri::command]
fn get_config_path(app: AppHandle) -> Result<String, String> {
    config_file_path(&app).map(|p| p.display().to_string())
}

#[tauri::command]
fn open_config_folder(app: AppHandle) -> Result<(), String> {
    let path = config_file_path(&app)?;
    let dir = path
        .parent()
        .ok_or_else(|| "Failed to resolve config parent folder".to_string())?;
    std::fs::create_dir_all(dir)
        .map_err(|e| format!("Failed to create config folder: {e}"))?;
    app.opener()
        .open_path(dir.to_string_lossy().to_string(), None::<&str>)
        .map_err(|e| format!("Failed to open folder: {e}"))
}

#[tauri::command]
fn move_config_dir(
    app: AppHandle,
    engine: State<'_, TimerEngine>,
    new_dir: String,
) -> Result<String, String> {
    let new_path = config::move_config_dir(&app, PathBuf::from(new_dir), &engine.snapshot().config)?;
    Ok(new_path.display().to_string())
}

#[tauri::command]
fn test_sound(volume: f64) {
    audio::play_phase_sound(TimerType::Work, volume);
}

#[tauri::command]
fn test_notification(app: AppHandle, engine: State<'_, TimerEngine>) -> Result<(), String> {
    let locale = i18n::resolve_locale(engine.snapshot().config.language);
    app.notification()
        .builder()
        .title("Catmodoro")
        .body(i18n::test_notification_body(locale))
        .show()
        .map_err(|e| format!("Failed to send notification: {e}"))
}

#[tauri::command]
fn get_tasks(tasks: State<'_, TasksStore>) -> TasksSnapshot {
    tasks.snapshot()
}

#[tauri::command]
fn add_task(
    app: AppHandle,
    tasks: State<'_, TasksStore>,
    title: String,
    estimated_pomodoros: u32,
) -> Result<TasksSnapshot, String> {
    tasks.add_task(&app, title, estimated_pomodoros)
}

#[tauri::command]
fn toggle_task(
    app: AppHandle,
    tasks: State<'_, TasksStore>,
    id: String,
) -> Result<TasksSnapshot, String> {
    tasks.toggle_task(&app, &id)
}

#[tauri::command]
fn set_active_task(
    app: AppHandle,
    tasks: State<'_, TasksStore>,
    id: Option<String>,
) -> Result<TasksSnapshot, String> {
    tasks.set_active_task(&app, id)
}

#[tauri::command]
fn update_task_estimate(
    app: AppHandle,
    tasks: State<'_, TasksStore>,
    id: String,
    estimated_pomodoros: u32,
) -> Result<TasksSnapshot, String> {
    tasks.update_task_estimate(&app, &id, estimated_pomodoros)
}

#[tauri::command]
fn delete_task(
    app: AppHandle,
    tasks: State<'_, TasksStore>,
    id: String,
) -> Result<TasksSnapshot, String> {
    tasks.delete_task(&app, &id)
}

#[tauri::command]
fn clear_completed_tasks(
    app: AppHandle,
    tasks: State<'_, TasksStore>,
) -> Result<TasksSnapshot, String> {
    tasks.clear_completed(&app)
}

#[tauri::command]
fn get_stats(stats: State<'_, StatsStore>) -> DailyStats {
    stats.snapshot()
}

#[tauri::command]
fn sync_stats_date(app: AppHandle, stats: State<'_, StatsStore>, date: String) -> DailyStats {
    stats.sync_date(&app, date)
}

#[tauri::command]
fn reset_defaults(
    app: AppHandle,
    engine: State<'_, TimerEngine>,
) -> Result<TimerSnapshot, String> {
    let defaults = AppConfig::default();
    save_config(&app, &defaults)?;
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.set_always_on_top(defaults.always_on_top);
    }
    Ok(engine.update_config(&app, defaults))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut builder = tauri::Builder::default();

    #[cfg(desktop)]
    {
        builder = builder
            .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
                tray::show_main_window(app);
            }))
            .plugin(tauri_plugin_autostart::init(
                tauri_plugin_autostart::MacosLauncher::LaunchAgent,
                None,
            ));
    }

    builder
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            let handle = app.handle().clone();
            let initial_config = load_config(&handle);
            let always_on_top = initial_config.always_on_top;

            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_always_on_top(always_on_top);
            }

            let tasks_store = TasksStore::load(&handle);
            app.manage(tasks_store);

            let stats_store = StatsStore::load(&handle);
            app.manage(stats_store);

            let engine = TimerEngine::new(initial_config);
            let initial_snapshot = engine.snapshot();
            app.manage(engine.clone());

            tray::setup_tray(&handle, &initial_snapshot)?;
            engine.start_ticker(handle);

            Ok(())
        })
        .on_window_event(|window, event| {
            if window.label() != "main" {
                return;
            }
            if let WindowEvent::CloseRequested { api, .. } = event {
                let app = window.app_handle();
                if let Some(engine) = app.try_state::<TimerEngine>() {
                    if engine.snapshot().config.minimize_to_tray {
                        api.prevent_close();
                        let _ = window.hide();
                    }
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            get_state,
            toggle_pause,
            reset_timer,
            skip_round,
            update_config,
            toggle_always_on_top,
            minimize_window,
            close_window,
            get_config_path,
            open_config_folder,
            move_config_dir,
            test_sound,
            test_notification,
            reset_defaults,
            get_tasks,
            add_task,
            toggle_task,
            set_active_task,
            update_task_estimate,
            delete_task,
            clear_completed_tasks,
            get_stats,
            sync_stats_date,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
