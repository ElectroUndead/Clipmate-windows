use std::fs;
use std::os::windows::process::CommandExt;
use std::sync::Mutex;
use std::time::Duration;

use base64::Engine;
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter, Manager, State};
use tauri_plugin_global_shortcut::GlobalShortcutExt;

use crate::models::*;

pub const DEFAULT_SEQUENCE_PASTE_SHORTCUT: &str = "Ctrl+Shift+B";

/// Global shortcut for pasting the selected clips as one sequence. The
/// selection lives in the webview, so the shortcut only asks it to paste.
pub fn register_sequence_shortcut(app: &AppHandle, shortcut: &str) -> bool {
    let gs = app.global_shortcut();
    let _ = gs.unregister(shortcut);

    if let Err(e) = gs.on_shortcut(shortcut, move |app, _shortcut, event| {
        use tauri_plugin_global_shortcut::ShortcutState;
        if event.state != ShortcutState::Pressed {
            return;
        }
        if let Some(window) = app.get_webview_window("main") {
            let _ = window.emit("paste-sequence", ());
        }
    }) {
        log_msg(&format!("Не удалось зарегистрировать хоткей пакетной вставки {}: {}", shortcut, e));
        false
    } else {
        log_msg(&format!("Хоткей пакетной вставки зарегистрирован: {}", shortcut));
        true
    }
}

/// Pure geometry check: returns `Some(r_top)` if a topmost bottom bar/dock
/// with rect `(r_left, r_top, r_right, r_bottom)` sits at the bottom edge of
/// the monitor (`full_bottom`) and horizontally overlaps the ClipMate strip
/// `[panel_left, panel_right]`.
pub(crate) fn dock_bar_top_if_blocking(
    r_left: i32,
    r_top: i32,
    r_right: i32,
    r_bottom: i32,
    full_bottom: i32,
    work_top: i32,
    panel_left: i32,
    panel_right: i32,
) -> Option<i32> {
    let w = r_right - r_left;
    let h = r_bottom - r_top;
    if w < 30 || !(20..=260).contains(&h) {
        return None;
    }
    // Must touch or overhang the bottom edge of the monitor (ignores popups floating above the bar).
    if r_bottom < full_bottom - 24 || r_bottom > full_bottom + 64 {
        return None;
    }
    // Ignore auto-hidden bars parked at the very bottom (e.g. 2px strip) or absurdly tall bars.
    if r_top >= full_bottom - 8 || r_top <= work_top + 200 {
        return None;
    }
    // Must overlap the ClipMate panel horizontally.
    if r_left >= panel_right || r_right <= panel_left {
        return None;
    }
    Some(r_top)
}

/// Scans visible topmost bottom docks / traybars (standard Windows taskbar as
/// well as third-party floating bars such as RustyFiles) overlapping the
/// horizontal strip `[panel_left, panel_right]` and returns the lowest usable
/// bottom Y coordinate for the ClipMate panel.
fn effective_bottom_for_strip(
    work_bottom: i32,
    full_bottom: i32,
    work_top: i32,
    panel_left: i32,
    panel_right: i32,
) -> i32 {
    let mut eff_bottom = work_bottom;
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::Foundation::{BOOL, HWND, LPARAM, RECT};
        use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED};
        use windows::Win32::UI::WindowsAndMessaging::{
            EnumWindows, GetClassNameW, GetWindowLongW, GetWindowRect, GetWindowThreadProcessId,
            IsWindowVisible, GWL_EXSTYLE, WS_EX_TOOLWINDOW, WS_EX_TOPMOST,
        };

        struct ScanCtx {
            own_pid: u32,
            full_bottom: i32,
            work_top: i32,
            panel_left: i32,
            panel_right: i32,
            min_top: i32,
        }

        unsafe extern "system" fn enum_proc(hwnd: HWND, lparam: LPARAM) -> BOOL {
            let ctx = &mut *(lparam.0 as *mut ScanCtx);
            if !IsWindowVisible(hwnd).as_bool() {
                return BOOL(1);
            }
            let mut pid: u32 = 0;
            GetWindowThreadProcessId(hwnd, Some(&mut pid));
            if pid == 0 || pid == ctx.own_pid {
                return BOOL(1);
            }
            let ex = GetWindowLongW(hwnd, GWL_EXSTYLE);
            let is_topmost = (ex & WS_EX_TOPMOST.0 as i32) != 0;
            if !is_topmost {
                return BOOL(1);
            }
            let is_toolwin = (ex & WS_EX_TOOLWINDOW.0 as i32) != 0;
            if !is_toolwin {
                let mut cls = [0u16; 64];
                let len = GetClassNameW(hwnd, &mut cls) as usize;
                let cls_name = String::from_utf16_lossy(&cls[..len]);
                if cls_name != "Shell_TrayWnd" && cls_name != "Shell_SecondaryTrayWnd" {
                    return BOOL(1);
                }
            }
            let mut cloaked: u32 = 0;
            let _ = DwmGetWindowAttribute(
                hwnd,
                DWMWA_CLOAKED,
                &mut cloaked as *mut _ as *mut _,
                std::mem::size_of::<u32>() as u32,
            );
            if cloaked != 0 {
                return BOOL(1);
            }
            let mut r = RECT {
                left: 0,
                top: 0,
                right: 0,
                bottom: 0,
            };
            if GetWindowRect(hwnd, &mut r).is_ok() {
                if let Some(bar_top) = dock_bar_top_if_blocking(
                    r.left,
                    r.top,
                    r.right,
                    r.bottom,
                    ctx.full_bottom,
                    ctx.work_top,
                    ctx.panel_left,
                    ctx.panel_right,
                ) {
                    if bar_top < ctx.min_top {
                        ctx.min_top = bar_top;
                    }
                }
            }
            BOOL(1)
        }

        let mut ctx = ScanCtx {
            own_pid: std::process::id(),
            full_bottom,
            work_top,
            panel_left,
            panel_right,
            min_top: eff_bottom,
        };
        let _ = unsafe { EnumWindows(Some(enum_proc), LPARAM(&mut ctx as *mut ScanCtx as isize)) };
        eff_bottom = ctx.min_top.max(work_top + 200);
    }
    eff_bottom
}

/// Рабочая область, нижняя граница полного экрана и масштаб выбранного монитора.
fn selected_monitor_bounds_and_scale(app: &AppHandle) -> ((i32, i32, i32, i32), i32, f64) {
    let configured = app.try_state::<AppState>().and_then(|state| {
        state.settings.lock().ok().and_then(|s| s.monitor_index)
    });
    let monitors = app.available_monitors().unwrap_or_default();
    let monitor = configured
        .and_then(|idx| {
            if idx >= 0 { monitors.get(idx as usize).cloned() } else { None }
        })
        .or_else(|| app.primary_monitor().ok().flatten());

    if let Some(monitor) = monitor {
        let area = monitor.work_area();
        let full_pos = monitor.position();
        let full_size = monitor.size();
        let dpi_scale = monitor.scale_factor().max(0.5);
        let left = area.position.x;
        let top = area.position.y;
        let right = left + area.size.width as i32;
        let bottom = top + area.size.height as i32;
        let full_bottom = full_pos.y + full_size.height as i32;
        return ((left, top, right, bottom), full_bottom, dpi_scale);
    }
    let wa = get_work_area();
    (wa, wa.3, 1.0)
}

/// Рабочая область монитора, выбранного в настройках (None = основной).
pub(crate) fn selected_work_area(app: &AppHandle) -> (i32, i32, i32, i32) {
    selected_monitor_bounds_and_scale(app).0
}

/// Disables Windows 11 DWM rounded corners and 1px frame border on the docked strip.
pub(crate) fn apply_borderless_dwm(window: &tauri::WebviewWindow) {
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::Foundation::HWND;
        use windows::Win32::Graphics::Dwm::{
            DwmSetWindowAttribute, DWMWA_BORDER_COLOR, DWMWA_COLOR_NONE,
            DWMWA_WINDOW_CORNER_PREFERENCE, DWMWCP_DONOTROUND,
        };
        if let Ok(hwnd) = window.hwnd() {
            let hwnd = HWND(hwnd.0 as *mut core::ffi::c_void);
            let corner = DWMWCP_DONOTROUND;
            let _ = unsafe {
                DwmSetWindowAttribute(
                    hwnd,
                    DWMWA_WINDOW_CORNER_PREFERENCE,
                    &corner as *const _ as *const _,
                    std::mem::size_of_val(&corner) as u32,
                )
            };
            let border_color: u32 = DWMWA_COLOR_NONE;
            let _ = unsafe {
                DwmSetWindowAttribute(
                    hwnd,
                    DWMWA_BORDER_COLOR,
                    &border_color as *const _ as *const _,
                    std::mem::size_of_val(&border_color) as u32,
                )
            };
        }
    }
}

