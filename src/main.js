const { invoke } = window.__TAURI__.core;
const { listen } = window.__TAURI__.event;

// ─── i18n ──────────────────────────────────────────────────────

const I18N = {
  ru: {
    'app.title': 'ClipMate',

    'time.justNow': 'только что',
    'time.minutesAgo': '{n} мин назад',
    'time.hoursAgo': '{n} ч назад',

    'tab.all': 'Все',
    'tab.pinned': 'Закреп.',
    'tab.text': 'Текст',
    'tab.link': 'Ссылки',
    'tab.image': 'Фото',

    'search.placeholder': 'Поиск: tag:, note:, type: text/link/image…',
    'search.clear': 'Очистить поиск',
    'action.clearHistory': 'Очистить историю',
    'action.purgePinned': 'Удалить закреплённые (конец смены)',
    'action.settings': 'Настройки',

    'empty.noResults': 'Ничего не найдено',
    'empty.noHistory': 'В буфере обмена пока пусто',

    'status.records': '{n} {word}',
    'status.select': 'выбор',
    'status.slots': 'закреплённые',
    'status.paste': 'вставить',
    'status.close': 'закрыть',

    'type.link': 'Ссылка',
    'type.image': 'Картинка',
    'type.text': 'Текст',

    'card.pin': 'Закрепить',
    'card.unpin': 'Открепить',
    'card.delete': 'Удалить',
    'card.edit': 'Заметка и теги',
    'card.preview': 'Предпросмотр',
    'card.reveal': 'Показать телефон и e-mail',
    'card.hideData': 'Скрыть телефон и e-mail',
    'card.template': 'Заполнить шаблон',
    'context.copyImage': 'Копировать картинку',
    'card.multiSelect': 'Выделить для пакета',
    'card.multiSelected': 'Снять выделение',
    'action.pasteSequence': 'Вставить выделенные',
    'status.sequence': 'пакет',
    'status.ctrlClick': 'Ctrl+клик — пакет',
    'toast.noSelection': 'Сначала выделите записи',

    'tab.client': 'Клиенты',
    'client.ungrouped': 'Без клиента',

    'template.title': 'Шаблон: заполнить поля',
    'template.paste': 'Вставить',
    'template.cancel': 'Отмена',
    'template.field.ticket': 'Номер тикета',
    'template.field.name': 'Имя клиента',
    'template.field.client': 'Клиент',
    'template.field.phone': 'Телефон',
    'template.field.email': 'E-mail',

    'tags.filterLabel': 'Теги',
    'tags.all': 'Все',
    'tags.more': '+{n}',
    'tags.remove': 'Удалить тег',
    'tags.filterTitle': 'Фильтр по тегу «{tag}»',

    'toast.copied': 'Скопировано',
    'toast.cleared': 'История очищена',
    'toast.settingsSaved': 'Настройки сохранены',
    'toast.itemUpdated': 'Изменения сохранены',
    'toast.copyFailed': 'Не удалось скопировать',
    'toast.saveFailed': 'Не удалось сохранить',

    'confirm.clear': 'Очистить всю историю, кроме закреплённых записей?',
    'confirm.purgePinned': 'Удалить все закреплённые записи и их изображения?',
    'confirm.cancel': 'Отмена',
    'confirm.ok': 'Очистить',

    'update.newVersion': 'Доступна новая версия',
    'update.download': 'Скачать',
    'update.dontRemind': 'Не напоминать',
    'update.dismiss': 'Скрыть',

    'settings.title': 'Настройки',
    'settings.group.appearance': 'Внешний вид',
    'settings.layout': 'Расположение',
    'settings.layout.bottom': 'Снизу',
    'settings.layout.right': 'Справа',
    'settings.theme': 'Тема',
    'settings.theme.dark': 'Тёмная',
    'settings.theme.light': 'Светлая',
    'settings.language': 'Язык интерфейса',
    'settings.group.general': 'Общие',
    'settings.autostart': 'Запуск при входе в Windows',
    'settings.showStatusBar': 'Показывать строку состояния',
    'settings.maskPii': 'Маскировать телефоны и e-mail',
    'settings.incognito': 'Не записывать новые копирования',
    'settings.maxItems': 'Максимум записей',
    'settings.group.storage': 'Хранилище',
    'settings.maxStorage': 'Лимит для изображений',
    'settings.unlimited': 'Без ограничений',
    'settings.usage': 'Текущий объём',
    'settings.loading': 'Загрузка…',
    'settings.usageValue': '{size} · {count}',
    'settings.usageFailed': 'Не удалось получить',
    'settings.images': '{n} {word}',
    'settings.group.shortcuts': 'Горячие клавиши',
    'settings.toggleShortcut': 'Показать / скрыть окно',
    'settings.toggleShortcutDesc': 'Глобальная горячая клавиша',
    'settings.settingsShortcut': 'Открыть настройки',
    'settings.settingsShortcutDesc': 'Внутри приложения',
    'settings.recording': 'Нажмите сочетание…',
    'settings.shortcutUnset': 'Не задано',
    'settings.about': 'О программе',
    'settings.checking': 'Проверка…',
    'settings.checkUpdate': 'Проверить обновления',
    'settings.upToDate': 'У вас последняя версия ✅',
    'settings.checkFailed': 'Не удалось проверить обновления',
    'settings.newAvailable': 'Доступна версия v{v}',
    'settings.goDownload': 'Скачать',
    'settings.cancel': 'Отмена',
    'settings.save': 'Сохранить и применить',

    'edit.title': 'Заметка и теги',
    'edit.content': 'Текст',
    'edit.url': 'Ссылка',
    'edit.note': 'Заметка',
    'edit.notePlaceholder': 'Добавьте описание или комментарий…',
    'edit.tags': 'Теги',
    'edit.tagPlaceholder': 'Введите тег и нажмите Enter',
    'edit.addTag': 'Добавить',
    'edit.noTags': 'Пока нет тегов',
    'edit.tagsHint': 'Теги можно выбрать на главном экране как фильтр',
    'edit.cancel': 'Отмена',
    'edit.save': 'Сохранить',

    'preview.title': 'Просмотр записи',
    'preview.copy': 'Копировать',
    'preview.paste': 'Вставить',
    'preview.close': 'Закрыть',
    'preview.note': 'Заметка',
    'preview.tags': 'Теги',
    'preview.imageAlt': 'Изображение из буфера обмена',
    'preview.imageSize': 'Изображение ({width}×{height})',
    'preview.loading': 'Загружаем изображение…',
    'preview.loadFailed': 'Не удалось загрузить изображение',
    'preview.chars': '{n} {word}',
  },
  en: {
    'app.title': 'ClipMate',

    'time.justNow': 'just now',
    'time.minutesAgo': '{n} min ago',
    'time.hoursAgo': '{n} h ago',

    'tab.all': 'All',
    'tab.pinned': 'Pinned',
    'tab.text': 'Text',
    'tab.link': 'Links',
    'tab.image': 'Images',

    'search.placeholder': 'Search: tag:, note:, type: text/link/image…',
    'search.clear': 'Clear search',
    'action.clearHistory': 'Clear history',
    'action.purgePinned': 'Delete pinned clips (end of shift)',
    'action.settings': 'Settings',

    'empty.noResults': 'No matches',
    'empty.noHistory': 'Nothing in the clipboard yet',

    'status.records': '{n} {word}',
    'status.select': 'select',
    'status.slots': 'pinned',
    'status.paste': 'paste',
    'status.close': 'close',

    'type.link': 'Link',
    'type.image': 'Image',
    'type.text': 'Text',

    'card.pin': 'Pin',
    'card.unpin': 'Unpin',
    'card.delete': 'Delete',
    'card.edit': 'Note and tags',
    'card.preview': 'Preview',
    'card.reveal': 'Reveal phone and e-mail',
    'card.hideData': 'Hide phone and e-mail',
    'card.template': 'Fill template',
    'context.copyImage': 'Copy image',
    'card.multiSelect': 'Add to sequence',
    'card.multiSelected': 'Remove from sequence',
    'action.pasteSequence': 'Paste selected clips',
    'status.sequence': 'sequence',
    'status.ctrlClick': 'Ctrl+click — sequence',
    'toast.noSelection': 'Select clips first',

    'tab.client': 'Clients',
    'client.ungrouped': 'No client',

    'template.title': 'Fill in the template',
    'template.paste': 'Paste',
    'template.cancel': 'Cancel',
    'template.field.ticket': 'Ticket number',
    'template.field.name': 'Customer name',
    'template.field.client': 'Client',
    'template.field.phone': 'Phone',
    'template.field.email': 'E-mail',

    'tags.filterLabel': 'Tags',
    'tags.all': 'All',
    'tags.more': '+{n}',
    'tags.remove': 'Remove tag',
    'tags.filterTitle': 'Filter by tag "{tag}"',

    'toast.copied': 'Copied',
    'toast.cleared': 'History cleared',
    'toast.settingsSaved': 'Settings saved',
    'toast.itemUpdated': 'Changes saved',
    'toast.copyFailed': 'Could not copy',
    'toast.saveFailed': 'Could not save',

    'confirm.clear': 'Clear all history except pinned items?',
    'confirm.purgePinned': 'Delete all pinned clips and their images?',
    'confirm.cancel': 'Cancel',
    'confirm.ok': 'Clear',

    'update.newVersion': 'New version available',
    'update.download': 'Download',
    'update.dontRemind': 'Do not remind again',
    'update.dismiss': 'Dismiss',

    'settings.title': 'Settings',
    'settings.group.appearance': 'Appearance',
    'settings.layout': 'Layout',
    'settings.layout.bottom': 'Bottom',
    'settings.layout.right': 'Right',
    'settings.theme': 'Theme',
    'settings.theme.dark': 'Dark',
    'settings.theme.light': 'Light',
    'settings.language': 'Interface language',
    'settings.group.general': 'General',
    'settings.autostart': 'Start with Windows',
    'settings.showStatusBar': 'Show status bar',
    'settings.maskPii': 'Mask phones and e-mails',
    'settings.incognito': 'Do not record new copies',
    'settings.maxItems': 'Maximum items',
    'settings.group.storage': 'Storage',
    'settings.maxStorage': 'Image storage limit',
    'settings.unlimited': 'Unlimited',
    'settings.usage': 'Current usage',
    'settings.loading': 'Loading…',
    'settings.usageValue': '{size} · {count}',
    'settings.usageFailed': 'Could not retrieve',
    'settings.images': '{n} {word}',
    'settings.group.shortcuts': 'Shortcuts',
    'settings.toggleShortcut': 'Show / hide window',
    'settings.toggleShortcutDesc': 'Global shortcut',
    'settings.settingsShortcut': 'Open settings',
    'settings.settingsShortcutDesc': 'In-app shortcut',
    'settings.recording': 'Press a key combination…',
    'settings.shortcutUnset': 'Not set',
    'settings.about': 'About',
    'settings.checking': 'Checking…',
    'settings.checkUpdate': 'Check for updates',
    'settings.upToDate': 'You are up to date ✅',
    'settings.checkFailed': 'Could not check for updates',
    'settings.newAvailable': 'Version v{v} is available',
    'settings.goDownload': 'Download',
    'settings.cancel': 'Cancel',
    'settings.save': 'Save and apply',

    'edit.title': 'Note and tags',
    'edit.content': 'Content',
    'edit.url': 'URL',
    'edit.note': 'Note',
    'edit.notePlaceholder': 'Add a description or comment…',
    'edit.tags': 'Tags',
    'edit.tagPlaceholder': 'Enter a tag and press Enter',
    'edit.addTag': 'Add',
    'edit.noTags': 'No tags yet',
    'edit.tagsHint': 'Tags can be used as filters on the main screen',
    'edit.cancel': 'Cancel',
    'edit.save': 'Save',

    'preview.title': 'Item preview',
    'preview.copy': 'Copy',
    'preview.paste': 'Paste',
    'preview.close': 'Close',
    'preview.note': 'Note',
    'preview.tags': 'Tags',
    'preview.imageAlt': 'Clipboard image',
    'preview.imageSize': 'Image ({width}×{height})',
    'preview.loading': 'Loading image…',
    'preview.loadFailed': 'Could not load image',
    'preview.chars': '{n} {word}',
  },
};

