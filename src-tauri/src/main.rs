// 隐藏 Windows 控制台窗口（release 模式）
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::sync::Mutex;
use std::time::Duration;

use tauri::{
    AppHandle, Emitter, Manager, RunEvent,
    menu::{MenuBuilder, MenuItemBuilder},
    tray::TrayIconBuilder,
    WindowEvent,
};
use tauri_plugin_global_shortcut::GlobalShortcutExt;
use windows::Win32::System::DataExchange::GetClipboardSequenceNumber;

mod models;
mod commands;

use models::*;

fn main() {
    // 设置 panic hook：release 模式 panic = abort 不会打印信息，hook 可以写入日志
    std::panic::set_hook(Box::new(|info| {
        let msg = if let Some(s) = info.payload().downcast_ref::<&str>() {
            s.to_string()
        } else if let Some(s) = info.payload().downcast_ref::<String>() {
            s.clone()
        } else {
            "Unknown panic".to_string()
        };
        let location = if let Some(loc) = info.location() {
            format!("{}:{}", loc.file(), loc.line())
        } else {
            "unknown location".to_string()
        };
        let full = format!("PANIC at {} - {}", location, msg);
        // 直接写入文件，不依赖可能已损坏的状态
        let path = log_path();
        let timestamp = chrono::Local::now().format("%H:%M:%S");
        let line = format!("[{}] {}\n", timestamp, full);
        if let Ok(mut f) = std::fs::OpenOptions::new().create(true).append(true).open(&path) {
            use std::io::Write;
            let _ = f.write_all(line.as_bytes());
        }
    }));

    log_msg("=== Запуск ClipMate (Tauri 2.0) ===");

    // 加载数据
    let mut history = load_history();
    let settings = load_settings();
    set_screenshots_dir(settings.screenshots_dir.as_deref());
    let next_id = history.iter().map(|i| i.id).max().unwrap_or(0) + 1;

    // 启动时按 max_items 裁剪历史（避免已有条数超过设置上限）
    let max = settings.max_items;
    if history.len() > max {
        let removed = history.len() - max;
        // 从末尾移除非固定条目
        let mut to_remove = removed;
        while to_remove > 0 {
            if let Some(pos) = history.iter().rposition(|i| !i.pinned) {
                history.remove(pos);
                to_remove -= 1;
            } else {
                break;
            }
        }
        log_msg(&format!("Обрезка при запуске: удалено записей: {} (лимит {})", removed - to_remove, max));
        save_history(&history);
    }

    log_msg(&format!("Загружено записей: {}, макет: {}", history.len(), settings.layout));

    let auto_start_label = if settings.auto_start { "Автозапуск ✓" } else { "Автозапуск" };
    let settings_clone = settings.clone();

    let state = AppState {
        history: Mutex::new(history),
        settings: Mutex::new(settings),
        last_clipboard_text: Mutex::new(String::new()),
        last_clipboard_image_hash: Mutex::new(String::new()),
        visible: Mutex::new(false),
        next_id: Mutex::new(next_id),
        last_shown: Mutex::new(std::time::Instant::now() - Duration::from_secs(10)),
        autostart_menu_text: Mutex::new(auto_start_label.to_string()),
        keep_open: Mutex::new(false),
        external_hwnd: Mutex::new(None),
    };

    log_msg("Сборка приложения Tauri...");

    let result = tauri::Builder::default()
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_autostart::init(tauri_plugin_autostart::MacosLauncher::LaunchAgent, Some(vec![])))
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            log_msg("Запущен второй экземпляр, фокус на существующем окне");
            if let Some(window) = app.get_webview_window("main") {
                crate::commands::remember_external_window(app, window.hwnd().ok().map(|h| h.0 as isize).unwrap_or(0));
                crate::commands::position_window(&window, app);
                let _ = window.show();
                let _ = window.set_skip_taskbar(true);
                let _ = window.set_focus();
                let _ = window.emit("window-shown", ());
                if let Some(state) = app.try_state::<AppState>() {
                    if let Ok(mut last_shown) = state.last_shown.lock() {
                        *last_shown = std::time::Instant::now();
                    }
                }
            }
        }))
        .manage(state)
        .setup(move |app| {
            log_msg("Начало setup-колбэка");

            // 托盘菜单（安全处理，失败不 panic）
            let show_item = match MenuItemBuilder::with_id("show", "Показать ClipMate").build(app) {
                Ok(item) => item,
                Err(e) => {
                    log_msg(&format!("Не удалось создать пункт меню трея: {}", e));
                    return Ok(());
                }
            };
            let autostart_item = match MenuItemBuilder::with_id("autostart", auto_start_label).build(app) {
                Ok(item) => item,
                Err(e) => {
                    log_msg(&format!("Не удалось создать пункт меню трея: {}", e));
                    return Ok(());
                }
            };
            let quit_item = match MenuItemBuilder::with_id("quit", "Выход").build(app) {
                Ok(item) => item,
                Err(e) => {
                    log_msg(&format!("Не удалось создать пункт меню трея: {}", e));
                    return Ok(());
                }
            };

            let menu = match MenuBuilder::new(app)
                .item(&show_item)
                .separator()
                .item(&autostart_item)
                .separator()
                .item(&quit_item)
                .build()
            {
                Ok(m) => m,
                Err(e) => {
                    log_msg(&format!("Не удалось создать меню трея: {}", e));
                    return Ok(());
                }
            };

            log_msg("Меню трея создано");

            // 提前 clone autostart_item 供后续 settings-updated 监听使用
            let autostart_item_for_listener = autostart_item.clone();

            // 托盘图标：安全加载，失败则跳过托盘
            let icon_result = app.default_window_icon().cloned();
            if let Some(icon) = icon_result {
                match TrayIconBuilder::with_id("main")
                    .icon(icon)
                    .menu(&menu)
                    .tooltip(&format!("ClipMate v{}", env!("CARGO_PKG_VERSION")))
                    .on_menu_event(move |app, event| {
                        match event.id.as_ref() {
                            "show" => {
                                if let Some(window) = app.get_webview_window("main") {
                                    crate::commands::remember_external_window(app, window.hwnd().ok().map(|h| h.0 as isize).unwrap_or(0));
                                    crate::commands::position_window(&window, app);
                                    let _ = window.show();
                                    let _ = window.set_skip_taskbar(true);
                                    let _ = window.set_focus();
                                    let _ = window.emit("window-shown", ());
                                    if let Some(state) = app.try_state::<AppState>() {
                                        if let Ok(mut last_shown) = state.last_shown.lock() {
                                            *last_shown = std::time::Instant::now();
                                        }
                                    }
                                }
                            }
                            "autostart" => {
                                if let Some(state) = app.try_state::<AppState>() {
                                    if let Ok(mut settings) = state.settings.lock() {
                                        settings.auto_start = !settings.auto_start;
                                        let enable = settings.auto_start;
                                        save_settings(&settings);
                                        // 更新托盘菜单文字
                                        let label = if enable { "Автозапуск ✓" } else { "Автозапуск" };
                                        let _ = autostart_item.set_text(label);
                                        if let Ok(mut text) = state.autostart_menu_text.lock() {
                                            *text = label.to_string();
                                        }
                                        {
                                            use tauri_plugin_autostart::ManagerExt;
                                            let manager = app.autolaunch();
                                            if enable {
                                                match manager.enable() {
                                                    Ok(_) => log_msg("Автозапуск включён"),
                                                    Err(e) => log_msg(&format!("Не удалось включить автозапуск: {}", e)),
                                                }
                                            } else {
                                                match manager.disable() {
                                                    Ok(_) => log_msg("Автозапуск отключён"),
                                                    Err(e) => log_msg(&format!("Не удалось отключить автозапуск: {}", e)),
                                                }
                                            }
                                        }
                                    }
                                }
                                // 通知前端设置已变更
                                let _ = app.emit("settings-updated", ());
                            }
                            "quit" => {
                                app.exit(0);
                            }
                            _ => {}
                        }
                    })
                    .build(app)
                {
                    Ok(_) => log_msg("Иконка трея создана"),
                    Err(e) => log_msg(&format!("Не удалось создать иконку трея: {}", e)),
                }
            } else {
                log_msg("Внимание: не удалось загрузить иконку окна по умолчанию, трей пропущен");
            }

            let app_handle = app.handle().clone();

            commands::start_foreground_tracker(app_handle.clone());
            commands::start_dock_bounds_watcher(app_handle.clone());
            commands::start_hover_auto_hide(app_handle.clone());

            // 设置窗口位置
            if let Some(window) = app.get_webview_window("main") {
                log_msg("Окно получено, задаём позицию...");
                commands::position_window(&window, &app_handle);

                // 确保窗口不出现在任务栏（只显示托盘图标）
                let _ = window.set_skip_taskbar(true);

                // По умолчанию окно не прячется при потере фокуса и остаётся
                // поверх других окон, чтобы его можно было закрыть только
                // намеренно (Esc, трей или глобальная горячая клавиша).
                let _ = window.set_always_on_top(settings_clone.pin_window);

                // 初始显示时触发入场动画
                let _ = window.emit("window-shown", ());

                // 窗口失焦隐藏（带保护期）
                let app_h = app_handle.clone();
                window.on_window_event(move |event| {
                    match event {
                        WindowEvent::Focused(false) => {
                            let app_h = app_h.clone();
                            std::thread::spawn(move || {
                                // 检查保护期
                                if let Some(state) = app_h.try_state::<AppState>() {
                                    if let Ok(last_shown) = state.last_shown.lock() {
                                        if last_shown.elapsed() < Duration::from_millis(1500) {
                                            return;
                                        }
                                    }
                                }

                                std::thread::sleep(Duration::from_millis(200));
                                if let Some(w) = app_h.get_webview_window("main") {
                                    // 再次检查保护期
                                    if let Some(state) = app_h.try_state::<AppState>() {
                                        if let Ok(last_shown) = state.last_shown.lock() {
                                            if last_shown.elapsed() < Duration::from_millis(1500) {
                                                return;
                                            }
                                        }
                                    }
                                    if !w.is_focused().unwrap_or(false) {
                                        // With clips selected for a sequence the operator
                                        // switches to the target field on purpose. Keep the
                                        // window there so the paste button stays reachable.
                                        let keep_open = app_h.try_state::<AppState>()
                                            .and_then(|s| s.keep_open.lock().ok().map(|v| *v))
                                            .unwrap_or(false);
                                        let pin_window = app_h.try_state::<AppState>()
                                            .and_then(|s| s.settings.lock().ok().map(|s| s.pin_window))
                                            .unwrap_or(false);
                                        if keep_open || pin_window {
                                            return;
                                        }
                                        // Пока открыт предпросмотр, окно специально
                                        // разворачивается и переезжает — фокус в этот
                                        // момент теряется, и прятать окно нельзя.
                                        let preview_open = crate::commands::PREVIEW_WINDOW_GEOMETRY
                                            .lock()
                                            .map(|g| g.is_some())
                                            .unwrap_or(false);
                                        if preview_open {
                                            return;
                                        }
                                        log_msg("Окно потеряло фокус, скрываем автоматически");
                                        let _ = w.hide();
                                    }
                                }
                            });
                        }
                        WindowEvent::ScaleFactorChanged { .. } => {
                            if let Some(w) = app_h.get_webview_window("main") {
                                commands::position_window(&w, &app_h);
                            }
                        }
                        WindowEvent::Destroyed => {
                            log_msg("Окно уничтожено");
                        }
                        _ => {}
                    }
                });
            } else {
                log_msg("Внимание: не удалось получить главное окно");
            }

            // 注册全局快捷键
            let shortcut = settings_clone.toggle_shortcut.clone();
            register_global_shortcut(&app_handle, &shortcut);
            let sequence_shortcut = settings_clone.sequence_shortcut.clone();
            commands::register_sequence_shortcut(&app_handle, &sequence_shortcut);

            // 启动剪贴板监听线程
            start_clipboard_watcher(app_handle.clone());

            // 启动时执行一次全面清理
            {
                if let Some(state) = app_handle.try_state::<AppState>() {
                    let max_storage_mb = if let Ok(settings) = state.settings.lock() {
                        settings.max_storage_mb
                    } else { 200 };
                    if let Ok(history) = state.history.lock() {
                        cleanup_old_images(&history, max_storage_mb);
                        log_msg(&format!("Очистка при запуске завершена, каталог изображений {:.1} МБ", get_images_total_size() as f64 / 1024.0 / 1024.0));
                    }
                }
            }

            // 定期清理（每 6 小时）
            let app_h_cleanup = app_handle.clone();
            std::thread::spawn(move || {
                loop {
                    std::thread::sleep(Duration::from_secs(6 * 60 * 60));
                    if let Some(state) = app_h_cleanup.try_state::<AppState>() {
                        let max_storage_mb = if let Ok(settings) = state.settings.lock() {
                            settings.max_storage_mb
                        } else { 200 };
                        if let Ok(history) = state.history.lock() {
                            cleanup_old_images(&history, max_storage_mb);
                            log_msg(&format!("Плановая очистка завершена, каталог изображений {:.1} МБ", get_images_total_size() as f64 / 1024.0 / 1024.0));
                        }
                    }
                }
            });

            // Проверка обновлений отключена: приложение собирается из форка,
            // и апстримный установщик перезаписал бы локализацию и правки.

            // 监听 settings-updated 事件，同步托盘菜单文字
            use tauri::Listener;
            let app_h_listen = app_handle.clone();
            app.listen("settings-updated", move |_| {
                let state = app_h_listen.state::<AppState>();
                if let Ok(label) = state.autostart_menu_text.lock() {
                    let _ = autostart_item_for_listener.set_text(label.as_str());
                };
            });

            log_msg("Setup завершён");
            Ok(())
        })
        .on_page_load(|_webview, payload| {
            log_msg(&format!(
                "Загрузка страницы: {} ({:?})",
                payload.url(),
                payload.event()
            ));
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_history,
            commands::get_settings,
            commands::list_monitors,
            commands::set_ui_scale,
            commands::pick_screenshots_folder,
            commands::save_settings_cmd,
            commands::delete_item,
            commands::pin_item,
            commands::update_item,
            commands::clear_history,
            commands::clear_pinned,
            commands::paste_item,
            commands::paste_text,
            commands::paste_at_cursor,
            commands::paste_item_at_cursor,
            commands::copy_text,
            commands::copy_item,
            commands::copy_image,
            commands::get_image_url,
            commands::get_image_data_url,
            commands::get_thumbnail_data_url,
            commands::set_preview_window,
            commands::set_dialog_window,
            commands::open_preview_window,
            commands::close_preview_window,
            commands::start_preview_drag,
            commands::get_storage_info,
            commands::toggle_window,
            commands::hide_window,
            commands::set_keep_open,
            commands::show_window,
            commands::check_for_update,
            commands::skip_update_version,
            commands::set_autostart,
        ])
        .build(tauri::generate_context!());

    match result {
        Ok(app) => {
            log_msg("Сборка Tauri успешна, запуск");
            app.run(|_app_handle, event| {
                if let RunEvent::Exit = event {
                    log_msg("Выход ClipMate");
                }
            });
        }
        Err(e) => {
            log_msg(&format!("Сборка Tauri не удалась: {}", e));
            // 等待日志写入
            std::thread::sleep(Duration::from_millis(100));
        }
    }
}

