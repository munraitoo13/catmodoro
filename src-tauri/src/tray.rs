use crate::timer::{TimerEngine, TimerSnapshot, format_mmss};
use std::sync::Mutex;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager};

pub const TRAY_ID: &str = "main-tray";

pub struct TrayState {
    status_item: Mutex<MenuItem<tauri::Wry>>,
    toggle_item: Mutex<MenuItem<tauri::Wry>>,
}

pub fn show_main_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

fn toggle_main_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let visible = window.is_visible().unwrap_or(true);
        if visible {
            let _ = window.hide();
        } else {
            let _ = window.show();
            let _ = window.unminimize();
            let _ = window.set_focus();
        }
    }
}

fn status_text(snapshot: &TimerSnapshot) -> String {
    format!(
        "{} — {} ({}/{})",
        snapshot.timer_type.label(),
        format_mmss(snapshot.remaining_seconds),
        snapshot.current_round,
        snapshot.config.rounds
    )
}

pub fn setup_tray(app: &AppHandle, initial: &TimerSnapshot) -> tauri::Result<()> {
    let status_item = MenuItem::with_id(app, "status", status_text(initial), false, None::<&str>)?;
    let sep1 = PredefinedMenuItem::separator(app)?;
    let toggle_label = if initial.is_paused { "Play" } else { "Pause" };
    let toggle_item = MenuItem::with_id(app, "toggle_pause", toggle_label, true, None::<&str>)?;
    let reset_item = MenuItem::with_id(app, "reset_timer", "Reset", true, None::<&str>)?;
    let skip_item = MenuItem::with_id(app, "skip_round", "Skip Round", true, None::<&str>)?;
    let sep2 = PredefinedMenuItem::separator(app)?;
    let show_item = MenuItem::with_id(app, "toggle_window", "Show / Hide", true, None::<&str>)?;
    let quit_item = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;

    let menu = Menu::with_items(
        app,
        &[
            &status_item,
            &sep1,
            &toggle_item,
            &reset_item,
            &skip_item,
            &sep2,
            &show_item,
            &quit_item,
        ],
    )?;

    app.manage(TrayState {
        status_item: Mutex::new(status_item),
        toggle_item: Mutex::new(toggle_item),
    });

    let mut builder = TrayIconBuilder::with_id(TRAY_ID)
        .menu(&menu)
        .tooltip(format!("Catmodoro — {}", status_text(initial)))
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id.as_ref() {
            "toggle_pause" => {
                let engine = app.state::<TimerEngine>();
                engine.toggle_pause(app);
            }
            "reset_timer" => {
                let engine = app.state::<TimerEngine>();
                engine.reset(app);
            }
            "skip_round" => {
                let engine = app.state::<TimerEngine>();
                engine.skip_round(app);
            }
            "toggle_window" => {
                toggle_main_window(app);
            }
            "quit" => {
                app.exit(0);
            }
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                show_main_window(tray.app_handle());
            }
        });

    if let Some(icon) = app.default_window_icon() {
        builder = builder.icon(icon.clone());
    }

    builder.build(app)?;
    Ok(())
}

pub fn update_tray(app: &AppHandle, snapshot: &TimerSnapshot) {
    let text = status_text(snapshot);
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        let _ = tray.set_tooltip(Some(format!("Catmodoro — {text}")));
    }
    if let Some(state) = app.try_state::<TrayState>() {
        if let Ok(item) = state.status_item.lock() {
            let _ = item.set_text(text);
        }
        if let Ok(item) = state.toggle_item.lock() {
            let _ = item.set_text(if snapshot.is_paused { "Play" } else { "Pause" });
        }
    }
}