function currentLang() {
  return settings.language === 'en' ? 'en' : 'ru';
}

function t(key, params) {
  const lang = currentLang();
  let str = I18N[lang]?.[key] ?? I18N.ru[key] ?? key;
  if (params) {
    for (const [name, value] of Object.entries(params)) {
      str = str.split(`{${name}}`).join(String(value));
    }
  }
  return str;
}

function ruForm(n, one, few, many) {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return one;
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
  return many;
}

function enForm(n, one, many) {
  return n === 1 ? one : many;
}

function recordsLabel(n) {
  const word = currentLang() === 'en'
    ? enForm(n, 'record', 'records')
    : ruForm(n, 'запись', 'записи', 'записей');
  return t('status.records', { n, word });
}

function imagesLabel(n) {
  const word = currentLang() === 'en'
    ? enForm(n, 'image', 'images')
    : ruForm(n, 'изображение', 'изображения', 'изображений');
  return t('settings.images', { n, word });
}

function charsLabel(n) {
  const word = currentLang() === 'en'
    ? enForm(n, 'character', 'characters')
    : ruForm(n, 'символ', 'символа', 'символов');
  return t('preview.chars', { n, word });
}

function applyLanguage() {
  document.documentElement.lang = currentLang() === 'en' ? 'en' : 'ru';
  document.title = t('app.title');
  const menuCopy = document.getElementById('image-menu-copy');
  if (menuCopy) menuCopy.textContent = t('context.copyImage');
}

function hideImageContextMenu() {
  document.getElementById('image-context-menu')?.classList.remove('visible');
}

function onImageContextMenu(e) {
  const img = e.target.closest?.('img');
  if (!img) return;
  const card = img.closest('.clip-card[data-id]');
  const id = card ? Number(card.dataset.id) : (previewState ? previewState.id : null);
  if (!id) return;
  // WebView2's native menu also offers "Copy image link" (a data: URL) and
  // "Save image as..."; replace it with a single deliberate copy action.
  e.preventDefault();
  const menu = document.getElementById('image-context-menu');
  if (!menu) return;
  menu.dataset.itemId = String(id);
  menu.classList.add('visible');
  const x = Math.min(e.clientX, window.innerWidth - menu.offsetWidth - 8);
  const y = Math.min(e.clientY, window.innerHeight - menu.offsetHeight - 8);
  menu.style.left = `${Math.max(0, x)}px`;
  menu.style.top = `${Math.max(0, y)}px`;
}

function ensureImageContextMenu() {
  if (document.getElementById('image-context-menu')) return;
  const menu = document.createElement('div');
  menu.id = 'image-context-menu';
  menu.className = 'image-context-menu';
  menu.innerHTML = '<button id="image-menu-copy" type="button"></button>';
  document.body.appendChild(menu);
  menu.querySelector('button').addEventListener('click', async () => {
    const id = Number(menu.dataset.itemId);
    hideImageContextMenu();
    if (!id) return;
    try {
      await invoke('copy_image', { itemId: id });
      showToast(t('toast.copied'));
    } catch (err) {
      console.error(err);
      showToast(t('toast.copyFailed'));
    }
  });
  document.addEventListener('contextmenu', onImageContextMenu);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#image-context-menu')) hideImageContextMenu();
  });
  window.addEventListener('blur', hideImageContextMenu);
  window.addEventListener('resize', hideImageContextMenu);
  applyLanguage();
}

// ─── Состояние ─────────────────────────────────────────────────

const DEFAULT_SETTINGS = {
  language: 'ru',
  layout: 'bottom',
  maxItems: 200,
  showStatusBar: true,
  theme: 'dark',
  autoStart: false,
  toggleShortcut: 'Ctrl+Shift+V',
  settingsShortcut: 'Ctrl+Shift+S',
  skipUpdateVersion: null,
  maxStorageMb: 200,
  maskPii: true,
  captureEnabled: true,
};

let history = [];
let settings = { ...DEFAULT_SETTINGS };
let searchText = '';
let activeTab = 'all';
let activeTag = null;
let selectedId = null;
// Клип под курсором: пробел открывает превью именно его, как в проводнике.
let hoveredCardId = null;
let showSettings = false;
let toast = null;
let toastTimer = null;
let updateInfo = null;
let checkingUpdate = false;
let appVersion = '';
let recordingTarget = null; // 'toggle' | 'settings' | null
let recordingKeys = '';
let confirmDialog = null; // { message, okText, onConfirm, onCancel }
let storageInfo = null; // { totalSizeMb, imageCount }
let editDialog = null; // { id, tags: [], note, tagInput }
let previewState = null; // { id, imageSrc, loading, error }
let previewWindowExpanded = false;
// Reveal is display-only: the stored clipboard text is untouched.
let revealedPiiIds = new Set();
let templateDialog = null; // { id, text, fields: [] }
let multiSelected = new Set();

// Пока открыт предпросмотр, окно разворачивается почти на весь экран:
// иначе в нижней панели высотой 280 px ничего не разглядеть.
function enterPreviewWindow() {
  if (previewWindowExpanded) return;
  previewWindowExpanded = true;
  invoke('set_preview_window', { enabled: true }).catch((e) => {
    console.error(e);
    previewWindowExpanded = false;
  });
}

function exitPreviewWindow() {
  if (!previewWindowExpanded) return;
  previewWindowExpanded = false;
  invoke('set_preview_window', { enabled: false }).catch((e) => console.error(e));
}
let settingsLanguageSnapshot = 'ru';
let settingsSnapshot = null;
let settingsError = '';
let historyRefreshTimer = null;
let historyRefreshRunning = false;
let historyRefreshQueued = false;
let timeTicker = null;
let initialFocusDone = false;
let windowAnimationTimer = null;
let windowAnimationEnd = null;

// ─── Кэш миниатюр и полноразмерных картинок ───────────────────
// Thumbnails are small and kept for the whole session so a render never
// requests the same image again.
const thumbCache = new Map();
const thumbRequests = new Map();

function getCachedThumb(id) {
  return thumbCache.get(id) || null;
}

function setCachedThumb(id, dataUrl) {
  if (dataUrl) thumbCache.set(id, dataUrl);
}

// Full-size previews are much heavier; only a few are kept in memory.
const FULL_IMAGE_CACHE_MAX = 5;
const fullImageCache = new Map();
const fullImageRequests = new Map();

function setCachedFullImage(id, dataUrl) {
  if (!dataUrl) return;
  if (fullImageCache.has(id)) fullImageCache.delete(id);
  fullImageCache.set(id, dataUrl);
  while (fullImageCache.size > FULL_IMAGE_CACHE_MAX) {
    fullImageCache.delete(fullImageCache.keys().next().value);
  }
}

function invalidateImageCaches(ids) {
  const list = Array.isArray(ids) ? ids : [ids];
  for (const id of list) {
    thumbCache.delete(id);
    fullImageCache.delete(id);
    thumbRequests.delete(id);
    fullImageRequests.delete(id);
  }
}

function pruneImageCaches(keepIds) {
  const keep = keepIds instanceof Set ? keepIds : new Set(keepIds);
  for (const id of [...thumbCache.keys()]) {
    if (!keep.has(id)) thumbCache.delete(id);
  }
  for (const id of [...fullImageCache.keys()]) {
    if (!keep.has(id)) fullImageCache.delete(id);
  }
}

function fetchThumbnail(id) {
  if (thumbCache.has(id)) return Promise.resolve(thumbCache.get(id));
  if (thumbRequests.has(id)) return thumbRequests.get(id);

  const request = invoke('get_thumbnail_data_url', { itemId: id })
    .then((dataUrl) => {
      if (history.some(item => item.id === id)) setCachedThumb(id, dataUrl);
      return dataUrl;
    })
    .finally(() => { thumbRequests.delete(id); });

  thumbRequests.set(id, request);
  return request;
}

function fetchFullImage(id) {
  if (fullImageCache.has(id)) return Promise.resolve(fullImageCache.get(id));
  if (fullImageRequests.has(id)) return fullImageRequests.get(id);

  const request = invoke('get_image_data_url', { itemId: id })
    .then((dataUrl) => {
      if (history.some(item => item.id === id)) setCachedFullImage(id, dataUrl);
      return dataUrl;
    })
    .finally(() => { fullImageRequests.delete(id); });

  fullImageRequests.set(id, request);
  return request;
}

// ─── Поиск с задержкой ─────────────────────────────────────────

let searchDebounceTimer = null;

// ─── IntersectionObserver (ленивая загрузка) ───────────────────

let imageObserver = null;
let imageObserverRoot = null;
let observedImages = new WeakSet();

function setupImageObserver() {
  const root = document.querySelector('.bottom-scroll') || document.querySelector('.right-scroll') || null;
  if (imageObserver && imageObserverRoot === root) return;
  if (imageObserver) imageObserver.disconnect();

  imageObserverRoot = root;
  observedImages = new WeakSet();
  imageObserver = new IntersectionObserver((entries) => {
    const toLoad = [];
    for (const entry of entries) {
      if (entry.isIntersecting) {
        const id = parseInt(entry.target.dataset.imageId);
        if (id) toLoad.push({ el: entry.target, id });
        imageObserver.unobserve(entry.target);
      }
    }
    if (toLoad.length > 0) {
      loadThumbnails(toLoad);
    }
  }, {
    root,
    rootMargin: '200px',
    threshold: 0,
  });
}

// ─── Инициализация ─────────────────────────────────────────────

function normalizeItem(item) {
  if (!item || typeof item !== 'object') return item;
  return {
    ...item,
    tags: Array.isArray(item.tags) ? item.tags.filter(tag => typeof tag === 'string' && tag.trim()) : [],
    note: typeof item.note === 'string' && item.note.trim() ? item.note : null,
  };
}

function normalizeHistory(items) {
  return Array.isArray(items) ? items.filter(Boolean).map(normalizeItem) : [];
}

function normalizeSettings(raw) {
  const merged = { ...DEFAULT_SETTINGS, ...(raw || {}) };
  if (merged.language !== 'ru' && merged.language !== 'en') merged.language = 'ru';
  if (merged.theme !== 'light') merged.theme = 'dark';
  return merged;
}

async function refreshHistory() {
  if (historyRefreshRunning) {
    historyRefreshQueued = true;
    return;
  }
  historyRefreshRunning = true;
  try {
    const next = normalizeHistory(await invoke('get_history'));
    const changed = JSON.stringify(next) !== JSON.stringify(history);
    history = next;
    pruneImageCaches(next.map(item => item.id));
    syncOpenDialogs();
    // A full render() rebuilds every overlay, dropping the caret in the note
    // editor and the focused button in dialogs. Overlays re-render on close,
    // so defer the list update until then.
    if (changed && !editDialog && !previewState && !showSettings && !confirmDialog && !templateDialog) render();
  } catch (e) {
    console.error('History refresh failed:', e);
  } finally {
    historyRefreshRunning = false;
    if (historyRefreshQueued) {
      historyRefreshQueued = false;
      scheduleHistoryRefresh();
    }
  }
}