fn compute_docked_geometry(
    app: &AppHandle,
) -> (i32, i32, i32, i32, f64, f64, bool, (i32, i32, i32, i32)) {
    let (is_right, ui_scale) = if let Some(state) = app.try_state::<AppState>() {
        if let Ok(settings) = state.settings.lock() {
            (settings.layout == "right", settings.ui_scale.clamp(0.75, 2.0))
        } else {
            (false, 1.0)
        }
    } else {
        (false, 1.0)
    };

    let ((work_left, work_top, work_right, work_bottom), full_bottom, dpi_scale) =
        selected_monitor_bounds_and_scale(app);
    let work_w = (work_right - work_left).max(1);

    if is_right {
        let w = ((360.0 * ui_scale * dpi_scale).round() as i32).clamp(200, work_w);
        let x = work_right - w;
        let eff_bottom =
            effective_bottom_for_strip(work_bottom, full_bottom, work_top, x, work_right);
        let h = (eff_bottom - work_top).max(200);
        let y = work_top;
        (w, h, x, y, ui_scale, dpi_scale, true, (work_left, work_top, work_right, eff_bottom))
    } else {
        let eff_bottom =
            effective_bottom_for_strip(work_bottom, full_bottom, work_top, work_left, work_right);
        let eff_h = (eff_bottom - work_top).max(200);
        let w = work_w;
        let h = ((320.0 * ui_scale * dpi_scale).round() as i32).clamp(200, eff_h);
        let x = work_left;
        let y = eff_bottom - h;
        (w, h, x, y, ui_scale, dpi_scale, false, (work_left, work_top, work_right, eff_bottom))
    }
}

#[allow(dead_code)]
fn is_expanded_overlay_open() -> bool {
    PREVIEW_WINDOW_GEOMETRY
        .lock()
        .map(|g| g.is_some())
        .unwrap_or(false)
        || DIALOG_WINDOW_GEOMETRY
            .lock()
            .map(|g| g.is_some())
            .unwrap_or(false)
}

/// Размещает окно на выбранном мониторе с учётом текущего макета и видимых нижних панелей.
pub(crate) fn position_window(window: &tauri::WebviewWindow, app: &AppHandle) {
    let (w, h, x, y, ui_scale, dpi_scale, is_right, (work_left, work_top, work_right, eff_bottom)) =
        compute_docked_geometry(app);

    log_msg(&format!(
        "Позиция окна: {}x{} в ({},{}), рабочая область: {}x{}..{}x{}, dpi={:.2}, макет: {}",
        w, h, x, y, work_left, work_top, work_right, eff_bottom, dpi_scale,
        if is_right { "right" } else { "bottom" }
    ));

    apply_borderless_dwm(window);
    let _ = window.set_zoom(ui_scale);
    let _ = window.set_size(tauri::PhysicalSize::new(w as u32, h as u32));
    let _ = window.set_position(tauri::PhysicalPosition::new(x, y));
}

/// Watches bottom docks / auto-hide traybars while the main panel is visible
/// and dynamically resizes/shifts ClipMate so it never overlaps a visible bar
/// and expands cleanly to full height when the bar hides.
#[allow(dead_code)]
pub(crate) fn start_dock_bounds_watcher(app: AppHandle) {
    #[cfg(target_os = "windows")]
    {
        std::thread::spawn(move || {
            let mut last_applied: Option<(i32, i32, i32, i32)> = None;
            loop {
                std::thread::sleep(Duration::from_millis(100));
                if is_expanded_overlay_open() {
                    last_applied = None;
                    continue;
                }
                let Some(window) = app.get_webview_window("main") else {
                    continue;
                };
                if !window.is_visible().unwrap_or(false) {
                    last_applied = None;
                    continue;
                }
                let (w, h, x, y, _, _, _, _) = compute_docked_geometry(&app);
                let target = (x, y, w, h);
                if last_applied == Some(target) {
                    continue;
                }
                let cur_pos = window.outer_position().ok();
                let cur_size = window.outer_size().ok();
                let size_differs = cur_size
                    .map(|s| s.width as i32 != w || s.height as i32 != h)
                    .unwrap_or(true);
                let pos_differs = cur_pos
                    .map(|p| p.x != x || p.y != y)
                    .unwrap_or(true);
                if size_differs {
                    let _ = window.set_size(tauri::PhysicalSize::new(w as u32, h as u32));
                }
                if pos_differs {
                    let _ = window.set_position(tauri::PhysicalPosition::new(x, y));
                }
                if size_differs || pos_differs {
                    log_msg(&format!("Динамическая подстройка окна: {}x{} в ({},{})", w, h, x, y));
                }
                last_applied = Some(target);
            }
        });
    }
}

/// Thickness of the edge reveal strip in logical pixels (scaled by monitor DPI).
const HOVER_REVEAL_THICKNESS: f64 = 4.0;
/// How long the pointer may stay outside the panel before it hides.
const HOVER_HIDE_DELAY: Duration = Duration::from_millis(350);
/// Poll interval for cursor tracking.
const HOVER_POLL_INTERVAL: Duration = Duration::from_millis(60);
/// Geometry is recomputed every N ticks (~250 ms) to pick up dock changes.
const HOVER_GEOMETRY_REFRESH_TICKS: u32 = 4;

/// Half-open point/rect test matching physical pixel rectangles.
pub(crate) fn point_in_rect(px: i32, py: i32, left: i32, top: i32, right: i32, bottom: i32) -> bool {
    px >= left && px < right && py >= top && py < bottom
}

/// Reveal strip straddling the docked edge of the panel `(left, top, right, bottom)`:
/// the rightmost columns for the right layout, the bottom rows for the bottom layout.
/// It extends outward by the same thickness so the screen's last physical pixel
/// (or a parked auto-hide taskbar strip) still triggers the zone.
pub(crate) fn reveal_zone_rect(
    left: i32,
    top: i32,
    right: i32,
    bottom: i32,
    is_right: bool,
    dpi_scale: f64,
) -> (i32, i32, i32, i32) {
    let thickness = ((HOVER_REVEAL_THICKNESS * dpi_scale).round() as i32).max(4);
    if is_right {
        (
            (right - thickness).max(left),
            top,
            right + thickness,
            bottom,
        )
    } else {
        (
            left,
            (bottom - thickness).max(top),
            right,
            bottom + thickness,
        )
    }
}

#[cfg(target_os = "windows")]
fn cursor_screen_pos() -> Option<(i32, i32)> {
    use windows::Win32::Foundation::POINT;
    use windows::Win32::UI::WindowsAndMessaging::GetCursorPos;
    let mut pt = POINT { x: 0, y: 0 };
    if unsafe { GetCursorPos(&mut pt) }.is_ok() {
        Some((pt.x, pt.y))
    } else {
        None
    }
}

/// Shows the docked panel for hover reveal without activating it, so keyboard
/// focus stays in the app the user is working in.
#[cfg(target_os = "windows")]
fn show_window_from_hover(app: &AppHandle, window: &tauri::WebviewWindow) {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::UI::WindowsAndMessaging::{ShowWindow, SW_SHOWNOACTIVATE};

    remember_external_window(app, window.hwnd().ok().map(|h| h.0 as isize).unwrap_or(0));
    position_window(window, app);
    let _ = window.set_skip_taskbar(true);
    if let Ok(h) = window.hwnd() {
        let hwnd = HWND(h.0 as *mut core::ffi::c_void);
        // ShowWindow reports whether the window was previously visible, not
        // whether it succeeded, so verify with is_visible and fall back to Tauri.
        unsafe {
            let _ = ShowWindow(hwnd, SW_SHOWNOACTIVATE);
        }
    }
    if !window.is_visible().unwrap_or(false) {
        let _ = window.show();
    }
    let _ = window.emit("window-shown", ());
    if let Some(state) = app.try_state::<AppState>() {
        *state.last_shown.lock().unwrap_or_else(|e| e.into_inner()) = std::time::Instant::now();
    }
    log_msg("Курсор у края панели — показываем без активации");
}

/// Hides the panel with the same raw Win32 path used for hover reveal.
/// Tauri's `window.hide()` can no-op after a raw `ShowWindow(SW_SHOWNOACTIVATE)`
/// because its internal visibility flag stayed false.
#[cfg(target_os = "windows")]
fn hide_window_from_hover(window: &tauri::WebviewWindow) {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::UI::WindowsAndMessaging::{ShowWindow, SW_HIDE};

    if let Ok(h) = window.hwnd() {
        let hwnd = HWND(h.0 as *mut core::ffi::c_void);
        unsafe {
            let _ = ShowWindow(hwnd, SW_HIDE);
        }
    }
}

