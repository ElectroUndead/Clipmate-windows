use std::fs;
use std::path::{Path, PathBuf};
use std::sync::{Mutex, RwLock};

use serde::{Deserialize, Serialize};

// ─── 数据模型 ──────────────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type")]
pub enum ClipContent {
    #[serde(rename = "text")]
    Text { content: String },
    #[serde(rename = "image")]
    Image { path: String, preview: String },
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClipItem {
    pub id: i64,
    pub content: ClipContent,
    pub time: String,
    pub pinned: bool,
    /// Пользовательские теги (обратная совместимость: в старых записях поля нет)
    #[serde(default)]
    pub tags: Vec<String>,
    /// Заметка пользователя (обратная совместимость: в старых записях поля нет)
    #[serde(default)]
    pub note: Option<String>,
    /// Папка (обратная совместимость: в старых записях поля нет)
    #[serde(default)]
    pub folder: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppSettings {
    pub layout: String,            // "bottom" | "right"
    /// Монитор по умолчанию: индекс в available_monitors; None = основной.
    #[serde(default, alias = "monitor_index")]
    pub monitor_index: Option<i32>,
    #[serde(alias = "max_items")]
    pub max_items: usize,          // 200
    #[serde(alias = "show_status_bar")]
    pub show_status_bar: bool,
    pub theme: String,             // "dark" | "light"
    #[serde(alias = "auto_start")]
    pub auto_start: bool,
    #[serde(alias = "toggle_shortcut")]
    pub toggle_shortcut: String,   // "Ctrl+Shift+V"
    #[serde(alias = "settings_shortcut")]
    pub settings_shortcut: String, // "Ctrl+Shift+S"
    #[serde(default = "default_sequence_shortcut", alias = "sequence_shortcut")]
    pub sequence_shortcut: String, // "Ctrl+Shift+B"
    #[serde(default = "default_secondary_settings_shortcut", alias = "secondary_settings_shortcut")]
    pub secondary_settings_shortcut: String, // "Ctrl+,"
    #[serde(default = "default_paste_key", alias = "paste_key")]
    pub paste_key: String, // "Enter"
    #[serde(default = "default_preview_key", alias = "preview_key")]
    pub preview_key: String, // "Space"
    #[serde(default = "default_edit_key", alias = "edit_key")]
    pub edit_key: String, // "E"
    #[serde(default = "default_sequence_local_key", alias = "sequence_local_key")]
    pub sequence_local_key: String, // "L"
    #[serde(default = "default_close_key", alias = "close_key")]
    pub close_key: String, // "Escape"
    #[serde(default = "default_prev_keys", alias = "prev_keys")]
    pub prev_keys: String, // "ArrowUp,ArrowLeft"
    #[serde(default = "default_next_keys", alias = "next_keys")]
    pub next_keys: String, // "ArrowDown,ArrowRight"
    #[serde(default = "default_slot_keys", alias = "slot_keys")]
    pub slot_keys: String, // "1,2,3,4,5,6,7,8,9"
    #[serde(alias = "skip_update_version")]
    pub skip_update_version: Option<String>,
    #[serde(alias = "max_storage_mb")]
    pub max_storage_mb: u64,       // 最大存储容量 (MB)
    #[serde(default)]
    pub version: Option<String>,   // 记录版本号
    /// Язык интерфейса: "ru" | "en". По умолчанию русский.
    #[serde(default = "default_language")]
    pub language: String,
    #[serde(default = "default_true", alias = "mask_pii")]
    pub mask_pii: bool,
    #[serde(default = "default_true", alias = "capture_enabled")]
    pub capture_enabled: bool,
    /// Не закрывать окно при потере фокуса и держать его поверх других.
    #[serde(default = "default_true", alias = "pin_window")]
    pub pin_window: bool,
    /// Автоскрытие по курсору: панель показывается при наведении на край экрана
    /// и скрывается, когда курсор уходит с панели.
    #[serde(default = "default_true", alias = "auto_hide_on_leave", alias = "auto_hide")]
    pub auto_hide_on_leave: bool,
    /// Масштаб интерфейса: 1.0 = 100%, 1.25 = 125%. Окно масштабируется вместе с ним.
    #[serde(default = "default_ui_scale", alias = "ui_scale")]
    pub ui_scale: f64,
    /// Куда сохранять новые скриншоты. None = стандартная папка приложения.
    #[serde(default, alias = "screenshots_dir")]
    pub screenshots_dir: Option<String>,
}

fn default_language() -> String {
    "ru".to_string()
}

fn default_true() -> bool {
    true
}

fn default_ui_scale() -> f64 {
    1.0
}

fn default_sequence_shortcut() -> String {
    "Ctrl+Shift+B".to_string()
}

fn default_secondary_settings_shortcut() -> String {
    "Ctrl+,".to_string()
}

fn default_paste_key() -> String {
    "Enter".to_string()
}

fn default_preview_key() -> String {
    "Space".to_string()
}

fn default_edit_key() -> String {
    "E".to_string()
}

fn default_sequence_local_key() -> String {
    "L".to_string()
}

fn default_close_key() -> String {
    "Escape".to_string()
}

fn default_prev_keys() -> String {
    "ArrowUp,ArrowLeft".to_string()
}

fn default_next_keys() -> String {
    "ArrowDown,ArrowRight".to_string()
}

fn default_slot_keys() -> String {
    "1,2,3,4,5,6,7,8,9".to_string()
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            layout: "bottom".into(),
            monitor_index: None,
            max_items: 200,
            show_status_bar: true,
            theme: "dark".into(),
            auto_start: false,
            toggle_shortcut: "Ctrl+Shift+V".into(),
            settings_shortcut: "Ctrl+Shift+S".into(),
            sequence_shortcut: default_sequence_shortcut(),
            secondary_settings_shortcut: default_secondary_settings_shortcut(),
            paste_key: default_paste_key(),
            preview_key: default_preview_key(),
            edit_key: default_edit_key(),
            sequence_local_key: default_sequence_local_key(),
            close_key: default_close_key(),
            prev_keys: default_prev_keys(),
            next_keys: default_next_keys(),
            slot_keys: default_slot_keys(),
            skip_update_version: None,
            max_storage_mb: 200,
            version: None,
            language: default_language(),
            mask_pii: true,
            capture_enabled: true,
            pin_window: true,
            auto_hide_on_leave: true,
            ui_scale: default_ui_scale(),
            screenshots_dir: None,
        }
    }
}

