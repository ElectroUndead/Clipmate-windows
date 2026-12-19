const { invoke } = window.__TAURI__.core;
const { listen } = window.__TAURI__.event;

// The same bundle runs in the main panel and in the standalone preview window.
// Detect the preview early so it renders its own compact card instead of the
// clipboard UI.
function currentWindowLabel() {
  try {
    return window.__TAURI__.window.getCurrentWindow().label;
  } catch (e) {
    return null;
  }
}
const IS_PREVIEW_WINDOW = currentWindowLabel() === 'preview';
if (IS_PREVIEW_WINDOW) {
  document.documentElement.classList.add('preview-window');
  document.body.classList.add('preview-window');
}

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
    'filters.type': 'Тип заметки',

    'search.label': 'Поиск',
    'search.clear': 'Очистить поиск',
    'action.clearHistory': 'Очистить историю',
    'action.purgePinned': 'Удалить закреплённые (конец смены)',
    'action.settings': 'Настройки',
    'action.close': 'Закрыть ClipMate',

    'empty.noResults': 'Ничего не найдено',
    'empty.noHistory': 'В буфере обмена пока пусто',

    'status.slots': 'закреплённые',

    'type.link': 'Ссылка',
    'type.image': 'Картинка',
    'type.text': 'Текст',

    'card.pin': 'Закрепить',
    'card.unpin': 'Открепить',
    'card.delete': 'Удалить',
    'card.edit': 'Заметка и теги',
    'card.preview': 'Предпросмотр',
    'card.template': 'Заполнить шаблон',
    'card.copy': 'Копировать',
    'context.copyImage': 'Копировать картинку',
    'card.multiSelect': 'Выделить для пакета',
    'card.multiSelected': 'Снять выделение',
    'action.pasteSequence': 'Вставить выделенные',
    'action.selectAll': 'Выделить все записи',
    'action.clearSelection': 'Снять выделение',
    'toast.noSelection': 'Сначала выделите записи',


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

    'folders.filterLabel': 'Папки',
    'folders.all': 'Все папки',
    'folders.none': 'Без папки',
    'folders.move': 'Переместить в папку',
    'folders.placeholder': 'Название папки',
    'folders.label': 'Папка',
    'folders.filterTitle': 'Фильтр по папке «{folder}»',
    'folders.hint': 'Пусто — без папки; введите имя, чтобы переместить запись',

    'toast.copied': 'Скопировано',
    'toast.copiedAdmin': 'Скопировано — нажмите Ctrl+V (окно от администратора)',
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
    'settings.monitor': 'Монитор по умолчанию',
    'settings.monitorPrimary': 'Основной',
    'settings.monitorOption': 'Монитор {n} · {size}',
    'settings.monitorCurrent': 'текущий',
    'settings.theme': 'Тема',
    'settings.theme.dark': 'Тёмная',
    'settings.theme.light': 'Светлая',
    'settings.language': 'Язык интерфейса',
    'settings.uiScale': 'Масштаб интерфейса',
    'settings.group.general': 'Общие',
    'settings.autostart': 'Запуск при входе в Windows',
    'settings.pinWindow': 'Не закрывать при потере фокуса',
    'settings.hoverAutoHide': 'Скрывать при уводе курсора',
    'settings.incognito': 'Не записывать новые копирования',
    'settings.maxItems': 'Максимум записей',
    'settings.group.storage': 'Хранилище',
    'settings.maxStorage': 'Лимит для изображений',
    'settings.screenshotsDir': 'Папка для скриншотов',
    'settings.screenshotsPick': 'Выбрать папку',
    'settings.screenshotsPlaceholder': 'По умолчанию — папка приложения',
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
    'settings.sequenceShortcut': 'Пакетная вставка',
    'settings.sequenceShortcutDesc': 'Глобальная горячая клавиша',
    'settings.group.appKeys': 'Клавиши в приложении',
    'settings.secondaryShortcut': 'Второй вызов настроек',
    'settings.pasteKey': 'Вставить запись',
    'settings.previewKey': 'Предпросмотр',
    'settings.editKey': 'Заметка и теги',
    'settings.sequenceLocalKey': 'Вставить пакет',
    'settings.closeKey': 'Закрыть панель',
    'settings.prevKeys': 'Предыдущая карточка',
    'settings.nextKeys': 'Следующая карточка',
    'settings.slotKeys': 'Слоты закреплённых',
    'settings.keyDesc': 'Клавиша или сочетание',
    'settings.keysDesc': 'Список клавиш через запятую',
    'settings.addKey': 'Добавить клавишу',
    'settings.keyRemove': 'Убрать клавишу',
    'settings.recording': 'Нажмите сочетание…',
    'settings.shortcutUnset': 'Не задано',
    'settings.about': 'О программе',
    'settings.checking': 'Проверка…',
    'settings.checkUpdate': 'Проверить обновления',
    'settings.upToDate': 'У вас последняя версия',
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
    'preview.edit': 'Редактировать',
    'preview.text': 'Текст',
    'preview.folder': 'Папка',
    'preview.newFolder': 'Новая папка…',
    'preview.tagsHint': 'Через запятую',
    'preview.saved': 'Сохранено',
    'preview.saveFailed': 'Не удалось сохранить',
    'preview.note': 'Заметка',
    'preview.tags': 'Теги',
    'preview.imageAlt': 'Изображение из буфера обмена',
    'preview.imageSize': 'Изображение ({width}×{height})',
    'preview.zoomIn': 'Увеличить',
    'preview.zoomOut': 'Уменьшить',
    'preview.zoomReset': 'Сбросить масштаб',
    'preview.loading': 'Загрузка…',
    'preview.loadFailed': 'Не удалось загрузить запись',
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
    'filters.type': 'Clip type',

    'search.label': 'Search',
    'search.clear': 'Clear search',
    'action.clearHistory': 'Clear history',
    'action.purgePinned': 'Delete pinned clips (end of shift)',
    'action.settings': 'Settings',
    'action.close': 'Close ClipMate',

    'empty.noResults': 'No matches',
    'empty.noHistory': 'Nothing in the clipboard yet',

    'status.slots': 'pinned',

    'type.link': 'Link',
    'type.image': 'Image',
    'type.text': 'Text',

    'card.pin': 'Pin',
    'card.unpin': 'Unpin',
    'card.delete': 'Delete',
    'card.edit': 'Note and tags',
    'card.preview': 'Preview',
    'card.template': 'Fill template',
    'card.copy': 'Copy',
    'context.copyImage': 'Copy image',
    'card.multiSelect': 'Add to sequence',
    'card.multiSelected': 'Remove from sequence',
    'action.pasteSequence': 'Paste selected clips',
    'action.selectAll': 'Select all clips',
    'action.clearSelection': 'Clear selection',
    'toast.noSelection': 'Select clips first',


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

    'folders.filterLabel': 'Folders',
    'folders.all': 'All folders',
    'folders.none': 'No folder',
    'folders.move': 'Move to folder',
    'folders.placeholder': 'Folder name',
    'folders.label': 'Folder',
    'folders.filterTitle': 'Filter by folder "{folder}"',
    'folders.hint': 'Empty — no folder; type a name to move the clip',

    'toast.copied': 'Copied',
    'toast.copiedAdmin': 'Copied — press Ctrl+V (elevated window)',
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
    'settings.monitor': 'Default monitor',
    'settings.monitorPrimary': 'Primary',
    'settings.monitorOption': 'Monitor {n} · {size}',
    'settings.monitorCurrent': 'current',
    'settings.theme': 'Theme',
    'settings.theme.dark': 'Dark',
    'settings.theme.light': 'Light',
    'settings.language': 'Interface language',
    'settings.uiScale': 'Interface scale',
    'settings.group.general': 'General',
    'settings.autostart': 'Start with Windows',
    'settings.pinWindow': 'Keep open when focus is lost',
    'settings.hoverAutoHide': 'Hide when cursor leaves',
    'settings.incognito': 'Do not record new copies',
    'settings.maxItems': 'Maximum items',
    'settings.group.storage': 'Storage',
    'settings.maxStorage': 'Image storage limit',
    'settings.screenshotsDir': 'Screenshots folder',
    'settings.screenshotsPick': 'Choose folder',
    'settings.screenshotsPlaceholder': 'Default — app folder',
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
    'settings.sequenceShortcut': 'Paste selected clips',
    'settings.sequenceShortcutDesc': 'Global shortcut',
    'settings.group.appKeys': 'In-app keys',
    'settings.secondaryShortcut': 'Second settings shortcut',
    'settings.pasteKey': 'Paste clip',
    'settings.previewKey': 'Preview',
    'settings.editKey': 'Note and tags',
    'settings.sequenceLocalKey': 'Paste sequence',
    'settings.closeKey': 'Close panel',
    'settings.prevKeys': 'Previous card',
    'settings.nextKeys': 'Next card',
    'settings.slotKeys': 'Pinned slots',
    'settings.keyDesc': 'Key or shortcut',
    'settings.keysDesc': 'Comma-separated keys',
    'settings.addKey': 'Add key',
    'settings.keyRemove': 'Remove key',
    'settings.recording': 'Press a key combination…',
    'settings.shortcutUnset': 'Not set',
    'settings.about': 'About',
    'settings.checking': 'Checking…',
    'settings.checkUpdate': 'Check for updates',
    'settings.upToDate': 'You are up to date',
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
    'preview.edit': 'Edit',
    'preview.text': 'Text',
    'preview.folder': 'Folder',
    'preview.newFolder': 'New folder…',
    'preview.tagsHint': 'Comma separated',
    'preview.saved': 'Saved',
    'preview.saveFailed': 'Could not save',
    'preview.note': 'Note',
    'preview.tags': 'Tags',
    'preview.imageAlt': 'Clipboard image',
    'preview.imageSize': 'Image ({width}×{height})',
    'preview.zoomIn': 'Zoom in',
    'preview.zoomOut': 'Zoom out',
    'preview.zoomReset': 'Reset zoom',
    'preview.loading': 'Loading…',
    'preview.loadFailed': 'Could not load this clip',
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

// ─── Иконки ────────────────────────────────────────────────────
// Один набор штриховых иконок: currentColor и размер задаются через CSS.
const ICON_PATHS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  layers: '<rect x="4" y="4" width="11" height="13" rx="2"/><path d="M8 20h10a2 2 0 0 0 2-2V8"/>',
  broom: '<path d="m13 3 8 8-4 4-8-8z"/><path d="M9 7 4 16l4 4 9-5"/><path d="m6 21 3-3"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h4"/>',
  checkSquare: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
  square: '<rect x="3" y="3" width="18" height="18" rx="3"/>',
  note: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h6M9 16h6"/>',
  eye: '<path d="M2 12s3.6-6.5 10-6.5 10 6.5 10 6.5-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  eyeOff: '<path d="M4 4l16 16"/><path d="M9.9 5.7A10 10 0 0 1 12 5.5c6.4 0 10 6.5 10 6.5a17 17 0 0 1-3.2 3.9M6.4 7.6A16 16 0 0 0 2 12s3.6 6.5 10 6.5a10 10 0 0 0 3.4-.6"/><path d="M9.8 9.9a3 3 0 0 0 4.3 4.3"/>',
  template: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  folder: '<path d="M3 6h6l2 2h10v11H3z"/><path d="M3 6V4h6l2 2"/>',
  pencil: '<path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10z"/><path d="m14 6 4 4"/>',
  pin: '<path d="M12 17v5"/><path d="M9 3h6l-1 6 3 3v2H7v-2l3-3z"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m4 17 5-5 4 4 3-3 4 4"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 20l1.1-1.1"/>',
  gift: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12"/><path d="M12 9S9 4 6.5 5.5 9 9 12 9zM12 9s3-5 5.5-3.5S15 9 12 9z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
};

