use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Manager, State};
use tauri_plugin_notification::NotificationExt;

use crate::state::{AppState, ShutdownMode, ShutdownStatus};
use crate::tray;

fn current_time_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

fn run_shutdown_command(seconds: u64) -> Result<(), String> {
    std::process::Command::new("shutdown")
        .args(["/s", "/f", "/t", &seconds.to_string()])
        .output()
        .map_err(|e| format!("Failed to run shutdown: {e}"))?;
    Ok(())
}

fn cancel_os_shutdown() -> Result<(), String> {
    std::process::Command::new("shutdown")
        .arg("/a")
        .output()
        .map_err(|e| format!("Failed to cancel shutdown: {e}"))?;
    Ok(())
}

fn open_overlay(app: &AppHandle) -> tauri::Result<()> {
    let Some(overlay) = app.get_webview_window("overlay") else {
        return Ok(());
    };
    // Position bottom-right above taskbar
    let monitor = app.primary_monitor()?.unwrap();
    let sz = monitor.size();
    let scale = monitor.scale_factor();
    let _win_w = 340.0_f64;
    let win_h = 90.0_f64;
    let x = 20_i32;
    let y = (sz.height as f64 / scale - win_h - 80.0) as i32;
    overlay.set_position(tauri::LogicalPosition::new(x, y))?;
    overlay.show()?;
    Ok(())
}

fn close_overlay(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("overlay") {
        let _ = w.hide();
    }
}

fn activate_shutdown(
    app: &AppHandle,
    state: &State<'_, AppState>,
    status: ShutdownStatus,
) -> Result<ShutdownStatus, String> {
    *state.shutdown.lock().unwrap() = status.clone();
    *state.notif_5min_sent.lock().unwrap() = false;
    *state.notif_1min_sent.lock().unwrap() = false;
    open_overlay(app).map_err(|e| e.to_string())?;
    tray::set_active_icon(app);
    Ok(status)
}

#[tauri::command]
pub fn schedule_shutdown_timer(
    seconds: u64,
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<ShutdownStatus, String> {
    if seconds == 0 {
        return Err("Duration must be greater than 0 seconds".to_string());
    }
    run_shutdown_command(seconds)?;
    let target_ms = current_time_ms() + seconds * 1000;
    let status = ShutdownStatus {
        active: true,
        mode: Some(ShutdownMode::Timer),
        target_timestamp_ms: Some(target_ms),
        remaining_seconds: Some(seconds as i64),
    };
    activate_shutdown(&app, &state, status)
}

#[tauri::command]
pub fn schedule_shutdown_at(
    timestamp_ms: u64,
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<ShutdownStatus, String> {
    let now = current_time_ms();
    if timestamp_ms <= now {
        return Err("Target time must be in the future".to_string());
    }
    let seconds = (timestamp_ms - now) / 1000;
    run_shutdown_command(seconds)?;
    let status = ShutdownStatus {
        active: true,
        mode: Some(ShutdownMode::Scheduled),
        target_timestamp_ms: Some(timestamp_ms),
        remaining_seconds: Some(seconds as i64),
    };
    activate_shutdown(&app, &state, status)
}

pub fn cancel_shutdown_internal(app: &AppHandle) -> Result<(), String> {
    cancel_os_shutdown()?;
    let state = app.state::<AppState>();
    *state.shutdown.lock().unwrap() = ShutdownStatus::idle();
    *state.notif_5min_sent.lock().unwrap() = false;
    *state.notif_1min_sent.lock().unwrap() = false;
    close_overlay(app);
    tray::set_idle_icon(app);
    Ok(())
}

#[tauri::command]
pub fn cancel_shutdown(
    app: AppHandle,
    _state: State<'_, AppState>,
) -> Result<(), String> {
    cancel_shutdown_internal(&app)
}

#[tauri::command]
pub fn get_shutdown_status(app: AppHandle, state: State<'_, AppState>) -> ShutdownStatus {
    let mut s = state.shutdown.lock().unwrap().clone();
    if let Some(target_ms) = s.target_timestamp_ms {
        let remaining = (target_ms as i64 - current_time_ms() as i64) / 1000;
        s.remaining_seconds = Some(remaining.max(0));

        if remaining <= 300 && remaining > 60 {
            let should_send = {
                let mut sent = state.notif_5min_sent.lock().unwrap();
                if !*sent { *sent = true; true } else { false }
            };
            if should_send {
                let _ = app
                    .notification()
                    .builder()
                    .title("Shutdown Warning")
                    .body("Your PC will shut down in 5 minutes. Open Shutdown Scheduler to cancel.")
                    .show();
            }
        }

        if remaining <= 60 && remaining >= 0 {
            let should_send = {
                let mut sent = state.notif_1min_sent.lock().unwrap();
                if !*sent { *sent = true; true } else { false }
            };
            if should_send {
                let _ = app
                    .notification()
                    .builder()
                    .title("Shutdown in 1 Minute!")
                    .body("Your PC will shut down in 1 minute. Last chance to cancel!")
                    .show();
            }
        }
    }
    s
}