#[allow(dead_code)]
pub struct AppState {
    pub history: Mutex<Vec<ClipItem>>,
    pub settings: Mutex<AppSettings>,
    pub last_clipboard_text: Mutex<String>,
    pub last_clipboard_image_hash: Mutex<String>,
    pub visible: Mutex<bool>,
    pub next_id: Mutex<i64>,
    pub last_shown: Mutex<std::time::Instant>,
    pub autostart_menu_text: Mutex<String>, // 托盘"开机启动"菜单文字（跨模块共享）
    /// Keep the window visible on focus loss while a paste sequence is selected.
    pub keep_open: Mutex<bool>,
    /// Foreground window that was active right before ClipMate was shown.
    pub external_hwnd: Mutex<Option<isize>>,
}

// ─── 数据目录 ──────────────────────────────────────────────────

pub fn data_dir() -> PathBuf {
    // Portable builds keep their data next to the executable. The marker file
    // is shipped only in the portable ZIP, never in the installers.
    if let Ok(exe) = std::env::current_exe() {
        if let Some(parent) = exe.parent() {
            if parent.join("portable.txt").exists() {
                let local = parent.join("clipmate-data");
                if fs::create_dir_all(&local).is_ok() {
                    return local;
                }
            }
        }
    }

    let base = dirs::data_dir().unwrap_or_else(|| PathBuf::from("."));
    let dir = base.join("clipmate");
    fs::create_dir_all(&dir).ok();
    dir
}

static SCREENSHOTS_DIR: RwLock<Option<PathBuf>> = RwLock::new(None);

/// Устанавливает папку для новых скриншотов. None возвращает поведение по умолчанию.
pub fn set_screenshots_dir(value: Option<&str>) {
    let next = value
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(PathBuf::from);

    if let Some(dir) = &next {
        if fs::create_dir_all(dir).is_err() {
            log_msg(&format!("Не удалось использовать папку для скриншотов: {}", dir.display()));
            return;
        }
    }

    if let Ok(mut guard) = SCREENSHOTS_DIR.write() {
        *guard = next;
    }
}