// ─── 剪贴板图片编码 ────────────────────────────────────────────

/// 将剪贴板 RGBA 数据编码为 PNG，健壮处理数据长度不匹配
fn encode_clipboard_image(data: &[u8], width: usize, height: usize) -> Result<Vec<u8>, String> {
    let expected_len = width * height * 4;

    if data.len() == expected_len {
        // 标准情况：数据长度完全匹配
        let rgba = image::RgbaImage::from_raw(width as u32, height as u32, data.to_vec())
            .ok_or_else(|| format!("from_raw не удался: {}x{} нужно {} байт, получено {} байт", width, height, expected_len, data.len()))?;
        let mut buf = Vec::new();
        let mut cursor = std::io::Cursor::new(&mut buf);
        rgba.write_to(&mut cursor, image::ImageFormat::Png)
            .map_err(|e| format!("Ошибка кодирования PNG: {}", e))?;
        Ok(buf)
    } else if data.len() > expected_len {
        // 数据比预期多：可能包含行对齐填充（DIB stride），尝试逐行提取
        log_msg(&format!("Данные изображения длиннее ожидаемого: ожидалось {} байт, получено {} байт, пробуем выравнивание строк", expected_len, data.len()));

        // 计算可能的 stride（每行字节数，向上取整到4字节）
        let row_bytes = width * 4;
        let stride = (row_bytes + 3) & !3; // 4字节对齐

        if data.len() >= stride * height {
            let mut clean_data = Vec::with_capacity(expected_len);
            for y in 0..height {
                let offset = y * stride;
                clean_data.extend_from_slice(&data[offset..offset + row_bytes]);
            }
            let rgba = image::RgbaImage::from_raw(width as u32, height as u32, clean_data)
                .ok_or_else(|| "from_raw не удался даже после выравнивания строк".to_string())?;
            let mut buf = Vec::new();
            let mut cursor = std::io::Cursor::new(&mut buf);
            rgba.write_to(&mut cursor, image::ImageFormat::Png)
                .map_err(|e| format!("Ошибка кодирования PNG: {}", e))?;
            Ok(buf)
        } else {
            // stride 不匹配，直接截断到期望长度尝试
            log_msg(&format!("Несовпадение stride (stride={}, нужно {}), пробуем обрезку", stride, data.len() / height));
            let truncated = &data[..expected_len.min(data.len())];
            let mut padded = truncated.to_vec();
            padded.resize(expected_len, 0);

            let rgba = image::RgbaImage::from_raw(width as u32, height as u32, padded)
                .ok_or_else(|| format!("from_raw не удался после обрезки: {}x{}", width, height))?;
            let mut buf = Vec::new();
            let mut cursor = std::io::Cursor::new(&mut buf);
            rgba.write_to(&mut cursor, image::ImageFormat::Png)
                .map_err(|e| format!("Ошибка кодирования PNG: {}", e))?;
            Ok(buf)
        }
    } else {
        // 数据比预期少：填充零
        log_msg(&format!("Данных изображения недостаточно: ожидалось {} байт, получено {} байт, дополняем нулями", expected_len, data.len()));
        let mut padded = data.to_vec();
        padded.resize(expected_len, 0);

        let rgba = image::RgbaImage::from_raw(width as u32, height as u32, padded)
            .ok_or_else(|| format!("from_raw не удался после дополнения: {}x{}", width, height))?;
        let mut buf = Vec::new();
        let mut cursor = std::io::Cursor::new(&mut buf);
        rgba.write_to(&mut cursor, image::ImageFormat::Png)
            .map_err(|e| format!("Ошибка кодирования PNG: {}", e))?;
        Ok(buf)
    }
}