function icon(name, className = '') {
  const body = ICON_PATHS[name] || '';
  const cls = className ? ` ${className}` : '';
  return `<svg class="icon${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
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

function applyUiScale() {
  const scale = Number(settings.uiScale) || 1;
  // Use the native WebView zoom so viewport units stay in sync with the
  // resized window. CSS `zoom` double-scaled fixed overlays at 150%.
  invoke('set_ui_scale', { scale }).catch((e) => console.error(e));
}

function hideImageContextMenu() {
  document.getElementById('image-context-menu')?.classList.remove('visible');
}

function onImageContextMenu(e) {
  const card = e.target.closest?.('.clip-card[data-id]');
  const img = e.target.closest?.('img');
  const id = card ? Number(card.dataset.id) : (previewState ? previewState.id : null);

  // Ctrl + right-click is a deliberate "copy this field/card" gesture. It works
  // on cards (including thumbnails) and on text inputs/textarea fields.
  if (e.ctrlKey) {
    if (id) {
      e.preventDefault();
      e.stopImmediatePropagation();
      hideImageContextMenu();
      handleCopy(id);
      return;
    }
    const field = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
    if (field) {
      e.preventDefault();
      e.stopImmediatePropagation();
      hideImageContextMenu();
      const value = field.value ?? field.textContent ?? '';
      handleCopyText(value);
      return;
    }
  }

  if (!img) return;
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
  uiScale: 1,
  layout: 'bottom',
  monitorIndex: null,
  maxItems: 200,
  showStatusBar: true,
  pinWindow: true,
  autoHideOnLeave: true,
  theme: 'dark',
  autoStart: false,
  toggleShortcut: 'Ctrl+Shift+V',
  settingsShortcut: 'Ctrl+Shift+S',
  sequenceShortcut: 'Ctrl+Shift+B',
  secondarySettingsShortcut: 'Ctrl+,',
  pasteKey: 'Enter',
  previewKey: 'Space',
  editKey: 'E',
  sequenceLocalKey: 'L',
  closeKey: 'Escape',
  prevKeys: 'ArrowUp,ArrowLeft',
  nextKeys: 'ArrowDown,ArrowRight',
  slotKeys: '1,2,3,4,5,6,7,8,9',
  skipUpdateVersion: null,
  maxStorageMb: 200,
  captureEnabled: true,
  screenshotsDir: null,
};

let history = [];
let settings = { ...DEFAULT_SETTINGS };
let searchText = '';
let activeTab = 'all';
let activeTag = null;
let activeFolder = null;
let selectedId = null;
// Клип под курсором: пробел открывает превью именно его, как в проводнике.
let hoveredCardId = null;
let showSettings = false;
let toast = null;
let toastTimer = null;
let updateInfo = null;
let checkingUpdate = false;
let appVersion = '';
let recordingTarget = null; // 'toggle' | 'settings' | 'sequence' | 'settings-alt' | 'paste' | 'preview' | 'edit' | 'sequence-local' | 'close' | null
let recordingKeys = '';
let confirmDialog = null; // { message, okText, onConfirm, onCancel }
let storageInfo = null; // { totalSizeMb, imageCount }
let editDialog = null; // { id, tags: [], note, content, tagInput, folder, focusFolder }
let previewState = null; // { id, imageSrc, loading, error }
let previewOffset = { x: 0, y: 0 };
let monitorList = []; // список мониторов для настроек
let dialogWindowExpanded = false;
let templateDialog = null; // { id, text, fields: [] }
let multiSelected = new Set();
let dragSelect = null; // { startId, startX, startY, base, additive, ctrlOrMeta, moved, active, restoreDraggableId }
let pendingTap = null; // { id, pointerId, startX, startY, ctrlOrMeta }
let handledTap = null; // { id, until }
let blockedCardDragId = null;
let isDraggingOut = false;
let pendingHistoryRender = false;
let suppressCardClickUntil = 0;

const CARD_CLICK_MOVE_THRESHOLD_SQ = 64; // 8 px click tolerance before sweep-selection starts
const CARD_INTERACTIVE_SELECTOR = '.card-action-btn, .tag-pill.clickable, .folder-badge.clickable';

// Предпросмотр теперь живёт внутри обычной панели: разворачивать всё окно
// больше не нужно, иначе вокруг маленькой модалки остаётся чёрный экран.
function exitPreviewWindow() {
  // Оставлено no-op для старых путей закрытия, которые раньше
  // восстанавливали размер развёрнутого окна.
}

// Forms (note/tags, template) stay inside the normal panel. Expanding the
// whole window made the dialog look like a huge isolated sheet on a blurry
// background, so the window is never resized for them anymore.
function syncDialogWindow() {
  // Intentionally a no-op: kept for older close/open paths.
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
    folder: typeof item.folder === 'string' && item.folder.trim() ? item.folder.trim() : null,
  };
}

function normalizeHistory(items) {
  return Array.isArray(items) ? items.filter(Boolean).map(normalizeItem) : [];
}

function normalizeSettings(raw) {
  const merged = { ...DEFAULT_SETTINGS, ...(raw || {}) };
  if (merged.language !== 'ru' && merged.language !== 'en') merged.language = 'ru';
  if (merged.theme !== 'light') merged.theme = 'dark';
  const uiScale = Number(merged.uiScale ?? merged.ui_scale);
  merged.uiScale = [0.9, 1, 1.1, 1.25, 1.5].includes(uiScale) ? uiScale : 1;
  delete merged.ui_scale;
  if (merged.monitorIndex === null || merged.monitorIndex === undefined || merged.monitorIndex === '') {
    merged.monitorIndex = null;
  } else {
    const index = Number(merged.monitorIndex);
    merged.monitorIndex = Number.isInteger(index) && index >= 0 ? index : null;
  }
  const pinWindow = merged.pinWindow ?? merged.pin_window;
  merged.pinWindow = typeof pinWindow === 'boolean' ? pinWindow : DEFAULT_SETTINGS.pinWindow;
  delete merged.pin_window;
  const autoHideOnLeave = merged.autoHideOnLeave ?? merged.auto_hide_on_leave ?? merged.auto_hide;
  merged.autoHideOnLeave = typeof autoHideOnLeave === 'boolean'
    ? autoHideOnLeave
    : DEFAULT_SETTINGS.autoHideOnLeave;
  delete merged.auto_hide_on_leave;
  delete merged.auto_hide;
  delete merged.maskPii;
  delete merged.mask_pii;
  const screenshotsDir = merged.screenshotsDir ?? merged.screenshots_dir;
  merged.screenshotsDir = typeof screenshotsDir === 'string' && screenshotsDir.trim()
    ? screenshotsDir.trim()
    : null;
  delete merged.screenshots_dir;
  const sequenceShortcut = merged.sequenceShortcut ?? merged.sequence_shortcut;
  merged.sequenceShortcut = typeof sequenceShortcut === 'string' && sequenceShortcut.trim()
    ? sequenceShortcut.trim()
    : DEFAULT_SETTINGS.sequenceShortcut;
  delete merged.sequence_shortcut;
  const keyFields = [
    ['secondarySettingsShortcut', 'secondary_settings_shortcut'],
    ['pasteKey', 'paste_key'],
    ['previewKey', 'preview_key'],
    ['editKey', 'edit_key'],
    ['sequenceLocalKey', 'sequence_local_key'],
    ['closeKey', 'close_key'],
    ['prevKeys', 'prev_keys'],
    ['nextKeys', 'next_keys'],
    ['slotKeys', 'slot_keys'],
  ];
  for (const [name, alias] of keyFields) {
    const value = merged[name] ?? merged[alias];
    merged[name] = typeof value === 'string' && value.trim()
      ? value.trim()
      : DEFAULT_SETTINGS[name];
    delete merged[alias];
  }
  return merged;
}

function canRenderMainList() {
  return !editDialog && !previewState && !showSettings && !confirmDialog && !templateDialog;
}

function flushPendingHistoryRender() {
  if (!pendingHistoryRender || isDraggingOut || dragSelect || pendingTap || !canRenderMainList()) return;
  pendingHistoryRender = false;
  render();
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
    if (changed && canRenderMainList()) {
      if (dragSelect || pendingTap || isDraggingOut) pendingHistoryRender = true;
      else render();
    }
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
  const before = multiSelected.size;
  for (const id of [...multiSelected]) {
    if (!history.some(item => item.id === id)) multiSelected.delete(id);
  }
  if (multiSelected.size !== before) syncKeepOpen();
}

async function init() {
  ensureImageContextMenu();
  try {
    const [h, s] = await Promise.all([invoke('get_history'), invoke('get_settings')]);
    history = normalizeHistory(h);
    settings = normalizeSettings(s);
    appVersion = settings.version || '';
    applyLanguage();
    applyUiScale();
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
      applyUiScale();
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

  listen('paste-sequence', () => {
    // Global hotkey: only paste when clips are actually marked, so pressing it
    // by accident outside a selection produces no toast.
    if (multiSelected.size > 0) pasteSelectedSequence();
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
  // Check once after the list is visible, so startup does not wait on the network.
  setTimeout(() => { if (!updateInfo && !checkingUpdate) handleCheckUpdate(); }, 1200);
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

function getContentPreview(item) {
  const text = getContentText(item);
  return text.length > 80 ? text.slice(0, 80) + '...' : text;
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

let keepOpenSent = null;

function syncKeepOpen() {
  // Keep ClipMate visible while the operator clicks into the target field,
  // while the preview/dialog is open, or while dragging clips out; otherwise
  // focus-loss and cursor-leave auto-hide may close the panel.
  const enabled = multiSelected.size > 0
    || previewState !== null
    || showSettings
    || editDialog !== null
    || templateDialog !== null
    || confirmDialog !== null
    || isDraggingOut;
  if (keepOpenSent === enabled) return;
  keepOpenSent = enabled;
  invoke('set_keep_open', { enabled }).catch(e => {
    keepOpenSent = null;
    console.error(e);
  });
}

function toggleMultiSelect(id) {
  if (multiSelected.has(id)) multiSelected.delete(id);
  else multiSelected.add(id);
  syncKeepOpen();
  render();
}

function toggleSelectAll() {
  // Work on the currently visible clips so tabs and filters are respected.
  const visible = getDisplayItems();
  if (visible.length === 0) return;
  const allSelected = visible.every(item => multiSelected.has(item.id));
  if (allSelected) multiSelected.clear();
  else visible.forEach(item => multiSelected.add(item.id));
  syncKeepOpen();
  render();
}

function clearMultiSelection() {
  if (multiSelected.size === 0) return false;
  multiSelected.clear();
  syncKeepOpen();
  render();
  return true;
}

function cardAtPoint(x, y) {
  const cards = [...document.querySelectorAll('.clip-card[data-id]')];
  let nearest = null;
  let nearestDistance = 160 * 160;
  for (const card of cards) {
    const rect = card.getBoundingClientRect();
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
      return card;
    }
    const dx = Math.max(rect.left - x, 0, x - rect.right);
    const dy = Math.max(rect.top - y, 0, y - rect.bottom);
    const distance = dx * dx + dy * dy;
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = card;
    }
  }
  return nearest;
}

function applyDragSelection(x, y) {
  if (!dragSelect) return;
  const items = getDisplayItems();
  const startIndex = items.findIndex(item => item.id === dragSelect.startId);
  if (startIndex === -1) return;
  const card = cardAtPoint(x, y);
  const targetId = card ? Number(card.dataset.id) : dragSelect.startId;
  let currentIndex = items.findIndex(item => item.id === targetId);
  if (currentIndex === -1) currentIndex = startIndex;
  const from = Math.min(startIndex, currentIndex);
  const to = Math.max(startIndex, currentIndex);
  const next = new Set(dragSelect.additive ? dragSelect.base : []);
  for (let i = from; i <= to; i += 1) next.add(items[i].id);

  const previous = multiSelected;
  multiSelected = next;
  for (const id of new Set([...previous, ...next])) {
    if (previous.has(id) === next.has(id)) continue;
    const cardEl = document.querySelector(`.clip-card[data-id="${id}"]`);
    const item = history.find(entry => entry.id === id);
    if (cardEl && item) updateCardChrome(cardEl, item);
  }
}

function syncCardDraggable(id) {
  if (id === null || id === undefined) return;
  const card = document.querySelector(`.clip-card[data-id="${id}"]`);
  if (card) card.draggable = multiSelected.has(id);
}

function isEventOnCard(e, id) {
  const card = document.querySelector(`.clip-card[data-id="${id}"]`);
  if (!card) return false;
  if (e?.target?.closest?.(CARD_INTERACTIVE_SELECTOR)) return false;
  const targetCard = e?.target?.closest?.('.clip-card');
  if (targetCard && Number(targetCard.dataset.id) === id) return true;
  if (typeof e?.clientX === 'number' && typeof e?.clientY === 'number') {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (el?.closest?.(CARD_INTERACTIVE_SELECTOR)) return false;
    const hitCard = el?.closest?.('.clip-card');
    if (hitCard) return Number(hitCard.dataset.id) === id;
    const rect = card.getBoundingClientRect();
    return e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
  }
  return false;
}

function handleCardSelectionTap(id, { ctrlKey = false, metaKey = false } = {}) {
  const card = document.querySelector(`.clip-card[data-id="${id}"]`);
  if (!card) return;
  // Clicking an already marked card clears it, so the same gesture works in
  // both directions without reaching for the checkbox or Ctrl.
  if (multiSelected.has(id)) {
    multiSelected.delete(id);
    if (selectedId === id) selectedId = null;
    syncKeepOpen();
    render();
    focusMainView();
    return;
  }
  // A second click on the single highlighted card drops that highlight.
  if (selectedId === id && !ctrlKey && !metaKey) {
    selectedId = null;
    card.classList.remove('selected');
    focusMainView();
    return;
  }
  // Ctrl+click adds/removes the clip from the paste sequence without
  // replacing the current single selection.
  if (ctrlKey || metaKey) {
    toggleMultiSelect(id);
    focusMainView();
    return;
  }
  document.querySelectorAll('.clip-card').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  selectedId = id;
  focusMainView();
}

function finishDragSelect(e = null) {
  const ds = dragSelect;
  if (!ds) return;
  const app = document.getElementById('app');
  if (ds.captured && app) {
    try { app.releasePointerCapture(ds.pointerId); } catch (err) { /* already released */ }
  }
  dragSelect = null;
  app?.classList.remove('drag-selecting');
  if (ds.restoreDraggableId !== null && ds.restoreDraggableId !== undefined) {
    syncCardDraggable(ds.restoreDraggableId);
  }
  if (!ds.active) {
    if (e?.type === 'pointerup' && e.button === 0 && !isDraggingOut && isEventOnCard(e, ds.startId)) {
      handleCardSelectionTap(ds.startId, { ctrlKey: e.ctrlKey || ds.ctrlOrMeta, metaKey: e.metaKey });
      handledTap = { id: ds.startId, until: performance.now() + 300 };
    }
    flushPendingHistoryRender();
    return;
  }
  // Suppress only the trailing click synthesized right after a sweep-drag.
  suppressCardClickUntil = performance.now() + 120;

  // If the user dragged out of ClipMate and released over another window,
  // paste directly at the cursor on the very first drag instead of only marking.
  const droppedOutside = e?.type === 'pointerup' && e.button === 0 && (
    e.clientX < 0 || e.clientY < 0
    || e.clientX > window.innerWidth || e.clientY > window.innerHeight
  );
  if (droppedOutside) {
    const startItem = history.find(item => item.id === ds.startId) || null;
    const draggedIds = multiSelected.size > 0 && multiSelected.has(ds.startId)
      ? [...multiSelected]
      : [ds.startId];
    // If the user grabbed an unselected image card and dragged diagonally out,
    // don't let grazed neighbors turn the image drag into a text sequence.
    const singleItem = (ds.base.size === 0 && startItem?.content?.type === 'image')
      ? startItem
      : (draggedIds.length === 1 ? history.find(item => item.id === draggedIds[0]) : null);
    const text = sequenceTextForDrag(ds.startId);
    multiSelected = new Set(ds.base);
    selectedId = ds.startId;
    pendingHistoryRender = false;
    syncKeepOpen();
    render();
    const notifyIfBlocked = (status) => {
      if (status === 'copied_only') showToast(t('toast.copiedAdmin'));
    };
    if (singleItem && singleItem.content?.type === 'image') {
      invoke('paste_item_at_cursor', { itemId: singleItem.id })
        .then(notifyIfBlocked)
        .catch((err) => console.error(err));
    } else if (text) {
      invoke('paste_at_cursor', { text })
        .then(notifyIfBlocked)
        .catch((err) => console.error(err));
    }
    return;
  }

  if (multiSelected.has(ds.startId)) selectedId = ds.startId;
  pendingHistoryRender = false;
  syncKeepOpen();
  render();
  focusMainView();
}

function getSequenceText(ids) {
  // Keep clipboard order stable: history is chronological, not filtered order.
  return history.filter(item => ids.has(item.id)).map(getContentText).join('\n');
}

function sequenceTextForDrag(itemId) {
  // A selected card drags the whole sequence; an unselected card drags itself.
  const ids = multiSelected.size > 0 && multiSelected.has(itemId)
    ? multiSelected
    : new Set([itemId]);
  return getSequenceText(ids);
}

async function pasteSelectedSequence() {
  if (multiSelected.size === 0) {
    showToast(t('toast.noSelection'));
    return;
  }
  const text = getSequenceText(multiSelected);
  await handlePasteText(text);
  multiSelected.clear();
  syncKeepOpen();
  render();
}

function itemFolder(item) {
  return typeof item?.folder === 'string' ? item.folder.trim() : '';
}

function getAllFolders() {
  const seen = new Set();
  const folders = [];
  for (const item of history) {
    const folder = itemFolder(item);
    if (folder && !seen.has(folder)) {
      seen.add(folder);
      folders.push(folder);
    }
  }
  return folders.sort((a, b) => a.localeCompare(b, currentLang() === 'en' ? 'en' : 'ru'));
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
    const scoped = /^(tag|note|type|тег|заметка|тип):(.+)$/.exec(raw);
    if (scoped) {
      const [, field, rawValue] = scoped;
      const value = rawValue.trim();
      if (field === 'tag' || field === 'тег') {
        items = items.filter(i => itemTags(i).some(tag => tag.toLowerCase().includes(value)));
      } else if (field === 'note' || field === 'заметка') {
        items = items.filter(i => itemNote(i).toLowerCase().includes(value));
      } else {
        const typeAliases = {
          text: 'text', текст: 'text',
          link: 'link', ссылка: 'link', ссылки: 'link',
          image: 'image', фото: 'image', картинка: 'image', изображение: 'image',
        };
        const type = typeAliases[value]
          || ['text', 'link', 'image'].find(t => t === value || t.startsWith(value))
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
  if (activeFolder) {
    items = items.filter(i => itemFolder(i) === activeFolder);
  }
  switch (activeTab) {
    case 'pinned': return items.filter(i => i.pinned);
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
  try {
    const status = await invoke('paste_item', { itemId });
    if (status === 'copied_only') showToast(t('toast.copiedAdmin'));
  } catch (e) { console.error(e); }
}

async function handlePasteText(text) {
  try {
    const status = await invoke('paste_text', { text });
    if (status === 'copied_only') showToast(t('toast.copiedAdmin'));
  } catch (e) { console.error(e); }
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

async function handleCopyText(text) {
  try { await invoke('copy_text', { text }); showToast(t('toast.copied')); } catch (e) { console.error(e); showToast(t('toast.copyFailed')); }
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
    multiSelected.delete(itemId);
    syncKeepOpen();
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
        multiSelected.clear();
        syncKeepOpen();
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
        multiSelected.clear();
        syncKeepOpen();
        render();
        showToast(t('toast.cleared'));
      } catch (e) { console.error(e); }
    },
    onCancel: () => { confirmDialog = null; render(); }
  };
  render();
}

async function handleCheckUpdate(manual = false) {
  if (checkingUpdate) return;
  checkingUpdate = true;
  updateInfo = null;
  render();
  try {
    const result = await invoke('check_for_update');
    // The “don't remind” choice only suppresses the automatic startup check;
    // an explicit click on “Check for updates” should always show the answer.
    if (!manual && result?.available && settings.skipUpdateVersion === result.latest_version) {
      updateInfo = { ...result, available: false };
    } else {
      updateInfo = result;
    }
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
    recordingTarget = null;
    recordingKeys = '';
    settingsSnapshot = null;
    settingsLanguageSnapshot = settings.language;
    settingsError = '';
    document.documentElement.setAttribute('data-theme', settings.theme);
    applyLanguage();
    applyUiScale();
    showSettings = false;
    render();
    focusMainView();
    showToast(t('toast.settingsSaved'));
  } catch (e) {
    console.error(e);
    settingsError = t('toast.saveFailed');
    render();
  }
}

async function handleHideWindow() {
  // Hide through the JS window API first: a native command failure must not
  // leave the panel on screen.
  try {
    const { getCurrentWindow } = window.__TAURI__.window;
    await getCurrentWindow().hide();
  } catch (e) {
    console.error(e);
    try { await invoke('hide_window'); } catch (err) { console.error(err); }
  }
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

function openEditDialog(id, focusFolder = false) {
  const item = history.find(i => i.id === id);
  if (!item) return;
  // The note editor lives in the standalone preview window: it can be moved
  // anywhere on screen and resized instead of being trapped in the panel.
  editDialog = null;
  previewState = null;
  invoke('open_preview_window', { itemId: id, edit: true, focusFolder }).catch((e) => {
    console.error(e);
    showToast(t('preview.loadFailed'));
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

function focusFolderInput() {
  requestAnimationFrame(() => {
    const el = document.getElementById('edit-folder');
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
      folder: dialog.folder.trim(),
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
  invoke('open_preview_window', { itemId: id }).catch((e) => {
    console.error(e);
    showToast(t('preview.loadFailed'));
  });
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
  syncKeepOpen();
  invoke('close_preview_window').catch(() => {});
  render();
  focusMainView();
}

// ─── Запись горячих клавиш ─────────────────────────────────────

// Use the physical key code for letters and digits so a Cyrillic layout does
// not turn "P" into "р" and silently break a recorded binding.
function acceleratorKeyFromEvent(e) {
  const code = e.code || '';
  if (/^Key[A-Z]$/.test(code)) return code.slice(3).toUpperCase();
  if (/^Digit\d$/.test(code)) return code.slice(5);
  if (/^F([1-9]|1\d|2[0-4])$/.test(code)) return code;
  const codePunctuation = {
    Comma: ',',
    Period: '.',
    Slash: '/',
    Semicolon: ';',
    Quote: "'",
    BracketLeft: '[',
    BracketRight: ']',
    Minus: '-',
    Equal: '=',
    Backquote: '`',
    Backslash: '\\',
  };
  if (codePunctuation[code]) return codePunctuation[code];
  if (e.key === ' ') return 'Space';
  if (e.key === ',') return ',';
  if (['Enter', 'Escape', 'Tab', 'Backspace', 'Delete', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) return e.key;
  if (/^Arrow/.test(e.key)) return e.key;
  if (['Control', 'Alt', 'Meta', 'Shift'].includes(e.key)) return null;
  return e.key.length === 1 ? e.key.toUpperCase() : e.key;
}