pub fn images_dir() -> PathBuf {
    if let Ok(guard) = SCREENSHOTS_DIR.read() {
        if let Some(dir) = guard.as_ref() {
            fs::create_dir_all(dir).ok();
            return dir.clone();
        }
    }

    let dir = data_dir().join("images");
    fs::create_dir_all(&dir).ok();
    dir
}

pub fn history_path() -> PathBuf {
    data_dir().join("clipboard-history.json")
}

pub fn settings_path() -> PathBuf {
    data_dir().join("settings.json")
}

pub fn log_path() -> PathBuf {
    data_dir().join("debug.log")
}

// ─── 日志 ──────────────────────────────────────────────────────

const MAX_LOG_SIZE: u64 = 512 * 1024; // 512KB

static LOG_LOCK: Mutex<()> = Mutex::new(());

pub fn log_msg(msg: &str) {
    let _guard = LOG_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let path = log_path();

    // 日志轮转：超限时截断
    if let Ok(meta) = fs::metadata(&path) {
        if meta.len() > MAX_LOG_SIZE {
            // 保留最后 256KB，需要对齐到 UTF-8 字符边界
            if let Ok(content) = fs::read_to_string(&path) {
                let keep = content.len().saturating_sub(256 * 1024);
                // 找到下一个有效的 UTF-8 字符边界，避免切在中文中间
                let mut boundary = keep;
                while boundary < content.len() && !content.is_char_boundary(boundary) {
                    boundary += 1;
                }
                let truncated = &content[boundary..];
                let _ = fs::write(&path, truncated);
            }
        }
    }

    let timestamp = chrono::Local::now().format("%H:%M:%S");
    let line = format!("[{}] {}\n", timestamp, msg);
    if let Ok(mut f) = fs::OpenOptions::new().create(true).append(true).open(&path) {
        use std::io::Write;
        let _ = f.write_all(line.as_bytes());
    }
}

// ─── 历史读写 ──────────────────────────────────────────────────

pub fn load_history() -> Vec<ClipItem> {
    let path = history_path();
    if !path.exists() {
        return Vec::new();
    }
    match fs::read_to_string(&path) {
        Ok(s) => serde_json::from_str(&s).unwrap_or_default(),
        Err(_) => Vec::new(),
    }
}

fn write_atomic(path: &PathBuf, content: &str) {
    let tmp = path.with_extension("tmp");
    if fs::write(&tmp, content).is_ok() {
        if fs::rename(&tmp, path).is_ok() {
            return;
        }
        let _ = fs::remove_file(&tmp);
    }
    let _ = fs::write(path, content);
}

pub fn save_history(items: &[ClipItem]) {
    let path = history_path();
    if let Ok(s) = serde_json::to_string_pretty(items) {
        write_atomic(&path, &s);
    }
}

// ─── 设置读写 ──────────────────────────────────────────────────

pub fn load_settings() -> AppSettings {
    let path = settings_path();
    if !path.exists() {
        return AppSettings::default();
    }
    match fs::read_to_string(&path) {
        Ok(s) => serde_json::from_str(&s).unwrap_or_default(),
        Err(_) => AppSettings::default(),
    }
}

pub fn save_settings(s: &AppSettings) {
    let path = settings_path();
    if let Ok(json) = serde_json::to_string_pretty(s) {
        write_atomic(&path, &json);
    }
}

// ─── 图片保存与缩略图 ──────────────────────────────────────────

/// 缩略图最大宽度
const THUMB_MAX_WIDTH: u32 = 800;

/// Ширина PNG из заголовка IHDR, без полного декодирования картинки.
pub fn png_width(data: &[u8]) -> Option<u32> {
    const SIGNATURE: [u8; 8] = [0x89, b'P', b'N', b'G', 0x0d, 0x0a, 0x1a, 0x0a];
    if data.len() < 24 || data[..8] != SIGNATURE {
        return None;
    }
    Some(u32::from_be_bytes([data[16], data[17], data[18], data[19]]))
}