// ─── 全局快捷键 ────────────────────────────────────────────────

fn register_global_shortcut(app: &AppHandle, shortcut: &str) {
    let gs = app.global_shortcut();
    let _ = gs.unregister(shortcut);

    if let Err(e) = gs.on_shortcut(shortcut, move |app, _shortcut, event| {
        use tauri_plugin_global_shortcut::ShortcutState;
        if event.state != ShortcutState::Pressed {
            return;
        }
            if let Some(window) = app.get_webview_window("main") {
                if window.is_visible().unwrap_or(false) {
                    let _ = window.hide();
                } else {
                    crate::commands::remember_external_window(app, window.hwnd().ok().map(|h| h.0 as isize).unwrap_or(0));
                    crate::commands::position_window(&window, app);
                    let _ = window.show();
                    let _ = window.set_skip_taskbar(true);
                    let _ = window.set_focus();
                    let _ = window.emit("window-shown", ());
                    if let Some(state) = app.try_state::<AppState>() {
                        if let Ok(mut last_shown) = state.last_shown.lock() {
                            *last_shown = std::time::Instant::now();
                        }
                    }
                }
            }
    }) {
        log_msg(&format!("Не удалось зарегистрировать горячую клавишу: {}", e));
        if shortcut != "Ctrl+Shift+V" {
            log_msg("Откат к горячей клавише по умолчанию Ctrl+Shift+V");
            let _ = gs.on_shortcut("Ctrl+Shift+V", move |app, _shortcut, event| {
                use tauri_plugin_global_shortcut::ShortcutState;
                if event.state != ShortcutState::Pressed { return; }
                if let Some(window) = app.get_webview_window("main") {
                    if window.is_visible().unwrap_or(false) { let _ = window.hide(); }
                    else {
                        crate::commands::remember_external_window(app, window.hwnd().ok().map(|h| h.0 as isize).unwrap_or(0));
                        crate::commands::position_window(&window, app);
                        let _ = window.show(); let _ = window.set_skip_taskbar(true); let _ = window.set_focus();
                        let _ = window.emit("window-shown", ());
                        if let Some(state) = app.try_state::<AppState>() {
                            if let Ok(mut last_shown) = state.last_shown.lock() {
                                *last_shown = std::time::Instant::now();
                            }
                        }
                    }
                }
            });
        }
        return;
    }

    log_msg(&format!("Глобальная горячая клавиша зарегистрирована: {}", shortcut));
}