/// Cursor-driven auto-hide: hovering the docked screen edge reveals the hidden
/// panel without stealing focus, and leaving a visible panel hides it after a
/// short grace delay. Disabled by `auto_hide_on_leave`.
#[allow(dead_code)]
pub(crate) fn start_hover_auto_hide(app: AppHandle) {
    #[cfg(target_os = "windows")]
    {
        std::thread::spawn(move || {
            let mut tick: u32 = 0;
            let mut geometry: Option<(i32, i32, i32, i32, f64, bool)> = None;
            let mut zone_was_inside = false;
            let mut shown_by_hover = false;
            let mut pointer_was_inside = false;
            let mut outside_since: Option<std::time::Instant> = None;

            loop {
                std::thread::sleep(HOVER_POLL_INTERVAL);
                tick = tick.wrapping_add(1);

                let enabled = app
                    .try_state::<AppState>()
                    .and_then(|s| s.settings.lock().ok().map(|s| s.auto_hide_on_leave))
                    .unwrap_or(false);
                if !enabled {
                    geometry = None;
                    zone_was_inside = false;
                    shown_by_hover = false;
                    pointer_was_inside = false;
                    outside_since = None;
                    continue;
                }

                let Some(window) = app.get_webview_window("main") else {
                    continue;
                };
                let Some((cx, cy)) = cursor_screen_pos() else {
                    continue;
                };

                if geometry.is_none() || tick % HOVER_GEOMETRY_REFRESH_TICKS == 0 {
                    let (w, h, x, y, _, dpi, is_right, _) = compute_docked_geometry(&app);
                    geometry = Some((x, y, w, h, dpi, is_right));
                }
                let (gx, gy, gw, gh, dpi_scale, is_right) = geometry.unwrap();

                if !window.is_visible().unwrap_or(false) {
                    shown_by_hover = false;
                    pointer_was_inside = false;
                    outside_since = None;

                    let (zl, zt, zr, zb) =
                        reveal_zone_rect(gx, gy, gx + gw, gy + gh, is_right, dpi_scale);
                    let inside_zone = point_in_rect(cx, cy, zl, zt, zr, zb);
                    // Edge-triggered: hiding via Esc or hotkey while the cursor
                    // still sits on the edge must not instantly re-show.
                    let entered = inside_zone && !zone_was_inside;
                    zone_was_inside = inside_zone;
                    if entered {
                        show_window_from_hover(&app, &window);
                        shown_by_hover = true;
                        pointer_was_inside = false;
                        outside_since = None;
                        geometry = None;
                    }
                    continue;
                }

                let (left, top, right, bottom) = match (window.outer_position(), window.outer_size()) {
                    (Ok(p), Ok(s)) => (p.x, p.y, p.x + s.width as i32, p.y + s.height as i32),
                    _ => continue,
                };
                let (zl, zt, zr, zb) = reveal_zone_rect(left, top, right, bottom, is_right, dpi_scale);
                zone_was_inside = point_in_rect(cx, cy, zl, zt, zr, zb);

                let inside = point_in_rect(cx, cy, left, top, right, bottom);
                let keep_open = app
                    .try_state::<AppState>()
                    .and_then(|s| s.keep_open.lock().ok().map(|v| *v))
                    .unwrap_or(false);
                if keep_open {
                    if inside {
                        pointer_was_inside = true;
                        shown_by_hover = false;
                    }
                    outside_since = None;
                    continue;
                }

                if inside {
                    pointer_was_inside = true;
                    shown_by_hover = false;
                    outside_since = None;
                    continue;
                }

                // Panels opened by hotkey or tray without the pointer ever
                // entering stay put until the pointer visits and leaves them.
                if !pointer_was_inside && !shown_by_hover {
                    outside_since = None;
                    continue;
                }

                match outside_since {
                    Some(since) if since.elapsed() >= HOVER_HIDE_DELAY => {
                        hide_window_from_hover(&window);
                        log_msg("Курсор ушёл с панели — скрываем автоматически");
                        shown_by_hover = false;
                        pointer_was_inside = false;
                        outside_since = None;
                        geometry = None;
                    }
                    Some(_) => {}
                    None => outside_since = Some(std::time::Instant::now()),
                }
            }
        });
    }
}

/// Opens the standalone preview as a small always-on-top window, or retargets
/// the existing one. The preview used to be an in-panel modal, which could not
/// leave the narrow clipboard window and disappeared with it.
#[tauri::command]
pub async fn open_preview_window(
    item_id: i64,
    edit: Option<bool>,
    focus_folder: Option<bool>,
    app: AppHandle,
) -> Result<(), String> {
    let edit = edit.unwrap_or(false);
    let focus_folder = focus_folder.unwrap_or(false);

    if let Some(window) = app.get_webview_window("preview") {
        let _ = window.emit("preview-target", item_id);
        if edit {
            let _ = window.emit("preview-edit", focus_folder);
        }
        let shown = window.show();
        log_msg(&format!(
            "Окно просмотра уже открыто, новая запись {}, режим редактирования: {}, показ: {:?}",
            item_id, edit, shown
        ));
        return Ok(());
    }

    let ui_scale = app
        .try_state::<AppState>()
        .and_then(|state| state.settings.lock().ok().map(|s| s.ui_scale.clamp(0.75, 2.0)))
        .unwrap_or(1.0);

    let (work_left, work_top, work_right, work_bottom) = selected_work_area(&app);
    let work_w = (work_right - work_left).max(1);
    let work_h = (work_bottom - work_top).max(1);

    let width = (480.0 * ui_scale).round();
    let height = (640.0 * ui_scale).round();

    log_msg(&format!(
        "Открытие окна просмотра: запись {}, масштаб {}, рабочая область {}x{}..{}x{}",
        item_id, ui_scale, work_left, work_top, work_right, work_bottom
    ));

    let window = tauri::WebviewWindowBuilder::new(
        &app,
        "preview",
        tauri::WebviewUrl::App("index.html".into()),
    )
    .title("ClipMate — просмотр")
    .transparent(false)
    .decorations(false)
    .always_on_top(true)
    .skip_taskbar(true)
    .resizable(true)
    .min_inner_size(420.0, 360.0)
    .shadow(false)
    .inner_size(width, height)
    .initialization_script(&format!(
        "window.__PREVIEW_ID__ = {}; window.__PREVIEW_EDIT__ = {}; window.__PREVIEW_EDIT_FOLDER__ = {};",
        item_id, edit, focus_folder
    ))
    .on_page_load(move |window, _payload| {
        // The init script normally provides the id before the bundle runs.
        // Re-emit it after the page loads as a fallback for slow starts.
        let _ = window.emit("preview-target", item_id);
        if edit {
            let _ = window.emit("preview-edit", focus_folder);
        }
    })
    .build()
    .map_err(|e| {
        log_msg(&format!("Не удалось создать окно просмотра: {}", e));
        format!("Не удалось открыть окно просмотра: {}", e)
    })?;

    log_msg("Окно просмотра создано");
    let _ = window.set_zoom(ui_scale);

    // Windows draws a thin resize frame around frameless resizable windows.
    // Paint it with the background color so no 1px outline is visible.
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::Foundation::HWND;
        use windows::Win32::Graphics::Dwm::{
            DwmSetWindowAttribute, DWMWA_BORDER_COLOR,
        };
        if let Ok(hwnd) = window.hwnd() {
            let none: u32 = 0xFFFF_FFFE; // DWMWA_COLOR_NONE
            let _ = unsafe {
                DwmSetWindowAttribute(
                    HWND(hwnd.0),
                    DWMWA_BORDER_COLOR,
                    &none as *const _ as *const core::ffi::c_void,
                    std::mem::size_of::<u32>() as u32,
                )
            };
        }
    }

    // Cap the physical size so a 200% scale on a small work area still leaves
    // the window fully reachable.
    if let Ok(size) = window.inner_size() {
        let max_w = (work_w - 40).max(240) as u32;
        let max_h = (work_h - 40).max(240) as u32;
        if size.width > max_w || size.height > max_h {
            let _ = window.set_size(tauri::PhysicalSize::new(
                size.width.min(max_w),
                size.height.min(max_h),
            ));
        }
    }

    let size = window.inner_size().unwrap_or(tauri::PhysicalSize::new(480, 640));
    let mut x = (work_right - size.width as i32 - 20).max(work_left);

    // Do not open the preview underneath the main panel: the right-docked
    // layout occupies the same edge, so the window would start hidden and
    // WebView2 could skip painting it.
    if let Some(main) = app.get_webview_window("main") {
        if main.is_visible().unwrap_or(false) {
            if let (Ok(main_pos), Ok(main_size)) = (main.outer_position(), main.outer_size()) {
                let main_left = main_pos.x;
                let main_right = main_pos.x + main_size.width as i32;
                if x < main_right && x + size.width as i32 > main_left {
                    let shifted = main_left - size.width as i32 - 20;
                    if shifted >= work_left {
                        x = shifted;
                    }
                }
            }
        }
    }

    let y = work_top + ((work_h - size.height as i32) / 2).max(20);
    let _ = window.set_position(tauri::PhysicalPosition::new(x, y));
    let shown = window.show();
    log_msg(&format!(
        "Окно просмотра: {}x{} в ({},{}), показ: {:?}",
        size.width, size.height, x, y, shown
    ));

    // Creating a window activates it and would hide the main panel on focus
    // loss. Keep the panel focused; the preview is visible without focus.
    if let Some(main) = app.get_webview_window("main") {
        let _ = main.set_focus();
        if let Some(state) = app.try_state::<AppState>() {
            if let Ok(mut last_shown) = state.last_shown.lock() {
                *last_shown = std::time::Instant::now();
            }
        }
    }

    Ok(())
}

#[tauri::command]
pub fn close_preview_window(app: AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("preview") {
        window.close().map_err(|e| e.to_string())?;
    }
    Ok(())
}