/// Возвращает миниатюру записи, пересоздавая её из оригинала,
/// если она отсутствует или была сделана в старом мелком размере.
pub fn ensure_thumbnail(item_id: i64) -> Option<PathBuf> {
    let dir = images_dir();
    let thumb_path = dir.join(format!("thumb_{}.png", item_id));
    let orig_path = dir.join(format!("{}.png", item_id));

    let thumb_width = fs::read(&thumb_path).ok().and_then(|d| png_width(&d));
    let orig_width = fs::read(&orig_path).ok().and_then(|d| png_width(&d));
    let target_width = orig_width.map(|w| w.min(THUMB_MAX_WIDTH));

    if let (Some(thumb), Some(target)) = (thumb_width, target_width) {
        if thumb >= target {
            return Some(thumb_path);
        }
    }

    if orig_path.exists() {
        if let Ok(data) = fs::read(&orig_path) {
            generate_and_save_thumbnail(&data, item_id);
            if thumb_path.exists() {
                return Some(thumb_path);
            }
        }
        return Some(orig_path);
    }

    if thumb_path.exists() {
        Some(thumb_path)
    } else {
        None
    }
}

#[allow(dead_code)]
pub fn save_clipboard_image(data: &[u8], item_id: i64) -> Option<String> {
    let dir = images_dir();
    let file_path = dir.join(format!("{}.png", item_id));
    fs::write(&file_path, data).ok()?;
    log_msg(&format!("Изображение сохранено: {}.png ({} КБ)", item_id, data.len() / 1024));

    // 同时生成缩略图
    generate_and_save_thumbnail(data, item_id);

    Some(file_path.to_string_lossy().to_string())
}

/// 从已保存的图片文件生成缩略图
pub fn generate_and_save_thumbnail(image_data: &[u8], item_id: i64) {
    let dir = images_dir();
    let thumb_path = dir.join(format!("thumb_{}.png", item_id));

    match image::load_from_memory(image_data) {
        Ok(img) => {
            // 按比例缩放
            let (w, h) = (img.width(), img.height());
            let thumb_img = if w > THUMB_MAX_WIDTH {
                let ratio = THUMB_MAX_WIDTH as f32 / w as f32;
                let thumb_h = (h as f32 * ratio) as u32;
                img.resize(THUMB_MAX_WIDTH, thumb_h, image::imageops::FilterType::Triangle)
            } else {
                // 小图不需要缩放，直接保存原图作为缩略图
                img
            };

            let mut buf = Vec::new();
            let mut cursor = std::io::Cursor::new(&mut buf);
            if let Err(e) = thumb_img.write_to(&mut cursor, image::ImageFormat::Png) {
                log_msg(&format!("Ошибка кодирования миниатюры: {}", e));
                return;
            }

            if let Err(e) = fs::write(&thumb_path, &buf) {
                log_msg(&format!("Не удалось записать миниатюру: {}", e));
            } else {
                log_msg(&format!("Миниатюра сохранена: thumb_{}.png ({} КБ)", item_id, buf.len() / 1024));
            }
        }
        Err(e) => {
            log_msg(&format!("Не удалось создать миниатюру (декодирование): {}", e));
        }
    }
}

pub fn compute_image_hash(data: &[u8]) -> String {
    use md5::Digest;
    let mut hasher = md5::Md5::new();
    // 只取前 4KB + 长度做指纹，加速去重
    let chunk = if data.len() > 4096 { &data[..4096] } else { data };
    hasher.update(chunk);
    hasher.update(format!("{}", data.len()).as_bytes());
    format!("{:x}", hasher.finalize())
}

// ─── 清理过期图片 ──────────────────────────────────────────────

/// Имена файлов, которые нельзя удалять: и по id, и по фактическому пути.
fn image_keep_names(items: &[ClipItem]) -> std::collections::HashSet<String> {
    let mut keep_names = std::collections::HashSet::new();
    for item in items {
        let base = item.id.to_string();
        keep_names.insert(format!("{}.png", base));
        keep_names.insert(format!("thumb_{}.png", base));
        if let ClipContent::Image { path, .. } = &item.content {
            if let Some(name) = Path::new(path).file_name() {
                let name = name.to_string_lossy().to_string();
                if name.ends_with(".png") && !name.starts_with("thumb_") {
                    keep_names.insert(name.clone());
                    keep_names.insert(format!("thumb_{}", name));
                }
            }
        }
    }
    keep_names
}