/// 重新注册快捷键：先注销旧的，再注册新的
pub fn reregister_global_shortcut(app: &AppHandle, old_shortcut: &str, new_shortcut: &str) {
    let gs = app.global_shortcut();
    let _ = gs.unregister(old_shortcut);
    log_msg(&format!("Старая горячая клавиша снята: {}", old_shortcut));
    register_global_shortcut(app, new_shortcut);
}

// ─── Win32 剪贴板图片读取回退 ──────────────────────────────────

/// Fast non-locking check whether the clipboard currently holds an image format.
#[cfg(target_os = "windows")]
fn has_clipboard_image_format() -> bool {
    use windows::Win32::System::DataExchange::{
        IsClipboardFormatAvailable, RegisterClipboardFormatW,
    };
    const CF_DIB: u32 = 8;
    const CF_DIBV5: u32 = 17;
    unsafe {
        if IsClipboardFormatAvailable(CF_DIB).is_ok()
            || IsClipboardFormatAvailable(CF_DIBV5).is_ok()
        {
            return true;
        }
        let png_format = RegisterClipboardFormatW(windows::core::w!("PNG"));
        png_format != 0 && IsClipboardFormatAvailable(png_format).is_ok()
    }
}

/// 当 arboard 无法读取剪贴板图片时，使用 Win32 API 直接读取
#[cfg(target_os = "windows")]
fn read_clipboard_image_win32() -> Option<(Vec<u8>, usize, usize)> {
    use windows::Win32::System::DataExchange::{
        OpenClipboard, CloseClipboard, GetClipboardData,
        IsClipboardFormatAvailable, RegisterClipboardFormatW,
    };
    use windows::Win32::Foundation::{HWND, HGLOBAL};

    unsafe {
        if OpenClipboard(HWND(std::ptr::null_mut())).is_err() {
            log_msg("Резерв Win32: не удалось открыть буфер обмена");
            return None;
        }

        let result = 'outer: {
            // 1. 尝试 CF_PNG（最可靠，直接获取 PNG 原始字节）
            let png_format = RegisterClipboardFormatW(windows::core::w!("PNG"));
            if png_format != 0 {
                if IsClipboardFormatAvailable(png_format).is_ok() {
                    if let Ok(handle) = GetClipboardData(png_format) {
                        if let Some(data) = read_global_memory(HGLOBAL(handle.0)) {
                            log_msg(&format!("Резерв Win32: получен CF_PNG ({} байт)", data.len()));
                            if let Ok(img) = image::load_from_memory(&data) {
                                let (w, h) = (img.width() as usize, img.height() as usize);
                                break 'outer Some((data, w, h));
                            }
                        }
                    }
                }
            }

            // 2. 尝试 CF_DIBV5（格式 ID = 17）
            let cf_dibv5: u32 = 17;
            if IsClipboardFormatAvailable(cf_dibv5).is_ok() {
                if let Ok(handle) = GetClipboardData(cf_dibv5) {
                    if let Some(data) = read_global_memory(HGLOBAL(handle.0)) {
                        log_msg(&format!("Резерв Win32: получен CF_DIBV5 ({} байт)", data.len()));
                        if let Some((png_bytes, w, h)) = convert_dib_to_png(&data) {
                            break 'outer Some((png_bytes, w, h));
                        }
                    }
                }
            }

            // 3. 尝试 CF_DIB（DIB 格式 ID = 8）
            let cf_dib: u32 = 8;
            if IsClipboardFormatAvailable(cf_dib).is_ok() {
                if let Ok(handle) = GetClipboardData(cf_dib) {
                    if let Some(data) = read_global_memory(HGLOBAL(handle.0)) {
                        log_msg(&format!("Резерв Win32: получен CF_DIB ({} байт)", data.len()));
                        if let Some((png_bytes, w, h)) = convert_dib_to_png(&data) {
                            break 'outer Some((png_bytes, w, h));
                        }
                    }
                }
            }

            log_msg("Резерв Win32: в буфере обмена нет подходящего формата изображения");
            None
        };

        let _ = CloseClipboard();
        result
    }
}