function scheduleHistoryRefresh() {
  if (historyRefreshRunning) {
    historyRefreshQueued = true;
    return;
  }
  if (historyRefreshTimer) return;
  // Clipboard events arrive in bursts; coalesce them into one DOM update.
  historyRefreshTimer = setTimeout(() => {
    historyRefreshTimer = null;
    refreshHistory();
  }, 100);
}

function syncOpenDialogs() {
  if (editDialog && !history.some(item => item.id === editDialog.id)) editDialog = null;
  if (templateDialog && !history.some(item => item.id === templateDialog.id)) templateDialog = null;
  if (previewState && !history.some(item => item.id === previewState.id)) {
    previewState = null;
    exitPreviewWindow();
  }
}

async function init() {
  ensureImageContextMenu();
  try {
    const [h, s] = await Promise.all([invoke('get_history'), invoke('get_settings')]);
    history = normalizeHistory(h);
    settings = normalizeSettings(s);
    appVersion = settings.version || '';
    applyLanguage();
    document.documentElement.setAttribute('data-theme', settings.theme || 'dark');
  } catch (e) {
    console.error('Init failed:', e);
    applyLanguage();
  }

  listen('history-updated', () => {
    scheduleHistoryRefresh();
  });

  listen('settings-updated', async () => {
    const s = await invoke('get_settings');
    if (s) {
      settings = normalizeSettings(s);
      appVersion = settings.version || appVersion;
      applyLanguage();
      document.documentElement.setAttribute('data-theme', settings.theme);
      render();
    }
  });

  listen('update-check-result', (e) => {
    const wasAvailable = !!updateInfo?.available;
    updateInfo = e.payload;
    checkingUpdate = false;
    // An automatic "no updates" result must not rebuild the whole list.
    if (updateInfo?.available || wasAvailable) render();
  });

  listen('window-shown', () => {
    playWindowShowAnimation();
    refreshVisibleTimes();
    // The window may have been hidden from a global shortcut while a preview
    // was open. Reopening should always start from the list, at the normal size.
    hoveredCardId = null;
    if (previewState) closePreview();
    if (!showSettings && !editDialog && !previewState && !confirmDialog) {
      focusMainView();
    }
  });

  setupImageObserver();
  setupDelegatedEvents();
  startTimeTicker();
  render();
}

function playWindowShowAnimation() {
  const appEl = document.getElementById('app');
  if (!appEl) return;

  if (windowAnimationTimer) {
    clearTimeout(windowAnimationTimer);
    windowAnimationTimer = null;
  }
  if (windowAnimationEnd) {
    appEl.removeEventListener('animationend', windowAnimationEnd);
    windowAnimationEnd = null;
  }

  appEl.classList.remove('animate-show');
  void appEl.offsetWidth;
  appEl.classList.add('animate-show');

  const cleanup = () => {
    appEl.classList.remove('animate-show');
    if (windowAnimationEnd) {
      appEl.removeEventListener('animationend', windowAnimationEnd);
      windowAnimationEnd = null;
    }
    if (windowAnimationTimer) {
      clearTimeout(windowAnimationTimer);
      windowAnimationTimer = null;
    }
  };

  windowAnimationEnd = (event) => {
    if (event.target === appEl && event.animationName === 'windowFadeIn') cleanup();
  };
  appEl.addEventListener('animationend', windowAnimationEnd);
  // Fallback if the animation is disabled by the OS.
  windowAnimationTimer = setTimeout(cleanup, 400);
}

function refreshVisibleTimes() {
  if (!history.length) return;
  const byId = new Map(history.map(item => [item.id, item]));
  document.querySelectorAll('.clip-card[data-id]').forEach(card => {
    const item = byId.get(Number(card.dataset.id));
    const timeEl = card.querySelector('.card-time');
    if (!item || !timeEl) return;
    const next = formatTime(item.time);
    if (timeEl.textContent !== next) timeEl.textContent = next;
  });
}

function startTimeTicker() {
  if (timeTicker) return;
  // Relative timestamps update in place; the list is not re-rendered on a tick.
  timeTicker = setInterval(refreshVisibleTimes, 30000);
}

// ─── Утилиты ───────────────────────────────────────────────────

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const diff = now - d;
  if (diff < 60000) return t('time.justNow');
  if (diff < 3600000) return t('time.minutesAgo', { n: Math.floor(diff / 60000) });
  if (diff < 86400000) return t('time.hoursAgo', { n: Math.floor(diff / 3600000) });
  return d.toLocaleDateString(currentLang() === 'en' ? 'en-US' : 'ru-RU', { month: 'numeric', day: 'numeric' });
}

function isUrl(text) {
  try { new URL(text); return true; } catch { return false; }
}

function getContentType(item) {
  if (item.content.type === 'image') return 'image';
  if (item.content.type === 'text' && isUrl(item.content.content)) return 'link';
  return 'text';
}

function typeLabel(item) {
  return t(`type.${getContentType(item)}`);
}

function getContentText(item) {
  if (item.content.type === 'text') return item.content.content;
  const preview = item.content.preview || '';
  const size = /\((\d+)x(\d+)\)/.exec(preview);
  if (size) return t('preview.imageSize', { width: size[1], height: size[2] });
  return preview;
}

function maskPii(text) {
  return text
    .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '***@***')
    .replace(/(?:\+?\d[\d\s().-]{7,}\d)/g, '•••');
}

function hasPii(text) {
  return text !== maskPii(text);
}

function getContentPreview(item) {
  const text = getContentText(item);
  const preview = text.length > 80 ? text.slice(0, 80) + '...' : text;
  // Support operators often paste phone numbers and e-mails; keep them out of
  // the visible preview until the operator explicitly reveals that card.
  return settings.maskPii && !revealedPiiIds.has(item.id) ? maskPii(preview) : preview;
}

function itemTags(item) {
  return Array.isArray(item.tags) ? item.tags : [];
}

function itemNote(item) {
  return typeof item.note === 'string' ? item.note : '';
}

function pinnedItems() {
  return history.filter(i => i.pinned).slice(0, 9);
}

function pinnedSlot(item) {
  const index = pinnedItems().findIndex(p => p.id === item.id);
  return index < 0 ? null : index + 1;
}

function templateText(item) {
  const text = getContentText(item);
  return /^tpl:/i.test(text) ? text.slice(4) : null;
}

function templateFields(text) {
  const fields = [];
  for (const match of text.matchAll(/\{\{(\w+)\}\}/g)) {
    if (!fields.includes(match[1])) fields.push(match[1]);
  }
  return fields;
}

function toggleMultiSelect(id) {
  if (multiSelected.has(id)) multiSelected.delete(id);
  else multiSelected.add(id);
  render();
}

async function pasteSelectedSequence() {
  if (multiSelected.size === 0) {
    showToast(t('toast.noSelection'));
    return;
  }
  // Keep clipboard order stable: history is chronological, not filtered order.
  const text = history.filter(item => multiSelected.has(item.id))
    .map(getContentText)
    .join('\n');
  await handlePasteText(text);
  multiSelected.clear();
  render();
}

function clientGroup(item) {
  const tag = itemTags(item).find(t => /^client:\s*\S/i.test(t));
  return tag ? tag.replace(/^client:\s*/i, '') : t('client.ungrouped');
}

function groupByClient(items) {
  const groups = new Map();
  for (const item of items) {
    const name = clientGroup(item);
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(item);
  }
  return [...groups.entries()].sort((a, b) =>
    a[0].localeCompare(b[0], currentLang() === 'en' ? 'en' : 'ru'));
}

function getAllTags() {
  const seen = new Set();
  const tags = [];
  for (const item of history) {
    for (const tag of itemTags(item)) {
      if (!seen.has(tag)) {
        seen.add(tag);
        tags.push(tag);
      }
    }
  }
  return tags;
}

function getDisplayItems() {
  let items = [...history];
  if (searchText) {
    const raw = searchText.trim().toLowerCase();
    // Field prefixes keep support operators from typing a tag name into the
    // global search and getting unrelated clips back.
    const scoped = /^(tag|note|type):(.+)$/.exec(raw);
    if (scoped) {
      const [, field, rawValue] = scoped;
      const value = rawValue.trim();
      if (field === 'tag') {
        items = items.filter(i => itemTags(i).some(tag => tag.toLowerCase().includes(value)));
      } else if (field === 'note') {
        items = items.filter(i => itemNote(i).toLowerCase().includes(value));
      } else {
        const type = ['text', 'link', 'image'].find(t => t === value || t.startsWith(value))
          || value;
        items = items.filter(i => getContentType(i) === type);
      }
    } else {
      const q = raw;
      items = items.filter(i => {
        const haystack = [getContentText(i), itemNote(i), ...itemTags(i)].join('\n').toLowerCase();
        return haystack.includes(q);
      });
    }
  }
  if (activeTag) {
    items = items.filter(i => itemTags(i).includes(activeTag));
  }
  switch (activeTab) {
    case 'pinned': return items.filter(i => i.pinned);
    case 'client': return items;
    case 'text': return items.filter(i => i.content.type === 'text' && !isUrl(i.content.content));
    case 'link': return items.filter(i => i.content.type === 'text' && isUrl(i.content.content));
    case 'image': return items.filter(i => i.content.type === 'image');
    default: return items;
  }
}

function showToast(msg) {
  toast = msg;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast = null;
    // Remove only the toast node; a full list render on a timer causes jitter.
    const toastEl = document.querySelector('.toast');
    if (toastEl) toastEl.remove();
  }, 2000);
  render();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = String(text ?? '');
  return div.innerHTML;
}