/// 全面清理：孤儿图片 + 7天过期 + 存储容量限制
pub fn cleanup_old_images(items: &[ClipItem], max_storage_mb: u64) {
    let dir = images_dir();
    let keep_names = image_keep_names(items);

    if let Ok(entries) = fs::read_dir(&dir) {
        let mut removed = 0;
        for entry in entries.flatten() {
            let name = entry.file_name().to_string_lossy().to_string();
            if name.ends_with(".png") && !keep_names.contains(&name) {
                if fs::remove_file(entry.path()).is_ok() {
                    removed += 1;
                }
            }
        }
        if removed > 0 {
            log_msg(&format!("Удалено осиротевших изображений: {}", removed));
        }
    }

    // 2. 清理超过 7 天的图片（包括缩略图）
    let max_age = chrono::Local::now() - chrono::Duration::days(7);
    if let Ok(entries) = fs::read_dir(&dir) {
        for entry in entries.flatten() {
            if let Ok(meta) = entry.metadata() {
                if let Ok(modified) = meta.modified() {
                    let modified_time: chrono::DateTime<chrono::Local> = modified.into();
                    if modified_time < max_age {
                        let name = entry.file_name().to_string_lossy().to_string();
                        // Pinned items are in keep_ids: age must not delete them.
                        if keep_names.contains(&name) { continue; }
                        // 同时删除原图和缩略图
                        let _ = fs::remove_file(entry.path());
                        if name.starts_with("thumb_") {
                            let id_str = name.trim_start_matches("thumb_").trim_end_matches(".png");
                            let orig = dir.join(format!("{}.png", id_str));
                            let _ = fs::remove_file(&orig);
                        } else if !name.starts_with("thumb_") {
                            let id_str = name.trim_end_matches(".png");
                            let thumb = dir.join(format!("thumb_{}.png", id_str));
                            let _ = fs::remove_file(&thumb);
                        }
                    }
                }
            }
        }
    }

    // 3. 总大小超限时，从最旧的开始删除
    cleanup_oversized_images(max_storage_mb, &keep_names);
}

/// Проверяет общий размер картинок и удаляет самые старые при превышении лимита.
fn cleanup_oversized_images(
    max_storage_mb: u64,
    keep_names: &std::collections::HashSet<String>,
) {
    if max_storage_mb == 0 {
        return; // 0 = 无限制
    }

    let dir = images_dir();

    // 收集所有原图文件信息（缩略图不计入配额，它们很小）
    let mut files: Vec<(String, std::path::PathBuf, u64, std::time::SystemTime)> = Vec::new();
    if let Ok(entries) = fs::read_dir(&dir) {
        for entry in entries.flatten() {
            let name = entry.file_name().to_string_lossy().to_string();
            if !name.ends_with(".png") || name.starts_with("thumb_") { continue; }
            if let Ok(meta) = entry.metadata() {
                let size = meta.len();
                let mtime = meta.modified().unwrap_or(std::time::SystemTime::UNIX_EPOCH);
                files.push((name, entry.path(), size, mtime));
            }
        }
    }

    // 计算总大小（原图）
    let total_size: u64 = files.iter().map(|f| f.2).sum();
    let max_size_bytes = max_storage_mb * 1024 * 1024;

    if total_size <= max_size_bytes {
        return; // 未超限
    }

    // 按修改时间排序（旧的在前）
    files.sort_by(|a, b| a.3.cmp(&b.3));

    let mut current_size = total_size;
    let mut removed = 0;
    for (name, path, size, _) in files {
        if current_size <= max_size_bytes { break; }
        if keep_names.contains(&name) { continue; }
        // 同时删除原图和缩略图
        let id_str = name.trim_end_matches(".png");
        let thumb_path = dir.join(format!("thumb_{}.png", id_str));
        let _ = fs::remove_file(&thumb_path); // 删缩略图（可能不存在，无所谓）
        if fs::remove_file(&path).is_ok() {
            current_size -= size;
            removed += 1;
            log_msg(&format!("Удалено изображение при превышении лимита: {} ({} КБ)", name, size / 1024));
        }
    }

    if removed > 0 {
        log_msg(&format!("Очистка изображений завершена: удалено {}, осталось {:.1} МБ", removed, current_size as f64 / 1024.0 / 1024.0));
    }
}