/// 读取 Win32 全局内存句柄中的数据
#[cfg(target_os = "windows")]
unsafe fn read_global_memory(handle: windows::Win32::Foundation::HGLOBAL) -> Option<Vec<u8>> {
    use windows::Win32::System::Memory::{GlobalLock, GlobalUnlock, GlobalSize};

    let ptr = GlobalLock(handle);
    if ptr.is_null() {
        return None;
    }
    let size = GlobalSize(handle) as usize;
    if size == 0 {
        let _ = GlobalUnlock(handle);
        return None;
    }
    let data = std::slice::from_raw_parts(ptr as *const u8, size).to_vec();
    let _ = GlobalUnlock(handle);
    Some(data)
}

/// 将 DIB（设备无关位图）数据转换为 PNG
#[cfg(target_os = "windows")]
fn convert_dib_to_png(dib_data: &[u8]) -> Option<(Vec<u8>, usize, usize)> {
    if dib_data.len() < 40 {
        log_msg(&format!("DIB-данные слишком короткие: {} байт", dib_data.len()));
        return None;
    }

    // 解析 BITMAPINFOHEADER（40字节）
    let bi_size = u32::from_le_bytes(dib_data[0..4].try_into().ok()?) as usize;
    let bi_width = i32::from_le_bytes(dib_data[4..8].try_into().ok()?) as usize;
    let bi_height_raw = i32::from_le_bytes(dib_data[8..12].try_into().ok()?);
    let bi_bit_count = u16::from_le_bytes(dib_data[14..16].try_into().ok()?) as usize;
    let bi_compression = u32::from_le_bytes(dib_data[16..20].try_into().ok()?);

    let top_down = bi_height_raw < 0;
    let bi_height = if top_down { -bi_height_raw as usize } else { bi_height_raw as usize };

    log_msg(&format!("DIB: {}x{}, {} бит, compression={}, top_down={}",
        bi_width, bi_height, bi_bit_count, bi_compression, top_down));

    // 支持的压缩格式：
    //   0 = BI_RGB（无压缩）
    //   3 = BI_BITFIELDS（32位下带颜色掩码，像素数据仍是未压缩 BGRA）
    //   4 = BI_JPEG / 5 = BI_PNG（剪贴板中不应出现，但记录日志）
    if bi_compression != 0 && bi_compression != 3 {
        log_msg(&format!("Формат сжатия DIB не поддерживается: compression={} (0=без сжатия, 3=BI_BITFIELDS)", bi_compression));
        return None;
    }
    if bi_bit_count != 32 && bi_bit_count != 24 {
        log_msg(&format!("Глубина цвета DIB не поддерживается: {} бит (только 24/32)", bi_bit_count));
        return None;
    }

    // Only BITMAPINFOHEADER (40 bytes) appends 3 DWORD color masks (12 bytes)
    // after the header for BI_BITFIELDS; BITMAPV4HEADER (108) and BITMAPV5HEADER
    // (124) already include the masks inside bi_size.
    let mask_size = if bi_size == 40 && bi_compression == 3 { 12usize } else { 0 };
    let pixel_data_offset = bi_size + mask_size;
    if pixel_data_offset >= dib_data.len() {
        log_msg(&format!("Смещение пиксельных данных DIB вне диапазона: offset={}, len={}", pixel_data_offset, dib_data.len()));
        return None;
    }

    let pixels = &dib_data[pixel_data_offset..];
    let bytes_per_pixel = bi_bit_count / 8;
    let row_bytes = bi_width * bytes_per_pixel;
    let row_stride = (row_bytes + 3) & !3; // 4字节对齐

    if pixels.len() < row_stride * bi_height {
        log_msg(&format!("Недостаточно пиксельных данных DIB: нужно {} байт, получено {} байт",
            row_stride * bi_height, pixels.len()));
        return None;
    }

    // 转换 BGR/BGRA → RGBA，同时处理 top-down/bottom-up
    let mut rgba_data = Vec::with_capacity(bi_width * bi_height * 4);
    for y in 0..bi_height {
        let src_y = if top_down { y } else { bi_height - 1 - y };
        let row_start = src_y * row_stride;
        for x in 0..bi_width {
            let pixel_start = row_start + x * bytes_per_pixel;
            if pixel_start + bytes_per_pixel > pixels.len() { break; }
            let b = pixels[pixel_start];
            let g = pixels[pixel_start + 1];
            let r = pixels[pixel_start + 2];
            let a = if bytes_per_pixel == 4 { pixels[pixel_start + 3] } else { 255 };
            rgba_data.extend_from_slice(&[r, g, b, a]);
        }
    }

    // 编码为 PNG
    match image::RgbaImage::from_raw(bi_width as u32, bi_height as u32, rgba_data) {
        Some(img) => {
            let mut buf = Vec::new();
            let mut cursor = std::io::Cursor::new(&mut buf);
            match img.write_to(&mut cursor, image::ImageFormat::Png) {
                Ok(_) => Some((buf, bi_width, bi_height)),
                Err(e) => {
                    log_msg(&format!("Ошибка кодирования DIB в PNG: {}", e));
                    None
                }
            }
        }
        None => {
            log_msg("Не удалось преобразовать DIB в RGBA: from_raw вернул None");
            None
        }
    }
}