function eventToAccelerator(e) {
  const parts = [];
  if (e.ctrlKey) parts.push('Ctrl');
  if (e.altKey) parts.push('Alt');
  if (e.metaKey) parts.push('Super');
  if (e.shiftKey) parts.push('Shift');

  const mainKey = acceleratorKeyFromEvent(e);
  if (mainKey) parts.push(mainKey);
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

// In-app action keys are stored as simple names (Enter, Space, E, L, arrows).
// Lists such as prevKeys use commas, so match against any entry.
function keyMatches(e, value) {
  if (!value) return false;
  const eventKey = acceleratorKeyFromEvent(e);
  if (!eventKey) return false;
  return String(value).split(',').map(part => part.trim()).filter(Boolean)
    .some(key => (key === ' ' ? 'Space' : key).toLowerCase() === eventKey.toLowerCase());
}

function keyList(value) {
  return String(value || '').split(',').map(part => part.trim()).filter(Boolean);
}

function keyDisplay(key) {
  const named = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Space: 'Space', Escape: 'Esc' };
  const trimmed = String(key || '').trim();
  return named[trimmed] || acceleratorToDisplay(trimmed);
}

function startRecording(target) {
  recordingTarget = target;
  recordingKeys = '';
  render();
}

// ─── Рендер ────────────────────────────────────────────────────