/// 获取图片目录总大小（仅原图，不含缩略图）
pub fn get_images_total_size() -> u64 {
    let dir = images_dir();
    if let Ok(entries) = fs::read_dir(&dir) {
        entries.flatten()
            .filter(|e| {
                let name = e.file_name().to_string_lossy().to_string();
                name.ends_with(".png") && !name.starts_with("thumb_")
            })
            .filter_map(|e| e.metadata().ok())
            .map(|m| m.len())
            .sum()
    } else {
        0
    }
}

/// 获取Windows工作区（排除任务栏）
#[cfg(target_os = "windows")]
pub fn get_work_area() -> (i32, i32, i32, i32) {
    use windows::Win32::Graphics::Gdi::{
        GetMonitorInfoW, MonitorFromWindow, MONITORINFO, MONITOR_DEFAULTTOPRIMARY,
    };
    use windows::Win32::Foundation::{HWND, RECT};

    unsafe {
        // 方式1：先尝试用 SPI_GETWORKAREA（最可靠）
        {
            use windows::Win32::UI::WindowsAndMessaging::{SystemParametersInfoW, SPI_GETWORKAREA, SYSTEM_PARAMETERS_INFO_UPDATE_FLAGS};
            let mut rect = RECT { left: 0, top: 0, right: 0, bottom: 0 };
            if SystemParametersInfoW(SPI_GETWORKAREA, 0, Some(&mut rect as *mut _ as *mut _), SYSTEM_PARAMETERS_INFO_UPDATE_FLAGS(0)).is_ok() {
                return (rect.left, rect.top, rect.right, rect.bottom);
            }
        }

        // 方式2：回退到 GetMonitorInfoW
        let hmonitor = MonitorFromWindow(HWND(std::ptr::null_mut()), MONITOR_DEFAULTTOPRIMARY);
        let mut mi = MONITORINFO {
            cbSize: std::mem::size_of::<MONITORINFO>() as u32,
            rcMonitor: RECT { left: 0, top: 0, right: 0, bottom: 0 },
            rcWork: RECT { left: 0, top: 0, right: 0, bottom: 0 },
            dwFlags: 0,
        };
        if GetMonitorInfoW(hmonitor, &mut mi).as_bool() {
            (mi.rcWork.left, mi.rcWork.top, mi.rcWork.right, mi.rcWork.bottom)
        } else {
            (0, 0, 1920, 1080)
        }
    }
}