/// Native window drag for the frameless preview header.
#[tauri::command]
pub fn start_preview_drag(window: tauri::WebviewWindow) -> Result<(), String> {
    window.start_dragging().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_ui_scale(scale: f64, app: AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("main") {
        window
            .set_zoom(scale.clamp(0.75, 2.0))
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[cfg(target_os = "windows")]
fn is_trackable_external_window(hwnd: windows::Win32::Foundation::HWND, own_pid: u32) -> bool {
    use windows::Win32::UI::WindowsAndMessaging::{
        GetClassNameW, GetWindowThreadProcessId, IsWindow, IsWindowVisible,
    };
    if hwnd.0.is_null() {
        return false;
    }
    if !unsafe { IsWindow(hwnd) }.as_bool() || !unsafe { IsWindowVisible(hwnd) }.as_bool() {
        return false;
    }
    let mut pid: u32 = 0;
    unsafe { GetWindowThreadProcessId(hwnd, Some(&mut pid)) };
    if pid == 0 || pid == own_pid {
        return false;
    }
    let mut class_buf = [0u16; 128];
    let len = unsafe { GetClassNameW(hwnd, &mut class_buf) } as usize;
    let class_name = String::from_utf16_lossy(&class_buf[..len]);
    !matches!(
        class_name.as_str(),
        "Shell_TrayWnd"
            | "Shell_SecondaryTrayWnd"
            | "NotifyIconOverflowWindow"
            | "TopLevelWindowForOverflowXamlIsland"
            | "Progman"
            | "WorkerW"
    )
}

/// Remember which external window currently has focus. Paste restores this
/// handle so Ctrl+V reaches the active target field even when ClipMate is pinned.
pub(crate) fn remember_external_window(app: &AppHandle, _window_hwnd: isize) {
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::UI::WindowsAndMessaging::GetForegroundWindow;
        let hwnd = unsafe { GetForegroundWindow() };
        let own_pid = std::process::id();
        if is_trackable_external_window(hwnd, own_pid) {
            if let Some(state) = app.try_state::<AppState>() {
                if let Ok(mut saved) = state.external_hwnd.lock() {
                    *saved = Some(hwnd.0 as isize);
                }
            }
        }
    }
}

/// Continuously tracks the last focused non-ClipMate window so pasting works
/// reliably while ClipMate stays pinned on screen.
#[allow(dead_code)]
pub(crate) fn start_foreground_tracker(app: AppHandle) {
    #[cfg(target_os = "windows")]
    {
        std::thread::spawn(move || {
            use windows::Win32::UI::WindowsAndMessaging::GetForegroundWindow;
            let own_pid = std::process::id();
            let mut last_seen: isize = 0;
            loop {
                let hwnd = unsafe { GetForegroundWindow() };
                let raw = hwnd.0 as isize;
                if raw != last_seen && is_trackable_external_window(hwnd, own_pid) {
                    last_seen = raw;
                    if let Some(state) = app.try_state::<AppState>() {
                        if let Ok(mut saved) = state.external_hwnd.lock() {
                            *saved = Some(raw);
                        }
                    }
                }
                std::thread::sleep(Duration::from_millis(100));
            }
        });
    }
}

/// Return focus to the last active external window. The ClipMate window itself
/// stays visible; only keyboard focus moves back to the target field.
fn focus_external_window(state: &AppState) -> bool {
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::Foundation::HWND;
        use windows::Win32::UI::WindowsAndMessaging::{
            GetForegroundWindow, IsIconic, IsWindow, IsWindowVisible, SetForegroundWindow,
            ShowWindow, SW_RESTORE,
        };
        let saved = state.external_hwnd.lock().ok().and_then(|g| *g);
        if let Some(raw) = saved {
            let hwnd = HWND(raw as *mut core::ffi::c_void);
            if unsafe { IsWindow(hwnd) }.as_bool() && unsafe { IsWindowVisible(hwnd) }.as_bool() {
                if unsafe { IsIconic(hwnd) }.as_bool() {
                    let _ = unsafe { ShowWindow(hwnd, SW_RESTORE) };
                }
                let ok = unsafe { SetForegroundWindow(hwnd) }.as_bool();
                for _ in 0..10 {
                    if unsafe { GetForegroundWindow() } == hwnd {
                        return true;
                    }
                    std::thread::sleep(Duration::from_millis(15));
                }
                if ok {
                    return true;
                }
            }
        }
    }
    false
}

// ─── 剪贴板监听命令 ────────────────────────────────────────────

#[tauri::command]
pub fn get_history(state: State<'_, AppState>) -> Vec<ClipItem> {
    let history = state.history.lock().unwrap_or_else(|e| e.into_inner());
    history.clone()
}

#[tauri::command]
pub fn get_settings(state: State<'_, AppState>) -> AppSettings {
    let mut settings = state.settings.lock().unwrap_or_else(|e| e.into_inner()).clone();
    // 始终用编译时版本号填充（Cargo.toml 中的 version）
    let compile_version = env!("CARGO_PKG_VERSION").to_string();
    settings.version = Some(compile_version);
    settings
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MonitorInfo {
    pub index: i32,
    pub name: String,
    pub width: u32,
    pub height: u32,
    pub primary: bool,
}

#[tauri::command]
pub fn list_monitors(app: AppHandle) -> Result<Vec<MonitorInfo>, String> {
    let monitors = app.available_monitors().map_err(|e| e.to_string())?;
    let primary = app.primary_monitor().ok().flatten();
    let primary_key = primary.as_ref().map(|m| {
        (m.position().x, m.position().y, m.size().width, m.size().height)
    });

    Ok(monitors.iter().enumerate().map(|(index, monitor)| {
        let size = monitor.size();
        let key = (monitor.position().x, monitor.position().y, size.width, size.height);
        MonitorInfo {
            index: index as i32,
            name: monitor.name().cloned().unwrap_or_default(),
            width: size.width,
            height: size.height,
            primary: primary_key == Some(key),
        }
    }).collect())
}

/// Native folder picker for the screenshots directory.
#[tauri::command]
pub fn pick_screenshots_folder() -> Result<Option<String>, String> {
    let script = r#"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Windows.Forms
$d = New-Object System.Windows.Forms.FolderBrowserDialog
$d.Description = 'Выберите папку для скриншотов'
$d.ShowNewFolderButton = $true
if ($d.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) {
  [Console]::Out.Write($d.SelectedPath)
}
"#;

    let output = std::process::Command::new("powershell.exe")
        .args(["-NoProfile", "-STA", "-Command", script])
        .creation_flags(0x08000000) // CREATE_NO_WINDOW
        .output()
        .map_err(|e| e.to_string())?;

    if !output.status.success() {
        return Err(format!("Не удалось открыть выбор папки: {}", output.status));
    }

    let path = String::from_utf8_lossy(&output.stdout).trim().to_string();
    Ok(if path.is_empty() { None } else { Some(path) })
}

#[tauri::command]
pub fn save_settings_cmd(new_settings: AppSettings, app: AppHandle, state: State<'_, AppState>) -> Result<(), String> {
    // 检测快捷键变化
    let (old_shortcut, old_sequence_shortcut) = {
        let settings = state.settings.lock().map_err(|e| e.to_string())?;
        (settings.toggle_shortcut.clone(), settings.sequence_shortcut.clone())
    };

    let shortcut_changed = old_shortcut != new_settings.toggle_shortcut;
    let sequence_shortcut_changed = old_sequence_shortcut != new_settings.sequence_shortcut;

    // 保存新设置
    let max_items = new_settings.max_items;
    let max_storage_mb = new_settings.max_storage_mb;
    {
        let mut settings = state.settings.lock().map_err(|e| e.to_string())?;
        *settings = new_settings.clone();
    }
    save_settings(&new_settings);
    set_screenshots_dir(new_settings.screenshots_dir.as_deref());
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.set_always_on_top(new_settings.pin_window);
    }

    // max_items 变小时裁剪历史
    {
        let mut history = state.history.lock().map_err(|e| e.to_string())?;
        if history.len() > max_items {
            let mut to_remove = history.len() - max_items;
            while to_remove > 0 {
                if let Some(pos) = history.iter().rposition(|i| !i.pinned) {
                    history.remove(pos);
                    to_remove -= 1;
                } else {
                    break;
                }
            }
            save_history(&history);
            cleanup_old_images(&history, max_storage_mb);
            log_msg(&format!("Изменение настроек: история обрезана до {} записей", history.len()));
            // 通知前端刷新
            let _ = app.emit("history-updated", ());
        }
    }

    // 快捷键变化时重新注册
    if shortcut_changed {
        let gs = app.global_shortcut();
        let _ = gs.unregister(old_shortcut.as_str());
        log_msg(&format!("Старая горячая клавиша снята: {}", old_shortcut));

        let new_shortcut = new_settings.toggle_shortcut.clone();
        if let Err(e) = gs.on_shortcut(new_shortcut.as_str(), move |app, _shortcut, event| {
            use tauri_plugin_global_shortcut::ShortcutState;
            if event.state != ShortcutState::Pressed { return; }
            if let Some(window) = app.get_webview_window("main") {
                if window.is_visible().unwrap_or(false) { let _ = window.hide(); }
                else {
                    let _ = window.show();
                    let _ = window.set_skip_taskbar(true);
                    let _ = window.set_focus();
                    let _ = window.emit("window-shown", ());
                    let state = app.state::<AppState>();
                    *state.last_shown.lock().unwrap_or_else(|e| e.into_inner()) = std::time::Instant::now();
                }
            }
        }) {
            log_msg(&format!("Не удалось зарегистрировать новую горячую клавишу: {}, откат к значению по умолчанию", e));
            let _ = gs.on_shortcut("Ctrl+Shift+V", move |app, _shortcut, event| {
                use tauri_plugin_global_shortcut::ShortcutState;
                if event.state != ShortcutState::Pressed { return; }
                if let Some(window) = app.get_webview_window("main") {
                    if window.is_visible().unwrap_or(false) { let _ = window.hide(); }
                    else {
                        let _ = window.show();
                        let _ = window.set_skip_taskbar(true);
                        let _ = window.set_focus();
                        let _ = window.emit("window-shown", ());
                        let state = app.state::<AppState>();
                        *state.last_shown.lock().unwrap_or_else(|e| e.into_inner()) = std::time::Instant::now();
                    }
                }
            });
            // Keep the saved setting in sync with the shortcut actually
            // registered; otherwise the UI keeps showing a dead combination.
            if let Ok(mut settings) = state.settings.lock() {
                settings.toggle_shortcut = "Ctrl+Shift+V".to_string();
                save_settings(&settings);
            }
            let _ = app.emit("settings-updated", ());
        } else {
            log_msg(&format!("Новая горячая клавиша зарегистрирована: {}", new_shortcut));
        }
    }

    // The sequence shortcut is global too, so re-register it on save.
    if sequence_shortcut_changed {
        let _ = app.global_shortcut().unregister(old_sequence_shortcut.as_str());
        let new_sequence = new_settings.sequence_shortcut.clone();
        let registered = if new_sequence == new_settings.toggle_shortcut {
            false
        } else {
            register_sequence_shortcut(&app, &new_sequence)
        };
        if !registered {
            let fallback = DEFAULT_SEQUENCE_PASTE_SHORTCUT;
            register_sequence_shortcut(&app, fallback);
            if let Ok(mut settings) = state.settings.lock() {
                settings.sequence_shortcut = fallback.to_string();
                save_settings(&settings);
            }
            let _ = app.emit("settings-updated", ());
        }
    }

    // Макет или масштаб могли измениться — пересчитываем размер и позицию.
    if let Some(window) = app.get_webview_window("main") {
        if window.is_visible().unwrap_or(false) {
            position_window(&window, &app);
        }
    }

    // 更新 autolaunch 状态 + 托盘菜单文字
    {
        let label = if new_settings.auto_start { "Автозапуск ✓" } else { "Автозапуск" };
        // 更新 AppState 中的菜单文字
        if let Ok(mut text) = state.autostart_menu_text.lock() {
            *text = label.to_string();
        }
        // 更新 autolaunch
        {
            use tauri_plugin_autostart::ManagerExt;
            let manager = app.autolaunch();
            if new_settings.auto_start {
                let _ = manager.enable();
            } else {
                let _ = manager.disable();
            }
        }
    }

    Ok(())
}

#[tauri::command]
pub fn delete_item(item_id: i64, state: State<'_, AppState>) -> Result<Vec<ClipItem>, String> {
    let mut history = state.history.lock().map_err(|e| e.to_string())?;

    // 找到要删除的项，如果是图片则删除对应的文件和缩略图
    if let Some(item) = history.iter().find(|i| i.id == item_id) {
        if let ClipContent::Image { .. } = &item.content {
            let img_path = images_dir().join(format!("{}.png", item_id));
            let thumb_path = images_dir().join(format!("thumb_{}.png", item_id));
            if img_path.exists() {
                let _ = fs::remove_file(&img_path);
                log_msg(&format!("Удалён файл изображения: {}.png", item_id));
            }
            if thumb_path.exists() {
                let _ = fs::remove_file(&thumb_path);
                log_msg(&format!("Удалена миниатюра: thumb_{}.png", item_id));
            }
        }
    }

    history.retain(|item| item.id != item_id);
    save_history(&history);
    Ok(history.clone())
}

#[tauri::command]
pub fn pin_item(item_id: i64, state: State<'_, AppState>) -> Result<Vec<ClipItem>, String> {
    let mut history = state.history.lock().map_err(|e| e.to_string())?;
    if let Some(item) = history.iter_mut().find(|i| i.id == item_id) {
        item.pinned = !item.pinned;
    }
    save_history(&history);
    Ok(history.clone())
}

/// Обновляет теги, заметку, текст и папку элемента, сохраняя историю на диск.
#[tauri::command]
pub fn update_item(
    item_id: i64,
    tags: Option<Vec<String>>,
    note: Option<String>,
    content: Option<String>,
    folder: Option<String>,
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<Vec<ClipItem>, String> {
    let mut history = state.history.lock().map_err(|e| e.to_string())?;
    let item = history
        .iter_mut()
        .find(|i| i.id == item_id)
        .ok_or("Элемент не найден")?;

    if let Some(tags) = tags {
        let mut cleaned: Vec<String> = Vec::new();
        for tag in tags {
            let tag = tag.trim();
            if tag.is_empty() {
                continue;
            }
            let tag: String = tag.chars().take(40).collect();
            if !cleaned.iter().any(|t| t.to_lowercase() == tag.to_lowercase()) {
                cleaned.push(tag);
            }
            if cleaned.len() >= 20 {
                break;
            }
        }
        item.tags = cleaned;
    }

    if let Some(note) = note {
        let trimmed = note.trim();
        item.note = if trimmed.is_empty() { None } else { Some(trimmed.to_string()) };
    }

    if let Some(content) = content {
        let trimmed = content.trim();
        if !trimmed.is_empty() {
            if let ClipContent::Text { content: old } = &mut item.content {
                *old = trimmed.to_string();
            }
        }
    }

    if let Some(folder) = folder {
        let trimmed = folder.trim();
        item.folder = if trimmed.is_empty() { None } else { Some(trimmed.to_string()) };
    }

    save_history(&history);
    let _ = app.emit("history-updated", ());
    Ok(history.clone())
}

#[tauri::command]
pub fn clear_history(state: State<'_, AppState>) -> Result<Vec<ClipItem>, String> {
    let mut history = state.history.lock().map_err(|e| e.to_string())?;
    let max_storage_mb = {
        let settings = state.settings.lock().map_err(|e| e.to_string())?;
        settings.max_storage_mb
    };
    // 保留 pinned 的项目
    history.retain(|item| item.pinned);
    // 清理孤儿图片
    cleanup_old_images(&history, max_storage_mb);
    save_history(&history);
    Ok(history.clone())
}

#[tauri::command]
pub fn clear_pinned(state: State<'_, AppState>) -> Result<Vec<ClipItem>, String> {
    let mut history = state.history.lock().map_err(|e| e.to_string())?;
    let max_storage_mb = {
        let settings = state.settings.lock().map_err(|e| e.to_string())?;
        settings.max_storage_mb
    };
    // End-of-shift cleanup: only pinned clips are removed here.
    history.retain(|item| !item.pinned);
    cleanup_old_images(&history, max_storage_mb);
    save_history(&history);
    Ok(history.clone())
}

fn put_item_on_clipboard(item: &ClipItem) -> Result<(), String> {
    match &item.content {
        ClipContent::Text { content } => {
            let mut clipboard = arboard::Clipboard::new().map_err(|e| e.to_string())?;
            clipboard.set_text(content.clone()).map_err(|e| e.to_string())?;
        }
        ClipContent::Image { path, .. } => {
            let file_path = if path.starts_with("file:///") {
                path.trim_start_matches("file:///").replace('/', "\\")
            } else {
                path.replace('\\', "/")
            };
            let data = fs::read(&file_path).map_err(|e| format!("Не удалось прочитать изображение: {} (путь={})", e, file_path))?;
            let img = image::load_from_memory(&data).map_err(|e| format!("Не удалось декодировать изображение: {}", e))?;
            let rgba = img.to_rgba8();
            let (w, h) = rgba.dimensions();
            let mut clipboard = arboard::Clipboard::new().map_err(|e| e.to_string())?;
            let img_data = arboard::ImageData {
                width: w as usize,
                height: h as usize,
                bytes: rgba.into_raw().into(),
            };
            clipboard.set_image(img_data).map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}

#[tauri::command]
pub fn paste_item(item_id: i64, app: AppHandle, state: State<'_, AppState>) -> Result<String, String> {
    let history = state.history.lock().map_err(|e| e.to_string())?;
    let item = history.iter().find(|i| i.id == item_id)
        .ok_or("Элемент не найден")?
        .clone();
    drop(history);

    put_item_on_clipboard(&item)?;

    // Return focus to the window ClipMate was opened from so Ctrl+V reaches
    // the original field. The ClipMate window itself stays visible.
    let focused = focus_external_window(&state);
    if !focused {
        log_msg("Вставка: не удалось вернуть фокус в целевое окно, скрываем панель");
        if let Some(window) = app.get_webview_window("main") {
            let _ = window.hide();
        }
    }
    // Suppress focus-loss auto-hide while the synthetic Ctrl+V is delivered.
    if let Ok(mut last_shown) = state.last_shown.lock() {
        *last_shown = std::time::Instant::now();
    }

    std::thread::sleep(std::time::Duration::from_millis(if focused { 35 } else { 100 }));
    if simulate_paste() {
        Ok("pasted".to_string())
    } else {
        Ok("copied_only".to_string())
    }
}

#[tauri::command]
pub fn paste_text(text: String, app: AppHandle, state: State<'_, AppState>) -> Result<String, String> {
    let mut clipboard = arboard::Clipboard::new().map_err(|e| e.to_string())?;
    clipboard.set_text(text).map_err(|e| e.to_string())?;
    let focused = focus_external_window(&state);
    if !focused {
        log_msg("Вставка текста: не удалось вернуть фокус в целевое окно, скрываем панель");
        if let Some(window) = app.get_webview_window("main") {
            let _ = window.hide();
        }
    }
    if let Ok(mut last_shown) = state.last_shown.lock() {
        *last_shown = std::time::Instant::now();
    }
    std::thread::sleep(Duration::from_millis(if focused { 35 } else { 100 }));
    if simulate_paste() {
        Ok("pasted".to_string())
    } else {
        Ok("copied_only".to_string())
    }
}

fn focus_click_and_paste_at_cursor<F>(state: &AppState, prepare_clipboard: F) -> Result<String, String>
where
    F: FnOnce() -> Result<(), String>,
{
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::Foundation::POINT;
        use windows::Win32::UI::Input::KeyboardAndMouse::{
            GetAsyncKeyState, SendInput, INPUT, INPUT_0, INPUT_MOUSE, MOUSEEVENTF_LEFTDOWN,
            MOUSEEVENTF_LEFTUP, MOUSEINPUT, VK_ESCAPE,
        };
        use windows::Win32::UI::WindowsAndMessaging::{
            GetAncestor, GetCursorPos, GetForegroundWindow, IsIconic, SetForegroundWindow,
            ShowWindow, WindowFromPoint, GA_ROOT, SW_RESTORE,
        };

        // Respect Escape-cancelled drags.
        if (unsafe { GetAsyncKeyState(VK_ESCAPE.0 as i32) } & (0x8001u16 as i16)) != 0 {
            return Ok("cancelled".to_string());
        }

        let mut pt = POINT { x: 0, y: 0 };
        if unsafe { GetCursorPos(&mut pt) }.is_err() {
            return Ok("cancelled".to_string());
        }
        let hit = unsafe { WindowFromPoint(pt) };
        if hit.0.is_null() {
            return Ok("cancelled".to_string());
        }
        let root = unsafe { GetAncestor(hit, GA_ROOT) };
        let target = if root.0.is_null() { hit } else { root };
        let own_pid = std::process::id();
        if !is_trackable_external_window(target, own_pid) {
            return Ok("cancelled".to_string());
        }

        prepare_clipboard()?;

        if let Ok(mut saved) = state.external_hwnd.lock() {
            *saved = Some(target.0 as isize);
        }
        if let Ok(mut last_shown) = state.last_shown.lock() {
            *last_shown = std::time::Instant::now();
        }

        if unsafe { IsIconic(target) }.as_bool() {
            let _ = unsafe { ShowWindow(target, SW_RESTORE) };
        }
        let _ = unsafe { SetForegroundWindow(target) };
        for _ in 0..10 {
            if unsafe { GetForegroundWindow() } == target {
                break;
            }
            std::thread::sleep(Duration::from_millis(15));
        }
        // Let newly activated 3D/game windows finish WM_ACTIVATE before clicking.
        std::thread::sleep(Duration::from_millis(45));

        let click_inputs: [INPUT; 2] = [
            INPUT {
                r#type: INPUT_MOUSE,
                Anonymous: INPUT_0 {
                    mi: MOUSEINPUT {
                        dx: 0,
                        dy: 0,
                        mouseData: 0,
                        dwFlags: MOUSEEVENTF_LEFTDOWN,
                        time: 0,
                        dwExtraInfo: 0,
                    },
                },
            },
            INPUT {
                r#type: INPUT_MOUSE,
                Anonymous: INPUT_0 {
                    mi: MOUSEINPUT {
                        dx: 0,
                        dy: 0,
                        mouseData: 0,
                        dwFlags: MOUSEEVENTF_LEFTUP,
                        time: 0,
                        dwExtraInfo: 0,
                    },
                },
            },
        ];
        let clicked = unsafe { SendInput(&click_inputs, std::mem::size_of::<INPUT>() as i32) };
        std::thread::sleep(Duration::from_millis(85));
        let pasted = simulate_paste();
        if clicked == 0 || !pasted {
            return Ok("copied_only".to_string());
        }
        return Ok("pasted".to_string());
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = (state, prepare_clipboard);
        Ok("cancelled".to_string())
    }
}

/// Fallback for drag-and-drop into windows that reject OLE Drag & Drop (games,
/// 3D apps, terminals).
#[tauri::command]
pub fn paste_at_cursor(text: String, state: State<'_, AppState>) -> Result<String, String> {
    focus_click_and_paste_at_cursor(&state, || {
        let mut clipboard = arboard::Clipboard::new().map_err(|e| e.to_string())?;
        clipboard.set_text(text).map_err(|e| e.to_string())?;
        Ok(())
    })
}

/// Same drag-and-drop fallback for any history item, including images.
#[tauri::command]
pub fn paste_item_at_cursor(item_id: i64, state: State<'_, AppState>) -> Result<String, String> {
    let history = state.history.lock().map_err(|e| e.to_string())?;
    let item = history
        .iter()
        .find(|i| i.id == item_id)
        .ok_or("Элемент не найден")?
        .clone();
    drop(history);

    focus_click_and_paste_at_cursor(&state, || put_item_on_clipboard(&item))
}

/// Copies arbitrary text to the clipboard without hiding the window or pasting,
/// used by Ctrl + right-click on a field.
#[tauri::command]
pub fn copy_text(text: String) -> Result<(), String> {
    let mut clipboard = arboard::Clipboard::new().map_err(|e| e.to_string())?;
    clipboard.set_text(text).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
/// Copies a clip without hiding the window so several clips can be copied in a row.
pub fn copy_item(item_id: i64, state: State<'_, AppState>) -> Result<(), String> {
    let history = state.history.lock().map_err(|e| e.to_string())?;
    let item = history.iter().find(|i| i.id == item_id)
        .ok_or("Элемент не найден")?
        .clone();
    drop(history);

    match &item.content {
        ClipContent::Text { content } => {
            let mut clipboard = arboard::Clipboard::new().map_err(|e| e.to_string())?;
            clipboard.set_text(content.clone()).map_err(|e| e.to_string())?;
        }
        ClipContent::Image { path, .. } => {
            let file_path = if path.starts_with("file:///") {
                path.trim_start_matches("file:///").replace('/', "\\")
            } else {
                path.replace('\\', "/")
            };
            let data = fs::read(&file_path).map_err(|e| format!("Не удалось прочитать изображение: {} (путь={})", e, file_path))?;
            let img = image::load_from_memory(&data).map_err(|e| format!("Не удалось декодировать изображение: {}", e))?;
            let rgba = img.to_rgba8();
            let (w, h) = rgba.dimensions();
            let mut clipboard = arboard::Clipboard::new().map_err(|e| e.to_string())?;
            let img_data = arboard::ImageData {
                width: w as usize,
                height: h as usize,
                bytes: rgba.into_raw().into(),
            };
            clipboard.set_image(img_data).map_err(|e| e.to_string())?;
        }
    }

    Ok(())
}

/// Copy only the image bytes, without hiding the window — used by the
/// right-click menu so the operator can keep browsing the history.
#[tauri::command]
pub fn copy_image(item_id: i64, state: State<'_, AppState>) -> Result<(), String> {
    let history = state.history.lock().map_err(|e| e.to_string())?;
    let item = history.iter().find(|i| i.id == item_id)
        .ok_or("Элемент не найден")?
        .clone();
    drop(history);

    let (path, _) = match &item.content {
        ClipContent::Image { path, .. } => (path, ()),
        _ => return Err("Это не изображение".into()),
    };
    let file_path = if path.starts_with("file:///") {
        path.trim_start_matches("file:///").replace('/', "\\")
    } else {
        path.replace('\\', "/")
    };
    let data = fs::read(&file_path)
        .map_err(|e| format!("Не удалось прочитать изображение: {} (путь={})", e, file_path))?;
    let img = image::load_from_memory(&data)
        .map_err(|e| format!("Не удалось декодировать изображение: {}", e))?;
    let rgba = img.to_rgba8();
    let (w, h) = rgba.dimensions();
    let mut clipboard = arboard::Clipboard::new().map_err(|e| e.to_string())?;
    clipboard.set_image(arboard::ImageData {
        width: w as usize,
        height: h as usize,
        bytes: rgba.into_raw().into(),
    }).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn get_image_data_url(item_id: i64) -> Result<String, String> {
    let dir = images_dir();
    let path = dir.join(format!("{}.png", item_id));
    if !path.exists() {
        return Err(format!("Изображение {} не найдено", item_id));
    }
    let data = fs::read(&path).map_err(|e| format!("Не удалось прочитать изображение: {}", e))?;
    let b64 = base64::engine::general_purpose::STANDARD.encode(&data);
    Ok(format!("data:image/png;base64,{}", b64))
}

/// 获取缩略图 data URL（用于卡片显示，大幅减少内存占用）
#[tauri::command]
pub fn get_thumbnail_data_url(item_id: i64) -> Result<String, String> {
    let path = ensure_thumbnail(item_id)
        .ok_or_else(|| format!("Изображение {} не найдено", item_id))?;

    let data = fs::read(&path)
        .map_err(|e| format!("Не удалось прочитать {}: {}", path.display(), e))?;
    let b64 = base64::engine::general_purpose::STANDARD.encode(&data);
    Ok(format!("data:image/png;base64,{}", b64))
}

/// 获取存储信息（图片总大小、图片数量）
#[tauri::command]
pub fn get_storage_info() -> StorageInfo {
    let dir = images_dir();
    let mut total_size: u64 = 0;
    let mut image_count: u64 = 0;

    if let Ok(entries) = fs::read_dir(&dir) {
        for entry in entries.flatten() {
            let name = entry.file_name().to_string_lossy().to_string();
            if name.ends_with(".png") && !name.starts_with("thumb_") {
                if let Ok(meta) = entry.metadata() {
                    total_size += meta.len();
                    image_count += 1;
                }
            }
        }
    }

    StorageInfo {
        total_size_mb: (total_size as f64 / 1024.0 / 1024.0 * 10.0).round() / 10.0,
        image_count,
    }
}

#[derive(Debug, Serialize, Deserialize)]
pub struct StorageInfo {
    pub total_size_mb: f64,
    pub image_count: u64,
}

#[tauri::command]
pub fn get_image_url(item_id: i64) -> String {
    let dir = images_dir();
    let path = dir.join(format!("{}.png", item_id));
    if path.exists() {
        format!("file:///{}", path.to_string_lossy().replace('\\', "/"))
    } else {
        String::new()
    }
}

// Геометрия окна до разворота: (x, y, ширина, высота) в физических пикселях.
pub(crate) static PREVIEW_WINDOW_GEOMETRY: Mutex<Option<(i32, i32, u32, u32)>> = Mutex::new(None);
pub(crate) static DIALOG_WINDOW_GEOMETRY: Mutex<Option<(i32, i32, u32, u32)>> = Mutex::new(None);

type WindowGeometry = Option<(i32, i32, u32, u32)>;

/// Разворачивает окно на время модалки и возвращает прежний размер и позицию.
fn expand_window(
    app: &AppHandle,
    enabled: bool,
    geometry: &Mutex<WindowGeometry>,
    label: &str,
    width_ratio: f64,
    height_ratio: f64,
    max_size: Option<(u32, u32)>,
) -> Result<(), String> {
    let window = app
        .get_webview_window("main")
        .ok_or_else(|| "Окно не найдено".to_string())?;

    if enabled {
        let already_open = geometry.lock().map(|g| g.is_some()).unwrap_or(false);

        if !already_open {
            let size = window.inner_size().map_err(|e| e.to_string())?;
            let pos = window.outer_position().map_err(|e| e.to_string())?;
            *geometry.lock().unwrap_or_else(|e| e.into_inner()) = Some((pos.x, pos.y, size.width, size.height));
        }

        let (left, top, right, bottom) = selected_work_area(app);
        let work_w = (right - left).max(1) as f64;
        let work_h = (bottom - top).max(1) as f64;
        let (max_w, max_h) = max_size.unwrap_or((u32::MAX, u32::MAX));
        let w = (work_w * width_ratio).round().min(max_w as f64) as u32;
        let h = (work_h * height_ratio).round().min(max_h as f64) as u32;
        let x = left + ((work_w - w as f64) / 2.0).round() as i32;
        let y = top + ((work_h - h as f64) / 2.0).round() as i32;

        let _ = window.set_resizable(true);
        window
            .set_size(tauri::PhysicalSize::new(w, h))
            .map_err(|e| e.to_string())?;
        window
            .set_position(tauri::PhysicalPosition::new(x, y))
            .map_err(|e| e.to_string())?;
        // Разворот окна на Windows снимает фокус; без этого окно спряталось бы
        // по обработчику потери фокуса.
        let _ = window.set_focus();
        crate::models::log_msg(&format!(
            "{}: окно {}x{} в ({}, {}), сохранено {:?}",
            label, w, h, x, y, geometry.lock().unwrap_or_else(|e| e.into_inner())
        ));
    } else {
        let _ = geometry.lock().unwrap_or_else(|e| e.into_inner()).take();
        let _ = window.set_resizable(false);
        position_window(&window, app);
        crate::models::log_msg(&format!("{} закрыт, окно возвращено в полосу", label));
    }

    Ok(())
}

#[tauri::command]
pub fn set_preview_window(app: AppHandle, enabled: bool) -> Result<(), String> {
    // The preview is a compact modal, not a second full-screen window. Keep it
    // around 55% of the work area but cap it so 34-inch monitors do not produce
    // a giant sheet that is hard to close and read.
    expand_window(
        &app,
        enabled,
        &PREVIEW_WINDOW_GEOMETRY,
        "Предпросмотр",
        0.55,
        0.55,
        Some((960, 720)),
    )
}

#[tauri::command]
pub fn set_dialog_window(app: AppHandle, enabled: bool) -> Result<(), String> {
    expand_window(
        &app,
        enabled,
        &DIALOG_WINDOW_GEOMETRY,
        "Диалог",
        0.94,
        0.94,
        None,
    )
}

#[tauri::command]
pub fn toggle_window(app: AppHandle, state: State<'_, AppState>) {
    if let Some(window) = app.get_webview_window("main") {
        if window.is_visible().unwrap_or(false) {
            let _ = window.hide();
        } else {
            remember_external_window(&app, window.hwnd().ok().map(|h| h.0 as isize).unwrap_or(0));
            position_window(&window, &app);
            let _ = window.show();
            let _ = window.set_skip_taskbar(true);
            let _ = window.set_focus();
            let _ = window.emit("window-shown", ());
            *state.last_shown.lock().unwrap_or_else(|e| e.into_inner()) = std::time::Instant::now();
        }
    }
}

#[tauri::command]
pub fn hide_window(app: AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.hide();
    }
}

/// Suppress auto-hide on focus loss while clips are marked for a paste sequence.
#[tauri::command]
pub fn set_keep_open(enabled: bool, state: State<'_, AppState>) {
    if let Ok(mut keep_open) = state.keep_open.lock() {
        *keep_open = enabled;
    }
}

#[tauri::command]
pub fn show_window(app: AppHandle, state: State<'_, AppState>) {
    if let Some(window) = app.get_webview_window("main") {
        remember_external_window(&app, window.hwnd().ok().map(|h| h.0 as isize).unwrap_or(0));
        position_window(&window, &app);
        let _ = window.show();
        let _ = window.set_skip_taskbar(true);
        let _ = window.set_focus();
        let _ = window.emit("window-shown", ());
        *state.last_shown.lock().unwrap_or_else(|e| e.into_inner()) = std::time::Instant::now();
    }
}

#[tauri::command]
pub fn set_autostart(enable: bool, app: AppHandle, state: State<'_, AppState>) -> Result<bool, String> {
    use tauri_plugin_autostart::ManagerExt;
    let manager = app.autolaunch();
    if enable {
        manager.enable().map_err(|e| e.to_string())?;
        log_msg("Автозапуск включён (панель настроек)");
    } else {
        manager.disable().map_err(|e| e.to_string())?;
        log_msg("Автозапуск отключён (панель настроек)");
    }
    {
        let mut settings = state.settings.lock().map_err(|e| e.to_string())?;
        settings.auto_start = enable;
        save_settings(&settings);
    }
    // 同步更新托盘菜单文字
    {
        let label = if enable { "Автозапуск ✓" } else { "Автозапуск" };
        if let Ok(mut text) = state.autostart_menu_text.lock() {
            *text = label.to_string();
        }
    }
    // 通知前端和托盘菜单监听器刷新
    let _ = app.emit("settings-updated", ());
    Ok(enable)
}

// ─── 版本检查 ──────────────────────────────────────────────────

const UPDATE_TAGS_URL: &str = "https://api.github.com/repos/ElectroUndead/Clipmate-windows/tags?per_page=10";
const UPDATE_RELEASE_URL: &str = "https://github.com/ElectroUndead/Clipmate-windows/releases/tag/";

#[derive(Debug, Serialize, Deserialize)]
pub struct UpdateCheckResult {
    pub available: bool,
    pub current_version: String,
    pub latest_version: Option<String>,
    pub download_url: Option<String>,
    pub error: Option<String>,
}

#[tauri::command]
pub async fn check_for_update() -> UpdateCheckResult {
    let current = env!("CARGO_PKG_VERSION").to_string();

    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(8))
        .build();

    let client = match client {
        Ok(c) => c,
        Err(e) => {
            return UpdateCheckResult {
                available: false,
                current_version: current,
                latest_version: None,
                download_url: None,
                error: Some(format!("Ошибка сети: {}", e)),
            };
        }
    };

    let resp = client
        .get(UPDATE_TAGS_URL)
        .header("User-Agent", "ClipMate-UpdateCheck")
        .send()
        .await;

    match resp {
        Ok(res) if res.status().is_success() => {
            match res.json::<Vec<serde_json::Value>>().await {
                Ok(tags) => {
                    let latest_tag = tags
                        .iter()
                        .filter_map(|t| t.get("name").and_then(|n| n.as_str()))
                        .filter(|n| regex_lite::Regex::new(r"^v?\d+\.\d+\.\d+$").map(|r| r.is_match(n)).unwrap_or(false))
                        .max_by(|a, b| compare_semver(a, b));

                    match latest_tag {
                        Some(tag) => {
                            let latest_version = tag.trim_start_matches('v').to_string();
                            let has_update = compare_semver(&format!("v{}", current), tag) == std::cmp::Ordering::Less;
                            UpdateCheckResult {
                                available: has_update,
                                current_version: current,
                                latest_version: Some(latest_version.clone()),
                                download_url: if has_update {
                                    Some(format!("{}{}", UPDATE_RELEASE_URL, tag))
                                } else {
                                    None
                                },
                                error: None,
                            }
                        }
                        None => UpdateCheckResult {
                            available: false,
                            current_version: current,
                            latest_version: None,
                            download_url: None,
                            error: Some("Не найдено ни одной версии".into()),
                        },
                    }
                }
                Err(e) => UpdateCheckResult {
                    available: false,
                    current_version: current,
                    latest_version: None,
                    download_url: None,
                    error: Some(format!("Не удалось разобрать ответ: {}", e)),
                },
            }
        }
        Ok(res) => UpdateCheckResult {
            available: false,
            current_version: current,
            latest_version: None,
            download_url: None,
            error: Some(format!("HTTP {}", res.status())),
        },
        Err(e) => UpdateCheckResult {
            available: false,
            current_version: current,
            latest_version: None,
            download_url: None,
            error: Some(format!("Не удалось подключиться: {}", e)),
        },
    }
}

#[tauri::command]
pub fn skip_update_version(version: String, state: State<'_, AppState>) -> Result<(), String> {
    let mut settings = state.settings.lock().map_err(|e| e.to_string())?;
    settings.skip_update_version = Some(version);
    save_settings(&settings);
    Ok(())
}

// ─── 工具函数 ──────────────────────────────────────────────────

fn compare_semver(a: &str, b: &str) -> std::cmp::Ordering {
    let pa: Vec<u32> = a.trim_start_matches('v')
        .split('.')
        .filter_map(|s| s.parse().ok())
        .collect();
    let pb: Vec<u32> = b.trim_start_matches('v')
        .split('.')
        .filter_map(|s| s.parse().ok())
        .collect();
    for i in 0..3 {
        let va = pa.get(i).unwrap_or(&0);
        let vb = pb.get(i).unwrap_or(&0);
        match va.cmp(vb) {
            std::cmp::Ordering::Equal => continue,
            other => return other,
        }
    }
    std::cmp::Ordering::Equal
}

/// Returns false when Windows blocks synthetic input (e.g. UIPI into an elevated window).
fn simulate_paste() -> bool {
    // 使用 Windows API 模拟 Ctrl+V
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::UI::Input::KeyboardAndMouse::{
            SendInput, INPUT, INPUT_0, INPUT_TYPE, KEYBDINPUT, KEYBD_EVENT_FLAGS,
            KEYEVENTF_KEYUP, VIRTUAL_KEY, VK_CONTROL, VK_V,
        };

        let key_down_flags = KEYBD_EVENT_FLAGS(0);
        let key_up_flags = KEYEVENTF_KEYUP;

        let key_down: [INPUT; 2] = [
            INPUT {
                r#type: INPUT_TYPE(1), // INPUT_KEYBOARD
                Anonymous: INPUT_0 {
                    ki: KEYBDINPUT {
                        wVk: VIRTUAL_KEY(VK_CONTROL.0 as u16),
                        wScan: 0,
                        dwFlags: key_down_flags,
                        time: 0,
                        dwExtraInfo: 0,
                    },
                },
            },
            INPUT {
                r#type: INPUT_TYPE(1),
                Anonymous: INPUT_0 {
                    ki: KEYBDINPUT {
                        wVk: VIRTUAL_KEY(VK_V.0 as u16),
                        wScan: 0,
                        dwFlags: key_down_flags,
                        time: 0,
                        dwExtraInfo: 0,
                    },
                },
            },
        ];
        let key_up: [INPUT; 2] = [
            INPUT {
                r#type: INPUT_TYPE(1),
                Anonymous: INPUT_0 {
                    ki: KEYBDINPUT {
                        wVk: VIRTUAL_KEY(VK_V.0 as u16),
                        wScan: 0,
                        dwFlags: key_up_flags,
                        time: 0,
                        dwExtraInfo: 0,
                    },
                },
            },
            INPUT {
                r#type: INPUT_TYPE(1),
                Anonymous: INPUT_0 {
                    ki: KEYBDINPUT {
                        wVk: VIRTUAL_KEY(VK_CONTROL.0 as u16),
                        wScan: 0,
                        dwFlags: key_up_flags,
                        time: 0,
                        dwExtraInfo: 0,
                    },
                },
            },
        ];

        let sent_down = unsafe { SendInput(&key_down, std::mem::size_of::<INPUT>() as i32) };
        std::thread::sleep(Duration::from_millis(20));
        let sent_up = unsafe { SendInput(&key_up, std::mem::size_of::<INPUT>() as i32) };
        return sent_down == 2 && sent_up == 2;
    }
    #[cfg(not(target_os = "windows"))]
    {
        false
    }
}

#[cfg(test)]
mod update_tests {
    use super::*;

    #[test]
    fn update_urls_point_to_our_fork() {
        assert!(UPDATE_TAGS_URL.contains("ElectroUndead/Clipmate-windows"));
        assert!(!UPDATE_TAGS_URL.contains("WinterChenS"));
        assert!(UPDATE_RELEASE_URL.contains("ElectroUndead/Clipmate-windows"));
        assert!(!UPDATE_RELEASE_URL.contains("WinterChenS"));
    }

    #[test]
    fn dock_bar_detects_visible_floating_traybar() {
        assert_eq!(
            dock_bar_top_if_blocking(3020, 1360, 3440, 1448, 1440, 0, 2990, 3440),
            Some(1360)
        );
    }

    #[test]
    fn dock_bar_ignores_non_overlapping_left_island() {
        assert_eq!(
            dock_bar_top_if_blocking(0, 1360, 815, 1448, 1440, 0, 2990, 3440),
            None
        );
    }

    #[test]
    fn dock_bar_ignores_popup_above_traybar() {
        assert_eq!(
            dock_bar_top_if_blocking(3042, 1276, 3436, 1364, 1440, 0, 2990, 3440),
            None
        );
    }

    #[test]
    fn dock_bar_ignores_autohidden_shell_tray() {
        assert_eq!(
            dock_bar_top_if_blocking(0, 1438, 3440, 1486, 1440, 0, 2990, 3440),
            None
        );
    }

    #[test]
    fn reveal_zone_hugs_docked_edge() {
        // Bottom layout: strip straddles the bottom edge, scaled by DPI with a 4px floor.
        assert_eq!(reveal_zone_rect(0, 600, 1920, 1080, false, 1.0), (0, 1076, 1920, 1084));
        assert_eq!(reveal_zone_rect(0, 600, 1920, 1080, false, 1.5), (0, 1074, 1920, 1086));
        assert_eq!(reveal_zone_rect(0, 600, 1920, 1080, false, 0.5), (0, 1076, 1920, 1084));
        // Right layout: strip straddles the right edge.
        assert_eq!(reveal_zone_rect(1560, 0, 1920, 1040, true, 1.25), (1915, 0, 1925, 1040));
        // Hovering the strip (inside or outside the panel edge) triggers the zone;
        // the interior and points past the outward margin do not.
        let (zl, zt, zr, zb) = reveal_zone_rect(0, 600, 1920, 1080, false, 1.0);
        assert!(point_in_rect(960, 1078, zl, zt, zr, zb));
        assert!(point_in_rect(960, 1082, zl, zt, zr, zb));
        assert!(!point_in_rect(960, 1084, zl, zt, zr, zb));
        assert!(!point_in_rect(960, 700, zl, zt, zr, zb));
        assert!(point_in_rect(0, 600, 0, 600, 1920, 1080));
        assert!(!point_in_rect(1920, 600, 0, 600, 1920, 1080));
    }

    #[test]
    fn reveal_zone_covers_screen_last_pixel() {
        // 3440x1440 with an auto-hidden taskbar parked at 1px: the work area ends
        // at 1439 and a right-docked panel ends at 3439, so the cursor at the
        // screen's last physical pixel must still fall inside the zone.
        let (zl, zt, zr, zb) = reveal_zone_rect(0, 1119, 3440, 1439, false, 1.0);
        assert_eq!((zl, zt, zr, zb), (0, 1435, 3440, 1443));
        assert!(point_in_rect(960, 1439, zl, zt, zr, zb));

        let (zl, zt, zr, zb) = reveal_zone_rect(3080, 0, 3439, 1439, true, 1.0);
        assert_eq!((zl, zt, zr, zb), (3435, 0, 3443, 1439));
        assert!(point_in_rect(3439, 700, zl, zt, zr, zb));
    }

    #[test]
    fn dock_bar_detects_visible_shell_tray_and_ignores_fullscreen_overlay() {
        assert_eq!(
            dock_bar_top_if_blocking(0, 1392, 3440, 1440, 1440, 0, 2990, 3440),
            Some(1392)
        );
        assert_eq!(
            dock_bar_top_if_blocking(0, 0, 3440, 1440, 1440, 0, 2990, 3440),
            None
        );
    }
}