function escapeAttr(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ─── Действия ──────────────────────────────────────────────────

async function handlePaste(itemId) {
  try { await invoke('paste_item', { itemId }); } catch (e) { console.error(e); }
}

async function handlePasteText(text) {
  try { await invoke('paste_text', { text }); } catch (e) { console.error(e); }
}

function openTemplateDialog(id) {
  const item = history.find(i => i.id === id);
  const text = item && templateText(item);
  if (!text) return;
  exitPreviewWindow();
  previewState = null;
  editDialog = null;
  templateDialog = { id, text, fields: templateFields(text) };
  render();
}

async function handleCopy(itemId) {
  try { await invoke('copy_item', { itemId }); showToast(t('toast.copied')); } catch (e) { console.error(e); showToast(t('toast.copyFailed')); }
}

async function handlePin(itemId) {
  try { history = normalizeHistory(await invoke('pin_item', { itemId })); render(); } catch (e) { console.error(e); }
}

async function handleDelete(itemId) {
  try {
    history = normalizeHistory(await invoke('delete_item', { itemId }));
    invalidateImageCaches(itemId);
    pruneImageCaches(history.map(item => item.id));
    syncOpenDialogs();
    if (selectedId === itemId) selectedId = null;
    render();
  } catch (e) { console.error(e); }
}

async function handleClear() {
  confirmDialog = {
    message: t('confirm.clear'),
    okText: t('confirm.ok'),
    onConfirm: async () => {
      confirmDialog = null;
      try {
        history = normalizeHistory(await invoke('clear_history'));
        pruneImageCaches(history.map(item => item.id));
        editDialog = null;
        previewState = null;
        selectedId = null;
        render();
        showToast(t('toast.cleared'));
      } catch (e) { console.error(e); }
    },
    onCancel: () => { confirmDialog = null; render(); }
  };
  render();
}

async function handlePurgePinned() {
  confirmDialog = {
    message: t('confirm.purgePinned'),
    okText: t('confirm.ok'),
    onConfirm: async () => {
      confirmDialog = null;
      try {
        history = normalizeHistory(await invoke('clear_pinned'));
        pruneImageCaches(history.map(item => item.id));
        editDialog = null;
        previewState = null;
        templateDialog = null;
        selectedId = null;
        revealedPiiIds.clear();
        render();
        showToast(t('toast.cleared'));
      } catch (e) { console.error(e); }
    },
    onCancel: () => { confirmDialog = null; render(); }
  };
  render();
}

async function handleCheckUpdate() {
  if (checkingUpdate) return;
  checkingUpdate = true;
  updateInfo = null;
  render();
  try {
    const result = await invoke('check_for_update');
    updateInfo = result;
    checkingUpdate = false;
    render();
  } catch (e) {
    updateInfo = { available: false, error: t('settings.checkFailed') };
    checkingUpdate = false;
    render();
  }
}

async function handleSkipUpdate(version) {
  try { await invoke('skip_update_version', { version }); updateInfo = null; render(); } catch (e) { console.error(e); }
}

async function handleSaveSettings() {
  try {
    await invoke('save_settings_cmd', { newSettings: settings });
    settingsSnapshot = null;
    settingsLanguageSnapshot = settings.language;
    settingsError = '';
    document.documentElement.setAttribute('data-theme', settings.theme);
    applyLanguage();
    showSettings = false;
    showToast(t('toast.settingsSaved'));
  } catch (e) {
    console.error(e);
    settingsError = t('toast.saveFailed');
    render();
  }
}

async function handleHideWindow() {
  try { await invoke('hide_window'); } catch (e) { console.error(e); }
}

// ─── Заметки и теги ────────────────────────────────────────────

function normalizeTag(raw) {
  return String(raw ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
}

function addTagTo(tags, raw) {
  const tag = normalizeTag(raw);
  if (!tag) return tags;
  if (tags.length >= 20) return tags;
  if (tags.some(existing => existing.toLowerCase() === tag.toLowerCase())) return tags;
  return [...tags, tag];
}

function openEditDialog(id) {
  const item = history.find(i => i.id === id);
  if (!item) return;
  exitPreviewWindow();
  previewState = null;
  editDialog = {
    id,
    tags: [...itemTags(item)],
    note: itemNote(item),
    content: item.content.type === 'text' ? item.content.content : '',
    tagInput: '',
  };
  render();
  requestAnimationFrame(() => {
    const note = document.getElementById('edit-note');
    if (note) note.focus();
  });
}

function closeEditDialog() {
  editDialog = null;
  render();
  focusMainView();
}

function focusTagInput() {
  requestAnimationFrame(() => {
    const el = document.getElementById('edit-tag-input');
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  });
}

function commitTagInput() {
  if (!editDialog) return;
  const raw = editDialog.tagInput;
  editDialog.tags = addTagTo(editDialog.tags, raw);
  editDialog.tagInput = '';
  render();
  focusTagInput();
}

async function saveEditDialog() {
  if (!editDialog) return;
  const dialog = editDialog;
  if (!history.some(item => item.id === dialog.id)) {
    editDialog = null;
    render();
    return;
  }

  const tags = addTagTo([...dialog.tags], dialog.tagInput);
  try {
    history = normalizeHistory(await invoke('update_item', {
      itemId: dialog.id,
      tags,
      note: dialog.note.trim(),
      content: dialog.content.trim(),
    }));
    editDialog = null;
    render();
    showToast(t('toast.itemUpdated'));
  } catch (e) {
    console.error(e);
    showToast(t('toast.saveFailed'));
  }
}

// ─── Предпросмотр ──────────────────────────────────────────────

function openPreview(id) {
  const item = history.find(i => i.id === id);
  if (!item) return;
  editDialog = null;
  const isImage = item.content.type === 'image';
  const cached = isImage ? fullImageCache.get(id) : null;
  previewState = {
    id,
    imageSrc: cached || null,
    loading: isImage && !cached,
    error: null,
  };
  enterPreviewWindow();
  render();
  if (isImage && !cached) loadPreviewImage(id);
}

async function loadPreviewImage(id) {
  try {
    const src = await fetchFullImage(id);
    if (previewState && previewState.id === id) {
      previewState.imageSrc = src;
      previewState.loading = false;
      const img = document.querySelector('.preview-image');
      const loading = document.querySelector('.preview-loading');
      if (img) {
        img.src = src;
        img.style.display = 'block';
      }
      if (loading) loading.style.display = 'none';
    }
  } catch (e) {
    console.error(e);
    if (previewState && previewState.id === id) {
      previewState.loading = false;
      previewState.error = t('preview.loadFailed');
      const loading = document.querySelector('.preview-loading');
      if (loading) loading.textContent = t('preview.loadFailed');
    }
  }
}

function closePreview() {
  previewState = null;
  exitPreviewWindow();
  render();
  focusMainView();
}

// ─── Запись горячих клавиш ─────────────────────────────────────

function eventToAccelerator(e) {
  const parts = [];
  if (e.ctrlKey) parts.push('Ctrl');
  if (e.altKey) parts.push('Alt');
  if (e.metaKey) parts.push('Super');
  if (e.shiftKey) parts.push('Shift');

  const mainKey = ['Control', 'Alt', 'Meta', 'Shift'].includes(e.key) ? null : e.key;
  if (mainKey) {
    if (mainKey.length === 1) parts.push(mainKey.toUpperCase());
    else parts.push(mainKey);
  }
  return parts.join('+');
}

function normalizeAccelerator(acc) {
  if (!acc) return '';
  return acc.split('+').map((part) => {
    const key = part.trim();
    if (/^ctrl$/i.test(key)) return 'Ctrl';
    if (/^alt$/i.test(key)) return 'Alt';
    if (/^shift$/i.test(key)) return 'Shift';
    if (/^(meta|super|win)$/i.test(key)) return 'Super';
    return key.length === 1 ? key.toUpperCase() : key;
  }).sort().join('+');
}

function matchesAccelerator(e, acc) {
  return normalizeAccelerator(acc) === normalizeAccelerator(eventToAccelerator(e));
}

function acceleratorToDisplay(acc) {
  if (!acc) return t('settings.shortcutUnset');
  return acc.replace(/Ctrl/g, '⌃ Ctrl').replace(/Alt/g, '⌥ Alt').replace(/Shift/g, '⇧ Shift').replace(/Super/g, '⊞ Win').replace(/\+/g, ' + ');
}

function startRecording(target) {
  recordingTarget = target;
  recordingKeys = '';
  render();
}

// ─── Рендер ────────────────────────────────────────────────────

function render() {
  const app = document.getElementById('app');
  const isRight = settings.layout === 'right';
  const layoutClass = isRight ? 'right-layout' : 'bottom-layout';
  const items = getDisplayItems();
  const allTags = getAllTags();

  const prevBottomScroll = document.querySelector('.bottom-scroll');
  const prevRightScroll = document.querySelector('.right-scroll');
  const prevCardList = prevBottomScroll || prevRightScroll;
  const activeEl = document.activeElement;
  const searchFocus = activeEl && activeEl.classList?.contains('search-input')
    ? { start: activeEl.selectionStart, end: activeEl.selectionEnd }
    : null;
  const viewState = {
    bottomScrollLeft: prevBottomScroll ? prevBottomScroll.scrollLeft : 0,
    rightScrollTop: prevRightScroll ? prevRightScroll.scrollTop : 0,
    searchFocus,
  };

  if (activeTag && !allTags.includes(activeTag)) activeTag = null;

  const pinned = history.filter(i => i.pinned).length;
  const textCount = history.filter(i => i.content.type === 'text' && !isUrl(i.content.content)).length;
  const linkCount = history.filter(i => i.content.type === 'text' && isUrl(i.content.content)).length;
  const imageCount = history.filter(i => i.content.type === 'image').length;
  const clientCount = new Set(history.map(clientGroup)).size;

  const tabs = [
    { id: 'all', label: t('tab.all'), count: history.length },
    { id: 'pinned', label: t('tab.pinned'), count: pinned },
    { id: 'client', label: t('tab.client'), count: clientCount },
    { id: 'text', label: t('tab.text'), count: textCount },
    { id: 'link', label: t('tab.link'), count: linkCount },
    { id: 'image', label: t('tab.image'), count: imageCount },
  ];

  if (showSettings) {
    const oldContent = document.querySelector('.settings-content');
    const scrollTop = oldContent ? oldContent.scrollTop : 0;

    app.innerHTML = renderSettings();
    bindSettingsEvents();

    const newContent = document.querySelector('.settings-content');
    if (newContent) newContent.scrollTop = scrollTop;
    loadStorageInfo();
    return;
  }

  app.innerHTML = `
    <div class="${layoutClass}" style="display:flex;flex-direction:column;height:100%;">

      <div class="top-bar">
        <div class="search-bar">
          <span class="search-icon">🔍</span>
          <input class="search-input" type="text" placeholder="${escapeAttr(t('search.placeholder'))}" value="${escapeAttr(searchText)}" />
          ${searchText ? `<button class="search-clear" title="${escapeAttr(t('search.clear'))}">✕</button>` : ''}
        </div>
        <div class="tab-bar">
          ${tabs.map(tab => `
            <div class="tab-item ${activeTab === tab.id ? 'active' : ''}" data-tab="${tab.id}">
              ${tab.label}<span class="tab-count">${tab.count}</span>
            </div>
          `).join('')}
        </div>
        <div class="top-actions">
          <button class="top-action-btn" id="btn-paste-sequence" title="${escapeAttr(t('action.pasteSequence'))}">📑</button>
          <button class="top-action-btn" id="btn-purge-pinned" title="${escapeAttr(t('action.purgePinned'))}">🧹</button>
          <button class="top-action-btn" id="btn-clear" title="${escapeAttr(t('action.clearHistory'))}">🗑️</button>
          <button class="top-action-btn" id="btn-settings" title="${escapeAttr(t('action.settings'))}">⚙️</button>
        </div>
      </div>

      ${allTags.length > 0 ? renderTagFilterBar(allTags) : ''}

      <div class="content-area">
        ${items.length === 0 ? `
          <div class="empty-state">
            <span class="empty-icon">📋</span>
            <span>${searchText || activeTag || activeTab !== 'all' ? t('empty.noResults') : t('empty.noHistory')}</span>
          </div>
        ` : activeTab === 'client' ? `
          <div class="${isRight ? 'right-scroll' : 'bottom-scroll'} client-groups"></div>
        ` : isRight ? `
          <div class="right-scroll"></div>
        ` : `
          <div class="bottom-scroll"></div>
        `}
      </div>

      ${settings.showStatusBar ? `
        <div class="status-bar">
          <span>${recordsLabel(history.length)}</span>
          <div class="shortcut-hint">
            <span><span class="kbd">${isRight ? '↑ ↓' : '← →'}</span> ${t('status.select')}</span>
            <span><span class="kbd">Enter</span> ${t('status.paste')}</span>
            <span><span class="kbd">Esc</span> ${t('status.close')}</span>
            <span><span class="kbd">1–9</span> ${t('status.slots')}</span>
            <span><span class="kbd">L</span> ${t('status.sequence')}</span>
            <span><span class="kbd">Ctrl+click</span> ${t('status.ctrlClick')}</span>
          </div>
          <span class="version-badge">v${appVersion}</span>
        </div>
      ` : ''}
    </div>
    ${toast ? `<div class="toast">${escapeHtml(toast)}</div>` : ''}
    ${confirmDialog ? renderConfirmDialog() : ''}
    ${editDialog ? renderEditDialog() : ''}
    ${templateDialog ? renderTemplateDialog() : ''}
    ${previewState ? renderPreviewDialog() : ''}
  `;

  let cardList = document.querySelector('.right-scroll, .bottom-scroll');
  const wantedListClass = isRight ? 'right-scroll' : 'bottom-scroll';
  if (cardList && prevCardList && items.length > 0
      && prevCardList.classList.contains(wantedListClass)
      && cardList.classList.contains(wantedListClass)) {
    // Reuse the existing list container together with all card/img nodes.
    cardList.replaceWith(prevCardList);
    cardList = prevCardList;
  }
  if (cardList && items.length > 0) {
    if (activeTab === 'client') reconcileClientGroups(cardList, items, isRight);
    else reconcileCardList(cardList, items, isRight);
  }

  bindMainEvents();
  observeImages();
  restoreViewState(viewState);
}

function hashString(value) {
  let hash = 5381;
  for (let i = 0; i < value.length; i++) {
    hash = ((hash << 5) + hash) ^ value.charCodeAt(i);
  }
  return (hash >>> 0).toString(36);
}

function cardSignature(item) {
  const raw = item.content.type === 'text' ? item.content.content : item.content.preview;
  const text = raw || '';
  return hashString([
    item.id,
    currentLang(),
    getContentType(item),
    itemTags(item).join('\u001f'),
    itemNote(item),
    revealedPiiIds.has(item.id),
    pinnedSlot(item),
    text.length,
    text.slice(0, 120),
  ].join('\u001e'));
}

function createCardElement(item, isRight) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = (isRight ? renderRightCard(item) : renderBottomCard(item)).trim();
  return wrapper.firstElementChild;
}

function hydrateCardImage(card, item) {
  const img = card.querySelector('[data-image-id]');
  if (!img) return;
  const cached = getCachedThumb(item.id);
  if (!cached) return;
  img.src = cached;
  img.style.opacity = '1';
  img.removeAttribute('data-image-id');
}

function updateCardChrome(card, item) {
  card.classList.toggle('selected', item.id === selectedId);
  const inSequence = multiSelected.has(item.id);
  card.classList.toggle('multi-selected', inSequence);

  const sequenceBtn = card.querySelector('.card-action-btn[data-action="multiselect"]');
  if (sequenceBtn) {
    const label = t(inSequence ? 'card.multiSelected' : 'card.multiSelect');
    sequenceBtn.textContent = inSequence ? '☑️' : '⬜';
    sequenceBtn.title = label;
    sequenceBtn.setAttribute('aria-label', label);
  }

  const timeEl = card.querySelector('.card-time');
  const nextTime = formatTime(item.time);
  if (timeEl && timeEl.textContent !== nextTime) timeEl.textContent = nextTime;

  const pinBtn = card.querySelector('.card-action-btn[data-action="pin"]');
  if (pinBtn) {
    pinBtn.classList.toggle('pin-active', item.pinned);
    const label = item.pinned ? t('card.unpin') : t('card.pin');
    pinBtn.title = label;
    pinBtn.setAttribute('aria-label', label);
  }

  hydrateCardImage(card, item);
}

function reconcileCardList(container, items, isRight) {
  const existing = new Map();
  for (const el of container.children) {
    if (el.classList.contains('clip-card')) existing.set(Number(el.dataset.id), el);
  }

  // Patch the list in place. Moving every card through replaceChildren()
  // detaches and repaints each <img>, which looks like flicker on any
  // clipboard event. Only new, changed or reordered cards touch the DOM.
  let next = container.firstChild;
  for (const item of items) {
    const signature = cardSignature(item);
    let card = existing.get(item.id);
    if (card && card.dataset.sig !== signature) {
      if (card === next) next = next.nextSibling;
      card.remove();
      existing.delete(item.id);
      card = null;
    }
    if (!card) {
      card = createCardElement(item, isRight);
      card.dataset.sig = signature;
    }
    updateCardChrome(card, item);
    if (card === next) {
      next = next.nextSibling;
    } else if (next || card !== container.lastElementChild) {
      container.insertBefore(card, next);
    }
    existing.delete(item.id);
  }
  for (const card of existing.values()) card.remove();
}

function reconcileClientGroups(container, items, isRight) {
  const groups = groupByClient(items);
  const existing = new Map();
  for (const section of container.children) {
    if (section.classList.contains('client-group')) existing.set(section.dataset.client, section);
  }

  // Keep group sections and their card nodes; only their order changes when a
  // new client tag appears. Rebuilding them would repaint every thumbnail.
  let next = container.firstChild;
  for (const [name, groupItems] of groups) {
    let section = existing.get(name);
    if (!section) {
      section = document.createElement('section');
      section.className = 'client-group';
      section.dataset.client = name;
      section.innerHTML = '<h3 class="client-group-title"></h3><div class="client-group-list"></div>';
    }
    const title = section.querySelector('.client-group-title');
    if (title && title.textContent !== name) title.textContent = name;
    reconcileCardList(section.querySelector('.client-group-list'), groupItems, isRight);
    existing.delete(name);
    if (section === next) next = next.nextSibling;
    else container.insertBefore(section, next);
  }
  for (const section of existing.values()) section.remove();
}

function restoreViewState(state) {
  const bottom = document.querySelector('.bottom-scroll');
  if (bottom && state.bottomScrollLeft) bottom.scrollLeft = state.bottomScrollLeft;

  const right = document.querySelector('.right-scroll');
  if (right && state.rightScrollTop) right.scrollTop = state.rightScrollTop;

  const input = document.querySelector('.search-input');
  if (!input) return;

  if (state.searchFocus) {
    input.focus({ preventScroll: true });
    try {
      input.setSelectionRange(state.searchFocus.start, state.searchFocus.end);
    } catch { /* selection is not supported for some input types */ }
    return;
  }

  if (!initialFocusDone && !editDialog && !previewState && !confirmDialog) {
    focusMainView();
    initialFocusDone = true;
  }
}

function renderTagFilterBar(allTags) {
  return `
    <div class="tag-filter-bar">
      <span class="tag-filter-label">${t('tags.filterLabel')}:</span>
      <button class="tag-filter-chip ${!activeTag ? 'active' : ''}" data-tag-filter="">${t('tags.all')}</button>
      ${allTags.map(tag => `
        <button class="tag-filter-chip ${activeTag === tag ? 'active' : ''}" data-tag-filter="${encodeURIComponent(tag)}">${escapeHtml(tag)}</button>
      `).join('')}
    </div>
  `;
}

function renderItemMeta(item) {
  const tags = itemTags(item);
  const note = itemNote(item);
  if (!tags.length && !note) return '';

  const maxVisible = 3;
  return `
    <div class="card-meta">
      ${tags.length ? `
        <div class="card-tags">
          ${tags.slice(0, maxVisible).map(tag => `
            <span class="tag-pill clickable" data-tag="${encodeURIComponent(tag)}" title="${escapeAttr(t('tags.filterTitle', { tag }))}">${escapeHtml(tag)}</span>
          `).join('')}
          ${tags.length > maxVisible ? `<span class="tag-pill tag-more">${escapeHtml(t('tags.more', { n: tags.length - maxVisible }))}</span>` : ''}
        </div>
      ` : ''}
      ${note ? `
        <div class="card-note" title="${escapeAttr(note)}">
          <span class="card-note-icon">📝</span><span class="card-note-text">${escapeHtml(note)}</span>
        </div>
      ` : ''}
    </div>
  `;
}

function cardActionButtons(item) {
  const deleteLabel = escapeAttr(t('card.delete'));
  const revealLabel = escapeAttr(revealedPiiIds.has(item.id) ? t('card.hideData') : t('card.reveal'));
  const canReveal = settings.maskPii && hasPii(getContentText(item));
  return `
    ${canReveal ? `<button class="card-action-btn" data-action="reveal" title="${revealLabel}" aria-label="${revealLabel}">${revealedPiiIds.has(item.id) ? '🔒' : '🔍'}</button>` : ''}
    ${templateText(item) ? `<button class="card-action-btn" data-action="template" title="${escapeAttr(t('card.template'))}" aria-label="${escapeAttr(t('card.template'))}">📝</button>` : ''}
    <button class="card-action-btn" data-action="multiselect" title="${escapeAttr(t(multiSelected.has(item.id) ? 'card.multiSelected' : 'card.multiSelect'))}" aria-label="${escapeAttr(t(multiSelected.has(item.id) ? 'card.multiSelected' : 'card.multiSelect'))}">${multiSelected.has(item.id) ? '☑️' : '⬜'}</button>
    <button class="card-action-btn" data-action="preview" title="${escapeAttr(t('card.preview'))}">👁</button>
    <button class="card-action-btn" data-action="edit" title="${escapeAttr(t('card.edit'))}">✏️</button>
    <button class="card-action-btn ${item.pinned ? 'pin-active' : ''}" data-action="pin" title="${escapeAttr(item.pinned ? t('card.unpin') : t('card.pin'))}">📌</button>
    <button class="card-action-btn delete-btn" data-action="delete" aria-label="${deleteLabel}" title="${deleteLabel}">✕</button>
  `;
}

function renderBottomCard(item) {
  const type = getContentType(item);
  const isSelected = selectedId === item.id;
  const content = item.content;
  const isImage = content.type === 'image';
  const cachedSrc = isImage ? getCachedThumb(item.id) : '';
  const hasMeta = itemTags(item).length > 0 || itemNote(item);
  const slot = pinnedSlot(item);

  return `
    <div class="clip-card bottom-card ${isSelected ? 'selected' : ''}" data-id="${item.id}">
      <div class="card-content ${isImage ? 'image-content' : ''} ${hasMeta ? 'has-meta' : ''}">
        ${isImage ? `
          <img class="card-image" ${cachedSrc ? `src="${cachedSrc}"` : `data-image-id="${item.id}" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"`} alt="${escapeAttr(t('preview.imageAlt'))}"
               onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"
               onload="this.style.opacity=1" style="${cachedSrc ? 'opacity:1' : 'opacity:0.25;transition:opacity 0.2s'}" />
          <div class="card-image-placeholder" style="display:none">🖼</div>
        ` : `
          <div class="card-text">${escapeHtml(getContentPreview(item))}</div>
        `}
      </div>
      ${renderItemMeta(item)}
      <div class="card-footer">
        ${slot ? `<span class="slot-badge" title="${escapeAttr(t('status.slots'))}">${slot}</span>` : ''}
        <span class="card-time">${formatTime(item.time)}</span>
        <span class="card-type-badge ${type}">${typeLabel(item)}</span>
        <div class="card-actions">${cardActionButtons(item)}</div>
      </div>
    </div>
  `;
}

function renderRightCard(item) {
  const type = getContentType(item);
  const isSelected = selectedId === item.id;
  const content = item.content;
  const isImage = content.type === 'image';
  const cachedSrc = isImage ? getCachedThumb(item.id) : '';
  const slot = pinnedSlot(item);

  return `
    <div class="clip-card right-card ${isSelected ? 'selected' : ''}" data-id="${item.id}">
      <div class="right-card-main">
        ${isImage ? `
          <img class="right-card-image" ${cachedSrc ? `src="${cachedSrc}"` : `data-image-id="${item.id}" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"`} alt="${escapeAttr(t('preview.imageAlt'))}"
               onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"
               onload="this.style.opacity=1" style="${cachedSrc ? 'opacity:1' : 'opacity:0.25;transition:opacity 0.2s'}" />
          <div class="right-card-image-placeholder" style="display:none;width:56px;height:56px;min-width:56px;align-items:center;justify-content:center;background:var(--card-bg);border-radius:6px;color:var(--text-tertiary);font-size:16px">🖼</div>
        ` : ''}
        <div class="right-card-body">
          <div class="right-card-text">${escapeHtml(getContentPreview(item))}</div>
          ${renderItemMeta(item)}
        </div>
      </div>
      <div class="right-card-meta">
        ${slot ? `<span class="slot-badge" title="${escapeAttr(t('status.slots'))}">${slot}</span>` : ''}
        <span class="card-time">${formatTime(item.time)}</span>
        <div class="right-card-actions">
          ${cardActionButtons(item)}
        </div>
      </div>
    </div>
  `;
}

function renderUpdateBanner() {
  return `
    <div class="update-banner">
      <div class="update-banner-info">
        <span>🎉</span>
        <span>${t('update.newVersion')} <strong>v${updateInfo.latest_version}</strong></span>
      </div>
      <div class="update-banner-actions">
        <a class="update-btn-download" href="${updateInfo.download_url}" target="_blank" id="btn-download-update">${t('update.download')}</a>
        <button class="update-btn-skip" id="btn-skip-update">${t('update.dontRemind')}</button>
        <button class="update-btn-dismiss" id="btn-dismiss-update" title="${escapeAttr(t('update.dismiss'))}">✕</button>
      </div>
    </div>
  `;
}

function renderSettings() {
  return `
    <div class="settings-overlay" id="settings-overlay">
      <div class="settings-panel">
        <div class="settings-header">
          <span class="settings-title">${t('settings.title')}</span>
          <button class="settings-close" id="settings-close">✕</button>
        </div>
        <div class="settings-content">
        <div class="settings-group">
          <div class="settings-group-title">${t('settings.group.appearance')}</div>
          <div class="settings-row">
            <span class="settings-label">${t('settings.layout')}</span>
            <select class="settings-select" id="setting-layout">
              <option value="bottom" ${settings.layout === 'bottom' ? 'selected' : ''}>${t('settings.layout.bottom')}</option>
              <option value="right" ${settings.layout === 'right' ? 'selected' : ''}>${t('settings.layout.right')}</option>
            </select>
          </div>
          <div class="settings-row">
            <span class="settings-label">${t('settings.theme')}</span>
            <select class="settings-select" id="setting-theme">
              <option value="dark" ${settings.theme === 'dark' ? 'selected' : ''}>${t('settings.theme.dark')}</option>
              <option value="light" ${settings.theme === 'light' ? 'selected' : ''}>${t('settings.theme.light')}</option>
            </select>
          </div>
          <div class="settings-row">
            <span class="settings-label">${t('settings.language')}</span>
            <select class="settings-select" id="setting-language">
              <option value="ru" ${settings.language !== 'en' ? 'selected' : ''}>Русский</option>
              <option value="en" ${settings.language === 'en' ? 'selected' : ''}>English</option>
            </select>
          </div>
        </div>

        <div class="settings-group">
          <div class="settings-group-title">${t('settings.group.general')}</div>
          <div class="settings-row">
            <span class="settings-label">${t('settings.autostart')}</span>
            <div class="toggle ${settings.autoStart ? 'active' : ''}" id="setting-autostart"></div>
          </div>
          <div class="settings-row">
            <span class="settings-label">${t('settings.showStatusBar')}</span>
            <div class="toggle ${settings.showStatusBar ? 'active' : ''}" id="setting-statusbar"></div>
          </div>
          <div class="settings-row">
            <span class="settings-label">${t('settings.maskPii')}</span>
            <div class="toggle ${settings.maskPii ? 'active' : ''}" id="setting-maskpii"></div>
          </div>
          <div class="settings-row">
            <span class="settings-label">${t('settings.incognito')}</span>
            <div class="toggle ${!settings.captureEnabled ? 'active' : ''}" id="setting-capture"></div>
          </div>
          <div class="settings-row">
            <span class="settings-label">${t('settings.maxItems')}</span>
            <select class="settings-select" id="setting-maxitems">
              <option value="100" ${settings.maxItems === 100 ? 'selected' : ''}>100</option>
              <option value="200" ${settings.maxItems === 200 ? 'selected' : ''}>200</option>
              <option value="500" ${settings.maxItems === 500 ? 'selected' : ''}>500</option>
            </select>
          </div>
        </div>

        <div class="settings-group">
          <div class="settings-group-title">${t('settings.group.storage')}</div>
          <div class="settings-row">
            <span class="settings-label">${t('settings.maxStorage')}</span>
            <select class="settings-select" id="setting-maxstorage">
              <option value="100" ${settings.maxStorageMb === 100 ? 'selected' : ''}>100 MB</option>
              <option value="200" ${settings.maxStorageMb === 200 ? 'selected' : ''}>200 MB</option>
              <option value="500" ${settings.maxStorageMb === 500 ? 'selected' : ''}>500 MB</option>
              <option value="1024" ${settings.maxStorageMb === 1024 ? 'selected' : ''}>1 GB</option>
              <option value="0" ${settings.maxStorageMb === 0 ? 'selected' : ''}>${t('settings.unlimited')}</option>
            </select>
          </div>
          <div class="settings-row storage-info-row" id="storage-info-row">
            <span class="settings-label">${t('settings.usage')}</span>
            <span class="storage-info-value" id="storage-info-value">${t('settings.loading')}</span>
          </div>
        </div>

        <div class="settings-group">
          <div class="settings-group-title">${t('settings.group.shortcuts')}</div>
          <div class="shortcut-row">
            <div class="shortcut-info">
              <span class="settings-label">${t('settings.toggleShortcut')}</span>
              <span class="shortcut-desc">${t('settings.toggleShortcutDesc')}</span>
            </div>
            <button class="shortcut-recorder ${recordingTarget === 'toggle' ? 'recording' : ''}" id="recorder-toggle">
              ${recordingTarget === 'toggle' ? (recordingKeys || t('settings.recording')) : acceleratorToDisplay(settings.toggleShortcut)}
            </button>
          </div>
          <div class="shortcut-row">
            <div class="shortcut-info">
              <span class="settings-label">${t('settings.settingsShortcut')}</span>
              <span class="shortcut-desc">${t('settings.settingsShortcutDesc')}</span>
            </div>
            <button class="shortcut-recorder ${recordingTarget === 'settings' ? 'recording' : ''}" id="recorder-settings">
              ${recordingTarget === 'settings' ? (recordingKeys || t('settings.recording')) : acceleratorToDisplay(settings.settingsShortcut)}
            </button>
          </div>
        </div>

        <div class="about-section">
          <div class="settings-group-title">${t('settings.about')}</div>
          <div class="about-info">
            <span class="about-name">ClipMate</span>
            ${appVersion ? `<span class="about-version">v${appVersion}</span>` : ''}
          </div>
        </div>
      </div>

        <div class="settings-footer">
          ${appVersion ? `<span class="version-badge">v${appVersion}</span>` : ''}
          ${settingsError ? `<span class="settings-error">${escapeHtml(settingsError)}</span>` : ''}
          <div style="flex:1"></div>
          <button class="btn-cancel" id="settings-cancel">${t('settings.cancel')}</button>
          <button class="btn-save" id="settings-save">${t('settings.save')}</button>
        </div>
      </div>
    </div>
  `;
}

function renderConfirmDialog() {
  return `
    <div class="confirm-overlay" id="confirm-overlay">
      <div class="confirm-dialog">
        <div class="confirm-message">${escapeHtml(confirmDialog.message)}</div>
        <div class="confirm-actions">
          <button class="confirm-btn confirm-cancel" id="confirm-cancel">${t('confirm.cancel')}</button>
          <button class="confirm-btn confirm-ok" id="confirm-ok">${confirmDialog.okText || t('confirm.ok')}</button>
        </div>
      </div>
    </div>
  `;
}

function renderEditDialog() {
  const item = history.find(i => i.id === editDialog.id);
  if (!item) return '';

  return `
    <div class="modal-overlay edit-overlay" id="edit-overlay">
      <div class="modal-dialog edit-dialog">
        <div class="modal-header">
          <span class="modal-title">${t('edit.title')}</span>
          <button class="modal-close" id="edit-close">✕</button>
        </div>
        <div class="modal-body">
          <div class="edit-summary">
            <span class="card-type-badge ${getContentType(item)}">${typeLabel(item)}</span>
            <span class="edit-summary-text">${escapeHtml(getContentPreview(item))}</span>
          </div>

          ${item.content.type === 'text' ? `
          <div class="edit-field">
            <label class="edit-label" for="edit-content">${t(getContentType(item) === 'link' ? 'edit.url' : 'edit.content')}</label>
            <textarea id="edit-content" class="edit-textarea" placeholder="${escapeAttr(t('edit.notePlaceholder'))}">${escapeHtml(editDialog.content)}</textarea>
          </div>
          ` : ''}
          <div class="edit-field">
            <label class="edit-label" for="edit-note">${t('edit.note')}</label>
            <textarea id="edit-note" class="edit-textarea" placeholder="${escapeAttr(t('edit.notePlaceholder'))}">${escapeHtml(editDialog.note)}</textarea>
          </div>

          <div class="edit-field">
            <label class="edit-label">${t('edit.tags')}</label>
            <div class="tags-editor" id="tags-editor">
              ${editDialog.tags.length ? editDialog.tags.map((tag, index) => `
                <span class="tag-pill editable">
                  <span class="tag-pill-text">${escapeHtml(tag)}</span>
                  <button class="tag-remove" data-tag-index="${index}" title="${escapeAttr(t('tags.remove'))}">✕</button>
                </span>
              `).join('') : `<span class="tags-empty">${t('edit.noTags')}</span>`}
            </div>
            <div class="tag-input-row">
              <input id="edit-tag-input" class="edit-input" type="text" maxlength="40" placeholder="${escapeAttr(t('edit.tagPlaceholder'))}" value="${escapeAttr(editDialog.tagInput)}" />
              <button class="btn-secondary" id="edit-tag-add">${t('edit.addTag')}</button>
            </div>
            <div class="edit-hint">${t('edit.tagsHint')}</div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" id="edit-cancel">${t('edit.cancel')}</button>
          <button class="btn-save" id="edit-save">${t('edit.save')}</button>
        </div>
      </div>
    </div>
  `;
}

function renderTemplateDialog() {
  const fields = templateDialog.fields;
  return `
    <div class="modal-overlay" id="template-overlay">
      <div class="modal-dialog">
        <div class="modal-header">
          <span class="modal-title">${t('template.title')}</span>
          <button class="modal-close" id="template-close">✕</button>
        </div>
        <div class="modal-body">
          <div class="edit-summary"><span class="edit-summary-text">${escapeHtml(templateDialog.text)}</span></div>
          ${fields.map(field => `
            <div class="edit-field">
              <label class="edit-label" for="template-field-${escapeAttr(field)}">${escapeHtml(t(`template.field.${field}`))}</label>
              <input class="edit-input" id="template-field-${escapeAttr(field)}" data-template-field="${escapeAttr(field)}" type="text" maxlength="120" />
            </div>
          `).join('')}
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" id="template-cancel">${t('template.cancel')}</button>
          <button class="btn-save" id="template-paste">${t('template.paste')}</button>
        </div>
      </div>
    </div>
  `;
}

function renderPreviewDialog() {
  const item = history.find(i => i.id === previewState.id);
  if (!item) return '';

  const isImage = item.content.type === 'image';
  const text = getContentText(item);
  const note = itemNote(item);
  const tags = itemTags(item);

  return `
    <div class="modal-overlay preview-overlay" id="preview-overlay">
      <div class="modal-dialog preview-dialog${isImage ? ' image-mode' : ''}">
        <div class="modal-header">
          <span class="modal-title">${t('preview.title')}</span>
          <span class="card-type-badge ${getContentType(item)}">${typeLabel(item)}</span>
          <button class="modal-close" id="preview-close-header">✕</button>
        </div>
        <div class="modal-body preview-body">
          ${isImage ? `
            <div class="preview-image-wrap">
              ${previewState.loading ? `<div class="preview-loading">${t('preview.loading')}</div>` : ''}
              ${previewState.error ? `<div class="preview-error">${escapeHtml(previewState.error)}</div>` : ''}
              <img class="preview-image" alt="${escapeAttr(t('preview.imageAlt'))}" ${previewState.imageSrc ? `src="${previewState.imageSrc}"` : ''} style="${previewState.imageSrc ? '' : 'display:none'}" />
            </div>
          ` : `
            <div class="preview-text">${escapeHtml(text)}</div>
            <div class="preview-char-count">${charsLabel(text.length)}</div>
          `}

          ${note ? `
            <div class="preview-section">
              <div class="preview-section-title">${t('preview.note')}</div>
              <div class="preview-note">${escapeHtml(note)}</div>
            </div>
          ` : ''}

          ${tags.length ? `
            <div class="preview-section">
              <div class="preview-section-title">${t('preview.tags')}</div>
              <div class="preview-tags">
                ${tags.map(tag => `<span class="tag-pill">${escapeHtml(tag)}</span>`).join('')}
              </div>
            </div>
          ` : ''}
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" id="preview-close">${t('preview.close')}</button>
          <button class="btn-secondary" id="preview-copy">${t('preview.copy')}</button>
          <button class="btn-save" id="preview-paste">${t('preview.paste')}</button>
        </div>
      </div>
    </div>
  `;
}

// ─── Ленивая загрузка изображений ─────────────────────────────

function observeImages() {
  setupImageObserver();
  const elements = document.querySelectorAll('[data-image-id]');
  elements.forEach(el => {
    if (observedImages.has(el)) return;
    observedImages.add(el);
    imageObserver.observe(el);
  });
}

async function loadThumbnails(items) {
  const BATCH_SIZE = 5;
  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const batch = items.slice(i, i + BATCH_SIZE);
    const results = await Promise.allSettled(
      batch.map(async ({ el, id }) => {
        const dataUrl = await fetchThumbnail(id);
        return { el, id, dataUrl };
      })
    );

    for (const result of results) {
      if (result.status === 'fulfilled') {
        const { el, dataUrl } = result.value;
        if (document.contains(el)) {
          el.src = dataUrl;
          el.style.opacity = '1';
          el.removeAttribute('data-image-id');
        }
      } else {
        const { el } = batch[results.indexOf(result)];
        observedImages.delete(el);
        if (document.contains(el)) {
          el.style.display = 'none';
          const placeholder = el.nextElementSibling;
          if (placeholder) placeholder.style.display = 'flex';
        }
      }
    }
  }
}