// ─── 剪贴板监听 ────────────────────────────────────────────────

fn start_clipboard_watcher(app: AppHandle) {
    std::thread::spawn(move || {
        let mut last_text = String::new();
        let mut last_image_hash = String::new();
        let mut last_save = std::time::Instant::now() - Duration::from_secs(10);
        let mut clipboard_fail_count: u32 = 0; // 连续失败计数
        let mut last_clipboard_err_logged = false;
        let mut img_err_count: u32 = 0; // 图片读取错误计数
        let mut last_seq: Option<u32> = None;
        let mut history_dirty = false;

        loop {
            std::thread::sleep(Duration::from_millis(200));

            if history_dirty && last_save.elapsed() > Duration::from_millis(800) {
                if let Some(state) = app.try_state::<AppState>() {
                    if let Ok(history) = state.history.lock() {
                        save_history(&history);
                        last_save = std::time::Instant::now();
                        history_dirty = false;
                    }
                }
            }

            // The clipboard is unchanged between writes. Without this guard the
            // watcher treats the same image as a fresh copy on every tick, bumps
            // its timestamp and forces a full frontend re-render (visible flicker).
            let seq = unsafe { GetClipboardSequenceNumber() };
            if last_seq == Some(seq) {
                continue;
            }

            let mut clipboard = match arboard::Clipboard::new() {
                Ok(cb) => {
                    if clipboard_fail_count > 0 {
                        log_msg(&format!("Доступ к буферу обмена восстановлен (неудач подряд до этого: {})", clipboard_fail_count));
                    }
                    clipboard_fail_count = 0;
                    last_clipboard_err_logged = false;
                    cb
                }
                Err(e) => {
                    clipboard_fail_count += 1;
                    if !last_clipboard_err_logged {
                        log_msg(&format!("Ошибка доступа к буферу обмена (попытка {}): {}", clipboard_fail_count, e));
                        last_clipboard_err_logged = true;
                    }
                    continue;
                }
            };
            last_seq = Some(seq);

            // Incognito mode: advance the sequence marker so a later opt-in
            // does not replay clips copied while capture was disabled.
            let capture_enabled = app.try_state::<AppState>()
                .and_then(|s| s.settings.lock().ok().map(|guard| guard.capture_enabled))
                .unwrap_or(true);
            if !capture_enabled {
                continue;
            }

            // 检查文字（注意：不能用 continue 跳过图片检查）
            let mut text_processed = false;
            match clipboard.get_text() {
                Ok(text) if !text.is_empty() && text != last_text => {
                    log_msg(&format!("Текст в буфере обмена: {}...", &text.chars().take(50).collect::<String>()));
                    last_text = text.clone();
                    last_image_hash.clear();

                    if let Some(state) = app.try_state::<AppState>() {
                        if let Ok(mut history) = state.history.lock() {
                            if let Ok(mut next_id) = state.next_id.lock() {
                                // 去重：已存在则移到最前面（更新时间），不存在则新增
                                let dup_pos = history.iter().position(|i| matches!(&i.content, ClipContent::Text { content } if *content == text));

                                if let Some(pos) = dup_pos {
                                    // 已存在：移到最前面，更新时间
                                    let mut item = history.remove(pos);
                                    item.time = chrono::Local::now().to_rfc3339();
                                    history.insert(0, item);

                                    let now = std::time::Instant::now();
                                    if now.duration_since(last_save) > Duration::from_millis(800) {
                                        save_history(&history);
                                        last_save = now;
                                        history_dirty = false;
                                    } else {
                                        history_dirty = true;
                                    }
                                    drop(history);

                                    if let Some(window) = app.get_webview_window("main") {
                                        let _ = window.emit("history-updated", ());
                                    }
                                } else {
                                    // 新条目
                                    let item = ClipItem {
                                        id: *next_id,
                                        content: ClipContent::Text { content: text },
                                        time: chrono::Local::now().to_rfc3339(),
                                        pinned: false,
                                        tags: Vec::new(),
                                        note: None,
                                        folder: None,
                                    };
                                    *next_id += 1;
                                    history.insert(0, item.clone());

                                    let max = if let Ok(settings) = state.settings.lock() {
                                        settings.max_items
                                    } else { 200 };
                                    while history.len() > max {
                                        if let Some(pos) = history.iter().rposition(|i| !i.pinned) {
                                            history.remove(pos);
                                        } else { break; }
                                    }

                                    let now = std::time::Instant::now();
                                    if now.duration_since(last_save) > Duration::from_millis(800) {
                                        save_history(&history);
                                        last_save = now;
                                        history_dirty = false;
                                    } else {
                                        history_dirty = true;
                                    }
                                    drop(history);

                                    if let Some(window) = app.get_webview_window("main") {
                                        let _ = window.emit("history-updated", ());
                                    }
                                }
                                text_processed = true;
                            }
                        }
                    }
                }
                _ => {}
            }

            // Only attempt image decoding when the clipboard actually advertises an image format.
            let image_result: Option<(Vec<u8>, usize, usize)> = if !has_clipboard_image_format() {
                None
            } else {
                match clipboard.get_image() {
                    Ok(img) => {
                        let img_data: Vec<u8> = img.bytes.to_vec();
                        match encode_clipboard_image(&img_data, img.width, img.height) {
                            Ok(png_data) => Some((png_data, img.width, img.height)),
                            Err(e) => {
                                log_msg(&format!("Ошибка кодирования изображения arboard: {}, пробуем резерв Win32", e));
                                read_clipboard_image_win32()
                            }
                        }
                    }
                    Err(e) => {
                        img_err_count += 1;
                        if img_err_count <= 3 || img_err_count % 100 == 0 {
                            log_msg(&format!("Ошибка чтения изображения arboard (попытка {}): {}, пробуем резерв Win32", img_err_count, e));
                        }
                        read_clipboard_image_win32()
                    }
                }
            };

            if let Some((png_data, img_w, img_h)) = image_result {
                // 用 PNG 数据计算 hash 去重
                let hash = compute_image_hash(&png_data);
                if hash != last_image_hash {
                    log_msg(&format!("Изображение в буфере обмена изменилось ({}x{}, {} байт)", img_w, img_h, png_data.len()));
                    last_image_hash = hash.clone();
                    if !text_processed {
                        last_text.clear();
                    }

                    if let Some(state) = app.try_state::<AppState>() {
                        if let Ok(mut history) = state.history.lock() {
                            if let Ok(mut next_id) = state.next_id.lock() {
                                let id = *next_id;
                                let preview = format!("Изображение ({}x{})", img_w, img_h);

                                let file_path = images_dir().join(format!("{}.png", id));
                                let write_ok = std::fs::write(&file_path, &png_data).is_ok();
                                if !write_ok {
                                    log_msg(&format!("Не удалось записать файл изображения: {:?}", file_path));
                                    continue;
                                }
                                log_msg(&format!("Изображение сохранено: {}.png ({} КБ)", id, png_data.len() / 1024));

                                // 生成缩略图
                                generate_and_save_thumbnail(&png_data, id);

                                {
                                    let file_url = format!("file:///{}", file_path.to_string_lossy().replace('\\', "/"));

                                    let item = ClipItem {
                                        id,
                                        content: ClipContent::Image {
                                            path: file_url,
                                            preview,
                                        },
                                        time: chrono::Local::now().to_rfc3339(),
                                        pinned: false,
                                        tags: Vec::new(),
                                        note: None,
                                        folder: None,
                                    };
                                    *next_id += 1;
                                    history.insert(0, item);

                                    let max = if let Ok(settings) = state.settings.lock() {
                                        settings.max_items
                                    } else { 200 };
                                    while history.len() > max {
                                        if let Some(pos) = history.iter().rposition(|i| !i.pinned) {
                                            history.remove(pos);
                                        } else { break; }
                                    }

                                    let now = std::time::Instant::now();
                                    if now.duration_since(last_save) > Duration::from_millis(800) {
                                        save_history(&history);
                                        last_save = now;
                                    }
                                    drop(history);

                                    if let Some(window) = app.get_webview_window("main") {
                                        let _ = window.emit("history-updated", ());
                                    }
                                }
                            }
                        }
                    }
                } else {
                    // 图片 hash 与上次相同（重复复制同一张图），将历史中的已有项移到最前面
                    if let Some(state) = app.try_state::<AppState>() {
                        if let Ok(mut history) = state.history.lock() {
                            // 找到 hash 匹配的图片项：通过重新计算已有图片的 hash 来匹配
                            let mut found_pos = None;
                            for (i, item) in history.iter().enumerate() {
                                if let ClipContent::Image { path, .. } = &item.content {
                                    // 读取图片文件计算 hash
                                    let local_path = path.trim_start_matches("file:///");
                                    let local_path = local_path.replace('/', "\\");
                                    if let Ok(data) = std::fs::read(&local_path) {
                                        let item_hash = compute_image_hash(&data);
                                        if item_hash == hash {
                                            found_pos = Some(i);
                                            break;
                                        }
                                    }
                                }
                            }
                            if let Some(pos) = found_pos {
                                let mut item = history.remove(pos);
                                item.time = chrono::Local::now().to_rfc3339();
                                history.insert(0, item);

                                let now = std::time::Instant::now();
                                if now.duration_since(last_save) > Duration::from_millis(800) {
                                    save_history(&history);
                                    last_save = now;
                                }
                                drop(history);

                                if let Some(window) = app.get_webview_window("main") {
                                    let _ = window.emit("history-updated", ());
                                }
                            }
                        }
                    }
                }
            }
        }
    });
}