function render() {
  syncDialogWindow();
  syncKeepOpen();
  const app = document.getElementById('app');
  const isRight = settings.layout === 'right';
  const layoutClass = isRight ? 'right-layout' : 'bottom-layout';
  const allTags = getAllTags();
  const allFolders = getAllFolders();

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
  if (activeFolder && !allFolders.includes(activeFolder)) activeFolder = null;
  const items = getDisplayItems();

  const pinned = history.filter(i => i.pinned).length;
  const textCount = history.filter(i => i.content.type === 'text' && !isUrl(i.content.content)).length;
  const linkCount = history.filter(i => i.content.type === 'text' && isUrl(i.content.content)).length;
  const imageCount = history.filter(i => i.content.type === 'image').length;

  const tabs = [
    { id: 'all', label: t('tab.all'), count: history.length, icon: 'clipboard' },
    { id: 'pinned', label: t('tab.pinned'), count: pinned, icon: 'pin' },
    { id: 'text', label: t('tab.text'), count: textCount, icon: 'note' },
    { id: 'link', label: t('tab.link'), count: linkCount, icon: 'link' },
    { id: 'image', label: t('tab.image'), count: imageCount, icon: 'image' },
  ];

  if (showSettings) {
    const oldContent = document.querySelector('.settings-content');
    const scrollTop = oldContent ? oldContent.scrollTop : 0;

    app.innerHTML = renderSettings();
    bindSettingsEvents();

    const newContent = document.querySelector('.settings-content');
    if (newContent) newContent.scrollTop = scrollTop;
    loadStorageInfo();
    loadMonitorList();
    return;
  }

  app.innerHTML = `
    <div class="${layoutClass}" style="display:flex;flex-direction:column;height:100%;">

      <div class="top-bar">
        <div class="search-bar">
          <span class="search-icon">${icon('search')}</span>
          <input class="search-input" type="text" aria-label="${escapeAttr(t('search.label'))}" value="${escapeAttr(searchText)}" />
          ${searchText ? `<button class="search-clear" title="${escapeAttr(t('search.clear'))}">${icon('close')}</button>` : ''}
        </div>
        <div class="top-actions">
          <button class="top-action-btn" id="btn-select-all" title="${escapeAttr(t(items.length > 0 && items.every(i => multiSelected.has(i.id)) ? 'action.clearSelection' : 'action.selectAll'))}">${icon('checkSquare')}</button>
          <button class="top-action-btn" id="btn-clear" title="${escapeAttr(t('action.clearHistory'))}">${icon('trash')}</button>
          <button class="top-action-btn" id="btn-settings" title="${escapeAttr(t('action.settings'))}">${icon('settings')}</button>
          <button class="top-action-btn top-action-close" id="btn-close" title="${escapeAttr(t('action.close'))}">${icon('close')}</button>
        </div>
      </div>

      <div class="type-filter-bar" role="toolbar" aria-label="${escapeAttr(t('filters.type'))}">
        ${tabs.map(tab => `
          <button class="type-filter-btn ${activeTab === tab.id ? 'active' : ''}" data-tab="${tab.id}" type="button" title="${escapeAttr(tab.label)}" aria-label="${escapeAttr(tab.label)}" aria-pressed="${activeTab === tab.id}">
            ${icon(tab.icon)}<span class="type-filter-count">${tab.count}</span>
          </button>
        `).join('')}
      </div>

      ${allTags.length > 0 ? renderTagFilterBar(allTags) : ''}
      ${allFolders.length > 0 ? renderFolderFilterBar(allFolders) : ''}

      <div class="content-area">
        ${items.length === 0 ? `
          <div class="empty-state">
            <span class="empty-icon">${icon('clipboard')}</span>
            <span>${searchText || activeTag || activeFolder || activeTab !== 'all' ? t('empty.noResults') : t('empty.noHistory')}</span>
          </div>
        ` : isRight ? `
          <div class="right-scroll"></div>
        ` : `
          <div class="bottom-scroll"></div>
        `}
      </div>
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
    reconcileCardList(cardList, items, isRight);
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
    itemFolder(item),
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
  card.draggable = inSequence && !dragSelect?.active;

  const sequenceBtn = card.querySelector('.card-action-btn[data-action="multiselect"]');
  if (sequenceBtn) {
    const label = t(inSequence ? 'card.multiSelected' : 'card.multiSelect');
    sequenceBtn.innerHTML = icon(inSequence ? 'checkSquare' : 'square');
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

function renderFolderFilterBar(allFolders) {
  return `
    <div class="folder-filter-bar">
      <span class="folder-filter-label">${t('folders.filterLabel')}:</span>
      <button class="folder-filter-chip ${!activeFolder ? 'active' : ''}" data-folder-filter="">${t('folders.all')}</button>
      ${allFolders.map(folder => `
        <button class="folder-filter-chip ${activeFolder === folder ? 'active' : ''}" data-folder-filter="${encodeURIComponent(folder)}">${escapeHtml(folder)}</button>
      `).join('')}
    </div>
  `;
}

function renderFolderBadge(item) {
  const folder = itemFolder(item);
  if (!folder) return '';
  return `<span class="folder-badge clickable" data-folder="${encodeURIComponent(folder)}" title="${escapeAttr(t('folders.filterTitle', { folder }))}">${escapeHtml(folder)}</span>`;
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
          <span class="card-note-icon">${icon('note')}</span><span class="card-note-text">${escapeHtml(note)}</span>
        </div>
      ` : ''}
    </div>
  `;
}

function cardActionButtons(item) {
  const deleteLabel = escapeAttr(t('card.delete'));
  return `
    ${templateText(item) ? `<button class="card-action-btn" data-action="template" title="${escapeAttr(t('card.template'))}" aria-label="${escapeAttr(t('card.template'))}">${icon('template')}</button>` : ''}
    <button class="card-action-btn" data-action="copy" title="${escapeAttr(t('card.copy'))}" aria-label="${escapeAttr(t('card.copy'))}">${icon('clipboard')}</button>
    <button class="card-action-btn" data-action="multiselect" title="${escapeAttr(t(multiSelected.has(item.id) ? 'card.multiSelected' : 'card.multiSelect'))}" aria-label="${escapeAttr(t(multiSelected.has(item.id) ? 'card.multiSelected' : 'card.multiSelect'))}">${icon(multiSelected.has(item.id) ? 'checkSquare' : 'square')}</button>
    <button class="card-action-btn" data-action="preview" title="${escapeAttr(t('card.preview'))}">${icon('eye')}</button>
    <button class="card-action-btn" data-action="folder" title="${escapeAttr(t('folders.move'))}" aria-label="${escapeAttr(t('folders.move'))}">${icon('folder')}</button>
    <button class="card-action-btn" data-action="edit" title="${escapeAttr(t('card.edit'))}">${icon('pencil')}</button>
    <button class="card-action-btn ${item.pinned ? 'pin-active' : ''}" data-action="pin" title="${escapeAttr(item.pinned ? t('card.unpin') : t('card.pin'))}">${icon('pin')}</button>
    <button class="card-action-btn delete-btn" data-action="delete" aria-label="${deleteLabel}" title="${deleteLabel}">${icon('close')}</button>
  `;
}

function renderBottomCard(item) {
  const type = getContentType(item);
  const isSelected = selectedId === item.id;
  const inSequence = multiSelected.has(item.id);
  const content = item.content;
  const isImage = content.type === 'image';
  const cachedSrc = isImage ? getCachedThumb(item.id) : '';
  const hasMeta = itemTags(item).length > 0 || itemNote(item);
  const slot = pinnedSlot(item);

  return `
    <div class="clip-card bottom-card ${isSelected ? 'selected' : ''} ${inSequence ? 'multi-selected' : ''}" data-id="${item.id}" draggable="${inSequence ? 'true' : 'false'}">
      <div class="card-content ${isImage ? 'image-content' : ''} ${hasMeta ? 'has-meta' : ''}">
        ${isImage ? `
          <img class="card-image" draggable="false" ${cachedSrc ? `src="${cachedSrc}"` : `data-image-id="${item.id}" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"`} alt="${escapeAttr(t('preview.imageAlt'))}"
               onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"
               onload="this.style.opacity=1" style="${cachedSrc ? 'opacity:1' : 'opacity:0.25;transition:opacity 0.2s'}" />
          <div class="card-image-placeholder" style="display:none">${icon('image')}</div>
        ` : `
          <div class="card-text">${escapeHtml(getContentPreview(item))}</div>
        `}
      </div>
      ${renderItemMeta(item)}
      <div class="card-footer">
        ${slot ? `<span class="slot-badge" title="${escapeAttr(t('status.slots'))}">${slot}</span>` : ''}
        <span class="card-time">${formatTime(item.time)}</span>
        <span class="card-type-badge ${type}">${typeLabel(item)}</span>
        ${renderFolderBadge(item)}
        <div class="card-actions">${cardActionButtons(item)}</div>
      </div>
    </div>
  `;
}