async function loadStorageInfo() {
  try {
    storageInfo = await invoke('get_storage_info');
    const el = document.getElementById('storage-info-value');
    if (el && storageInfo) {
      const sizeStr = storageInfo.total_size_mb >= 1024
        ? `${(storageInfo.total_size_mb / 1024).toFixed(1)} GB`
        : `${storageInfo.total_size_mb} MB`;
      el.textContent = t('settings.usageValue', {
        size: sizeStr,
        count: imagesLabel(storageInfo.image_count),
      });

      const ratio = settings.maxStorageMb > 0
        ? storageInfo.total_size_mb / settings.maxStorageMb
        : 0;
      if (ratio > 0.9) el.style.color = '#ef4444';
      else if (ratio > 0.7) el.style.color = '#f59e0b';
      else el.style.color = 'var(--accent)';
    }
  } catch (e) {
    const el = document.getElementById('storage-info-value');
    if (el) el.textContent = t('settings.usageFailed');
  }
}

// ─── События ───────────────────────────────────────────────────

function openSettings() {
  editDialog = null;
  exitPreviewWindow();
  previewState = null;
  settingsSnapshot = { ...settings };
  settingsLanguageSnapshot = settings.language;
  settingsError = '';
  showSettings = true;
  render();
}

function closeSettings() {
  if (settingsSnapshot) {
    const autostartChanged = settings.autoStart !== settingsSnapshot.autoStart;
    settings = { ...settingsSnapshot };
    if (autostartChanged) {
      invoke('set_autostart', { enable: settings.autoStart }).catch(err => console.error('autostart error:', err));
    }
    document.documentElement.setAttribute('data-theme', settings.theme);
    applyLanguage();
    settingsSnapshot = null;
  }
  settingsLanguageSnapshot = settings.language;
  settingsError = '';
  showSettings = false;
  render();
  focusMainView();
}