#[cfg(all(test, target_os = "windows"))]
mod dib_tests {
    use super::convert_dib_to_png;

    #[test]
    fn dib_v5_bitfields_parses_without_extra_mask_offset() {
        // 2x2 32-bit BITMAPV5HEADER (124 bytes) with BI_BITFIELDS (compression=3)
        let mut dib = vec![0u8; 124 + 2 * 2 * 4];
        dib[0..4].copy_from_slice(&124u32.to_le_bytes()); // biSize = BITMAPV5HEADER
        dib[4..8].copy_from_slice(&2i32.to_le_bytes());   // width = 2
        dib[8..12].copy_from_slice(&(-2i32).to_le_bytes()); // top-down height = 2
        dib[12..14].copy_from_slice(&1u16.to_le_bytes()); // planes = 1
        dib[14..16].copy_from_slice(&32u16.to_le_bytes()); // 32 bpp
        dib[16..20].copy_from_slice(&3u32.to_le_bytes()); // BI_BITFIELDS
        for px in dib[124..].chunks_exact_mut(4) {
            px.copy_from_slice(&[0x10, 0x20, 0x30, 0xFF]);
        }
        let parsed = convert_dib_to_png(&dib);
        assert!(parsed.is_some(), "BITMAPV5HEADER with BI_BITFIELDS must parse cleanly");
        let (_png, w, h) = parsed.unwrap();
        assert_eq!((w, h), (2, 2));
    }
}
