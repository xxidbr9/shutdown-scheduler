mod commands;
mod state;
mod tray;

use state::AppState;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_notification::init())
        .manage(AppState::new())
        .setup(|app| {
            tray::setup(&app.handle())?;

            // Intercept window close: hide to tray instead of exiting
            let window = app.get_webview_window("main").unwrap();
            let win = window.clone();
            window.on_window_event(move |event| {
                if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = win.hide();
                }
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::schedule_shutdown_timer,
            commands::schedule_shutdown_at,
            commands::cancel_shutdown,
            commands::get_shutdown_status,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