function focusMainView() {
  const app = document.getElementById('app');
  if (!app) return;
  if (app.getAttribute('tabindex') !== '-1') app.setAttribute('tabindex', '-1');
  app.focus({ preventScroll: true });
}

function setupDelegatedEvents() {
  const app = document.getElementById('app');
  if (!app || app.dataset.delegated === '1') return;
  app.dataset.delegated = '1';

  app.addEventListener('click', (e) => {
    const tag = e.target.closest?.('.tag-pill.clickable');
    if (tag) {
      e.stopPropagation();
      activeTag = decodeURIComponent(tag.dataset.tag);
      render();
      return;
    }

    const actionBtn = e.target.closest?.('.card-action-btn');
    if (actionBtn) {
      e.stopPropagation();
      const card = actionBtn.closest('.clip-card');
      const id = card ? Number(card.dataset.id) : NaN;
      if (Number.isNaN(id)) return;
      const action = actionBtn.dataset.action;
      if (action === 'reveal') {
        if (revealedPiiIds.has(id)) revealedPiiIds.delete(id);
        else revealedPiiIds.add(id);
        render();
      }
      else if (action === 'pin') handlePin(id);
      else if (action === 'delete') handleDelete(id);
      else if (action === 'edit') openEditDialog(id);
      else if (action === 'template') openTemplateDialog(id);
      else if (action === 'multiselect') toggleMultiSelect(id);
      else if (action === 'preview') openPreview(id);
      return;
    }

    const card = e.target.closest?.('.clip-card');
    if (!card) return;
    const id = Number(card.dataset.id);
    // Ctrl+click adds/removes the clip from the paste sequence without
    // replacing the current single selection.
    if (e.ctrlKey || e.metaKey) {
      toggleMultiSelect(id);
      return;
    }
    document.querySelectorAll('.clip-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    selectedId = id;
    focusMainView();
  });

  app.addEventListener('pointerover', (e) => {
    const card = e.target.closest?.('.clip-card');
    hoveredCardId = card ? Number(card.dataset.id) : null;
  });

  app.addEventListener('pointerout', (e) => {
    const card = e.target.closest?.('.clip-card');
    if (!card) return;
    if (card.contains(e.relatedTarget)) return;
    if (hoveredCardId === Number(card.dataset.id)) hoveredCardId = null;
  });

  app.addEventListener('dblclick', (e) => {
    if (e.target.closest?.('.card-action-btn') || e.target.closest?.('.tag-pill.clickable')) return;
    const card = e.target.closest?.('.clip-card');
    if (!card) return;
    handlePaste(Number(card.dataset.id));
  });
}

function bindMainEvents() {
  const input = document.querySelector('.search-input');
  if (input) {
    input.addEventListener('input', (e) => {
      searchText = e.target.value;
      if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => render(), 200);
    });
  }

  const clearBtn = document.querySelector('.search-clear');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => { searchText = ''; render(); });
  }

  document.querySelectorAll('.tab-item').forEach(el => {
    el.addEventListener('click', () => { activeTab = el.dataset.tab; render(); });
  });

  const btnClear = document.getElementById('btn-clear');
  if (btnClear) btnClear.addEventListener('click', handleClear);
  document.getElementById('btn-purge-pinned')?.addEventListener('click', handlePurgePinned);
  document.getElementById('btn-paste-sequence')?.addEventListener('click', pasteSelectedSequence);

  const btnSettings = document.getElementById('btn-settings');
  if (btnSettings) btnSettings.addEventListener('click', openSettings);

  // Tag filters
  document.querySelectorAll('.tag-filter-chip').forEach(el => {
    el.addEventListener('click', () => {
      const raw = el.dataset.tagFilter || '';
      activeTag = raw ? decodeURIComponent(raw) : null;
      render();
    });
  });

  // Horizontal wheel scrolling in bottom layout
  const bottomScroll = document.querySelector('.bottom-scroll');
  if (bottomScroll && bottomScroll.dataset.wheelBound !== '1') {
    bottomScroll.dataset.wheelBound = '1';
    bottomScroll.addEventListener('wheel', (e) => {
      e.preventDefault();
      bottomScroll.scrollBy({ left: e.deltaY, behavior: 'auto' });
    }, { passive: false });
  }

  // Update banner
  const btnDownload = document.getElementById('btn-download-update');
  if (btnDownload) btnDownload.addEventListener('click', () => { updateInfo = null; });

  const btnSkip = document.getElementById('btn-skip-update');
  if (btnSkip) btnSkip.addEventListener('click', () => { if (updateInfo?.latest_version) handleSkipUpdate(updateInfo.latest_version); });

  const btnDismiss = document.getElementById('btn-dismiss-update');
  if (btnDismiss) btnDismiss.addEventListener('click', () => { updateInfo = null; render(); });

  // External links
  document.querySelectorAll('a[target="_blank"]').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      if (window.__TAURI__) {
        window.__TAURI__.opener.openUrl(a.href);
      }
    });
  });

  // Confirm dialog
  const confirmOk = document.getElementById('confirm-ok');
  if (confirmOk && confirmDialog) {
    confirmOk.addEventListener('click', () => { confirmDialog?.onConfirm(); });
  }
  const confirmCancel = document.getElementById('confirm-cancel');
  if (confirmCancel && confirmDialog) {
    confirmCancel.addEventListener('click', () => { confirmDialog?.onCancel(); });
  }
  const confirmOverlay = document.getElementById('confirm-overlay');
  if (confirmOverlay && confirmDialog) {
    confirmOverlay.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) { confirmDialog.onCancel(); }
    });
  }

  bindEditEvents();
  bindPreviewEvents();
}