function renderRightCard(item) {
  const type = getContentType(item);
  const isSelected = selectedId === item.id;
  const inSequence = multiSelected.has(item.id);
  const content = item.content;
  const isImage = content.type === 'image';
  const cachedSrc = isImage ? getCachedThumb(item.id) : '';
  const slot = pinnedSlot(item);

  return `
    <div class="clip-card right-card ${isSelected ? 'selected' : ''} ${inSequence ? 'multi-selected' : ''}" data-id="${item.id}" draggable="${inSequence ? 'true' : 'false'}">
      <div class="right-card-main">
        ${isImage ? `
          <img class="right-card-image" draggable="false" ${cachedSrc ? `src="${cachedSrc}"` : `data-image-id="${item.id}" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"`} alt="${escapeAttr(t('preview.imageAlt'))}"
               onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"
               onload="this.style.opacity=1" style="${cachedSrc ? 'opacity:1' : 'opacity:0.25;transition:opacity 0.2s'}" />
          <div class="right-card-image-placeholder" style="display:none;width:56px;height:56px;min-width:56px;align-items:center;justify-content:center;background:var(--card-bg);border-radius:6px;color:var(--text-tertiary);font-size:16px">${icon('image')}</div>
        ` : ''}
        <div class="right-card-body">
          <div class="right-card-text">${escapeHtml(getContentPreview(item))}</div>
          ${renderItemMeta(item)}
        </div>
      </div>
      <div class="right-card-meta">
        ${slot ? `<span class="slot-badge" title="${escapeAttr(t('status.slots'))}">${slot}</span>` : ''}
        <span class="card-time">${formatTime(item.time)}</span>
        ${renderFolderBadge(item)}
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
        <span>${icon('gift')}</span>
        <span>${t('update.newVersion')} <strong>v${updateInfo.latest_version}</strong></span>
      </div>
      <div class="update-banner-actions">
        <a class="update-btn-download" href="${updateInfo.download_url}" target="_blank" id="btn-download-update">${t('update.download')}</a>
        <button class="update-btn-skip" id="btn-skip-update">${t('update.dontRemind')}</button>
        <button class="update-btn-dismiss" id="btn-dismiss-update" title="${escapeAttr(t('update.dismiss'))}">${icon('close')}</button>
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
          <button class="settings-close" id="settings-close">${icon('close')}</button>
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
            <span class="settings-label">${t('settings.monitor')}</span>
            <select class="settings-select" id="setting-monitor">${monitorOptionsHtml()}</select>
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
          <div class="settings-row">
            <span class="settings-label">${t('settings.uiScale')}</span>
            <select class="settings-select" id="setting-ui-scale">
              <option value="0.9" ${Number(settings.uiScale) === 0.9 ? 'selected' : ''}>90%</option>
              <option value="1" ${Number(settings.uiScale) === 1 ? 'selected' : ''}>100%</option>
              <option value="1.1" ${Number(settings.uiScale) === 1.1 ? 'selected' : ''}>110%</option>
              <option value="1.25" ${Number(settings.uiScale) === 1.25 ? 'selected' : ''}>125%</option>
              <option value="1.5" ${Number(settings.uiScale) === 1.5 ? 'selected' : ''}>150%</option>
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
            <span class="settings-label">${t('settings.pinWindow')}</span>
            <div class="toggle ${settings.pinWindow ? 'active' : ''}" id="setting-pin"></div>
          </div>
          <div class="settings-row">
            <span class="settings-label">${t('settings.hoverAutoHide')}</span>
            <div class="toggle ${settings.autoHideOnLeave ? 'active' : ''}" id="setting-hover-autohide"></div>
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
          <div class="settings-row settings-field-row">
            <span class="settings-label">${t('settings.screenshotsDir')}</span>
            <div class="screenshots-dir-controls">
              <input class="settings-input" id="setting-screenshots-dir" type="text" spellcheck="false"
                     value="${escapeAttr(settings.screenshotsDir || '')}"
                     placeholder="${escapeAttr(t('settings.screenshotsPlaceholder'))}" />
              <button class="btn-secondary" id="btn-pick-screenshots-dir">${t('settings.screenshotsPick')}</button>
            </div>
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
          <div class="shortcut-row">
            <div class="shortcut-info">
              <span class="settings-label">${t('settings.sequenceShortcut')}</span>
              <span class="shortcut-desc">${t('settings.sequenceShortcutDesc')}</span>
            </div>
            <button class="shortcut-recorder ${recordingTarget === 'sequence' ? 'recording' : ''}" id="recorder-sequence">
              ${recordingTarget === 'sequence' ? (recordingKeys || t('settings.recording')) : acceleratorToDisplay(settings.sequenceShortcut)}
            </button>
          </div>
        </div>

        <div class="settings-group">
          <div class="settings-group-title">${t('settings.group.appKeys')}</div>
          ${[
            ['secondarySettingsShortcut', 'settings.secondaryShortcut', 'settings-alt'],
            ['pasteKey', 'settings.pasteKey', 'paste'],
            ['previewKey', 'settings.previewKey', 'preview'],
            ['editKey', 'settings.editKey', 'edit'],
            ['sequenceLocalKey', 'settings.sequenceLocalKey', 'sequence-local'],
            ['closeKey', 'settings.closeKey', 'close'],
          ].map(([field, labelKey, target]) => `
            <div class="shortcut-row">
              <div class="shortcut-info">
                <span class="settings-label">${t(labelKey)}</span>
                <span class="shortcut-desc">${t('settings.keyDesc')}</span>
              </div>
              <button class="shortcut-recorder ${recordingTarget === target ? 'recording' : ''}" id="recorder-${target}">
                ${recordingTarget === target ? (recordingKeys || t('settings.recording')) : keyDisplay(settings[field])}
              </button>
            </div>
          `).join('')}
          ${[
            ['prevKeys', 'settings.prevKeys', 'prev'],
            ['nextKeys', 'settings.nextKeys', 'next'],
            ['slotKeys', 'settings.slotKeys', 'slot'],
          ].map(([field, labelKey, target]) => `
            <div class="settings-row settings-field-row key-list-row">
              <span class="settings-label">${t(labelKey)}</span>
              <div class="key-list-editor" data-key-list="${field}">
                ${keyList(settings[field]).map((key, index) => `
                  <span class="key-chip">
                    <span class="key-chip-label">${escapeHtml(keyDisplay(key))}</span>
                    <button type="button" class="key-chip-remove" data-key-remove="${target}" data-key-index="${index}"
                            title="${escapeAttr(t('settings.keyRemove'))}" aria-label="${escapeAttr(t('settings.keyRemove'))}">×</button>
                  </span>
                `).join('')}
                <button type="button" class="shortcut-recorder key-list-add ${recordingTarget === `${target}-add` ? 'recording' : ''}" id="recorder-${target}-add">
                  ${recordingTarget === `${target}-add` ? (recordingKeys || t('settings.recording')) : `+ ${t('settings.addKey')}`}
                </button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="about-section">
          <div class="settings-group-title">${t('settings.about')}</div>
          <div class="about-info">
            <span class="about-name">ClipMate</span>
            ${appVersion ? `<span class="about-version">v${appVersion}</span>` : ''}
          </div>
          <div class="update-available-inline">
            <button class="btn-check-update ${checkingUpdate ? 'checking' : ''}" id="btn-check-update" ${checkingUpdate ? 'disabled' : ''}>${checkingUpdate ? t('settings.checking') : t('settings.checkUpdate')}</button>
            ${updateInfo?.available
              ? `<span>${t('settings.newAvailable', { v: updateInfo.latest_version })}</span><a href="${updateInfo.download_url}" target="_blank">${t('settings.goDownload')}</a>`
              : updateInfo?.error
                ? `<span class="update-result-text error">${escapeHtml(updateInfo.error)}</span>`
                : updateInfo
                  ? `<span class="update-result-text">${t('settings.upToDate')}</span>`
                  : ''}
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
  const folderNames = [...new Set([...getAllFolders(), editDialog.folder].filter(Boolean))];

  return `
    <div class="modal-overlay edit-overlay" id="edit-overlay">
      <div class="modal-dialog edit-dialog">
        <div class="modal-header">
          <span class="modal-title">${t('edit.title')}</span>
          <button class="modal-close" id="edit-close">${icon('close')}</button>
        </div>
        <div class="modal-body">
          <div class="edit-summary">
            <span class="card-type-badge ${getContentType(item)}">${typeLabel(item)}</span>
            <span class="edit-summary-text">${escapeHtml(getContentPreview(item))}</span>
          </div>

          ${item.content.type === 'text' ? `
          <div class="edit-field">
            <div class="edit-label-row">
              <label class="edit-label" for="edit-content">${t(getContentType(item) === 'link' ? 'edit.url' : 'edit.content')}</label>
              <button type="button" class="edit-copy-btn" id="edit-content-copy" title="${escapeAttr(t('card.copy'))}" aria-label="${escapeAttr(t('card.copy'))}">${icon('clipboard')}</button>
            </div>
            <textarea id="edit-content" class="edit-textarea" placeholder="${escapeAttr(t('edit.notePlaceholder'))}">${escapeHtml(editDialog.content)}</textarea>
          </div>
          ` : ''}
          <div class="edit-field">
            <label class="edit-label" for="edit-note">${t('edit.note')}</label>
            <textarea id="edit-note" class="edit-textarea" placeholder="${escapeAttr(t('edit.notePlaceholder'))}">${escapeHtml(editDialog.note)}</textarea>
          </div>

          <div class="edit-field">
            <label class="edit-label" for="edit-folder">${t('folders.label')}</label>
            <div class="tag-input-row">
              <input id="edit-folder" class="edit-input" type="text" maxlength="80" list="edit-folder-list" placeholder="${escapeAttr(t('folders.placeholder'))}" value="${escapeAttr(editDialog.folder)}" />
              <button class="btn-secondary" id="edit-folder-clear">${t('folders.none')}</button>
            </div>
            <datalist id="edit-folder-list">
              ${folderNames.map(folder => `<option value="${escapeAttr(folder)}"></option>`).join('')}
            </datalist>
            <div class="edit-hint">${t('folders.hint')}</div>
          </div>

          <div class="edit-field">
            <label class="edit-label">${t('edit.tags')}</label>
            <div class="tags-editor" id="tags-editor">
              ${editDialog.tags.length ? editDialog.tags.map((tag, index) => `
                <span class="tag-pill editable">
                  <span class="tag-pill-text">${escapeHtml(tag)}</span>
                  <button class="tag-remove" data-tag-index="${index}" title="${escapeAttr(t('tags.remove'))}">${icon('close')}</button>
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
          <button class="modal-close" id="template-close">${icon('close')}</button>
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
    <div class="modal-overlay preview-overlay${settings.layout === 'right' ? ' preview-right' : ''}" id="preview-overlay">
      <div class="modal-dialog preview-dialog${isImage ? ' image-mode' : ''}"${previewOffset.x || previewOffset.y ? ` style="transform: translate(${previewOffset.x}px, ${previewOffset.y}px)"` : ''}>
        <div class="modal-header">
          <span class="modal-title">${t('preview.title')}</span>
          <span class="card-type-badge ${getContentType(item)}">${typeLabel(item)}</span>
          <button class="modal-close" id="preview-close-header">${icon('close')}</button>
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

function monitorOptionsHtml() {
  const chosen = settings.monitorIndex === null ? 'primary' : String(settings.monitorIndex);
  const options = [`<option value="primary" ${chosen === 'primary' ? 'selected' : ''}>${t('settings.monitorPrimary')}</option>`];
  for (const monitor of monitorList) {
    const label = t('settings.monitorOption', { n: monitor.index + 1, size: `${monitor.width}×${monitor.height}` })
      + (monitor.primary ? ` (${t('settings.monitorCurrent')})` : '');
    options.push(`<option value="${monitor.index}" ${chosen === String(monitor.index) ? 'selected' : ''}>${escapeHtml(label)}</option>`);
  }
  if (chosen !== 'primary' && !monitorList.some(m => String(m.index) === chosen)) {
    options.push(`<option value="${chosen}" selected>${t('settings.monitorOption', { n: chosen, size: '—' })}</option>`);
  }
  return options.join('');
}

async function loadMonitorList() {
  try {
    monitorList = await invoke('list_monitors');
    const select = document.getElementById('setting-monitor');
    if (select) select.innerHTML = monitorOptionsHtml();
  } catch (e) {
    console.error(e);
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
  recordingTarget = null;
  recordingKeys = '';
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
    applyUiScale();
    settingsSnapshot = null;
  }
  recordingTarget = null;
  recordingKeys = '';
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

  // Plain left-button drag on unselected cards sweeps to select; dragging an
  // already marked card uses native drag-out. Taps are resolved on pointerup
  // as well as click so an inactive WebView2 window never drops the first click.
  app.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    suppressCardClickUntil = 0;
    handledTap = null;
    pendingTap = null;
    if (blockedCardDragId !== null) {
      syncCardDraggable(blockedCardDragId);
      blockedCardDragId = null;
    }
    const card = e.target.closest?.('.clip-card');
    if (!card) return;
    const id = Number(card.dataset.id);
    if (Number.isNaN(id)) return;
    if (e.target.closest?.(CARD_INTERACTIVE_SELECTOR)) {
      blockedCardDragId = id;
      card.draggable = false;
      dragSelect = null;
      return;
    }
    const additive = e.ctrlKey || e.metaKey || e.shiftKey;
    if (multiSelected.has(id) && !additive) {
      dragSelect = null;
      pendingTap = {
        id,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        ctrlOrMeta: e.ctrlKey || e.metaKey,
      };
      return;
    }
    const restoreDraggableId = multiSelected.has(id) ? id : null;
    if (restoreDraggableId !== null) card.draggable = false;
    dragSelect = {
      startId: id,
      startX: e.clientX,
      startY: e.clientY,
      pointerId: e.pointerId,
      captured: false,
      base: additive ? new Set(multiSelected) : new Set(),
      additive,
      ctrlOrMeta: e.ctrlKey || e.metaKey,
      moved: false,
      active: false,
      restoreDraggableId,
    };
  });

  window.addEventListener('pointermove', (e) => {
    if (pendingTap && (pendingTap.pointerId === undefined || e.pointerId === pendingTap.pointerId)) {
      const dx = e.clientX - pendingTap.startX;
      const dy = e.clientY - pendingTap.startY;
      if (dx * dx + dy * dy >= CARD_CLICK_MOVE_THRESHOLD_SQ) pendingTap = null;
    }
    if (!dragSelect) return;
    if (dragSelect.pointerId !== undefined && e.pointerId !== dragSelect.pointerId) return;
    if ((e.buttons & 1) === 0) {
      finishDragSelect(e);
      return;
    }
    if (!dragSelect.moved) {
      const dx = e.clientX - dragSelect.startX;
      const dy = e.clientY - dragSelect.startY;
      if (dx * dx + dy * dy < CARD_CLICK_MOVE_THRESHOLD_SQ) return;
      dragSelect.moved = true;
      dragSelect.active = true;
      app.classList.add('drag-selecting');
      try {
        app.setPointerCapture(dragSelect.pointerId);
        dragSelect.captured = true;
      } catch (err) { /* pointer capture is best-effort */ }
    }
    applyDragSelection(e.clientX, e.clientY);
  });

  const handlePointerEnd = (e) => {
    if (blockedCardDragId !== null) {
      syncCardDraggable(blockedCardDragId);
      blockedCardDragId = null;
    }
    if (pendingTap && (e.type !== 'pointerup' && e.type !== 'pointercancel'
        || pendingTap.pointerId === undefined || e.pointerId === pendingTap.pointerId)) {
      const tap = pendingTap;
      pendingTap = null;
      if (e.type === 'pointerup' && e.button === 0 && !isDraggingOut) {
        const dx = e.clientX - tap.startX;
        const dy = e.clientY - tap.startY;
        if (dx * dx + dy * dy < CARD_CLICK_MOVE_THRESHOLD_SQ && isEventOnCard(e, tap.id)) {
          handleCardSelectionTap(tap.id, { ctrlKey: e.ctrlKey || tap.ctrlOrMeta, metaKey: e.metaKey });
          handledTap = { id: tap.id, until: performance.now() + 300 };
        }
      }
      flushPendingHistoryRender();
    }
    finishDragSelect(e);
  };

  window.addEventListener('pointerup', handlePointerEnd);
  window.addEventListener('pointercancel', handlePointerEnd);
  window.addEventListener('blur', handlePointerEnd);

  let draggedOutText = null;

  // Dragging a card out puts its text (or the whole selected sequence) into
  // the OS drag payload so it can be dropped straight into a text field.
  app.addEventListener('dragstart', (e) => {
    const source = e.target.closest?.('.clip-card');
    if (!source || blockedCardDragId !== null || e.target.closest?.(CARD_INTERACTIVE_SELECTOR)) {
      e.preventDefault();
      return;
    }
    if (dragSelect) {
      e.preventDefault();
      return;
    }
    const id = Number(source.dataset.id);
    if (Number.isNaN(id) || !multiSelected.has(id)) {
      e.preventDefault();
      return;
    }
    pendingTap = null;
    const text = sequenceTextForDrag(id);
    if (!text) { e.preventDefault(); return; }
    const dt = e.dataTransfer;
    if (!dt) return;
    isDraggingOut = true;
    draggedOutText = text;
    dt.setData('text/plain', text);
    dt.setData('text/unicode', text);
    dt.effectAllowed = 'copy';
    source.classList.add('drag-source');
    syncKeepOpen();
  });

  app.addEventListener('dragend', (e) => {
    e.target.closest?.('.clip-card')?.classList.remove('drag-source');
    const fallbackText = draggedOutText;
    draggedOutText = null;
    isDraggingOut = false;
    pendingTap = null;
    dragSelect = null;
    if (blockedCardDragId !== null) {
      syncCardDraggable(blockedCardDragId);
      blockedCardDragId = null;
    }
    app.classList.remove('drag-selecting');
    syncKeepOpen();
    flushPendingHistoryRender();
    if (fallbackText && (!e.dataTransfer || e.dataTransfer.dropEffect === 'none')) {
      invoke('paste_at_cursor', { text: fallbackText })
        .then((status) => { if (status === 'copied_only') showToast(t('toast.copiedAdmin')); })
        .catch((err) => console.error(err));
    }
  });

  app.addEventListener('click', (e) => {
    if (performance.now() < suppressCardClickUntil && e.target.closest?.('.clip-card')) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const tag = e.target.closest?.('.tag-pill.clickable');
    if (tag) {
      e.stopPropagation();
      activeTag = decodeURIComponent(tag.dataset.tag);
      render();
      return;
    }

    const folderBadge = e.target.closest?.('.folder-badge.clickable');
    if (folderBadge) {
      e.stopPropagation();
      activeFolder = decodeURIComponent(folderBadge.dataset.folder);
      render();
      return;
    }

    const folderChip = e.target.closest?.('.folder-filter-chip');
    if (folderChip) {
      e.stopPropagation();
      const raw = folderChip.dataset.folderFilter || '';
      activeFolder = raw ? decodeURIComponent(raw) : null;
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
      if (action === 'pin') handlePin(id);
      else if (action === 'delete') handleDelete(id);
      else if (action === 'edit') openEditDialog(id);
      else if (action === 'folder') openEditDialog(id, true);
      else if (action === 'template') openTemplateDialog(id);
      else if (action === 'copy') handleCopy(id);
      else if (action === 'multiselect') toggleMultiSelect(id);
      else if (action === 'preview') openPreview(id);
      return;
    }

    const card = e.target.closest?.('.clip-card');
    if (!card) {
      // A click on the empty part of the list drops both the batch selection
      // and the single-card highlight, so the panel returns to a clean state.
      if (e.target.closest?.('.content-area') && (multiSelected.size > 0 || selectedId !== null)) {
        multiSelected.clear();
        selectedId = null;
        syncKeepOpen();
        render();
      }
      return;
    }
    const id = Number(card.dataset.id);
    if (handledTap && handledTap.id === id && performance.now() < handledTap.until) {
      handledTap = null;
      return;
    }
    handledTap = null;
    handleCardSelectionTap(id, { ctrlKey: e.ctrlKey, metaKey: e.metaKey });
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
    if (e.target.closest?.('.card-action-btn') || e.target.closest?.('.tag-pill.clickable') || e.target.closest?.('.folder-badge.clickable')) return;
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

  document.querySelectorAll('.type-filter-btn').forEach(el => {
    el.addEventListener('click', () => { activeTab = el.dataset.tab; render(); });
  });

  const btnClear = document.getElementById('btn-clear');
  if (btnClear) btnClear.addEventListener('click', handleClear);
  document.getElementById('btn-select-all')?.addEventListener('click', toggleSelectAll);
  document.getElementById('btn-close')?.addEventListener('click', handleHideWindow);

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

  // Folder filters (combined with the active tag filter)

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
  document.getElementById('edit-content-copy')?.addEventListener('click', () => {
    const field = document.getElementById('edit-content');
    if (field) handleCopyText(field.value);
  });

  const folderInput = document.getElementById('edit-folder');
  if (folderInput) {
    folderInput.addEventListener('input', (e) => { editDialog.folder = e.target.value; });
  }
  document.getElementById('edit-folder-clear')?.addEventListener('click', () => {
    if (!editDialog) return;
    editDialog.folder = '';
    if (folderInput) {
      folderInput.value = '';
      folderInput.focus();
    }
  });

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

  // Drag the floating preview by its header. Buttons inside the header keep
  // their normal click behavior, and the modal stays inside the panel.
  const dialog = document.querySelector('.preview-dialog');
  const header = dialog?.querySelector('.modal-header');
  if (dialog && header) {
    header.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button, a, input, textarea, select')) return;
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const originX = previewOffset.x;
      const originY = previewOffset.y;
      dialog.classList.add('dragging');

      const onMove = (ev) => {
        previewOffset = {
          x: originX + ev.clientX - startX,
          y: originY + ev.clientY - startY,
        };
        dialog.style.transform = `translate(${previewOffset.x}px, ${previewOffset.y}px)`;
      };
      const onEnd = () => {
        dialog.classList.remove('dragging');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onEnd);
        window.removeEventListener('pointercancel', onEnd);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onEnd);
      window.addEventListener('pointercancel', onEnd);
    });
  }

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
      showToast(t('toast.copied'));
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
  document.getElementById('btn-check-update')?.addEventListener('click', () => handleCheckUpdate(true));

  document.getElementById('setting-layout')?.addEventListener('change', (e) => { settings.layout = e.target.value; });
  document.getElementById('setting-monitor')?.addEventListener('change', (e) => {
    settings.monitorIndex = e.target.value === 'primary' ? null : parseInt(e.target.value, 10);
  });
  document.getElementById('setting-theme')?.addEventListener('change', (e) => { settings.theme = e.target.value; });
  document.getElementById('setting-maxitems')?.addEventListener('change', (e) => { settings.maxItems = parseInt(e.target.value); });
  document.getElementById('setting-maxstorage')?.addEventListener('change', (e) => { settings.maxStorageMb = parseInt(e.target.value); });
  document.getElementById('setting-screenshots-dir')?.addEventListener('input', (e) => {
    settings.screenshotsDir = e.target.value.trim() || null;
  });
  document.getElementById('btn-pick-screenshots-dir')?.addEventListener('click', async () => {
    try {
      const picked = await invoke('pick_screenshots_folder');
      if (picked) {
        settings.screenshotsDir = picked;
        render();
      }
    } catch (e) {
      console.error(e);
      settingsError = t('toast.saveFailed');
      render();
    }
  });

  document.getElementById('setting-language')?.addEventListener('change', (e) => {
    settings.language = e.target.value === 'en' ? 'en' : 'ru';
    applyLanguage();
    render();
  });

  document.getElementById('setting-ui-scale')?.addEventListener('change', (e) => {
    settings.uiScale = Number(e.target.value) || 1;
    applyUiScale();
  });

  document.getElementById('setting-autostart')?.addEventListener('click', (e) => {
    settings.autoStart = !settings.autoStart;
    e.currentTarget.classList.toggle('active');
    invoke('set_autostart', { enable: settings.autoStart }).catch(err => console.error('autostart error:', err));
  });

  document.getElementById('setting-pin')?.addEventListener('click', (e) => {
    settings.pinWindow = !settings.pinWindow;
    e.currentTarget.classList.toggle('active');
  });

  document.getElementById('setting-hover-autohide')?.addEventListener('click', (e) => {
    settings.autoHideOnLeave = !settings.autoHideOnLeave;
    e.currentTarget.classList.toggle('active');
  });

  document.getElementById('setting-capture')?.addEventListener('click', (e) => {
    settings.captureEnabled = !settings.captureEnabled;
    e.currentTarget.classList.toggle('active');
  });

  document.getElementById('recorder-toggle')?.addEventListener('click', () => startRecording('toggle'));
  document.getElementById('recorder-settings')?.addEventListener('click', () => startRecording('settings'));
  document.getElementById('recorder-sequence')?.addEventListener('click', () => startRecording('sequence'));
  for (const target of ['settings-alt', 'paste', 'preview', 'edit', 'sequence-local', 'close', 'prev-add', 'next-add', 'slot-add']) {
    document.getElementById(`recorder-${target}`)?.addEventListener('click', () => startRecording(target));
  }
  const listFields = { prev: 'prevKeys', next: 'nextKeys', slot: 'slotKeys' };
  document.querySelectorAll('.key-chip-remove').forEach(button => {
    button.addEventListener('click', () => {
      const field = listFields[button.dataset.keyRemove];
      if (!field) return;
      const keys = keyList(settings[field]);
      keys.splice(Number(button.dataset.keyIndex), 1);
      settings[field] = keys.join(',');
      render();
    });
  });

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
        const recorderFields = {
          toggle: 'toggleShortcut',
          settings: 'settingsShortcut',
          sequence: 'sequenceShortcut',
          'settings-alt': 'secondarySettingsShortcut',
          paste: 'pasteKey',
          preview: 'previewKey',
          edit: 'editKey',
          'sequence-local': 'sequenceLocalKey',
          close: 'closeKey',
        };
        const listRecorderFields = {
          'prev-add': 'prevKeys',
          'next-add': 'nextKeys',
          'slot-add': 'slotKeys',
        };
        const listField = listRecorderFields[recordingTarget];
        if (listField) {
          const keys = keyList(settings[listField]);
          if (!keys.some(key => key.toLowerCase() === acc.toLowerCase())) keys.push(acc);
          settings[listField] = keys.slice(-(listField === 'slotKeys' ? 9 : 4)).join(',');
        } else {
          const field = recorderFields[recordingTarget];
          if (field) settings[field] = acc;
        }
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
    const target = e.target;
    const tagName = target?.tagName;
    const isTyping = tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT' || target?.isContentEditable;
    const noModifiers = !e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey;
    // Escape is always reserved for dialogs; a custom close key only works on
    // the main panel and never fires while the operator is typing.
    const customClose = !isTyping && keyMatches(e, settings.closeKey);

    // Модальные окна перехватывают ESC
    if (previewState) {
      // Пробел открывает превью, он же его и закрывает. Не перехватываем его
      // у сфокусированной кнопки — иначе Space не активирует её.
      const focusedButton = !!document.activeElement?.closest?.('button, a');
      if (noModifiers && keyMatches(e, settings.previewKey) && !e.repeat && !focusedButton) {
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

    if (e.key === 'Escape' || customClose) {
      e.preventDefault();
      // First Esc (or the custom close key) drops the whole batch selection;
      // a second one closes the panel. Dialogs above keep their own Esc handling.
      if (clearMultiSelection()) return;
      handleHideWindow();
      return;
    }

    if (recordingTarget) return;
    if (isTyping) return;

    // Both in-app settings shortcuts are user-configurable.
    if (settings.secondarySettingsShortcut && matchesAccelerator(e, settings.secondarySettingsShortcut)) {
      e.preventDefault();
      openSettings();
      return;
    }
    if (settings.settingsShortcut && matchesAccelerator(e, settings.settingsShortcut)) {
      e.preventDefault();
      openSettings();
      return;
    }

    // Pinned slots use the configurable key list in order.
    if (noModifiers) {
      const eventKey = acceleratorKeyFromEvent(e);
      const slotIndex = keyList(settings.slotKeys)
        .findIndex(key => key.toLowerCase() === (eventKey || '').toLowerCase());
      if (slotIndex >= 0) {
        const item = pinnedItems()[slotIndex];
        if (item) {
          e.preventDefault();
          selectedId = item.id;
          handlePaste(item.id);
          return;
        }
      }
    }

    const items = getDisplayItems();
    if (items.length === 0) return;
    // A clip selected in another tab/filter must not be pasted or edited here.
    const visibleSelectedId = items.some(i => i.id === selectedId) ? selectedId : null;

    const isPrev = noModifiers && keyMatches(e, settings.prevKeys);
    const isNext = noModifiers && keyMatches(e, settings.nextKeys);
    const isInteractive = !!target?.closest?.('button, a, [role="button"]');

    const selectByOffset = (offset) => {
      e.preventDefault();
      if (isInteractive) focusMainView();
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

    // Preview opens for the clip under the cursor, else for the selected one.
    if (noModifiers && keyMatches(e, settings.previewKey) && !isInteractive && !e.repeat) {
      const hovered = items.some(i => i.id === hoveredCardId) ? hoveredCardId : null;
      const targetId = hovered ?? visibleSelectedId;
      if (!targetId) return;
      e.preventDefault();
      selectedId = targetId;
      document.querySelectorAll('.clip-card').forEach(c => c.classList.toggle('selected', Number(c.dataset.id) === targetId));
      openPreview(targetId);
      return;
    }

    // The marked sequence pastes in history order, even across tabs/filters.
    if (noModifiers && keyMatches(e, settings.sequenceLocalKey) && !isInteractive && !e.repeat) {
      e.preventDefault();
      pasteSelectedSequence();
      return;
    }

    // Edit tags and note for the selected item.
    if (noModifiers && keyMatches(e, settings.editKey) && visibleSelectedId && !isInteractive) {
      e.preventDefault();
      openEditDialog(visibleSelectedId);
      return;
    }

    if (noModifiers && keyMatches(e, settings.pasteKey) && visibleSelectedId && !isInteractive) {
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

// ─── Отдельное окно просмотра ──────────────────────────────────
// Runs only when the page is loaded into the "preview" Tauri window. It shows
// one clip as a compact draggable card with no backdrop, so the operator can
// keep it on screen while typing in another application.

let standaloneItemId = null;
let standaloneImageSrc = null;
let standaloneStatusTimer = null;
let standaloneLoading = true;
let standaloneEditing = false;
let standalonePendingId = null;
let standalonePendingEdit = Boolean(window.__PREVIEW_EDIT__);
let standaloneFocusFolder = Boolean(window.__PREVIEW_EDIT_FOLDER__);
let standaloneDraft = { content: '', note: '', tags: '', folder: '' };

function standalonePreviewItem() {
  return history.find(item => item.id === standaloneItemId) || null;
}

function setStandaloneStatus(text) {
  const el = document.getElementById('sp-status');
  if (!el) return;
  el.textContent = text || '';
  if (standaloneStatusTimer) clearTimeout(standaloneStatusTimer);
  standaloneStatusTimer = setTimeout(() => {
    el.textContent = '';
  }, 1600);
}

function standaloneEmptyCard(message) {
  return `
    <div class="standalone-preview">
      <div class="standalone-preview-header" id="sp-header">
        <span class="sp-title">${t('preview.title')}</span>
        <button class="sp-icon-btn" id="sp-close" title="${escapeAttr(t('preview.close'))}" aria-label="${escapeAttr(t('preview.close'))}">${icon('close')}</button>
      </div>
      <div class="standalone-preview-body">
        <div class="sp-empty">${escapeHtml(message)}</div>
      </div>
    </div>
  `;
}

function renderStandalonePreview() {
  try {
    renderStandalonePreviewCore();
  } catch (e) {
    console.error('Preview render failed:', e);
    const root = document.getElementById('app');
    if (root) {
      root.innerHTML = standaloneEmptyCard(t('preview.loadFailed'));
      bindStandalonePreviewEvents();
    }
  }
}

function imageZoomControls() {
  return `
    <div class="sp-zoom-controls">
      <button type="button" class="sp-zoom-btn" data-zoom="out" title="${escapeAttr(t('preview.zoomOut'))}" aria-label="${escapeAttr(t('preview.zoomOut'))}">−</button>
      <button type="button" class="sp-zoom-btn sp-zoom-level" data-zoom="reset" data-zoom-level title="${escapeAttr(t('preview.zoomReset'))}" aria-label="${escapeAttr(t('preview.zoomReset'))}">100%</button>
      <button type="button" class="sp-zoom-btn" data-zoom="in" title="${escapeAttr(t('preview.zoomIn'))}" aria-label="${escapeAttr(t('preview.zoomIn'))}">+</button>
    </div>
  `;
}

function renderStandalonePreviewCore() {
  const root = document.getElementById('app');
  if (!root) return;

  if (standaloneLoading) {
    root.innerHTML = standaloneEmptyCard(t('preview.loading'));
    bindStandalonePreviewEvents();
    return;
  }

  const item = standalonePreviewItem();
  if (!item) {
    // Never leave an empty grey card: show why there is nothing to display.
    root.innerHTML = standaloneEmptyCard(t('preview.loadFailed'));
    bindStandalonePreviewEvents();
    return;
  }

  const isImage = item.content.type === 'image';
  const text = getContentText(item);
  const note = itemNote(item);
  const tags = itemTags(item);

  const header = `
    <div class="standalone-preview-header" id="sp-header">
      <span class="card-type-badge ${getContentType(item)}">${typeLabel(item)}</span>
      <span class="sp-title">${t('preview.title')}</span>
      ${standaloneEditing ? '' : `<button class="sp-icon-btn" id="sp-edit" title="${escapeAttr(t('preview.edit'))}" aria-label="${escapeAttr(t('preview.edit'))}">${icon('pencil')}</button>`}
      <button class="sp-icon-btn" id="sp-close" title="${escapeAttr(t('preview.close'))}" aria-label="${escapeAttr(t('preview.close'))}">${icon('close')}</button>
    </div>
  `;

  if (standaloneEditing) {
    const draft = standaloneDraft;
    const folders = getAllFolders();
    if (draft.folder && !folders.includes(draft.folder)) folders.unshift(draft.folder);
    root.innerHTML = `
      <div class="standalone-preview">
        ${header}
        <div class="standalone-preview-body sp-edit-body">
          ${isImage ? `
            <div class="sp-image-wrap sp-edit-image-wrap">
              <div class="sp-image-loading" id="sp-image-loading">${t('preview.loading')}</div>
              <img class="sp-image" id="sp-image" draggable="false" alt="${escapeAttr(t('preview.imageAlt'))}" ${standaloneImageSrc ? `src="${escapeAttr(standaloneImageSrc)}"` : ''} style="${standaloneImageSrc ? '' : 'display:none'}" />
              ${imageZoomControls()}
            </div>
          ` : `
            <label class="sp-field">
              <span class="sp-field-label">${t('preview.text')}</span>
              <textarea class="sp-input sp-textarea" id="sp-edit-content" spellcheck="false">${escapeHtml(draft.content)}</textarea>
            </label>
          `}
          <label class="sp-field">
            <span class="sp-field-label">${t('preview.note')}</span>
            <textarea class="sp-input sp-textarea sp-note-input" id="sp-edit-note" spellcheck="false">${escapeHtml(draft.note)}</textarea>
          </label>
          <label class="sp-field">
            <span class="sp-field-label">${t('preview.tags')}</span>
            <input class="sp-input" id="sp-edit-tags" type="text" spellcheck="false" value="${escapeAttr(draft.tags)}" placeholder="${escapeAttr(t('preview.tagsHint'))}" />
          </label>
          <label class="sp-field">
            <span class="sp-field-label">${t('preview.folder')}</span>
            <select class="sp-input sp-select" id="sp-edit-folder-select">
              <option value="">${t('folders.none')}</option>
              ${folders.map(folder => `<option value="${escapeAttr(folder)}" ${folder === draft.folder ? 'selected' : ''}>${escapeHtml(folder)}</option>`).join('')}
              <option value="__new__">${t('preview.newFolder')}</option>
            </select>
          </label>
          <label class="sp-field" id="sp-new-folder-field" style="display:none">
            <span class="sp-field-label">${t('preview.newFolder')}</span>
            <input class="sp-input" id="sp-edit-folder" type="text" spellcheck="false" placeholder="${escapeAttr(t('folders.placeholder'))}" />
          </label>
        </div>
        <div class="standalone-preview-footer">
          <span class="sp-status" id="sp-status"></span>
          <button class="sp-action" id="sp-cancel-edit">${t('settings.cancel')}</button>
          <button class="sp-action sp-action-primary" id="sp-save-edit">${t('settings.save')}</button>
        </div>
      </div>
    `;
    bindStandalonePreviewEvents(item, isImage);
    if (isImage && !standaloneImageSrc) loadStandaloneImage(item.id);
    (document.getElementById('sp-edit-content') || document.getElementById('sp-edit-note'))?.focus();
    return;
  }

  root.innerHTML = `
    <div class="standalone-preview">
      ${header}
      <div class="standalone-preview-body">
        ${isImage ? `
          <div class="sp-image-wrap" id="sp-image-wrap">
            <div class="sp-image-loading" id="sp-image-loading">${t('preview.loading')}</div>
            <img class="sp-image" id="sp-image" draggable="false" alt="${escapeAttr(t('preview.imageAlt'))}" ${standaloneImageSrc ? `src="${escapeAttr(standaloneImageSrc)}"` : ''} style="${standaloneImageSrc ? '' : 'display:none'}" />
            ${imageZoomControls()}
          </div>
        ` : `
          <div class="sp-text">${escapeHtml(text)}</div>
          <div class="sp-chars">${charsLabel(text.length)}</div>
        `}

        ${note ? `
          <div class="sp-section">
            <div class="sp-section-title">${t('preview.note')}</div>
            <div class="sp-note">${escapeHtml(note)}</div>
          </div>
        ` : ''}

        ${tags.length ? `
          <div class="sp-section">
            <div class="sp-section-title">${t('preview.tags')}</div>
            <div class="sp-tags">
              ${tags.map(tag => `<span class="tag-pill">${escapeHtml(tag)}</span>`).join('')}
            </div>
          </div>
        ` : ''}
      </div>
      <div class="standalone-preview-footer">
        <span class="sp-status" id="sp-status"></span>
        <button class="sp-action" id="sp-copy">${icon('copy')}<span>${t('preview.copy')}</span></button>
        <button class="sp-action sp-action-primary" id="sp-paste">${icon('clipboard')}<span>${t('preview.paste')}</span></button>
      </div>
    </div>
  `;

  bindStandalonePreviewEvents(item, isImage);
  if (isImage && !standaloneImageSrc) loadStandaloneImage(item.id);
}

function startStandaloneEdit(item) {
  standaloneEditing = true;
  standaloneDraft = {
    content: item.content.type === 'text' ? (item.content.content || '') : '',
    note: itemNote(item),
    tags: itemTags(item).join(', '),
    folder: itemFolder(item),
  };
  renderStandalonePreview();
  if (standaloneFocusFolder) {
    standaloneFocusFolder = false;
    requestAnimationFrame(() => {
      const select = document.getElementById('sp-edit-folder-select');
      if (select) select.focus();
    });
  }
}

function cancelStandaloneEdit() {
  standaloneEditing = false;
  renderStandalonePreview();
}

async function saveStandaloneEdit(item) {
  const contentInput = document.getElementById('sp-edit-content');
  const noteInput = document.getElementById('sp-edit-note');
  const tagsInput = document.getElementById('sp-edit-tags');
  const folderSelect = document.getElementById('sp-edit-folder-select');
  const folderInput = document.getElementById('sp-edit-folder');
  if (!contentInput && item.content.type !== 'image') return;

  const tags = (tagsInput?.value || '')
    .split(',')
    .map(tag => tag.trim())
    .filter(Boolean);
  const folder = folderSelect?.value === '__new__'
    ? (folderInput?.value || '')
    : (folderSelect?.value ?? folderInput?.value ?? '');
  const args = {
    itemId: item.id,
    tags,
    note: noteInput?.value ?? '',
    folder,
  };
  if (item.content.type !== 'image') {
    args.content = contentInput?.value ?? '';
  }

  try {
    const updated = await invoke('update_item', args);
    history = normalizeHistory(updated);
    standaloneEditing = false;
    standaloneImageSrc = null;
    renderStandalonePreview();
    setStandaloneStatus(t('preview.saved'));
  } catch (e) {
    console.error(e);
    setStandaloneStatus(t('preview.saveFailed'));
  }
}

function bindStandalonePreviewEvents(item = null, isImage = false) {
  document.getElementById('sp-close')?.addEventListener('click', () => {
    invoke('close_preview_window').catch((e) => console.error(e));
  });

  const header = document.getElementById('sp-header');
  if (header) {
    header.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button, a, input, textarea, select')) return;
      e.preventDefault();
      invoke('start_preview_drag').catch((err) => console.error(err));
    });
  }

  document.getElementById('sp-edit')?.addEventListener('click', () => {
    if (item) startStandaloneEdit(item);
  });

  document.getElementById('sp-cancel-edit')?.addEventListener('click', cancelStandaloneEdit);
  document.getElementById('sp-save-edit')?.addEventListener('click', () => {
    if (item) saveStandaloneEdit(item);
  });

  const folderSelect = document.getElementById('sp-edit-folder-select');
  folderSelect?.addEventListener('change', () => {
    const field = document.getElementById('sp-new-folder-field');
    const input = document.getElementById('sp-edit-folder');
    const isNew = folderSelect.value === '__new__';
    if (field) field.style.display = isNew ? 'flex' : 'none';
    if (isNew) input?.focus();
  });

  document.getElementById('sp-copy')?.addEventListener('click', async () => {
    if (!item) return;
    try {
      await invoke('copy_item', { itemId: item.id });
      setStandaloneStatus(t('toast.copied'));
    } catch (e) {
      console.error(e);
      setStandaloneStatus(t('toast.copyFailed'));
    }
  });

  document.getElementById('sp-paste')?.addEventListener('click', async () => {
    if (!item) return;
    try {
      await invoke('paste_item', { itemId: item.id });
    } catch (e) {
      console.error(e);
      setStandaloneStatus(t('toast.copyFailed'));
    }
  });

  setupStandaloneImageZoom();
}

function setupStandaloneImageZoom() {
  const wrap = document.querySelector('.sp-image-wrap');
  const img = wrap?.querySelector('.sp-image');
  if (!wrap || !img) return;

  let scale = 1;
  let tx = 0;
  let ty = 0;
  let drag = null;
  const level = wrap.querySelector('[data-zoom-level]');
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const apply = () => {
    img.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    wrap.classList.toggle('zoomed', scale > 1.001);
    if (level) level.textContent = `${Math.round(scale * 100)}%`;
  };

  const clampPan = () => {
    const width = img.clientWidth || img.naturalWidth || 1;
    const height = img.clientHeight || img.naturalHeight || 1;
    const maxX = Math.max(0, (width * scale - wrap.clientWidth) / 2);
    const maxY = Math.max(0, (height * scale - wrap.clientHeight) / 2);
    tx = clamp(tx, -maxX, maxX);
    ty = clamp(ty, -maxY, maxY);
  };

  const setScale = (next, clientX = null, clientY = null) => {
    next = clamp(next, 1, 6);
    if (Math.abs(next - scale) < 0.001) return;
    if (clientX !== null && clientY !== null && scale > 0) {
      const rect = wrap.getBoundingClientRect();
      const localX = clientX - rect.left - rect.width / 2;
      const localY = clientY - rect.top - rect.height / 2;
      const pointX = (localX - tx) / scale;
      const pointY = (localY - ty) / scale;
      tx = localX - pointX * next;
      ty = localY - pointY * next;
    }
    scale = next;
    if (scale <= 1.001) {
      scale = 1;
      tx = 0;
      ty = 0;
    }
    clampPan();
    apply();
  };

  wrap.addEventListener('wheel', (e) => {
    e.preventDefault();
    setScale(scale * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX, e.clientY);
  }, { passive: false });

  wrap.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || scale <= 1 || e.target.closest('.sp-zoom-controls')) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: tx, oy: ty };
    wrap.classList.add('panning');
    wrap.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });

  wrap.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    tx = drag.ox + e.clientX - drag.x;
    ty = drag.oy + e.clientY - drag.y;
    clampPan();
    apply();
  });

  const endPan = (e) => {
    if (!drag) return;
    drag = null;
    wrap.classList.remove('panning');
    try { wrap.releasePointerCapture(e.pointerId); } catch (_) {}
  };
  wrap.addEventListener('pointerup', endPan);
  wrap.addEventListener('pointercancel', endPan);

  wrap.addEventListener('dblclick', (e) => {
    if (e.target.closest('.sp-zoom-controls')) return;
    e.preventDefault();
    setScale(1);
  });

  wrap.querySelector('[data-zoom="in"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    setScale(scale * 1.25);
  });
  wrap.querySelector('[data-zoom="out"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    setScale(scale / 1.25);
  });
  wrap.querySelector('[data-zoom="reset"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    setScale(1);
  });

  img.addEventListener('load', () => {
    clampPan();
    apply();
  });
  apply();
}

