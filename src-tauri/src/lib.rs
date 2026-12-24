mod audio;
mod config;
mod timer;
mod tray;

use config::{config_file_path, load_config, save_config, AppConfig};
use tauri::{AppHandle, Manager, State, WindowEvent};
use timer::{TimerEngine, TimerSnapshot};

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
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