function bindEditEvents() {
  if (!editDialog) return;

  const note = document.getElementById('edit-note');
  if (note) {
    note.addEventListener('input', (e) => { editDialog.note = e.target.value; });
  }
  const content = document.getElementById('edit-content');
  if (content) {
    content.addEventListener('input', (e) => { editDialog.content = e.target.value; });
  }

  const tagInput = document.getElementById('edit-tag-input');
  if (tagInput) {
    tagInput.addEventListener('input', (e) => { editDialog.tagInput = e.target.value; });
    tagInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        commitTagInput();
      }
    });
  }

  document.getElementById('edit-tag-add')?.addEventListener('click', commitTagInput);

  document.querySelectorAll('.tag-remove').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const index = parseInt(btn.dataset.tagIndex);
      if (!editDialog || Number.isNaN(index)) return;
      editDialog.tags.splice(index, 1);
      render();
      focusTagInput();
    });
  });

  document.getElementById('edit-save')?.addEventListener('click', saveEditDialog);
  document.getElementById('edit-cancel')?.addEventListener('click', closeEditDialog);
  document.getElementById('edit-close')?.addEventListener('click', closeEditDialog);
  const overlay = document.getElementById('edit-overlay');
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeEditDialog();
    });
  }
}

function bindPreviewEvents() {
  if (!previewState) return;

  const close = () => closePreview();
  document.getElementById('preview-close')?.addEventListener('click', close);
  document.getElementById('preview-close-header')?.addEventListener('click', close);

  const overlay = document.getElementById('preview-overlay');
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) close();
    });
  }

  document.getElementById('preview-copy')?.addEventListener('click', async () => {
    if (!previewState) return;
    const id = previewState.id;
    previewState = null;
    exitPreviewWindow();
    render();
    try {
      await invoke('copy_item', { itemId: id });
    } catch (e) {
      console.error(e);
      showToast(t('toast.copyFailed'));
    }
  });

  document.getElementById('preview-paste')?.addEventListener('click', () => {
    if (!previewState) return;
    const id = previewState.id;
    previewState = null;
    exitPreviewWindow();
    render();
    handlePaste(id);
  });
  bindTemplateEvents();
}