async function loadStandaloneImage(id) {
  try {
    const src = await invoke('get_image_data_url', { itemId: id });
    if (standaloneItemId !== id) return;
    standaloneImageSrc = src;
    const img = document.getElementById('sp-image');
    const loading = document.getElementById('sp-image-loading');
    if (img) {
      img.src = src;
      img.style.display = 'block';
    }
    if (loading) loading.style.display = 'none';
  } catch (e) {
    console.error(e);
    const loading = document.getElementById('sp-image-loading');
    if (loading) loading.textContent = t('preview.loadFailed');
  }
}

function applyStandaloneTarget(nextId) {
  const next = Number(nextId);
  if (!Number.isFinite(next) || next <= 0) return;
  if (next === standaloneItemId) return;
  standaloneItemId = next;
  standaloneImageSrc = null;
  standaloneEditing = false;
  renderStandalonePreview();
}

async function initStandalonePreview() {
  // Listen before the first await: the Rust side re-emits the id right after
  // the page loads, and that event can arrive while history is still loading.
  listen('preview-target', (event) => {
    const next = Number(event.payload);
    if (!Number.isFinite(next) || next <= 0) return;
    if (standaloneLoading) {
      standalonePendingId = next;
      return;
    }
    applyStandaloneTarget(next);
  });

  listen('preview-edit', (event) => {
    standaloneFocusFolder = Boolean(event.payload);
    if (standaloneLoading) {
      standalonePendingEdit = true;
      return;
    }
    const item = standalonePreviewItem();
    if (item) startStandaloneEdit(item);
  });

  const queryId = new URLSearchParams(window.location.search).get('id');
  const initialId = Number(window.__PREVIEW_ID__ ?? queryId);
  standaloneItemId = Number.isFinite(initialId) && initialId > 0 ? initialId : null;
  renderStandalonePreview();

  try {
    const [h, s] = await Promise.all([invoke('get_history'), invoke('get_settings')]);
    history = normalizeHistory(h);
    settings = normalizeSettings(s);
    appVersion = settings.version || '';
    applyLanguage();
    document.documentElement.setAttribute('data-theme', settings.theme || 'dark');
  } catch (e) {
    console.error('Preview init failed:', e);
    applyLanguage();
  }

  standaloneLoading = false;
  if (standalonePendingId) {
    standaloneItemId = standalonePendingId;
    standalonePendingId = null;
  }
  renderStandalonePreview();

  if (standalonePendingEdit) {
    standalonePendingEdit = false;
    const item = standalonePreviewItem();
    if (item) startStandaloneEdit(item);
  }

  listen('history-updated', async () => {
    if (standaloneEditing) return; // Do not wipe the fields while editing.
    try {
      history = normalizeHistory(await invoke('get_history'));
      if (standaloneItemId && standalonePreviewItem()) {
        // Keep the loaded full image; only rebuild visible metadata.
        renderStandalonePreview();
      } else {
        renderStandalonePreview();
      }
    } catch (e) {
      console.error(e);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    if (standaloneEditing) {
      cancelStandaloneEdit();
      return;
    }
    invoke('close_preview_window').catch((err) => console.error(err));
  });
}

// ─── Старт ─────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  if (IS_PREVIEW_WINDOW) {
    initStandalonePreview();
    return;
  }
  init();
  setupKeyboardNav();
});
