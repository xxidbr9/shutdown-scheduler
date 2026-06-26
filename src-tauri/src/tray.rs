use tauri::menu::{MenuBuilder, MenuItemBuilder};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager};

const TRAY_ID: &str = "main-tray";

pub fn setup(app: &AppHandle) -> tauri::Result<()> {
    let open = MenuItemBuilder::with_id("open", "Open").build(app)?;
    let cancel = MenuItemBuilder::with_id("cancel", "Cancel Shutdown").build(app)?;
    let sep = tauri::menu::PredefinedMenuItem::separator(app)?;
    let quit = MenuItemBuilder::with_id("quit", "Exit").build(app)?;

    let menu = MenuBuilder::new(app)
        .items(&[&open, &cancel, &sep, &quit])
        .build()?;

    TrayIconBuilder::with_id(TRAY_ID)
        .icon(tauri::include_image!("icons/off-icon/32x32.png"))
        .menu(&menu)
        .tooltip("Shutdown Scheduler")
        .on_menu_event(|app, event| match event.id.as_ref() {
            "open" => {
                if let Some(w) = app.get_webview_window("main") {
                    let _ = w.show();
                    let _ = w.set_focus();
                }
            }
            "cancel" => {
                let _ = crate::commands::cancel_shutdown_internal(app);
            }
            "quit" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                let app = tray.app_handle();
                if let Some(w) = app.get_webview_window("main") {
                    let _ = w.show();
                    let _ = w.set_focus();
                }
            }
        })
        .build(app)?;

    Ok(())
}

pub fn set_active_icon(app: &AppHandle) {
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        let _ = tray.set_icon(Some(tauri::include_image!("icons/on-icon/32x32.png")));
    }
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.set_icon(tauri::include_image!("icons/on-icon/icon.ico"));
    }
}

pub fn set_idle_icon(app: &AppHandle) {
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        let _ = tray.set_icon(Some(tauri::include_image!("icons/off-icon/32x32.png")));
    }
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.set_icon(tauri::include_image!("icons/off-icon/icon.ico"));
    }
}