#[cfg(not(target_os = "windows"))]
pub fn get_work_area() -> (i32, i32, i32, i32) {
    (0, 0, 1920, 1080)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn old_history_without_tags_and_note_deserializes() {
        let json = r#"[
            {
                "id": 1,
                "content": { "type": "text", "content": "hello" },
                "time": "2024-01-01T00:00:00+00:00",
                "pinned": false
            }
        ]"#;

        let items: Vec<ClipItem> = serde_json::from_str(json).unwrap();
        assert_eq!(items.len(), 1);
        assert!(items[0].tags.is_empty());
        assert!(items[0].note.is_none());
        assert!(items[0].folder.is_none());
    }

    #[test]
    fn old_settings_without_language_defaults_to_russian() {
        let json = r#"{
            "layout": "bottom",
            "maxItems": 200,
            "showStatusBar": true,
            "theme": "dark",
            "autoStart": false,
            "toggleShortcut": "Ctrl+Shift+V",
            "settingsShortcut": "Ctrl+Shift+S",
            "skipUpdateVersion": null,
            "maxStorageMb": 200,
            "version": "1.2.2"
        }"#;

        let settings: AppSettings = serde_json::from_str(json).unwrap();
        assert_eq!(settings.language, "ru");
    }

    #[test]
    fn new_fields_roundtrip() {
        let item = ClipItem {
            id: 7,
            content: ClipContent::Text { content: "note".into() },
            time: "2024-01-01T00:00:00+00:00".into(),
            pinned: true,
            tags: vec!["работа".into(), "идеи".into()],
            note: Some("Заметка".into()),
            folder: Some("Работа".into()),
        };

        let json = serde_json::to_string(&item).unwrap();
        let restored: ClipItem = serde_json::from_str(&json).unwrap();
        assert_eq!(restored.tags, item.tags);
        assert_eq!(restored.note, item.note);
        assert_eq!(restored.folder, item.folder);
    }

    #[test]
    fn sequence_shortcut_defaults_and_roundtrips() {
        let mut value = serde_json::to_value(AppSettings::default()).unwrap();
        value.as_object_mut().unwrap().remove("sequenceShortcut");
        let settings: AppSettings = serde_json::from_value(value).unwrap();
        assert_eq!(settings.sequence_shortcut, "Ctrl+Shift+B");

        let mut value = serde_json::to_value(AppSettings::default()).unwrap();
        value.as_object_mut().unwrap().insert(
            "sequenceShortcut".to_string(),
            serde_json::Value::String("Ctrl+Alt+K".to_string()),
        );
        let changed: AppSettings = serde_json::from_value(value).unwrap();
        assert_eq!(changed.sequence_shortcut, "Ctrl+Alt+K");
        let json = serde_json::to_string(&changed).unwrap();
        assert!(json.contains("\"sequenceShortcut\":\"Ctrl+Alt+K\""));
    }

    #[test]
    fn app_keys_defaults_and_roundtrip() {
        let mut value = serde_json::to_value(AppSettings::default()).unwrap();
        let obj = value.as_object_mut().unwrap();
        for key in [
            "secondarySettingsShortcut",
            "pasteKey",
            "previewKey",
            "editKey",
            "sequenceLocalKey",
            "closeKey",
            "prevKeys",
            "nextKeys",
            "slotKeys",
        ] {
            obj.remove(key);
        }
        let settings: AppSettings = serde_json::from_value(value).unwrap();
        assert_eq!(settings.secondary_settings_shortcut, "Ctrl+,");
        assert_eq!(settings.paste_key, "Enter");
        assert_eq!(settings.preview_key, "Space");
        assert_eq!(settings.edit_key, "E");
        assert_eq!(settings.sequence_local_key, "L");
        assert_eq!(settings.close_key, "Escape");
        assert_eq!(settings.prev_keys, "ArrowUp,ArrowLeft");
        assert_eq!(settings.next_keys, "ArrowDown,ArrowRight");
        assert_eq!(settings.slot_keys, "1,2,3,4,5,6,7,8,9");

        let mut value = serde_json::to_value(AppSettings::default()).unwrap();
        let obj = value.as_object_mut().unwrap();
        obj.insert("pasteKey".into(), serde_json::Value::String("P".into()));
        obj.insert("slotKeys".into(), serde_json::Value::String("7,8,9".into()));
        let changed: AppSettings = serde_json::from_value(value).unwrap();
        assert_eq!(changed.paste_key, "P");
        assert_eq!(changed.slot_keys, "7,8,9");
        let json = serde_json::to_string(&changed).unwrap();
        assert!(json.contains("\"pasteKey\":\"P\""));
        assert!(json.contains("\"slotKeys\":\"7,8,9\""));
    }

    #[test]
    fn screenshots_dir_override() {
        let dir = std::env::temp_dir().join("clipmate_screenshots_dir_test");
        set_screenshots_dir(Some(dir.to_string_lossy().as_ref()));
        assert_eq!(images_dir(), dir);
        set_screenshots_dir(None);
    }

    #[test]
    fn keep_names_use_actual_image_path() {
        let item = ClipItem {
            id: 904,
            content: ClipContent::Image {
                path: "file:///C:/data/images/9001.png".into(),
                preview: "image".into(),
            },
            time: "2024-01-01T00:00:00+00:00".into(),
            pinned: false,
            tags: Vec::new(),
            note: None,
            folder: None,
        };
        let names = image_keep_names(&[item]);
        assert!(names.contains("9001.png"));
        assert!(names.contains("thumb_9001.png"));
        assert!(names.contains("904.png"));
        assert!(names.contains("thumb_904.png"));
    }

    #[test]
    fn old_settings_without_monitor_default_to_primary() {
        let json = r#"{
            "layout": "bottom",
            "maxItems": 200,
            "showStatusBar": true,
            "theme": "dark",
            "autoStart": false,
            "toggleShortcut": "Ctrl+Shift+V",
            "settingsShortcut": "Ctrl+Shift+S",
            "skipUpdateVersion": null,
            "maxStorageMb": 200,
            "version": "1.2.2"
        }"#;
        let settings: AppSettings = serde_json::from_str(json).unwrap();
        assert!(settings.monitor_index.is_none());
        assert_eq!(settings.ui_scale, 1.0);
    }
}