function bindTemplateEvents() {
  if (!templateDialog) return;
  const close = () => { templateDialog = null; render(); focusMainView(); };
  document.getElementById('template-close')?.addEventListener('click', close);
  document.getElementById('template-cancel')?.addEventListener('click', close);
  document.getElementById('template-overlay')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) close();
  });
  document.getElementById('template-paste')?.addEventListener('click', () => {
    let text = templateDialog.text;
    document.querySelectorAll('[data-template-field]').forEach((input) => {
      text = text.replaceAll(`{{${input.dataset.templateField}}}`, input.value);
    });
    templateDialog = null;
    render();
    handlePasteText(text);
  });
  document.querySelector('[data-template-field]')?.focus();
}

function bindSettingsEvents() {
  // The recorder listens on document, so unlike the other listeners below it
  // survives render(). Drop the previous handler before installing a new one,
  // otherwise every keystroke during recording stacks another key-eating handler.
  if (window._cleanupRecorder) {
    window._cleanupRecorder();
    window._cleanupRecorder = null;
  }
  document.getElementById('settings-close')?.addEventListener('click', closeSettings);
  document.getElementById('settings-cancel')?.addEventListener('click', closeSettings);
  document.getElementById('settings-overlay')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) { closeSettings(); }
  });
  document.getElementById('settings-save')?.addEventListener('click', handleSaveSettings);

  document.getElementById('setting-layout')?.addEventListener('change', (e) => { settings.layout = e.target.value; });
  document.getElementById('setting-theme')?.addEventListener('change', (e) => { settings.theme = e.target.value; });
  document.getElementById('setting-maxitems')?.addEventListener('change', (e) => { settings.maxItems = parseInt(e.target.value); });
  document.getElementById('setting-maxstorage')?.addEventListener('change', (e) => { settings.maxStorageMb = parseInt(e.target.value); });

  document.getElementById('setting-language')?.addEventListener('change', (e) => {
    settings.language = e.target.value === 'en' ? 'en' : 'ru';
    applyLanguage();
    render();
  });

  document.getElementById('setting-autostart')?.addEventListener('click', (e) => {
    settings.autoStart = !settings.autoStart;
    e.currentTarget.classList.toggle('active');
    invoke('set_autostart', { enable: settings.autoStart }).catch(err => console.error('autostart error:', err));
  });

  document.getElementById('setting-statusbar')?.addEventListener('click', (e) => {
    settings.showStatusBar = !settings.showStatusBar;
    e.currentTarget.classList.toggle('active');
  });

  document.getElementById('setting-maskpii')?.addEventListener('click', (e) => {
    settings.maskPii = !settings.maskPii;
    e.currentTarget.classList.toggle('active');
    render();
  });

  document.getElementById('setting-capture')?.addEventListener('click', (e) => {
    settings.captureEnabled = !settings.captureEnabled;
    e.currentTarget.classList.toggle('active');
  });

  document.getElementById('recorder-toggle')?.addEventListener('click', () => startRecording('toggle'));
  document.getElementById('recorder-settings')?.addEventListener('click', () => startRecording('settings'));

  if (recordingTarget) {
    const handler = (e) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === 'Escape') {
        recordingTarget = null;
        recordingKeys = '';
        render();
        return;
      }

      const acc = eventToAccelerator(e);
      if (!acc) return;

      recordingKeys = acceleratorToDisplay(acc);

      if (!['Control', 'Alt', 'Meta', 'Shift'].includes(e.key)) {
        if (recordingTarget === 'toggle') settings.toggleShortcut = acc;
        else if (recordingTarget === 'settings') settings.settingsShortcut = acc;
        recordingTarget = null;
        recordingKeys = '';
      }
      render();
    };

    document.addEventListener('keydown', handler, true);
    window._cleanupRecorder = () => document.removeEventListener('keydown', handler, true);
  }
}

// ─── Навигация с клавиатуры ────────────────────────────────────

function setupKeyboardNav() {
  document.addEventListener('keydown', (e) => {
    // Модальные окна перехватывают ESC
    if (previewState) {
      // Пробел открывает превью, он же его и закрывает. Не перехватываем его
      // у сфокусированной кнопки — иначе Space не активирует её.
      const focusedButton = !!document.activeElement?.closest?.('button, a');
      if (e.key === ' ' && !e.repeat && !focusedButton) {
        e.preventDefault();
        closePreview();
        return;
      }
      if (e.key === 'Escape') closePreview();
      return;
    }
    if (templateDialog) {
      if (e.key === 'Escape') {
        e.preventDefault();
        templateDialog = null;
        render();
        focusMainView();
      }
      return;
    }
    if (editDialog) {
      if (e.key === 'Escape') closeEditDialog();
      return;
    }
    if (confirmDialog) {
      if (e.key === 'Escape') {
        e.preventDefault();
        confirmDialog.onCancel();
      } else if (e.key === 'Enter') {
        // Enter must follow the focused button, and preventDefault stops the
        // native button click from firing a second, stale onConfirm/onCancel.
        e.preventDefault();
        if (document.activeElement?.id === 'confirm-cancel') confirmDialog.onCancel();
        else confirmDialog.onConfirm();
      }
      return;
    }
    if (showSettings) {
      if (e.key === 'Escape') closeSettings();
      return;
    }

    if (e.key === 'Escape') {
      handleHideWindow();
      return;
    }

    if (recordingTarget) return;

    const target = e.target;
    const tagName = target?.tagName;
    if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT' || target?.isContentEditable) return;

    // In-app shortcuts: Ctrl+, always works; the second one is user-configurable.
    if (e.ctrlKey && e.key === ',') {
      e.preventDefault();
      openSettings();
      return;
    }
    if (settings.settingsShortcut && matchesAccelerator(e, settings.settingsShortcut)) {
      e.preventDefault();
      openSettings();
      return;
    }

    // Digits 1-9 paste the corresponding pinned clip from anywhere in the app.
    if (/^[1-9]$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey) {
      const item = pinnedItems()[Number(e.key) - 1];
      if (item) {
        e.preventDefault();
        selectedId = item.id;
        handlePaste(item.id);
        return;
      }
    }

    const items = getDisplayItems();
    if (items.length === 0) return;
    // A clip selected in another tab/filter must not be pasted or edited here.
    const visibleSelectedId = items.some(i => i.id === selectedId) ? selectedId : null;

    const isPrev = e.key === 'ArrowUp' || e.key === 'ArrowLeft';
    const isNext = e.key === 'ArrowDown' || e.key === 'ArrowRight';
    const isInteractive = !!target?.closest?.('button, a, [role="button"]');

    const selectByOffset = (offset) => {
      e.preventDefault();
      const idx = items.findIndex(i => i.id === selectedId);
      // Без выделения любая стрелка начинает с первой карточки, на краях
      // список не зацикливается — иначе полоса улетает в другой конец.
      const newIdx = idx === -1 ? 0 : Math.min(items.length - 1, Math.max(0, idx + offset));
      if (newIdx === idx) {
        scrollToSelected();
        return;
      }
      selectedId = items[newIdx].id;
      document.querySelectorAll('.clip-card').forEach(c => c.classList.toggle('selected', Number(c.dataset.id) === selectedId));
      scrollToSelected();
    };

    if (isPrev) {
      selectByOffset(-1);
      return;
    }

    if (isNext) {
      selectByOffset(1);
      return;
    }

    // Space opens preview for the clip under the cursor, else for the selected one
    if (e.key === ' ' && !isInteractive && !e.repeat) {
      const hovered = items.some(i => i.id === hoveredCardId) ? hoveredCardId : null;
      const targetId = hovered ?? visibleSelectedId;
      if (!targetId) return;
      e.preventDefault();
      selectedId = targetId;
      document.querySelectorAll('.clip-card').forEach(c => c.classList.toggle('selected', Number(c.dataset.id) === targetId));
      openPreview(targetId);
      return;
    }

    // L pastes the marked sequence in history order, even across tabs/filters.
    if ((e.key === 'l' || e.key === 'L') && !isInteractive && !e.repeat) {
      e.preventDefault();
      pasteSelectedSequence();
      return;
    }

    // E edits tags and note for the selected item
    if ((e.key === 'e' || e.key === 'E') && visibleSelectedId && !isInteractive) {
      e.preventDefault();
      openEditDialog(visibleSelectedId);
      return;
    }

    if (e.key === 'Enter' && visibleSelectedId && !isInteractive) {
      e.preventDefault();
      handlePaste(visibleSelectedId);
      return;
    }
  });
}

function scrollToSelected() {
  const el = document.querySelector('.clip-card.selected');
  if (!el) return;
  const container = el.closest('.bottom-scroll, .right-scroll');
  if (!container) return;

  const horizontal = container.classList.contains('bottom-scroll');
  const pad = 12;
  const box = container.getBoundingClientRect();
  const card = el.getBoundingClientRect();

  if (horizontal) {
    let target = container.scrollLeft;
    if (card.left < box.left + pad) target += card.left - box.left - pad;
    else if (card.right > box.right - pad) target += card.right - box.right + pad;
    if (target !== container.scrollLeft) container.scrollTo({ left: target, behavior: 'auto' });
  } else {
    let target = container.scrollTop;
    if (card.top < box.top + pad) target += card.top - box.top - pad;
    else if (card.bottom > box.bottom - pad) target += card.bottom - box.bottom + pad;
    if (target !== container.scrollTop) container.scrollTo({ top: target, behavior: 'auto' });
  }
}

// ─── Старт ─────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  init();
  setupKeyboardNav();
});
