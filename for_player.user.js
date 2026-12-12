// ==UserScript==
// @name         777Ninja Player Pack (Battle Skip + Janken + Speed)
// @namespace    https://777ninja.net/
// @version      5.3.2
// @description  All-in-one player pack: free battle skip (+ auto-skip), Blue & Purple Soul Janken helper (stats, auto-play, instant hands, instant opponent search), a Blue/Purple tavern switch with saved state and game speed-up (Speedhack: timers, animations, cache). Shared menu with EN/RU.
// @match        https://777ninja.net/*
// @match        http://777ninja.net/*
// @match        https://*.777ninja.net/*
// @match        http://*.777ninja.net/*
// @run-at       document-start
// @compatible   chrome
// @compatible   firefox
// @compatible   edge
// @compatible   opera
// @grant        unsafeWindow
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @grant        GM_addValueChangeListener
// @grant        GM_addElement
// @downloadURL  https://raw.githubusercontent.com/ernestostayle3-lab/777ninja-player/main/for_player.user.js
// @updateURL    https://raw.githubusercontent.com/ernestostayle3-lab/777ninja-player/main/for_player.user.js
// ==/UserScript==

const __S777 = (() => {
    'use strict';

    const VERSION = '5.3.2';
    // Совместимые ключи хранения: флаги модулей и настройки хаба.
    const STORE_KEY = 's777_features_v2';
    const PREFS_KEY = 's777_hub_prefs_v1';
    const HUB_ID = 's777-hub';
    const CORNERS = ['br', 'bl', 'tr', 'tl'];
    const LANGS = ['en', 'ru'];
    const DEFAULT_LANG = 'en';
    const SPEED_KEY = 'ninja777_speed_v1';

    const win = (() => {
        const w = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
        try { return w?.wrappedJSObject || w; } catch { return w; }
    })();

    const isTop = (() => {
        try { return win.top === win; } catch { return false; }
    })();

    // ------------------------------------------------------------------ i18n
    // EN — язык первого запуска. Переключение EN/RU полностью runtime.
    const i18n = {
        en: {
            app: {
                name: '777Ninja',
                open: 'Open 777Ninja (Alt+H)',
                close: 'Close 777Ninja',
                title: '777Ninja player menu',
            },
            tabs: {
                battle: 'Battle',
                speed: 'Speed',
                janken: 'Tavern',
            },
            header: {
                lang: 'Interface language',
                settings: 'Settings',
                settingsTitle: 'Open settings',
                theme: 'Switch theme',
                closeTitle: 'Close menu',
            },
            banner: {
                text: 'Changes take effect after a page reload',
                reload: 'Reload',
                discard: 'Undo',
                pending: '{n} pending',
            },
            common: {
                on: 'On',
                off: 'Off',
                loading: 'Loading…',
                reload: 'Reload',
                enable: 'Turn on',
                version: 'Version {v}',
            },
            empty: {
                offTitle: '{name} is off',
                offText: 'Turn the module on to use this tab. The change applies after a page reload.',
                reloadTitle: 'Reload needed',
                reloadText: 'The module was switched on after the page loaded. Reload the page to start it.',
            },
            settings: {
                title: 'Settings',
                window: 'Window',
                windowHint: 'Move the window by its header. The size is adjusted manually: drag any edge or corner — there are no fixed presets. The mini icon can be dragged too. Position, size, the mini icon and the active tab are saved automatically.',
                resetWindow: 'Reset position & size',
                modules: 'Modules',
                modulesHint: 'Turn modules on or off. Changes apply after a page reload.',
                keys: 'Hotkeys',
                keyH: 'Alt+H — open / close menu',
                keyM: 'Alt+M — open the Speed tab',
                keyR: 'Alt+R — reset game textures',
                keyEsc: 'Esc — close the menu',
                reset: 'Restore defaults',
                resetHint: 'Return all modules to their safe defaults.',
                about: 'EN / RU switches instantly. Position, size, language and the active tab are saved automatically.',
            },
            menu: {
                open: '⚙ 777Ninja — open menu (Alt+H)',
                reload: '🔄 Reload page',
                reset: '↺ Restore defaults',
            },
            aria: {
                menu: '777Ninja menu',
                tabs: '777Ninja sections',
                moduleState: '{name}: {state}',
                speedNow: 'Current speed: {value}',
                resize: 'Drag to resize the menu',
            },
        },
        ru: {
            app: {
                name: '777Ninja',
                open: 'Открыть 777Ninja (Alt+H)',
                close: 'Закрыть 777Ninja',
                title: 'Меню игрока 777Ninja',
            },
            tabs: {
                battle: 'Бой',
                speed: 'Скорость',
                janken: 'Таверна',
            },
            header: {
                lang: 'Язык интерфейса',
                settings: 'Настройки',
                settingsTitle: 'Открыть настройки',
                theme: '\u0421\u043c\u0435\u043d\u0438\u0442\u044c \u0442\u0435\u043c\u0443',
                closeTitle: 'Закрыть меню',
            },
            banner: {
                text: 'Изменения вступят в силу после перезагрузки',
                reload: 'Перезагрузить',
                discard: 'Отменить',
                pending: 'Изменений: {n}',
            },
            common: {
                on: 'Вкл',
                off: 'Выкл',
                loading: 'Загрузка…',
                reload: 'Перезагрузить',
                enable: 'Включить',
                version: 'Версия {v}',
            },
            empty: {
                offTitle: '{name} выключен',
                offText: 'Включите модуль, чтобы пользоваться вкладкой. Изменение применится после перезагрузки страницы.',
                reloadTitle: 'Нужна перезагрузка',
                reloadText: 'Модуль был включён после загрузки страницы. Перезагрузите страницу, чтобы он запустился.',
            },
            settings: {
                title: 'Настройки',
                window: 'Окно',
                windowHint: 'Переносите окно за шапку. Размер настраивается вручную — потяните за любую сторону или угол, фиксированных пресетов нет. Мини-иконку тоже можно перетаскивать. Положение, размер, мини-иконка и активная вкладка сохраняются автоматически.',
                resetWindow: 'Сбросить положение и размер',
                modules: 'Модули',
                modulesHint: 'Включайте и выключайте модули. Изменения применяются после перезагрузки.',
                keys: 'Горячие клавиши',
                keyH: 'Alt+H — открыть / закрыть меню',
                keyM: 'Alt+M — открыть вкладку «Скорость»',
                keyR: 'Alt+R — сбросить текстуры игры',
                keyEsc: 'Esc — закрыть меню',
                reset: 'Вернуть по умолчанию',
                resetHint: 'Вернуть всем модулям безопасные настройки.',
                about: 'EN / RU переключается мгновенно. Положение, размер, язык и активная вкладка сохраняются автоматически.',
            },
            menu: {
                open: '⚙ 777Ninja — открыть меню (Alt+H)',
                reload: '🔄 Перезагрузить страницу',
                reset: '↺ Вернуть по умолчанию',
            },
            aria: {
                menu: 'Меню 777Ninja',
                tabs: 'Разделы 777Ninja',
                moduleState: '{name}: {state}',
                speedNow: 'Текущая скорость: {value}',
                resize: 'Потяните, чтобы изменить размер меню',
            },
        },
    };

    function tr(path, vars) {
        const lang = (prefs && prefs.lang) || DEFAULT_LANG;
        let cur = i18n[lang] || i18n[DEFAULT_LANG];
        let fallback = i18n[DEFAULT_LANG];
        for (const part of String(path).split('.')) {
            cur = cur && cur[part];
            fallback = fallback && fallback[part];
        }
        let out = cur == null ? (fallback == null ? String(path) : fallback) : cur;
        if (typeof out !== 'string') out = String(out);
        if (vars) {
            for (const key of Object.keys(vars)) out = out.split('{' + key + '}').join(String(vars[key]));
        }
        return out;
    }

    // ------------------------------------------------------------------ модули
    const MODULES = [
        {
            id: 'battleskip', flag: 'battleSkip', defaultOn: true, priority: 1,
            icon: '⏭', tabKey: 'battle',
            text: {
                en: {
                    label: 'Battle Skip', short: 'Battle',
                    desc: 'Free battle skip and auto-skip without VIP or skip cards.',
                },
                ru: {
                    label: 'Скип боя', short: 'Бой',
                    desc: 'Бесплатный пропуск боя и авто-скип без VIP и карточек.',
                },
            },
        },
        {
            id: 'speed', flag: 'speedhack', defaultOn: true, priority: 2,
            icon: '⚡', tabKey: 'speed',
            text: {
                en: {
                    label: 'Game Speed', short: 'Speed',
                    desc: 'Timers, animations, media speed and cache clean-up.',
                },
                ru: {
                    label: 'Скорость игры', short: 'Скорость',
                    desc: 'Таймеры, анимации, скорость медиа и очистка кэша.',
                },
            },
        },
        {
            id: 'janken', flag: 'janken', defaultOn: true, priority: 3,
            icon: '🎴', tabKey: 'janken',
            text: {
                en: {
                    label: 'Tavern', short: 'Tavern',
                    desc: 'Stats, instant animations and auto-play in the Blue and Purple Soul taverns. Instant opponent search.',
                },
                ru: {
                    label: 'Таверна', short: 'Таверна',
                    desc: 'Статистика, мгновенные анимации и авто-игра в тавернах Blue Soul и Purple Soul. Мгновенный поиск оппонентов.',
                },
            },
        },
    ];

    const MODULES_BY_ID = Object.create(null);
    const defaults = Object.create(null);
    for (const m of MODULES) {
        MODULES_BY_ID[m.id] = m;
        defaults[m.flag] = !!m.defaultOn;
    }
    const items = [];
    const modulesSnapshot = [];

    function modText(m, lang) {
        if (!m) return { label: '', short: '', desc: '' };
        return (m.text && (m.text[lang] || m.text[DEFAULT_LANG])) || { label: m.id, short: m.id, desc: '' };
    }

    function langName(lang) {
        return lang === 'ru' ? 'Русский' : 'English';
    }

    function refreshModuleSnapshots() {
        items.length = 0;
        modulesSnapshot.length = 0;
        for (const m of MODULES) {
            const tx = modText(m, prefs.lang);
            items.push({ key: m.flag, label: tx.label });
            const copy = Object.assign({}, m);
            copy.label = tx.label;
            copy.shortLabel = tx.short;
            copy.description = tx.desc;
            modulesSnapshot.push(copy);
        }
    }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function gmGet(key, def) {
        try {
            if (typeof GM_getValue === 'function') {
                const v = GM_getValue(key, undefined);
                if (v !== undefined && v !== null) return v;
            }
        } catch { /* ignore */ }
        try {
            const raw = win.localStorage && win.localStorage.getItem(key);
            if (raw) return JSON.parse(raw);
        } catch { /* ignore */ }
        return def;
    }

    function gmSet(key, value) {
        try { if (typeof GM_setValue === 'function') GM_setValue(key, value); } catch { /* ignore */ }
        try { if (win.localStorage) win.localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
    }

    function loadFlags() {
        const loaded = Object.assign({}, defaults);
        const saved = gmGet(STORE_KEY, null);
        if (saved && typeof saved === 'object') {
            for (const k of Object.keys(loaded)) {
                if (Object.prototype.hasOwnProperty.call(saved, k)) loaded[k] = saved[k] !== false;
            }
        }
        return loaded;
    }

    function loadPrefs() {
        const out = {
            pos: 'br', dock: 'br', min: false, lang: DEFAULT_LANG, theme: 'dark',
            tab: 'battleskip', x: null, y: null, w: null, h: null,
            pillX: null, pillY: null,
        };
        const saved = gmGet(PREFS_KEY, null);
        if (saved && typeof saved === 'object') {
            // Углы окна больше не выбираются в UI: позиция по умолчанию —
            // правый нижний угол, а не старое значение из карточки «Положение
            // меню». Свободные координаты (x/y) уважаем всегда.
            const rev = Number(saved.rev) || 0;
            const free = saved.pos === 'free' && Number.isFinite(saved.x) && Number.isFinite(saved.y);
            if (free) out.pos = 'free';
            else if (rev >= 2 && CORNERS.indexOf(saved.pos) >= 0) out.pos = saved.pos;
            const pillFree = saved.dock === 'free'
                && Number.isFinite(saved.pillX) && Number.isFinite(saved.pillY);
            if (pillFree) {
                out.dock = 'free';
                out.pillX = Math.round(saved.pillX);
                out.pillY = Math.round(saved.pillY);
            } else if (rev >= 2 && CORNERS.indexOf(saved.dock) >= 0) {
                out.dock = saved.dock;
            }
            out.min = !!saved.min;
            if (LANGS.indexOf(saved.lang) >= 0) out.lang = saved.lang;
            if (saved.theme === 'light' || saved.theme === 'dark') out.theme = saved.theme;
            if (typeof saved.tab === 'string' && MODULES_BY_ID[saved.tab]) out.tab = saved.tab;
            if (Number.isFinite(saved.x)) out.x = Math.round(saved.x);
            if (Number.isFinite(saved.y)) out.y = Math.round(saved.y);
            if (Number.isFinite(saved.w) && saved.w > 0) out.w = Math.round(saved.w);
            if (Number.isFinite(saved.h) && saved.h > 0) out.h = Math.round(saved.h);
            if (Number.isFinite(saved.pillX)) out.pillX = Math.round(saved.pillX);
            if (Number.isFinite(saved.pillY)) out.pillY = Math.round(saved.pillY);
        }
        return out;
    }

    const flags = loadFlags();
    const bootFlags = Object.assign({}, flags);
    const prefs = loadPrefs();
    refreshModuleSnapshots();

    const save = () => gmSet(STORE_KEY, Object.assign({}, flags));
    const savePrefs = () => gmSet(PREFS_KEY, {
        rev: 2,
        pos: prefs.pos,
        dock: prefs.dock,
        min: !!prefs.min,
        lang: prefs.lang,
        theme: prefs.theme === 'light' ? 'light' : 'dark',
        tab: prefs.tab,
        x: Number.isFinite(prefs.x) ? Math.round(prefs.x) : null,
        y: Number.isFinite(prefs.y) ? Math.round(prefs.y) : null,
        w: Number.isFinite(prefs.w) ? Math.round(prefs.w) : null,
        h: Number.isFinite(prefs.h) ? Math.round(prefs.h) : null,
        pillX: Number.isFinite(prefs.pillX) ? Math.round(prefs.pillX) : null,
        pillY: Number.isFinite(prefs.pillY) ? Math.round(prefs.pillY) : null,
    });
    const enabled = (key) => flags[key] !== false;
    const isRunning = (key) => bootFlags[key] !== false;
    const isPending = (key) => enabled(key) !== isRunning(key);
    const pendingChanges = () => MODULES.filter((m) => isPending(m.flag));

    function setFlag(key, on) {
        if (!Object.prototype.hasOwnProperty.call(defaults, key)) return false;
        flags[key] = !!on;
        save();
        return true;
    }

    function applySafeDefaults() {
        for (const m of MODULES) flags[m.flag] = !!m.defaultOn;
        save();
    }

    // Из меню Tampermonkey не показываем блокирующий confirm: открываем хаб,
    // где уже есть ненавязчивая плашка «Перезагрузить / Отменить».
    function revealPending() {
        if (!pendingChanges().length) return;
        try { openHub(); } catch { /* ignore */ }
    }

    // ------------------------------------------------------------------ меню Tampermonkey
    const menuIds = new Map();
    let menuRegistered = false;
    const canMenu = () => typeof GM_registerMenuCommand === 'function';

    function gmRegMenu(caption, fn, opts) {
        if (opts) {
            try { return GM_registerMenuCommand(caption, fn, opts); } catch { /* legacy */ }
        }
        return GM_registerMenuCommand(caption, fn);
    }

    function menuLabel(m) {
        const mark = enabled(m.flag) ? '✅ ' : '⬜ ';
        const pending = isPending(m.flag) ? ' •' : '';
        return mark + modText(m, prefs.lang).label + pending;
    }

    function unregisterMenu() {
        if (!menuRegistered) return;
        if (typeof GM_unregisterMenuCommand === 'function') {
            for (const id of menuIds.values()) { try { GM_unregisterMenuCommand(id); } catch { /* ignore */ } }
        }
        menuIds.clear();
        menuRegistered = false;
    }

    function toggle(key) {
        const next = !enabled(key);
        setFlag(key, next);
        try { console.log('[777all] ' + key + ': ' + (next ? 'on' : 'off')); } catch { /* ignore */ }
        refreshMenu();
        syncUi();
        revealPending();
    }

    function registerMenu() {
        if (!isTop || !canMenu() || menuRegistered) return;
        menuRegistered = true;
        for (const m of MODULES) {
            try {
                menuIds.set(m.flag, gmRegMenu(menuLabel(m), () => toggle(m.flag), {
                    id: 's777_' + m.flag,
                    title: modText(m, prefs.lang).desc,
                }));
            } catch (err) {
                try { console.warn('[777all] menu:', err); } catch { /* ignore */ }
            }
        }
        try {
            menuIds.set('__hub__', gmRegMenu(tr('menu.open'), () => openHub(), { id: 's777_hub_open' }));
            menuIds.set('__reload__', gmRegMenu(tr('menu.reload'), () => { try { win.location.reload(); } catch { /* ignore */ } }, { id: 's777_reload' }));
            menuIds.set('__reset__', gmRegMenu(tr('menu.reset'), () => {
                applySafeDefaults(); refreshMenu(); syncUi(); revealPending();
            }, { id: 's777_reset_safe' }));
        } catch { /* ignore */ }
    }

    function refreshMenu() {
        if (!isTop || !canMenu() || typeof GM_unregisterMenuCommand !== 'function') return;
        unregisterMenu();
        registerMenu();
    }

    // Повторная регистрация нужна из-за поздней готовности меню Tampermonkey.
    function reRegisterMenu() {
        if (!isTop || !canMenu()) return;
        if (typeof GM_unregisterMenuCommand !== 'function') return;
        if (menuRegistered) unregisterMenu();
        registerMenu();
    }

    // ------------------------------------------------------------------ CSS внутри Shadow DOM
    const HUB_CSS = [
        ':host,#' + HUB_ID + '{',
        '--s777-window:#000000;--s777-card:#0b0b0c;--s777-card-hi:#161619;--s777-line:#1f1f24;--s777-line-hi:#303038;',
        '--s777-text:#e6e6e9;--s777-text-2:#b0b0b8;--s777-muted:#8c8c96;--s777-knob:#9a9aa3;',
        '--s777-accent:#7c9cff;--s777-accent-2:#9db4ff;--s777-accent-soft:rgba(124,156,255,.14);--s777-accent-line:rgba(124,156,255,.42);--s777-on-accent:#05060a;',
        '--s777-ok:#4ade80;--s777-ok-soft:rgba(74,222,128,.1);--s777-ok-line:rgba(74,222,128,.3);',
        '--s777-warn:#fbbf24;--s777-warn-soft:rgba(251,191,36,.09);--s777-warn-line:rgba(251,191,36,.28);',
        '--s777-danger:#f87171;--s777-danger-soft:rgba(248,113,113,.1);--s777-danger-line:rgba(248,113,113,.35);',
        '--s777-shadow:0 10px 30px rgba(0,0,0,.7);',
        'all:initial;position:fixed!important;z-index:2147483647!important;margin:0!important;padding:0!important;border:0!important;',
        'background:transparent!important;inset:0!important;overflow:visible!important;width:100%!important;height:100%!important;',
        'max-width:none!important;max-height:none!important;pointer-events:none!important;color-scheme:dark;',
        'font-family:"Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif;font-size:12px;line-height:1.4;color:var(--s777-text);}',
        ':host([data-theme="light"]),#' + HUB_ID + '[data-theme="light"]{',
        '--s777-window:#ffffff;--s777-card:#f5f5f7;--s777-card-hi:#ebebef;--s777-line:#e4e4e9;--s777-line-hi:#d0d0d8;',
        '--s777-text:#18181b;--s777-text-2:#3f3f46;--s777-muted:#6b6b75;--s777-knob:#ffffff;',
        '--s777-accent:#2563eb;--s777-accent-2:#1d4ed8;--s777-accent-soft:rgba(37,99,235,.1);--s777-accent-line:rgba(37,99,235,.4);--s777-on-accent:#ffffff;',
        '--s777-ok:#15803d;--s777-ok-soft:rgba(21,128,61,.08);--s777-ok-line:rgba(21,128,61,.3);',
        '--s777-warn:#b45309;--s777-warn-soft:rgba(180,83,9,.08);--s777-warn-line:rgba(180,83,9,.3);',
        '--s777-danger:#b91c1c;--s777-danger-soft:rgba(185,28,28,.07);--s777-danger-line:rgba(185,28,28,.3);',
        '--s777-shadow:0 10px 28px rgba(0,0,0,.14);color-scheme:light;}',
        '*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}',
        'button,input,select{font-family:inherit;font-size:12px;line-height:1.25;color:inherit;}',
        'button{cursor:pointer;}',
        ':is(button,input,select,summary):focus-visible{outline:2px solid var(--s777-accent);outline-offset:2px;}',
        '.s777-root{position:absolute;inset:0;pointer-events:none;overflow:visible;}',
        '.s777-pill{position:absolute;pointer-events:auto;z-index:3;display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:4px 12px 4px 5px;border-radius:999px;',
        'background:var(--s777-window);border:1px solid var(--s777-line-hi);box-shadow:var(--s777-shadow);user-select:none;cursor:grab;touch-action:none;transition:border-color .15s ease;}',
        '.s777-pill:active{cursor:grabbing;}',
        '.s777-pill[hidden]{display:none!important;}',
        ':host([data-pos="br"]) .s777-pill{right:12px;bottom:12px;}',
        ':host([data-pos="bl"]) .s777-pill{left:12px;bottom:12px;}',
        ':host([data-pos="tr"]) .s777-pill{right:12px;top:12px;}',
        ':host([data-pos="tl"]) .s777-pill{left:12px;top:12px;}',
        ':host([data-pos="free"]) .s777-pill{left:var(--s777-pill-x,12px);top:var(--s777-pill-y,12px);right:auto;bottom:auto;}',
        '.s777-pill:hover{border-color:var(--s777-accent-line);}',
        '.s777-pill-logo{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;',
        'background:var(--s777-accent);color:var(--s777-on-accent);font-size:12px;font-weight:700;}',
        '.s777-pill-name{font-size:12px;font-weight:700;color:var(--s777-text);}',
        '.s777-pill-badge{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:20px;padding:0 6px;border-radius:999px;',
        'background:var(--s777-card-hi);border:1px solid var(--s777-line-hi);color:var(--s777-text-2);font-size:10px;font-weight:700;font-variant-numeric:tabular-nums;}',
        '.s777-pill-badge[hidden]{display:none!important;}',
        '.s777-pill-dot{width:7px;height:7px;border-radius:999px;background:var(--s777-muted);flex:0 0 auto;}',
        '.s777-pill-dot.on{background:var(--s777-ok);}',
        '.s777-pill-dot.pending{background:var(--s777-warn);}',
        '.s777-window{position:absolute;left:var(--s777-x,auto);top:var(--s777-y,auto);right:var(--s777-right,12px);bottom:var(--s777-bottom,12px);pointer-events:auto;z-index:2;',
        'display:flex;flex-direction:column;width:var(--s777-w,360px);height:var(--s777-h,auto);',
        'max-width:none;min-width:0;max-height:var(--s777-maxh,calc(100dvh - 32px));',
        'background:var(--s777-window);border:1px solid var(--s777-line-hi);border-radius:12px;box-shadow:var(--s777-shadow);overflow:hidden;',
        'animation:s777-in .14s ease-out;}',
        '.s777-window[hidden]{display:none!important;}',
        '.s777-grip{position:absolute;z-index:4;touch-action:none;}',
        '.s777-grip[data-dir="n"]{left:10px;right:10px;top:0;height:7px;cursor:n-resize;}',
        '.s777-grip[data-dir="s"]{left:10px;right:10px;bottom:0;height:7px;cursor:s-resize;}',
        '.s777-grip[data-dir="e"]{top:10px;bottom:10px;right:0;width:7px;cursor:e-resize;}',
        '.s777-grip[data-dir="w"]{top:10px;bottom:10px;left:0;width:7px;cursor:w-resize;}',
        '.s777-grip[data-dir="ne"]{right:0;top:0;width:15px;height:15px;cursor:ne-resize;}',
        '.s777-grip[data-dir="nw"]{left:0;top:0;width:15px;height:15px;cursor:nw-resize;}',
        '.s777-grip[data-dir="se"]{right:0;bottom:0;width:15px;height:15px;cursor:nwse-resize;}',
        '.s777-grip[data-dir="sw"]{left:0;bottom:0;width:15px;height:15px;cursor:nesw-resize;}',
        '.s777-grip[data-dir="se"]::before{content:"";position:absolute;right:3px;bottom:3px;width:8px;height:8px;',
        'border-right:2px solid var(--s777-muted);border-bottom:2px solid var(--s777-muted);border-radius:1px;opacity:.6;pointer-events:none;}',
        '.s777-grip:hover,.s777-grip:active{z-index:5;}',
        '.s777-grip[data-dir="se"]:hover::before,.s777-grip[data-dir="se"]:active::before{border-color:var(--s777-accent);opacity:1;}',
        '@keyframes s777-in{from{opacity:0;}to{opacity:1;}}',
        '.s777-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px 9px 12px;flex:0 0 auto;',
        'border-bottom:1px solid var(--s777-line);cursor:grab;touch-action:none;user-select:none;}',
        '.s777-head:active{cursor:grabbing;}',
        '.s777-head-title{display:flex;align-items:center;gap:8px;min-width:0;}',
        '.s777-logo{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:6px;',
        'background:var(--s777-accent);color:var(--s777-on-accent);font-size:12px;font-weight:700;}',
        '.s777-title{font-size:13px;font-weight:700;color:var(--s777-text);white-space:nowrap;}',
        '.s777-head-actions{display:flex;align-items:center;gap:4px;flex:0 0 auto;}',
        '.s777-lang{display:inline-flex;align-items:center;gap:1px;padding:2px;border-radius:7px;background:var(--s777-card);border:1px solid var(--s777-line);}',
        '.s777-lang-btn{min-width:28px;min-height:24px;padding:0 5px;border:0;border-radius:5px;background:transparent;',
        'color:var(--s777-muted);font-size:10px;font-weight:700;letter-spacing:.2px;}',
        '.s777-lang-btn:hover{color:var(--s777-text);}',
        '.s777-lang-btn[aria-pressed="true"]{background:var(--s777-card-hi);color:var(--s777-text);}',
        '.s777-icon{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:7px;',
        'border:1px solid transparent;background:transparent;color:var(--s777-muted);font-size:13px;font-weight:600;transition:background .12s ease,color .12s ease;}',
        '.s777-icon svg{width:15px;height:15px;display:block;}',
        '.s777-icon:hover{background:var(--s777-card-hi);color:var(--s777-text);}',
        '.s777-icon[aria-pressed="true"]{background:var(--s777-card-hi);border-color:var(--s777-line-hi);color:var(--s777-text);}',
        '.s777-banner{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 12px;flex:0 0 auto;',
        'background:var(--s777-warn-soft);border-bottom:1px solid var(--s777-warn-line);color:var(--s777-text-2);font-size:11px;line-height:1.35;}',
        '.s777-banner[hidden]{display:none!important;}',
        '.s777-banner-text{flex:1 1 140px;font-weight:600;}',
        '.s777-banner-actions{display:flex;gap:5px;flex:0 0 auto;}',
        '.s777-mini-btn{min-height:26px;padding:0 9px;border-radius:6px;border:1px solid var(--s777-line-hi);background:var(--s777-card);color:var(--s777-text);font-size:11px;font-weight:600;}',
        '.s777-mini-btn:hover{background:var(--s777-card-hi);}',
        '.s777-mini-btn.primary{background:var(--s777-accent);border-color:transparent;color:var(--s777-on-accent);}',
        '.s777-tabs{display:flex;gap:2px;padding:6px;border-bottom:1px solid var(--s777-line);flex:0 0 auto;}',
        '.s777-tab{display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:1 1 0;min-height:32px;padding:0 6px;border-radius:7px;',
        'border:1px solid transparent;background:transparent;color:var(--s777-muted);font-size:11.5px;font-weight:600;white-space:nowrap;transition:background .12s ease,color .12s ease;}',
        '.s777-tab:hover{color:var(--s777-text);background:var(--s777-card);}',
        '.s777-tab[aria-selected="true"]{background:var(--s777-card-hi);border-color:var(--s777-line-hi);color:var(--s777-text);}',
        '.s777-tab-ico{font-size:12px;}',
        '.s777-content{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--s777-line-hi) transparent;}',
        '.s777-content::-webkit-scrollbar{width:8px;}.s777-content::-webkit-scrollbar-track{background:transparent;}',
        '.s777-content::-webkit-scrollbar-thumb{background:var(--s777-line-hi);border-radius:999px;}',
        '.s777-tabpanel{display:flex;flex-direction:column;gap:10px;padding:12px;min-height:0;}',
        '.s777-tabpanel[hidden]{display:none!important;}',
        '.s777-tab-host{display:flex;flex-direction:column;gap:10px;min-width:0;}',
        '.s777-tab-host:empty{display:none;}',
        '.s777-settings{display:flex;flex-direction:column;gap:10px;padding:12px;}',
        '.s777-card{padding:10px;border-radius:10px;background:var(--s777-card);border:1px solid var(--s777-line);}',
        '.s777-card-title{margin-bottom:8px;color:var(--s777-text-2);font-size:11px;font-weight:600;}',
        '.s777-card-hint{margin:-2px 0 8px;color:var(--s777-muted);font-size:11px;line-height:1.4;}',
        '.s777-size-reset{margin-top:8px;}',
        '.s777-keys{display:grid;gap:6px;}',
        '.s777-key{display:flex;align-items:center;justify-content:space-between;gap:8px;color:var(--s777-text-2);font-size:11px;}',
        '.s777-kbd{flex:0 0 auto;padding:1px 6px;border-radius:5px;border:1px solid var(--s777-line-hi);background:var(--s777-card-hi);color:var(--s777-text-2);font-family:ui-monospace,Consolas,"Courier New",monospace;font-size:10px;}',
        '.s777-about{color:var(--s777-muted);font-size:10px;line-height:1.5;text-align:center;}',
        '.s777-list{display:flex;flex-direction:column;gap:6px;}',
        '.s777-toggle{position:relative;display:flex;align-items:center;gap:10px;min-height:44px;padding:8px 10px;border-radius:9px;background:var(--s777-card);border:1px solid var(--s777-line);cursor:pointer;transition:border-color .12s ease;}',
        '.s777-toggle:hover{border-color:var(--s777-line-hi);}',
        '.s777-toggle-main{display:flex;flex-direction:column;gap:2px;flex:1 1 auto;min-width:0;}',
        '.s777-toggle-title{color:var(--s777-text);font-size:12px;font-weight:600;line-height:1.3;}',
        '.s777-toggle-hint{color:var(--s777-muted);font-size:10.5px;line-height:1.35;}',
        '.s777-toggle input{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none;}',
        '.s777-toggle-track{position:relative;flex:0 0 auto;width:34px;height:20px;border-radius:999px;background:var(--s777-line-hi);transition:background .15s ease;}',
        '.s777-toggle-track::after{content:"";position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:999px;background:var(--s777-knob);box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s ease;}',
        '.s777-toggle input:checked + .s777-toggle-track{background:var(--s777-accent);}',
        '.s777-toggle input:checked + .s777-toggle-track::after{transform:translateX(14px);background:#ffffff;}',
        '.s777-toggle input:focus-visible + .s777-toggle-track{outline:2px solid var(--s777-accent);outline-offset:2px;}',
        '.s777-seg{display:flex;gap:2px;padding:2px;border-radius:8px;background:var(--s777-card-hi);border:1px solid var(--s777-line);}',
        '.s777-seg button{flex:1 1 0;min-height:28px;padding:0 5px;border:0;border-radius:6px;background:transparent;color:var(--s777-muted);font-size:11px;font-weight:600;white-space:nowrap;}',
        '.s777-seg button:hover{color:var(--s777-text);}',
        '.s777-seg button[aria-pressed="true"]{background:var(--s777-window);color:var(--s777-text);box-shadow:0 1px 2px rgba(0,0,0,.2);}',
        '.s777-field.s777-soul-field{gap:7px;}',
        '.s777-soul-seg{display:flex;gap:6px;}',
        '.s777-soul-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;flex:1 1 0;min-height:34px;padding:0 8px;border-radius:9px;',
        'border:1px solid var(--s777-line);background:var(--s777-card);color:var(--s777-text-2);font-size:11.5px;font-weight:700;letter-spacing:.2px;',
        'appearance:none;-webkit-appearance:none;transition:border-color .15s ease,background .15s ease,box-shadow .15s ease,color .15s ease;}',
        '.s777-soul-btn:hover{border-color:var(--s777-line-hi);color:var(--s777-text);}',
        '.s777-soul-dot{width:9px;height:9px;border-radius:999px;flex:0 0 auto;transition:box-shadow .15s ease;}',
        '.s777-soul-btn.blue .s777-soul-dot{background:#4d8bff;}',
        '.s777-soul-btn.purple .s777-soul-dot{background:#a855f7;}',
        '.s777-soul-btn.blue[aria-pressed="true"]{color:var(--s777-text);border-color:rgba(77,139,255,.6);',
        'background:linear-gradient(180deg,rgba(77,139,255,.22),rgba(77,139,255,.05));box-shadow:0 0 0 1px rgba(77,139,255,.3) inset,0 0 14px rgba(77,139,255,.22);}',
        '.s777-soul-btn.purple[aria-pressed="true"]{color:var(--s777-text);border-color:rgba(168,85,247,.6);',
        'background:linear-gradient(180deg,rgba(168,85,247,.22),rgba(168,85,247,.05));box-shadow:0 0 0 1px rgba(168,85,247,.3) inset,0 0 14px rgba(168,85,247,.22);}',
        '.s777-soul-btn.blue[aria-pressed="true"] .s777-soul-dot{box-shadow:0 0 0 3px rgba(77,139,255,.22);}',
        '.s777-soul-btn.purple[aria-pressed="true"] .s777-soul-dot{box-shadow:0 0 0 3px rgba(168,85,247,.22);}',
        '.s777-soul-field .s777-toggle-hint{margin:0;}',
        '.s777-field{display:flex;flex-direction:column;gap:6px;}',
        '.s777-field-label{color:var(--s777-text-2);font-size:11px;font-weight:600;}',
        '.s777-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:32px;padding:0 12px;border-radius:8px;',
        'border:1px solid var(--s777-line-hi);background:var(--s777-card);color:var(--s777-text);font-size:12px;font-weight:600;transition:background .12s ease,border-color .12s ease;}',
        '.s777-btn:hover{background:var(--s777-card-hi);}',
        '.s777-btn:active{transform:translateY(1px);}',
        '.s777-btn.primary{background:var(--s777-accent);border-color:transparent;color:var(--s777-on-accent);}',
        '.s777-btn.primary:hover{background:var(--s777-accent-2);}',
        '.s777-btn.danger{background:var(--s777-danger-soft);border-color:var(--s777-danger-line);color:var(--s777-danger);}',
        '.s777-btn.danger:hover{background:var(--s777-danger-soft);border-color:var(--s777-danger);}',
        '.s777-btn.ghost{background:transparent;border-color:var(--s777-line);color:var(--s777-text-2);}',
        '.s777-btn.wide{width:100%;}',
        '.s777-row{display:flex;align-items:center;gap:7px;flex-wrap:wrap;}',
        '.s777-row > .s777-spacer{flex:1 1 auto;}',
        '.s777-status-line{padding:8px 10px;border-radius:8px;background:var(--s777-card);border:1px solid var(--s777-line);color:var(--s777-text-2);font-size:11px;line-height:1.4;min-height:32px;display:flex;align-items:center;}',
        '.s777-status-line.ok{border-color:var(--s777-ok-line);background:var(--s777-ok-soft);color:var(--s777-ok);}',
        '.s777-status-line.wait{border-color:var(--s777-warn-line);background:var(--s777-warn-soft);color:var(--s777-warn);}',
        '.s777-hint{color:var(--s777-muted);font-size:11px;line-height:1.45;}',
        '.s777-loading{padding:18px 10px;text-align:center;color:var(--s777-muted);font-size:11px;}',
        '.s777-empty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:20px 14px;text-align:center;border-radius:10px;border:1px dashed var(--s777-line-hi);}',
        '.s777-empty-icon{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:10px;background:var(--s777-card-hi);font-size:17px;}',
        '.s777-empty-title{font-size:12.5px;font-weight:600;color:var(--s777-text);}',
        '.s777-empty-text{max-width:270px;color:var(--s777-muted);font-size:11px;line-height:1.45;}',
        '.s777-details{border:1px solid var(--s777-line);border-radius:9px;background:var(--s777-card);overflow:hidden;}',
        '.s777-details > summary{display:flex;align-items:center;gap:7px;min-height:34px;padding:8px 10px;cursor:pointer;color:var(--s777-text-2);font-size:11.5px;font-weight:600;list-style:none;}',
        '.s777-details > summary::-webkit-details-marker{display:none;}',
        '.s777-details > summary::before{content:"\\25B8";color:var(--s777-muted);font-size:10px;transition:transform .14s ease;}',
        '.s777-details[open] > summary::before{transform:rotate(90deg);}',
        '.s777-details-body{display:flex;flex-direction:column;gap:9px;padding:0 10px 10px;}',
        '.s777-log{margin:0;padding:8px 9px;border-radius:7px;border:1px solid var(--s777-line);background:var(--s777-window);color:var(--s777-text-2);font-family:ui-monospace,Consolas,"Courier New",monospace;font-size:10px;line-height:1.45;max-height:180px;overflow:auto;white-space:pre-wrap;word-break:break-word;}',
        '.s777-speed-hero{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:2px 2px 0;}',
        '.s777-speed-value{font-size:30px;line-height:1;font-weight:700;letter-spacing:-.6px;color:var(--s777-text);font-variant-numeric:tabular-nums;}',
        '.s777-speed-caption{color:var(--s777-muted);font-size:10.5px;font-weight:600;}',
        '.s777-presets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;}',
        '.s777-preset{min-height:30px;padding:0 4px;border-radius:7px;border:1px solid var(--s777-line-hi);background:transparent;color:var(--s777-text-2);font-size:11px;font-weight:600;font-variant-numeric:tabular-nums;}',
        '.s777-preset:hover{background:var(--s777-card-hi);color:var(--s777-text);}',
        '.s777-preset.active{background:var(--s777-accent);border-color:transparent;color:var(--s777-on-accent);}',
        '.s777-slider-row{display:flex;align-items:center;gap:8px;}',
        '.s777-range{flex:1 1 auto;min-width:80px;height:20px;accent-color:var(--s777-accent);cursor:pointer;}',
        '.s777-num{width:64px;min-height:30px;padding:0 7px;border-radius:7px;border:1px solid var(--s777-line-hi);background:var(--s777-window);color:var(--s777-text);font-size:11.5px;font-weight:600;text-align:center;font-variant-numeric:tabular-nums;}',
        '.s777-num:focus{outline:none;border-color:var(--s777-accent);}',
        '.s777-table-wrap{max-height:190px;overflow:auto;border:1px solid var(--s777-line);border-radius:8px;background:var(--s777-window);}',
        '.s777-table{width:100%;border-collapse:collapse;font-size:10.5px;font-variant-numeric:tabular-nums;}',
        '.s777-table th{position:sticky;top:0;z-index:1;padding:6px 8px;text-align:left;background:var(--s777-card);color:var(--s777-muted);font-weight:600;border-bottom:1px solid var(--s777-line);white-space:nowrap;}',
        '.s777-table td{padding:6px 8px;border-bottom:1px solid var(--s777-line);color:var(--s777-text-2);white-space:nowrap;}',
        '.s777-table tr:last-child td{border-bottom:0;}',
        '.s777-table td.num,.s777-table th.num{text-align:right;}',
        '.s777-session{color:var(--s777-muted);font-size:10.5px;line-height:1.4;}',
        '.s777-module{display:flex;flex-direction:column;gap:10px;min-width:0;}',
        '.s777-screen{display:flex;flex-direction:column;gap:10px;min-width:0;}',
        '@media (max-width:420px){.s777-title{font-size:12.5px;}}',
        '@media (pointer:coarse){.s777-pill,.s777-icon,.s777-tab,.s777-btn,.s777-preset,.s777-mini-btn,.s777-lang-btn,.s777-soul-btn,.s777-seg button{min-height:38px;}',
        '.s777-grip[data-dir="n"],.s777-grip[data-dir="s"]{height:12px;}.s777-grip[data-dir="e"],.s777-grip[data-dir="w"]{width:12px;}',
        '.s777-grip[data-dir="ne"],.s777-grip[data-dir="nw"],.s777-grip[data-dir="se"],.s777-grip[data-dir="sw"]{width:20px;height:20px;}}',
        '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;}}',
        '@media (forced-colors:active){.s777-window,.s777-card,.s777-toggle,.s777-empty,.s777-details{background:Canvas;color:CanvasText;border:1px solid CanvasText;}',
        '.s777-pill,.s777-btn,.s777-tab,.s777-preset,.s777-icon,.s777-lang,.s777-mini-btn,.s777-soul-btn{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder;}',
        '.s777-tab[aria-selected="true"],.s777-preset.active,.s777-lang-btn[aria-pressed="true"]{background:Highlight;color:HighlightText;border-color:Highlight;}}',
    ].join('');

    // ------------------------------------------------------------------ состояние UI
    let hub = null, shadow = null, hubDoc = null;
    let hubOpen = false, viewMode = 'main', activeTab = MODULES_BY_ID[prefs.tab] ? prefs.tab : 'battleskip';
    let lastSig = '', popoverAttached = false;
    let uiTimer = null, resizeRaf = 0, observer = null, observerSyncTimer = null;
    let dragState = null;
    let pillDragState = null;
    let suppressPillClick = false;
    const MIN_WIN_W = 220, MIN_WIN_H = 160;
    const moduleViews = new Map();
    const moduleScreens = new Map();
    const hudState = new Map();
    const extraStyles = new Map();
    const langListeners = new Set();
    const boundKeyWins = new WeakSet();

    function collectDocs() {
        const out = [], seen = new Set();
        function walk(w, depth) {
            if (!w || depth > 4) return;
            let d = null;
            try { d = w.document; } catch { return; }
            if (!d || !d.documentElement) return;
            if (!seen.has(d)) { seen.add(d); out.push(d); }
            let frames = null;
            try { frames = w.frames; } catch { return; }
            if (!frames) return;
            for (let n = 0; n < frames.length; n++) { try { walk(frames[n], depth + 1); } catch { /* cross-origin */ } }
        }
        try { walk(win.top || win, 0); } catch { /* ignore */ }
        return out;
    }

    function bindWindowKeys(docs) {
        for (const d of docs) {
            let w = null;
            try { w = d.defaultView; } catch { w = null; }
            if (!w || !w.addEventListener || boundKeyWins.has(w)) continue;
            boundKeyWins.add(w);
            try {
                const fn = typeof exportFunction === 'function' ? exportFunction(handleGlobalKeyDown, w) : handleGlobalKeyDown;
                w.addEventListener('keydown', fn, true);
            } catch { /* ignore */ }
        }
    }

    function ensurePopover() {
        if (!hub || typeof hub.showPopover !== 'function') return;
        try {
            const isOpen = typeof hub.matches === 'function' ? hub.matches(':popover-open') : popoverAttached;
            if (!isOpen) { hub.showPopover(); popoverAttached = true; }
        } catch { /* ignore */ }
    }

    function shadowEl(sel) {
        if (!shadow) return null;
        try { return shadow.querySelector(sel); } catch { return null; }
    }

    function currentSpeed() {
        const st = hudState.get('speed');
        if (st && st.text) {
            const m = String(st.text).match(/([0-9]+(?:\.[0-9]+)?)x/i);
            if (m) return parseFloat(m[1]) || 1;
        }
        const raw = parseFloat(gmGet(SPEED_KEY, 1));
        return Number.isFinite(raw) && raw > 0 ? raw : 1;
    }

    function fmtSpeed(v) {
        const n = Math.round((Number(v) || 1) * 100) / 100;
        return (Math.abs(n - Math.round(n)) < 0.001 ? String(Math.round(n)) : String(n)) + 'x';
    }

    function ctx(id) {
        return { id, lang: prefs.lang };
    }

    function ensureScreenNode(id) {
        const spec = moduleScreens.get(id);
        if (!spec) return null;
        const view = moduleViews.get(id);
        const d = (shadow && shadow.ownerDocument) || hubDoc || (win && win.document) || null;
        if (view && view.node && view.doc === d) return view;
        if (!d || typeof d.createElement !== 'function') return view || null;
        const node = d.createElement('div');
        node.className = 's777-screen-host';
        node.setAttribute('data-s777-screen', id);
        try { if (typeof spec.mount === 'function') spec.mount(node, ctx(id)); } catch { /* ignore */ }
        const next = { node, rev: Date.now(), doc: d, spec };
        moduleViews.set(id, next);
        lastSig = '';
        return next;
    }

    function getNode(id) {
        if (moduleScreens.has(id)) {
            const v = ensureScreenNode(id);
            if (v && v.node) return v.node;
        }
        const view = moduleViews.get(id);
        return view && view.node ? view.node : null;
    }

    function appendExtraStyle(key, css) {
        if (!shadow || !css) return;
        try {
            const old = shadow.querySelector('style[data-s777-extra="' + key + '"]');
            if (old) old.remove();
            const st = (hubDoc || win.document).createElement('style');
            st.setAttribute('data-s777-extra', key);
            st.textContent = String(css);
            shadow.appendChild(st);
        } catch { /* ignore */ }
    }

    // ------------------------------------------------------------------ события окна
    function handleGlobalKeyDown(e) {
        if (!e) return;
        const code = e.code || '', key = e.key || '';
        if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.repeat &&
            (code === 'KeyH' || String(key).toLowerCase() === 'h')) {
            if (typeof e.preventDefault === 'function') e.preventDefault();
            if (typeof e.stopPropagation === 'function') e.stopPropagation();
            toggleHub();
            return;
        }
        if (key === 'Escape' || code === 'Escape') {
            if (!hubOpen) return;
            if (typeof e.preventDefault === 'function') e.preventDefault();
            if (typeof e.stopPropagation === 'function') e.stopPropagation();
            closePanels();
        }
    }

    function ensureHub() {
        try {
            if (!isTop) return;
            const d = win.document;
            if (!d || !d.body || !d.createElement) return;
            if (hub && hubDoc === d) {
                if (!hub.parentNode) { d.body.appendChild(hub); popoverAttached = false; ensurePopover(); }
                else ensurePopover();
                return;
            }
            hubDoc = d; popoverAttached = false; lastSig = '';
            hub = d.createElement('div');
            hub.id = HUB_ID;
            hub.setAttribute('data-pos', pillDock());
            hub.setAttribute('data-theme', prefs.theme === 'light' ? 'light' : 'dark');
            hub.setAttribute('popover', 'manual');
            shadow = typeof hub.attachShadow === 'function' ? hub.attachShadow({ mode: 'open' }) : hub;

            let styled = false;
            if (typeof GM_addElement === 'function' && shadow !== hub) {
                try { GM_addElement(shadow, 'style', { textContent: HUB_CSS }); styled = true; } catch { styled = false; }
            }
            if (!styled) {
                const st = d.createElement('style');
                st.textContent = HUB_CSS;
                shadow.appendChild(st);
            }

            const nav = d.createElement('nav');
            nav.className = 's777-root';
            nav.setAttribute('aria-label', tr('aria.menu'));
            shadow.appendChild(nav);
            for (const [key, css] of extraStyles) appendExtraStyle(key, css);
            wireHubEvents(nav);
            d.body.appendChild(hub);
            ensurePopover();
            applyWindowGeometry();
        } catch { /* ignore */ }
    }

    function wireHubEvents(nav) {
        for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'wheel',
            'keydown', 'keyup', 'keypress', 'touchstart', 'touchend']) {
            hub.addEventListener(ev, (e) => { if (e && typeof e.stopPropagation === 'function') e.stopPropagation(); });
        }
        nav.addEventListener('pointerdown', onHubPointerDown);
        nav.addEventListener('click', (e) => {
            const btn = e.target && e.target.closest ? e.target.closest('button') : null;
            if (!btn) return;
            const act = btn.getAttribute('data-s777-act');
            if (act === 'toggle') {
                if (suppressPillClick) { suppressPillClick = false; return; }
                toggleHub(); return;
            }
            if (act === 'close') { closePanels(); return; }
            if (act === 'settings') {
                viewMode = viewMode === 'settings' ? 'main' : 'settings';
                lastSig = ''; syncUi(); return;
            }
            if (act === 'tab') { openPanel(btn.getAttribute('data-tab')); return; }
            if (act === 'theme') { setTheme(prefs.theme === 'light' ? 'dark' : 'light'); return; }
            if (act === 'lang') { setLang(btn.getAttribute('data-lang')); return; }
            if (act === 'reload') { try { win.location.reload(); } catch { /* ignore */ } return; }
            if (act === 'discard') { discardPending(); return; }
            if (act === 'reset-safe') { applySafeDefaults(); refreshMenu(); lastSig = ''; syncUi(); return; }
            if (act === 'reset-window') { resetWindow(); return; }
            if (act === 'enable') {
                const flag = btn.getAttribute('data-flag');
                if (flag) { setFlag(flag, true); refreshMenu(); lastSig = ''; syncUi(); }
                return;
            }
        });
        nav.addEventListener('change', (e) => {
            const target = e.target;
            if (!target || !target.getAttribute) return;
            const flag = target.getAttribute('data-s777-module');
            if (!flag) return;
            setFlag(flag, !!target.checked);
            refreshMenu();
            lastSig = '';
            syncUi();
        });
    }

    // ------------------------------------------------------------------ рендер
    function pillDotClass(pending) {
        return pending.length ? 'pending' : (MODULES.some((m) => isRunning(m.flag)) ? 'on' : '');
    }

    function pillContentHTML(speed, dot) {
        const badge = Math.abs(speed - 1) >= 0.001;
        return '<span class="s777-pill-logo" aria-hidden="true">忍</span>' +
            '<span class="s777-pill-name">777</span>' +
            '<span class="s777-pill-badge"' + (badge ? '' : ' hidden') +
            ' title="' + esc(tr('aria.speedNow', { value: fmtSpeed(speed) })) + '">' + esc(fmtSpeed(speed)) + '</span>' +
            '<span class="s777-pill-dot ' + dot + '" aria-hidden="true"></span>';
    }

    function pillHTML(pending) {
        const aria = hubOpen ? tr('app.close') : tr('app.open');
        return '<button type="button" class="s777-pill" data-s777-act="toggle" aria-expanded="' + (hubOpen ? 'true' : 'false') +
            '"' + (hubOpen ? ' hidden' : '') + ' aria-label="' + esc(aria) + '" title="' + esc(aria) + '">' +
            pillContentHTML(currentSpeed(), pillDotClass(pending)) + '</button>';
    }

    // Бейдж скорости обновляем точечно: полная перерисовка окна во время
    // перетаскивания ползунка отрывала бы его от указателя.
    function refreshPill() {
        if (!shadow) return;
        const btn = shadow.querySelector('.s777-pill');
        if (!btn) return;
        const speed = currentSpeed();
        const badge = btn.querySelector('.s777-pill-badge');
        if (badge) {
            const text = fmtSpeed(speed);
            badge.hidden = Math.abs(speed - 1) < 0.001;
            if (badge.textContent !== text) badge.textContent = text;
            badge.title = tr('aria.speedNow', { value: text });
        }
        const dot = btn.querySelector('.s777-pill-dot');
        if (dot) dot.className = 's777-pill-dot ' + pillDotClass(pendingChanges());
    }

    const THEME_ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
    const THEME_ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

    function headerHTML() {
        return '<header class="s777-head"><div class="s777-head-title">' +
            '<span class="s777-logo" aria-hidden="true">忍</span><span class="s777-title">' + esc(tr('app.name')) + '</span></div>' +
            '<div class="s777-head-actions">' +
            '<div class="s777-lang" role="group" aria-label="' + esc(tr('header.lang')) + '">' +
            '<button type="button" class="s777-lang-btn" data-s777-act="lang" data-lang="en" aria-pressed="' +
            (prefs.lang === 'en' ? 'true' : 'false') + '">EN</button>' +
            '<button type="button" class="s777-lang-btn" data-s777-act="lang" data-lang="ru" aria-pressed="' +
            (prefs.lang === 'ru' ? 'true' : 'false') + '">RU</button></div>' +
            '<button type="button" class="s777-icon" data-s777-act="theme" aria-label="' + esc(tr('header.theme')) +
            '" title="' + esc(tr('header.theme')) + '">' + (prefs.theme === 'light' ? THEME_ICON_MOON : THEME_ICON_SUN) + '</button>' +
            '<button type="button" class="s777-icon" data-s777-act="settings" aria-pressed="' +
            (viewMode === 'settings' ? 'true' : 'false') + '" aria-label="' + esc(tr('header.settings')) +
            '" title="' + esc(tr('header.settingsTitle')) + '">⚙</button>' +
            '<button type="button" class="s777-icon" data-s777-act="close" aria-label="' + esc(tr('header.closeTitle')) +
            '" title="' + esc(tr('header.closeTitle')) + '">✕</button></div></header>';
    }

    function bannerHTML(pending) {
        return '<div class="s777-banner" role="status" aria-live="polite"' + (pending.length ? '' : ' hidden') + '>' +
            '<span class="s777-banner-text">' + esc(tr('banner.text')) + '</span>' +
            '<span class="s777-banner-actions">' +
            '<button type="button" class="s777-mini-btn primary" data-s777-act="reload">' + esc(tr('banner.reload')) + '</button>' +
            '<button type="button" class="s777-mini-btn" data-s777-act="discard">' + esc(tr('banner.discard')) + '</button>' +
            '</span></div>';
    }

    function tabBodyHTML(m) {
        const tx = modText(m, prefs.lang);
        if (!enabled(m.flag)) {
            return '<div class="s777-empty"><div class="s777-empty-icon" aria-hidden="true">' + esc(m.icon) + '</div>' +
                '<div class="s777-empty-title">' + esc(tr('empty.offTitle', { name: tx.label })) + '</div>' +
                '<div class="s777-empty-text">' + esc(tr('empty.offText')) + '</div>' +
                '<button type="button" class="s777-btn primary" data-s777-act="enable" data-flag="' + esc(m.flag) + '">' +
                esc(tr('common.enable')) + '</button></div>';
        }
        if (!isRunning(m.flag)) {
            return '<div class="s777-empty"><div class="s777-empty-icon" aria-hidden="true">' + esc(m.icon) + '</div>' +
                '<div class="s777-empty-title">' + esc(tr('empty.reloadTitle')) + '</div>' +
                '<div class="s777-empty-text">' + esc(tr('empty.reloadText')) + '</div>' +
                '<button type="button" class="s777-btn primary" data-s777-act="reload">' + esc(tr('common.reload')) + '</button></div>';
        }
        if (!getNode(m.id)) {
            return '<div class="s777-loading">' + esc(tr('common.loading')) + '</div>';
        }
        return '<div class="s777-tab-host" data-s777-host="' + esc(m.id) + '"></div>';
    }

    function tabsHTML() {
        const tabs = MODULES.map((m) => {
            const tx = modText(m, prefs.lang);
            return '<button type="button" class="s777-tab" role="tab" data-s777-act="tab" data-tab="' + esc(m.id) +
                '" aria-selected="' + (activeTab === m.id ? 'true' : 'false') + '" aria-controls="s777-tab-' + esc(m.id) + '">' +
                '<span class="s777-tab-ico" aria-hidden="true">' + esc(m.icon) + '</span><span>' + esc(tx.short) + '</span></button>';
        }).join('');
        const panels = MODULES.map((m) =>
            '<div class="s777-tabpanel" id="s777-tab-' + esc(m.id) + '" role="tabpanel"' +
            (activeTab === m.id ? '' : ' hidden') + '>' +
            (activeTab === m.id ? tabBodyHTML(m) : '') + '</div>').join('');
        return '<div class="s777-tabs" role="tablist" aria-label="' + esc(tr('aria.tabs')) + '">' + tabs + '</div>' +
            '<div class="s777-content">' + panels + '</div>';
    }

    function settingsHTML() {
        const mods = MODULES.map((m) => {
            const tx = modText(m, prefs.lang);
            const on = enabled(m.flag);
            return '<label class="s777-toggle"><span class="s777-toggle-main">' +
                '<span class="s777-toggle-title">' + esc(m.icon + ' ' + tx.label) + '</span>' +
                '<span class="s777-toggle-hint">' + esc(tx.desc) + '</span></span>' +
                '<input type="checkbox" data-s777-module="' + esc(m.flag) + '"' + (on ? ' checked' : '') +
                ' aria-label="' + esc(tr('aria.moduleState', { name: tx.label, state: tr(on ? 'common.on' : 'common.off') })) + '">' +
                '<span class="s777-toggle-track" aria-hidden="true"></span></label>';
        }).join('');
        const keys = [
            ['Alt+H', 'settings.keyH'], ['Alt+M', 'settings.keyM'],
            ['Alt+R', 'settings.keyR'], ['Esc', 'settings.keyEsc'],
        ].map(([k, key]) => '<div class="s777-key"><span>' + esc(tr(key)) + '</span><span class="s777-kbd">' + esc(k) + '</span></div>').join('');
        return '<div class="s777-settings">' +
            '<section class="s777-card"><div class="s777-card-title">' + esc(tr('settings.window')) + '</div>' +
            '<p class="s777-card-hint">' + esc(tr('settings.windowHint')) + '</p>' +
            '<button type="button" class="s777-btn wide s777-size-reset" data-s777-act="reset-window">' +
            esc(tr('settings.resetWindow')) + '</button></section>' +
            '<section class="s777-card"><div class="s777-card-title">' + esc(tr('settings.modules')) + '</div>' +
            '<p class="s777-card-hint">' + esc(tr('settings.modulesHint')) + '</p>' +
            '<div class="s777-list">' + mods + '</div></section>' +
            '<section class="s777-card"><div class="s777-card-title">' + esc(tr('settings.keys')) + '</div>' +
            '<div class="s777-keys">' + keys + '</div></section>' +
            '<button type="button" class="s777-btn danger wide" data-s777-act="reset-safe">' + esc(tr('settings.reset')) + '</button>' +
            '<div class="s777-about">' + esc(tr('settings.about')) + '<br>' + esc(tr('common.version', { v: VERSION })) + '</div>' +
            '</div>';
    }

    function renderShell() {
        if (!shadow) return;
        // Во время жеста не пересобираем окно: элемент под указателем должен
        // оставаться тем же, иначе drag/resize обрывается.
        if (dragState || pillDragState) return;
        const nav = shadow.querySelector('.s777-root');
        if (!nav) return;
        const pending = pendingChanges();
        const sig = [
            prefs.lang, prefs.theme, prefs.pos, prefs.dock, hubOpen ? '1' : '0', viewMode, activeTab,
            pending.length,
            MODULES.map((m) => m.flag + ':' + (enabled(m.flag) ? '1' : '0') + ':' + (isRunning(m.flag) ? '1' : '0')).join(','),
            MODULES.map((m) => {
                const v = moduleViews.get(m.id);
                return m.id + ':' + ((v && v.node) ? (v.rev || 0) : 0);
            }).join(','),
        ].join('|');
        if (sig === lastSig) return;
        lastSig = sig;

        const body = viewMode === 'settings' ? settingsHTML() : tabsHTML();
        const grips = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']
            .map((gd) => '<div class="s777-grip" data-dir="' + gd + '" aria-hidden="true"></div>').join('');
        nav.innerHTML = pillHTML(pending) +
            '<section class="s777-window" role="dialog" aria-label="' + esc(tr('app.title')) + '"' +
            (hubOpen ? '' : ' hidden') + '>' +
            headerHTML() + bannerHTML(pending) + body + grips + '</section>';

        if (hubOpen && viewMode === 'main') {
            const host = nav.querySelector('[data-s777-host="' + activeTab + '"]');
            const node = host ? getNode(activeTab) : null;
            if (host && node) {
                try { host.appendChild(node); } catch { /* ignore */ }
            }
        }
        applyWindowGeometry();
    }

    function syncUi() {
        if (!isTop) return;
        try {
            const docs = collectDocs();
            bindWindowKeys(docs);
            ensureHub();
            renderShell();
            refreshPill();
        } catch { /* ignore */ }
    }

    // ------------------------------------------------------------------ действия
    function openHub() {
        hubOpen = true;
        viewMode = 'main';
        lastSig = '';
        syncUi();
    }

    function toggleHub() {
        if (hubOpen) closePanels();
        else openHub();
    }

    function closePanels() {
        hubOpen = false;
        lastSig = '';
        syncUi();
    }

    function openPanel(id) {
        const m = MODULES_BY_ID[id];
        if (!m) return false;
        hubOpen = true;
        viewMode = 'main';
        activeTab = m.id;
        if (prefs.tab !== m.id) { prefs.tab = m.id; savePrefs(); }
        if (moduleScreens.has(m.id)) ensureScreenNode(m.id);
        lastSig = '';
        syncUi();
        return true;
    }

    function togglePanel(id) {
        if (!MODULES_BY_ID[id]) return false;
        if (hubOpen && viewMode === 'main' && activeTab === id) {
            closePanels();
            return true;
        }
        return openPanel(id);
    }

    function applyTheme() {
        if (hub) hub.setAttribute('data-theme', prefs.theme === 'light' ? 'light' : 'dark');
    }

    function setTheme(theme) {
        if (theme !== 'light' && theme !== 'dark') return false;
        prefs.theme = theme;
        savePrefs();
        applyTheme();
        lastSig = '';
        syncUi();
        return true;
    }

    function setCorner(corner) {
        if (CORNERS.indexOf(corner) < 0) return false;
        prefs.pos = corner;
        prefs.dock = corner;
        prefs.x = null;
        prefs.y = null;
        prefs.pillX = null;
        prefs.pillY = null;
        savePrefs();
        lastSig = '';
        syncUi();
        return true;
    }

    // ------------------------------------------------------------------ окно: перенос и размер
    function clampNum(v, min, max) {
        return Math.min(Math.max(v, min), max);
    }

    function viewportSize() {
        let w = 0, h = 0;
        try { w = win.innerWidth || 0; h = win.innerHeight || 0; } catch { /* ignore */ }
        return { w: w || 320, h: h || 480 };
    }

    // Мини-иконка (пилюля) по умолчанию прижата к правому нижнему углу.
    // Свободная позиция включается только после её перетаскивания; старые
    // углы из удалённой карточки «Положение меню» игнорируются.
    function pillDock() {
        if (prefs.dock === 'free' && Number.isFinite(prefs.pillX) && Number.isFinite(prefs.pillY)) return 'free';
        return CORNERS.indexOf(prefs.dock) >= 0 ? prefs.dock : 'br';
    }

    function applyPillGeometry() {
        if (!hub) return;
        const dock = pillDock();
        hub.setAttribute('data-pos', dock);
        if (dock !== 'free') return;
        const vp = viewportSize();
        const el = shadow ? shadow.querySelector('.s777-pill') : null;
        const pw = el && el.offsetWidth > 0 ? el.offsetWidth : 89;
        const ph = el && el.offsetHeight > 0 ? el.offsetHeight : 36;
        const x = clampNum(prefs.pillX, 0, Math.max(0, vp.w - pw));
        const y = clampNum(prefs.pillY, 0, Math.max(0, vp.h - ph));
        try {
            hub.style.setProperty('--s777-pill-x', Math.round(x) + 'px');
            hub.style.setProperty('--s777-pill-y', Math.round(y) + 'px');
        } catch { /* ignore */ }
    }

    function currentWindowEl() {
        try { return shadow ? shadow.querySelector('.s777-window') : null; } catch { return null; }
    }

    // Геометрия окна хранится в CSS-переменных на хосте. Хост — прозрачный
    // слой на весь экран, а само окно позиционируется absolute. Поэтому его
    // можно двигать в любую точку страницы и тянуть за любую из восьми сторон.
    function setWindowVars(x, y, w, h) {
        if (!hub) return;
        // Свободная позиция задаётся left/top, поэтому угловые якоря снимаем.
        hub.style.setProperty('--s777-right', 'auto');
        hub.style.setProperty('--s777-bottom', 'auto');
        hub.style.setProperty('--s777-x', Math.round(x) + 'px');
        hub.style.setProperty('--s777-y', Math.round(y) + 'px');
        hub.style.setProperty('--s777-w', Math.round(w) + 'px');
        if (Number.isFinite(h) && h > 0) {
            hub.style.setProperty('--s777-h', Math.round(h) + 'px');
            hub.style.setProperty('--s777-maxh', 'none');
        } else {
            try { hub.style.removeProperty('--s777-h'); } catch { /* ignore */ }
            try { hub.style.removeProperty('--s777-maxh'); } catch { /* ignore */ }
        }
    }

    function applyWindowGeometry() {
        if (!hub) return;
        applyPillGeometry();
        // Сначала применяем сохранённые размеры (или убираем переменные,
        // чтобы вернулось значение по умолчанию), затем позиционируем.
        if (Number.isFinite(prefs.w) && prefs.w > 0) hub.style.setProperty('--s777-w', Math.round(prefs.w) + 'px');
        else { try { hub.style.removeProperty('--s777-w'); } catch { /* ignore */ } }
        if (Number.isFinite(prefs.h) && prefs.h > 0) {
            hub.style.setProperty('--s777-h', Math.round(prefs.h) + 'px');
            hub.style.setProperty('--s777-maxh', 'none');
        } else {
            try { hub.style.removeProperty('--s777-h'); } catch { /* ignore */ }
            try { hub.style.removeProperty('--s777-maxh'); } catch { /* ignore */ }
        }

        // Док к углу задаётся CSS-якорями right/bottom, а не вычисленными
        // координатами. Так первый показ сразу попадает в правый нижний угол,
        // не зависит от измерения ещё не отрисованного окна и не «прыгает».
        const dock = CORNERS.indexOf(prefs.pos) >= 0 ? prefs.pos : (prefs.pos === 'free' ? 'free' : 'br');
        if (dock !== 'free') {
            const m = 12;
            try {
                const st = hub.style;
                st.setProperty('--s777-x', 'auto');
                st.setProperty('--s777-y', 'auto');
                st.setProperty('--s777-right', 'auto');
                st.setProperty('--s777-bottom', 'auto');
                if (dock.charAt(1) === 'r') st.setProperty('--s777-right', m + 'px');
                else st.setProperty('--s777-x', m + 'px');
                if (dock.charAt(0) === 'b') st.setProperty('--s777-bottom', m + 'px');
                else st.setProperty('--s777-y', m + 'px');
            } catch { /* ignore */ }
            return;
        }

        const el = currentWindowEl();
        const vp = viewportSize();
        const w = Number.isFinite(prefs.w) && prefs.w > 0
            ? Math.round(prefs.w)
            : Math.round((el && el.offsetWidth) || 360);
        const h = Number.isFinite(prefs.h) && prefs.h > 0
            ? Math.round(prefs.h)
            : Math.round((el && el.offsetHeight) || 0);
        let x = Number.isFinite(prefs.x) ? Math.round(prefs.x) : null;
        let y = Number.isFinite(prefs.y) ? Math.round(prefs.y) : null;
        if (x == null || y == null) {
            // Запасной путь: снова правый нижний угол.
            x = vp.w - w - 12;
            y = Math.max(12, vp.h - (h || 320) - 24);
        } else {
            // После смены окна/монитора хотя бы шапка должна остаться видимой.
            x = clampNum(x, 80 - w, vp.w - 80);
            y = clampNum(y, 0, vp.h - 40);
        }
        setWindowVars(x, y, w, h);
    }

    // Старые имена оставлены для вызовов из ensureHub/prefs-синхронизации.
    const applyHostPosition = applyWindowGeometry;
    const applyHostSize = applyWindowGeometry;

    function resetWindow() {
        prefs.pos = 'br';
        prefs.dock = 'br';
        prefs.x = null;
        prefs.y = null;
        prefs.w = null;
        prefs.h = null;
        prefs.pillX = null;
        prefs.pillY = null;
        savePrefs();
        lastSig = '';
        syncUi();
        return true;
    }

    function onHubPointerDown(e) {
        if (!e || !e.target || typeof e.target.closest !== 'function') return;
        if (typeof e.button === 'number' && e.button !== 0) return;
        const t = e.target;
        // Мини-иконка перетаскивается даже при закрытом окне — это её обычное
        // состояние, поэтому проверка hubOpen идёт после неё.
        const pill = t.closest('.s777-pill');
        if (pill) { startPillDrag(e, pill); return; }
        if (!hubOpen) return;
        const grip = t.closest('.s777-grip');
        if (grip) { startDrag(e, 'resize', grip.getAttribute('data-dir') || 'se'); return; }
        if (!t.closest('.s777-head')) return;
        if (t.closest('button,input,select,a,summary,label')) return;
        startDrag(e, 'move', null);
    }

    // Перетаскивание мини-иконки: жест от 3 px переводит её в свободную
    // позицию (left/top через CSS-переменные). Клик без движения по-прежнему
    // открывает окно — клик после drag подавляется на 300 мс.
    function startPillDrag(e, btn) {
        suppressPillClick = false;
        const rect = btn.getBoundingClientRect();
        pillDragState = {
            pointerId: e.pointerId,
            startX: Number(e.clientX) || 0,
            startY: Number(e.clientY) || 0,
            ox: rect.left,
            oy: rect.top,
            ow: rect.width,
            oh: rect.height,
            moved: false,
            capture: btn,
        };
        try {
            if (typeof btn.setPointerCapture === 'function' && e.pointerId != null) btn.setPointerCapture(e.pointerId);
        } catch { /* ignore */ }
        try {
            win.addEventListener('pointermove', onPillDragMove, true);
            win.addEventListener('pointerup', onPillDragEnd, true);
            win.addEventListener('pointercancel', onPillDragEnd, true);
        } catch { /* ignore */ }
    }

    function onPillDragMove(e) {
        const d = pillDragState;
        if (!d || !e) return;
        const dx = (Number(e.clientX) || 0) - d.startX;
        const dy = (Number(e.clientY) || 0) - d.startY;
        if (!d.moved) {
            if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
            d.moved = true;
        }
        const vp = viewportSize();
        const x = clampNum(d.ox + dx, 0, Math.max(0, vp.w - d.ow));
        const y = clampNum(d.oy + dy, 0, Math.max(0, vp.h - d.oh));
        prefs.dock = 'free';
        prefs.pillX = Math.round(x);
        prefs.pillY = Math.round(y);
        if (hub) {
            hub.setAttribute('data-pos', 'free');
            try {
                hub.style.setProperty('--s777-pill-x', prefs.pillX + 'px');
                hub.style.setProperty('--s777-pill-y', prefs.pillY + 'px');
            } catch { /* ignore */ }
        }
        try { if (e.preventDefault) e.preventDefault(); } catch { /* ignore */ }
    }

    function onPillDragEnd() {
        const d = pillDragState;
        if (!d) return;
        pillDragState = null;
        try {
            win.removeEventListener('pointermove', onPillDragMove, true);
            win.removeEventListener('pointerup', onPillDragEnd, true);
            win.removeEventListener('pointercancel', onPillDragEnd, true);
        } catch { /* ignore */ }
        try {
            if (d.capture && typeof d.capture.releasePointerCapture === 'function' && d.pointerId != null) {
                d.capture.releasePointerCapture(d.pointerId);
            }
        } catch { /* ignore */ }
        if (!d.moved) return;
        // Клик, который браузер пришлёт после pointerup, не должен открывать
        // окно: пользователь только что переместил иконку.
        suppressPillClick = true;
        savePrefs();
    }

    function startDrag(e, mode, dir) {
        const el = currentWindowEl();
        if (!el || !e) return;
        const rect = el.getBoundingClientRect();
        // offsetWidth/Left — layout-пиксели; rect — экранные. Их отношение
        // компенсирует масштаб страницы/зум, чтобы окно шло ровно за курсором.
        const scaleX = rect.width > 0 ? el.offsetWidth / rect.width : 1;
        const scaleY = rect.height > 0 ? el.offsetHeight / rect.height : 1;
        dragState = {
            mode,
            dir,
            pointerId: e.pointerId,
            startX: Number(e.clientX) || 0,
            startY: Number(e.clientY) || 0,
            ox: el.offsetLeft,
            oy: el.offsetTop,
            ow: el.offsetWidth,
            oh: el.offsetHeight,
            scaleX: scaleX || 1,
            scaleY: scaleY || 1,
            moved: false,
            el,
            capture: e.target || null,
        };
        if (mode === 'resize') {
            prefs.pos = 'free';
            prefs.x = dragState.ox;
            prefs.y = dragState.oy;
        }
        try {
            if (dragState.capture && typeof dragState.capture.setPointerCapture === 'function' && e.pointerId != null) {
                dragState.capture.setPointerCapture(e.pointerId);
            }
        } catch { /* ignore */ }
        try { if (e.preventDefault) e.preventDefault(); } catch { /* ignore */ }
        try { if (e.stopPropagation) e.stopPropagation(); } catch { /* ignore */ }
        try {
            win.addEventListener('pointermove', onDragMove, true);
            win.addEventListener('pointerup', onDragEnd, true);
            win.addEventListener('pointercancel', onDragEnd, true);
        } catch { /* ignore */ }
    }

    function onDragMove(e) {
        const d = dragState;
        if (!d || !e) return;
        try { if (e.preventDefault) e.preventDefault(); } catch { /* ignore */ }

        const dx = ((Number(e.clientX) || 0) - d.startX) * d.scaleX;
        const dy = ((Number(e.clientY) || 0) - d.startY) * d.scaleY;
        if (!d.moved) {
            if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
            d.moved = true;
        }

        let x = d.ox, y = d.oy, w = d.ow, h = d.oh;

        if (d.mode === 'move') {
            x = d.ox + dx;
            y = d.oy + dy;
        } else {
            const dir = d.dir || 'se';
            if (dir.indexOf('e') >= 0) w = d.ow + dx;
            if (dir.indexOf('s') >= 0) h = d.oh + dy;
            if (dir.indexOf('w') >= 0) {
                w = d.ow - dx;
                if (w < MIN_WIN_W) { w = MIN_WIN_W; x = d.ox + d.ow - MIN_WIN_W; }
                else x = d.ox + dx;
            }
            if (dir.indexOf('n') >= 0) {
                h = d.oh - dy;
                if (h < MIN_WIN_H) { h = MIN_WIN_H; y = d.oy + d.oh - MIN_WIN_H; }
                else y = d.oy + dy;
            }
            w = Math.max(MIN_WIN_W, w);
            h = Math.max(MIN_WIN_H, h);
            prefs.w = Math.round(w);
            prefs.h = Math.round(h);
        }

        prefs.pos = 'free';
        prefs.x = Math.round(x);
        prefs.y = Math.round(y);
        setWindowVars(prefs.x, prefs.y, prefs.w || w, Number.isFinite(prefs.h) ? prefs.h : null);
    }

    function onDragEnd() {
        const d = dragState;
        if (!d) return;
        dragState = null;
        try {
            win.removeEventListener('pointermove', onDragMove, true);
            win.removeEventListener('pointerup', onDragEnd, true);
            win.removeEventListener('pointercancel', onDragEnd, true);
        } catch { /* ignore */ }
        try {
            if (d.capture && typeof d.capture.releasePointerCapture === 'function' && d.pointerId != null) {
                d.capture.releasePointerCapture(d.pointerId);
            }
        } catch { /* ignore */ }
        if (!d.moved) return;
        savePrefs();
        // После жеста синхронизируем разметку (подсветка пресетов, углы).
        lastSig = '';
        syncUi();
    }

    function setLang(lang) {
        lang = String(lang == null ? '' : lang).toLowerCase();
        if (LANGS.indexOf(lang) < 0) return false;
        prefs.lang = lang;
        savePrefs();
        refreshModuleSnapshots();
        lastSig = '';
        try {
            const nav = shadow && shadow.querySelector('.s777-root');
            if (nav) nav.setAttribute('aria-label', tr('aria.menu'));
        } catch { /* ignore */ }
        refreshMenu();
        syncUi();
        for (const fn of langListeners) {
            try { fn(prefs.lang); } catch { /* ignore */ }
        }
        // Экраны модулей и их копии в iframe перерисовываются сразу.
        for (const [id, spec] of moduleScreens) {
            try {
                if (spec && typeof spec.setLang === 'function') spec.setLang(prefs.lang, ctx(id));
                else if (spec && typeof spec.update === 'function') spec.update(ctx(id));
            } catch { /* ignore */ }
        }
        try {
            if (typeof win.CustomEvent === 'function') {
                win.dispatchEvent(new win.CustomEvent('s777:lang', { detail: { lang: prefs.lang } }));
            }
        } catch { /* ignore */ }
        return true;
    }

    function discardPending() {
        for (const m of MODULES) flags[m.flag] = !!bootFlags[m.flag];
        save();
        refreshMenu();
        lastSig = '';
        syncUi();
    }

    // ------------------------------------------------------------------ API
    const api = {
        version: VERSION,
        isTop,
        modules: modulesSnapshot,
        items,
        i18n,
        mountPanel: (key, node) => {
            if (!key || !node) return false;
            moduleViews.set(key, { node, rev: Date.now(), doc: node.ownerDocument || hubDoc || null });
            lastSig = '';
            syncUi();
            return true;
        },
        unmountPanel: (key) => {
            if (!moduleViews.has(key)) return false;
            moduleViews.delete(key);
            lastSig = '';
            syncUi();
            return true;
        },
        hasPanel: (key) => moduleViews.has(key),
        registerModuleScreen: (id, spec) => {
            if (!id || !spec || typeof spec.mount !== 'function') return false;
            moduleScreens.set(String(id), spec);
            if (moduleViews.has(String(id))) moduleViews.delete(String(id));
            lastSig = '';
            if (hubOpen && activeTab === String(id)) ensureScreenNode(String(id));
            syncUi();
            return true;
        },
        registerScreen: (id, spec) => api.registerModuleScreen(id, spec),
        unregisterModuleScreen: (id) => {
            const key = String(id || '');
            if (!key) return false;
            const had = moduleScreens.delete(key);
            if (moduleViews.has(key)) moduleViews.delete(key);
            lastSig = '';
            syncUi();
            return had;
        },
        unregisterScreen: (id) => api.unregisterModuleScreen(id),
        hasModuleScreen: (key) => moduleScreens.has(String(key || '')),
        hasScreen: (key) => moduleScreens.has(String(key || '')),
        setStatus: (key, status) => {
            if (!key) return false;
            if (status == null) {
                hudState.delete(key);
            } else {
                const s = typeof status === 'string' ? { text: status } : status;
                const text = String(s && s.text != null ? s.text : '');
                if (!text) hudState.delete(key);
                else hudState.set(key, {
                    text,
                    level: String((s && s.level) || 'info'),
                    title: String((s && s.title) || ''),
                });
            }
            if (key === 'speed' && isTop) {
                // Только бейдж пилюли: полная перерисовка окна оторвала бы
                // ползунок скорости от указателя во время перетаскивания.
                try {
                    if (typeof win.setTimeout === 'function') {
                        win.setTimeout(() => { try { refreshPill(); } catch { /* ignore */ } }, 0);
                    }
                } catch { /* ignore */ }
            }
            return true;
        },
        clearStatus: (key) => {
            if (!hudState.has(key)) return false;
            hudState.delete(key);
            if (key === 'speed') lastSig = '';
            return true;
        },
        getStatus: (key) => (hudState.has(key) ? Object.assign({}, hudState.get(key)) : null),
        addStyle: (key, css) => {
            if (!key || !css) return false;
            extraStyles.set(String(key), String(css));
            appendExtraStyle(String(key), css);
            return true;
        },
        onLang: (fn) => {
            if (typeof fn !== 'function') return () => {};
            langListeners.add(fn);
            return () => { langListeners.delete(fn); };
        },
        enabled,
        isRunning,
        get: (key) => flags[key] !== false,
        set: (key, on) => { setFlag(key, on); refreshMenu(); syncUi(); },
        toggle: (key) => toggle(key),
        reset: () => { applySafeDefaults(); refreshMenu(); syncUi(); },
        openPanel,
        togglePanel,
        closePanels,
        openHub,
        toggleHub,
        setCorner,
        getCorner: () => prefs.pos,
        getLang: () => prefs.lang,
        setLang,
        t: (path, vars) => tr(path, vars),
        hasPendingReload: () => pendingChanges().length > 0,
        getPendingChanges: () => pendingChanges().map((m) => m.flag),
        discardPending,
        getActive: () => (hubOpen ? activeTab : ''),
        isHubOpen: () => hubOpen,
        save,
        refreshMenu,
        tick: syncUi,
        reload: () => { try { win.location.reload(); } catch { /* ignore */ } },
        getFlags: () => Object.assign({}, flags),
        getBootFlags: () => Object.assign({}, bootFlags),
        getDefaults: () => Object.assign({}, defaults),
        _menuIds: menuIds,
    };

    // Публикуем API хаба в окно страницы. В Firefox Xray не делает
    // sandbox-функции вызываемыми из страницы, поэтому при наличии cloneInto
    // клонируем API в realm страницы; на Chromium достаточно присваивания.
    try {
        if (typeof cloneInto === 'function') {
            win.__S777_ALL__ = cloneInto(api, win, { cloneFunctions: true });
        } else {
            win.__S777_ALL__ = api;
        }
    } catch {
        try { win.__S777_ALL__ = api; } catch { /* ignore */ }
    }
    try {
        console.log('[777all] hub ' + VERSION + ' · ' + (isTop ? 'top' : 'frame') + ' · lang: ' + prefs.lang +
            ' · modules: ' + items.map((i) => i.key + '=' + (enabled(i.key) ? 'on' : 'off')).join(', '));
    } catch { /* ignore */ }

    // ------------------------------------------------------------------ цикл и жизненный цикл
    function startWatchers() {
        if (!isTop) return;
        const d = win.document;
        try {
            if (!observer && typeof win.MutationObserver === 'function' && d && d.documentElement) {
                // Игра и сторонние виджеты добавляют DOM-узлы постоянно. Без
                // склейки syncUi() запускался бы на каждую такую пачку (до
                // 60 раз в секунду); 250 мс достаточно, чтобы поймать загрузку.
                const queueSync = () => {
                    if (observerSyncTimer !== null) return;
                    try {
                        if (win.document && win.document.hidden) return;
                        observerSyncTimer = win.setTimeout(() => {
                            observerSyncTimer = null;
                            syncUi();
                        }, 250);
                    } catch { observerSyncTimer = null; }
                };
                observer = new win.MutationObserver((muts) => {
                    for (const mu of muts) {
                        if (mu.addedNodes && mu.addedNodes.length) { queueSync(); break; }
                    }
                });
                observer.observe(d.documentElement, { childList: true, subtree: true });
            }
        } catch { /* ignore */ }
        try {
            if (d && typeof d.addEventListener === 'function') {
                d.addEventListener('load', (e) => { if (e && e.target && e.target.tagName === 'IFRAME') syncUi(); }, true);
            }
        } catch { /* ignore */ }
        try {
            win.addEventListener('resize', () => {
                if (resizeRaf) return;
                const sched = typeof win.requestAnimationFrame === 'function' ? win.requestAnimationFrame.bind(win) : (fn) => win.setTimeout(fn, 50);
                resizeRaf = sched(() => { resizeRaf = 0; syncUi(); });
            });
        } catch { /* ignore */ }
    }

    function startUi() {
        if (!isTop) return;
        try { if (!win.document || typeof win.document.createElement !== 'function') return; } catch { return; }
        syncUi();
        startWatchers();
        if (!uiTimer && typeof win.setInterval === 'function') uiTimer = win.setInterval(syncUi, 800);
        try { win.addEventListener('load', syncUi, { once: true }); } catch { /* ignore */ }
    }

    function stopUi() {
        if (uiTimer && typeof win.clearInterval === 'function') { try { win.clearInterval(uiTimer); } catch { /* ignore */ } uiTimer = null; }
        if (observerSyncTimer !== null && typeof win.clearTimeout === 'function') {
            try { win.clearTimeout(observerSyncTimer); } catch { /* ignore */ }
            observerSyncTimer = null;
        }
        if (observer && typeof observer.disconnect === 'function') { try { observer.disconnect(); } catch { /* ignore */ } observer = null; }
    }

    if (isTop) {
        registerMenu();
        startUi();
        try {
            if (typeof GM_addValueChangeListener === 'function') {
                GM_addValueChangeListener(STORE_KEY, (_n, _o, newVal, remote) => {
                    if (!remote || !newVal || typeof newVal !== 'object') return;
                    for (const m of MODULES) {
                        if (Object.prototype.hasOwnProperty.call(newVal, m.flag)) flags[m.flag] = newVal[m.flag] !== false;
                    }
                    refreshMenu(); syncUi();
                });
                GM_addValueChangeListener(PREFS_KEY, (_n, _o, newVal, remote) => {
                    if (!remote || !newVal || typeof newVal !== 'object') return;
                    let changed = false, langChanged = false;
                    if (LANGS.indexOf(newVal.lang) >= 0 && newVal.lang !== prefs.lang) { prefs.lang = newVal.lang; changed = true; langChanged = true; }
                    if ((newVal.theme === 'light' || newVal.theme === 'dark') && newVal.theme !== prefs.theme) { prefs.theme = newVal.theme; applyTheme(); changed = true; }
                    const free = newVal.pos === 'free' && Number.isFinite(newVal.x) && Number.isFinite(newVal.y);
                    if (free) {
                        const nx = Math.round(newVal.x), ny = Math.round(newVal.y);
                        if (prefs.pos !== 'free' || prefs.x !== nx || prefs.y !== ny) {
                            prefs.pos = 'free'; prefs.x = nx; prefs.y = ny; changed = true;
                        }
                    } else if (CORNERS.indexOf(newVal.pos) >= 0 && newVal.pos !== prefs.pos) {
                        prefs.pos = newVal.pos; changed = true;
                    }
                    if (Number.isFinite(newVal.w) && newVal.w > 0 && Math.round(newVal.w) !== prefs.w) { prefs.w = Math.round(newVal.w); changed = true; }
                    if (Number.isFinite(newVal.h) && newVal.h > 0 && Math.round(newVal.h) !== prefs.h) { prefs.h = Math.round(newVal.h); changed = true; }
                    const pillFree = newVal.dock === 'free'
                        && Number.isFinite(newVal.pillX) && Number.isFinite(newVal.pillY);
                    if (pillFree) {
                        const px = Math.round(newVal.pillX), py = Math.round(newVal.pillY);
                        if (prefs.dock !== 'free' || prefs.pillX !== px || prefs.pillY !== py) {
                            prefs.dock = 'free'; prefs.pillX = px; prefs.pillY = py; changed = true;
                        }
                    } else if (CORNERS.indexOf(newVal.dock) >= 0 && newVal.dock !== prefs.dock) {
                        prefs.dock = newVal.dock;
                        changed = true;
                    }
                    if (!hubOpen && typeof newVal.tab === 'string' && MODULES_BY_ID[newVal.tab] && newVal.tab !== prefs.tab) {
                        prefs.tab = newVal.tab; activeTab = newVal.tab; changed = true;
                    }
                    if (!changed) return;
                    refreshModuleSnapshots();
                    lastSig = '';
                    refreshMenu(); syncUi();
                    if (langChanged) {
                        for (const [id, spec] of moduleScreens) {
                            try {
                                if (spec && typeof spec.setLang === 'function') spec.setLang(prefs.lang, ctx(id));
                                else if (spec && typeof spec.update === 'function') spec.update(ctx(id));
                            } catch { /* ignore */ }
                        }
                        // Панели, которые сами подписались на onLang (скорость,
                        // таверна), обновляют подписи без перезагрузки.
                        for (const fn of langListeners) {
                            try { fn(prefs.lang); } catch { /* ignore */ }
                        }
                        try {
                            if (typeof win.CustomEvent === 'function') {
                                win.dispatchEvent(new win.CustomEvent('s777:lang', { detail: { lang: prefs.lang } }));
                            }
                        } catch { /* ignore */ }
                    }
                });
            }
            win.addEventListener('pagehide', () => { unregisterMenu(); stopUi(); });
            win.addEventListener('pageshow', () => { reRegisterMenu(); startUi(); });
            win.document.addEventListener('DOMContentLoaded', () => { reRegisterMenu(); syncUi(); }, { once: true });
            try { win.addEventListener('load', () => { reRegisterMenu(); syncUi(); }, { once: true }); } catch { /* ignore */ }
            for (const delay of [1500, 4000]) {
                try { win.setTimeout(reRegisterMenu, delay); } catch { /* ignore */ }
            }
        } catch { /* ignore */ }
    }

    return api;
})();

// =====================================================================
// Встроенный модуль: Battle Skip (battle-skip.user.js) — флаг «battleSkip»
// =====================================================================
if (__S777.enabled('battleSkip')) {
/*
 * Как это работает
 * ----------------
 * 1. Бой в клиенте устроен так: сервер присылает полный отчёт
 *    (`SC_SingleBattleResult`), клиент заполняет награды, ставит
 *    `FknowRezult = true` и затем проигрывает анимацию по `FBattleInfo`.
 *    Кнопка «Пропустить» не отправляет пакетов — она просто завершает
 *    анимацию: у каждого `TBattleStage` выставляет `FEndStatues = true`
 *    и вызывает `FOnEndBattle`, после чего показывается окно результата.
 *
 * 2. Оригинальный `TBattleHandle.ButtonSkipOnClick` сверяет уровень VIP
 *    (`VipOpenLevel_*` для типа боя) и количество карточек `BattleSkipCard`.
 *    Если VIP не хватает, а карточек нет, кнопка ничего не делает. Скрипт
 *    подменяет этот метод: он всегда пролистывает `FBattleStages`, не
 *    трогая ни VIP, ни карточки. Дополнительно включается сама кнопка
 *    (`Skip = true`), потому что клиент гасит её тем же условием VIP/карточки.
 *
 * 3. Авто-скип использует штатный механизм клиента «не показывать бой этого
 *    типа»: `TBattleHandle.CheckBattleSkip()` возвращает статус из
 *    `TUIWindowBattleSkip.BattleSkipStatus`. Если вернуть `true`, клиент сам
 *    завершает бой сразу после прихода результата (`ResetBattle` →
 *    `OnEndBattle` → `HideReplay`). Скрипт лишь подменяет проверку.
 *
 * 4. Ничего не отправляется на сервер и не обходит шифрование: бой уже
 *    просчитан сервером, меняется только показ анимации. Повторы (`FIsReplay`)
 *    по умолчанию не трогаются.
 *
 * 5. Контролы модуля больше не живут в отдельном плавающем окне. Если загружен
 *    хаб `__S777` (all-in-one), модуль регистрирует экран `battleskip`:
 *    «Free Skip», «Auto Skip», «Skip Now», статус боя и журнал с наградами
 *    рисуются внутри вкладки/экрана хаба. Язык интерфейса — EN по умолчанию,
 *    переключение на RU происходит на лету без перезагрузки.
 */

(function () {
    'use strict';

    // ------------------------------------------------------------------ окружение
    const win = (() => {
        const w = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
        try { return w?.wrappedJSObject || w; } catch { return w; }
    })();

    /* standalone-guard отключён: модуль встроен в suite */


    // Клиент теперь ES-модуль: его namespace не попадает в window.i. Перехватываем
    // play.js и кладём namespace в __NW_GAME__/i, иначе getGame() не найдёт игру.
    (function installGameCapture() {
        const marker = '/*__NW_CAPTURE_V2__*/';
        const inject = (text) => {
            if (typeof text !== 'string' || text.indexOf(marker) >= 0) return text;
            // Поля namespace до boot() не читаем: SLogicsCore/SNetworkCore —
            // ленивые getter'ы, их досрочный вызов навсегда ломает сеть игры
            // ("we.MAPPING_EncryptMap is undefined" → вечное "Initializing player data").
            return text + '\n;' + marker + 'try{var __nw=null;' +
                'var __safe=function(o,k){try{var d=Object.getOwnPropertyDescriptor(o,k);return !!(d&&Object.prototype.hasOwnProperty.call(d,"value")&&d.value);}catch(e){return false;}};' +
                'try{if(typeof i!=="undefined"&&i&&(typeof i==="object"||typeof i==="function"))__nw=i;}catch(e){}' +
                'if(!__nw){try{var __ks=Object.keys(globalThis);for(var __ki=0;__ki<__ks.length;__ki++){var __v=globalThis[__ks[__ki]];' +
                'if(__v&&typeof __v==="object"&&__safe(__v,"SLogicsCore")&&__safe(__v,"SNetworkCore")){__nw=__v;break;}}}catch(e){}}' +
                'if(__nw){globalThis.__NW_GAME__=__nw;globalThis.i=__nw;try{console.log("[battle-skip] game captured");}catch(e){}}' +
                '}catch(e){try{console.warn("[battle-skip] capture error",e);}catch(e2){}}\n';
        };

        // Firefox (Xray vision): функции и объекты нельзя просто присвоить
        // объекту страницы — их нужно экспортировать (exportFunction) или
        // клонировать (cloneInto). На Chromium эти помощники возвращают вход
        // как есть, поэтому поведение там не меняется.
        const hasFFExport = typeof exportFunction === 'function';
        const toPageFn = (fn, w) => {
            if (typeof fn !== 'function' || !hasFFExport) return fn;
            const target = w?.wrappedJSObject || w;
            try {
                return exportFunction(fn, target, { allowCrossOriginArguments: true });
            } catch {
                try { return exportFunction(fn, target); } catch { return fn; }
            }
        };
        const defineOnPage = (w, obj, prop, desc) => {
            const target = obj?.wrappedJSObject || obj;
            if (!target) return false;
            const prep = {};
            if ('configurable' in desc) prep.configurable = desc.configurable;
            if ('enumerable' in desc) prep.enumerable = desc.enumerable;
            if ('writable' in desc) prep.writable = desc.writable;
            if ('value' in desc) prep.value = typeof desc.value === 'function' ? toPageFn(desc.value, w) : desc.value;
            if ('get' in desc && typeof desc.get === 'function') prep.get = toPageFn(desc.get, w);
            if ('set' in desc && typeof desc.set === 'function') prep.set = toPageFn(desc.set, w);
            try {
                if (hasFFExport && w?.Object) {
                    const pageDesc = new w.Object();
                    for (const k of Object.keys(prep)) pageDesc[k] = prep[k];
                    w.Object.defineProperty(target, prop, pageDesc);
                } else {
                    Object.defineProperty(target, prop, prep);
                }
                return true;
            } catch { return false; }
        };
        const setOnPage = (w, obj, prop, value) => defineOnPage(w, obj, prop, {
            configurable: true, enumerable: true, writable: true, value,
        });

        const install = (w) => {
            if (!w) return;
            try {
                if (w.__S777_CAPTURE_INSTALLED__) return;
                w.__S777_CAPTURE_INSTALLED__ = true;
            } catch { return; }
            try {
                if (typeof w.fetch === 'function' && !w.__S777_FETCH_HOOKED__) {
                    const nativeFetch = w.fetch.bind(w);
                    const hookedFetch = function (input, init) {
                        let url = '';
                        try { url = typeof input === 'string' ? input : (input && input.url) || ''; } catch { /* ignore */ }
                        if (!/play\.js(?:[?#]|$)/i.test(url)) return nativeFetch(input, init);
                        return nativeFetch(input, init).then((res) => {
                            if (!res || !res.ok) return res;
                            return res.text().then((text) => {
                                let headers;
                                try { headers = new w.Headers(res.headers); headers.delete('content-length'); } catch { /* ignore */ }
                                return new w.Response(inject(text), {
                                    status: res.status, statusText: res.statusText, headers,
                                });
                            });
                        });
                    };
                    if (setOnPage(w, w, 'fetch', hookedFetch)) w.__S777_FETCH_HOOKED__ = true;
                }
            } catch { /* ignore */ }
            try {
                const proto = w.HTMLScriptElement && w.HTMLScriptElement.prototype;
                const desc = proto && Object.getOwnPropertyDescriptor(proto, 'src');
                if (desc && typeof desc.set === 'function' && !proto.__S777_SRC_HOOKED__) {
                    const nativeSet = desc.set;
                    const srcDesc = {
                        configurable: true,
                        enumerable: desc.enumerable,
                        get() { return desc.get.call(this); },
                        set(value) {
                            try {
                                if (typeof value === 'string' && /play\.js(?:[?#]|$)/i.test(value) && !this.__S777_SRC_HANDLED__) {
                                    this.__S777_SRC_HANDLED__ = true;
                                    const el = this;
                                    w.fetch(value, { credentials: 'same-origin' }).then((r) => r.text()).then((text) => {
                                        const url = w.URL.createObjectURL(new w.Blob([inject(text)], { type: 'text/javascript' }));
                                        nativeSet.call(el, url);
                                        el.addEventListener('load', () => {
                                            try { w.URL.revokeObjectURL(url); } catch { /* ignore */ }
                                        }, { once: true });
                                    }).catch(() => nativeSet.call(el, value));
                                    return;
                                }
                            } catch { /* ignore */ }
                            nativeSet.call(this, value);
                        },
                    };
                    if (defineOnPage(w, proto, 'src', srcDesc)) proto.__S777_SRC_HOOKED__ = true;
                }
            } catch { /* ignore */ }
            // Некоторые загрузчики ставят src через setAttribute.
            try {
                const elProto = w.Element && w.Element.prototype;
                if (elProto && typeof elProto.setAttribute === 'function' && !elProto.__S777_ATTR_HOOKED__) {
                    const nativeAttr = elProto.setAttribute;
                    const hookedAttr = function (name, value) {
                        try {
                            if (String(name).toLowerCase() === 'src' && this && this.tagName === 'SCRIPT' &&
                                typeof value === 'string' && /play\.js(?:[?#]|$)/i.test(value) && !this.__S777_SRC_HANDLED__) {
                                this.__S777_SRC_HANDLED__ = true;
                                const el = this;
                                w.fetch(value, { credentials: 'same-origin' }).then((r) => r.text()).then((text) => {
                                    const url = w.URL.createObjectURL(new w.Blob([inject(text)], { type: 'text/javascript' }));
                                    nativeAttr.call(el, name, url);
                                    el.addEventListener('load', () => {
                                        try { w.URL.revokeObjectURL(url); } catch { /* ignore */ }
                                    }, { once: true });
                                }).catch(() => nativeAttr.call(el, name, value));
                                return;
                            }
                        } catch { /* ignore */ }
                        return nativeAttr.call(this, name, value);
                    };
                    if (setOnPage(w, elProto, 'setAttribute', hookedAttr)) elProto.__S777_ATTR_HOOKED__ = true;
                }
            } catch { /* ignore */ }
        };
        const scan = (w, depth) => {
            if (!w || depth > 8) return;
            install(w);
            try {
                for (let n = 0; n < w.frames.length; n++) scan(w.frames[n], depth + 1);
            } catch { /* cross-origin */ }
        };
        try { scan(win.top || win, 0); } catch { /* ignore */ }
        try { setInterval(() => { try { scan(win.top || win, 0); } catch { /* ignore */ } }, 1000); } catch { /* ignore */ }
    })();

    function log(...args) {
        try { console.log('[battle-skip]', ...args); } catch { /* ignore */ }
    }

    // Firefox (Xray vision): методы объекта/прототипа страницы нельзя
    // переопределять обычным присваиванием — их нужно экспортировать в realm
    // страницы (exportFunction) и ставить через defineProperty. На Chromium
    // помощники работают как обычное присваивание.
    const BS_HAS_FF = typeof exportFunction === 'function';
    const bsExported = new WeakSet();
    function bsToPageFn(fn) {
        if (typeof fn !== 'function' || !BS_HAS_FF) return fn;
        if (bsExported.has(fn)) return fn;
        const target = win?.wrappedJSObject || win;
        let res = fn;
        try { res = exportFunction(fn, target, { allowCrossOriginArguments: true }); }
        catch { try { res = exportFunction(fn, target); } catch { res = fn; } }
        bsExported.add(res);
        return res;
    }
    function bsDefineOnPage(obj, prop, desc) {
        const target = obj?.wrappedJSObject || obj;
        if (!target) return false;
        const prep = {};
        if ('configurable' in desc) prep.configurable = desc.configurable;
        if ('enumerable' in desc) prep.enumerable = desc.enumerable;
        if ('writable' in desc) prep.writable = desc.writable;
        if ('value' in desc) prep.value = typeof desc.value === 'function' ? bsToPageFn(desc.value) : desc.value;
        if ('get' in desc && typeof desc.get === 'function') prep.get = bsToPageFn(desc.get);
        if ('set' in desc && typeof desc.set === 'function') prep.set = bsToPageFn(desc.set);
        try {
            if (BS_HAS_FF && win?.Object) {
                const pageDesc = new win.Object();
                for (const k of Object.keys(prep)) pageDesc[k] = prep[k];
                win.Object.defineProperty(target, prop, pageDesc);
            } else {
                Object.defineProperty(target, prop, prep);
            }
            return true;
        } catch { return false; }
    }
    function bsSetOnPage(obj, prop, value) {
        return bsDefineOnPage(obj, prop, { configurable: true, enumerable: true, writable: true, value });
    }
    // Публикация объекта с методами в окно страницы. В Firefox обычное
    // присваивание не делает sandbox-функции вызываемыми из страницы, поэтому
    // клонируем объект в realm страницы (cloneFunctions). На Chromium и в Node
    // cloneInto отсутствует — возвращаем объект как есть.
    function bsPublishToPage(obj) {
        if (!obj || typeof obj !== 'object') return obj;
        if (typeof cloneInto !== 'function') return obj;
        try { return cloneInto(obj, win, { cloneFunctions: true }); } catch { return obj; }
    }

    const CFG_KEY = 'bs_cfg_v1';
    // Дублируем настройки в GM-хранилище: оно общее для всех фреймов и вкладок
    // одного origin и работает даже там, где Xray мешает делиться объектом
    // верхнего окна (Firefox). Без этого галочки хаба и патч в iframe могли
    // разъехаться.
    const CFG_GM_KEY = 'bs_cfg_gm_v1';

    function num(v, def = 0) {
        const n = Number(v);
        return Number.isFinite(n) ? n : def;
    }

    function loadJSON(key, def) {
        try {
            const raw = win.localStorage && win.localStorage.getItem(key);
            if (!raw) return def;
            const v = JSON.parse(raw);
            return v == null ? def : v;
        } catch { return def; }
    }
    function saveJSON(key, value) {
        try { win.localStorage && win.localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
    }

    function readCfgGM() {
        try {
            if (typeof GM_getValue !== 'function') return null;
            const raw = GM_getValue(CFG_GM_KEY, null);
            if (!raw) return null;
            const v = typeof raw === 'string' ? JSON.parse(raw) : raw;
            return v && typeof v === 'object' ? v : null;
        } catch { return null; }
    }
    function broadcastCfg() {
        try { if (typeof GM_setValue === 'function') GM_setValue(CFG_GM_KEY, JSON.stringify(cfg)); } catch { /* ignore */ }
    }

    const defaultCfg = {
        freeSkip: true,        // кнопка скипа работает без VIP и карточек
        autoSkip: false,       // пропускать бой сразу после прихода результата
        skipReplays: false,    // не трогать повторы боёв
    };

    // Скрипт выполняется и в верхнем окне, и в игровом iframe. Патч может
    // наложить одна копия, а экран хаба создать другая — тогда галочки меняли бы
    // cfg только у владельца экрана, и настройка применялась бы лишь после
    // перезагрузки. Держим cfg/state в одном объекте верхнего окна.
    const sharedHost = (() => {
        try {
            const t = win.top;
            if (t && t.document) return t;
        } catch { /* cross-origin */ }
        return win;
    })();
    const shared = (() => {
        try {
            const s = sharedHost.__S777_BS_SHARED__;
            if (s && typeof s === 'object') return s;
        } catch { /* ignore */ }
        const s = {};
        try { sharedHost.__S777_BS_SHARED__ = s; } catch { /* ignore */ }
        return s;
    })();

    if (!shared.cfg || typeof shared.cfg !== 'object') {
        shared.cfg = Object.assign({}, defaultCfg, loadJSON(CFG_KEY, {}), readCfgGM() || {});
    }
    // Новая версия модуля могла добавить ключи — добираем, не затирая выбор.
    for (const k of Object.keys(defaultCfg)) {
        if (shared.cfg[k] === undefined) shared.cfg[k] = defaultCfg[k];
    }
    const cfg = shared.cfg;

    // Изменения из другой вкладки/фрейма применяем на лету (Chromium и Firefox).
    if (typeof GM_addValueChangeListener === 'function') {
        try {
            GM_addValueChangeListener(CFG_GM_KEY, (_n, _o, newVal) => {
                try {
                    const v = typeof newVal === 'string' ? JSON.parse(newVal) : newVal;
                    if (v && typeof v === 'object') {
                        Object.assign(cfg, v);
                        try { updateScreen(); } catch { /* ignore */ }
                    }
                } catch { /* ignore */ }
            });
        } catch { /* ignore */ }
    }

    const state = shared.state || (shared.state = {
        handle: null,
        enterType: 0,
        status: '',
        log: [],
        battle: null,
        battleSeq: 0,
        lastSkip: null,
        inResult: false,
    });

    // ------------------------------------------------------------------ i18n
    // EN — язык первого запуска. Переключение EN/RU полностью runtime:
    // хаб вызывает update() экрана, и все подписи перерисовываются.
    const DEFAULT_LANG = 'en';
    const LANGS = ['en', 'ru'];
    const I18N = {
        en: {
            'ui.title': 'Battle',
            'ui.free': 'Free skip',
            'ui.freeHint': 'Skip without VIP or skip cards.',
            'ui.auto': 'Auto-skip',
            'ui.autoHint': 'Skip instantly after the result arrives.',
            'ui.now': 'Skip current battle',
            'ui.logTitle': 'Battle log',
            'ui.logEmpty': 'No battles yet.',
            'hint.free': 'The skip button works without VIP and without skip cards.',
            'hint.auto': 'Finish the battle as soon as the result arrives.',
            'hint.now': 'Skip the current battle.',
            'status.waiting': 'Waiting for game',
            'status.idle': 'No active battle',
            'status.battle': 'Battle in progress: {stages} stage(s)',
            'status.ended': 'Battle finished',
            'log.patched': 'Client found, patch applied',
            'log.freeOn': 'Free skip: on',
            'log.freeOff': 'Free skip: off',
            'log.autoOn': 'Auto-skip: on',
            'log.autoOff': 'Auto-skip: off',
            'log.nothing': 'No battle — nothing to skip',
            'log.stages': 'Skipped: {n} stage(s)',
            'log.autoSkipped': 'Auto-skip: battle skipped',
            'log.battle': 'Battle #{seq}: {parts}',
            'log.win': 'victory',
            'log.loss': 'defeat',
            'log.type': 'type {type}',
            'log.monsters': 'monsters {n}',
            'log.replay': 'replay',
            'log.auto': 'auto-skip',
            'log.rewards': 'rewards: {list}',
            'reward.fallback': 'type {type} #{id}',
            'reward.more': '… {n} more',
        },
        ru: {
            'ui.title': 'Скип боя',
            'ui.free': 'Бесплатный скип',
            'ui.freeHint': 'Пропуск без VIP и карточек скипа.',
            'ui.auto': 'Авто-скип',
            'ui.autoHint': 'Пропускать бой сразу после результата.',
            'ui.now': 'Пропустить текущий бой',
            'ui.logTitle': 'Журнал боёв',
            'ui.logEmpty': 'Пока нет боёв.',
            'hint.free': 'Кнопка пропуска работает без VIP и без карточек скипа.',
            'hint.auto': 'Завершать бой сразу после прихода результата.',
            'hint.now': 'Пропустить текущий бой.',
            'status.waiting': 'Ожидание игры',
            'status.idle': 'Нет активного боя',
            'status.battle': 'Идёт бой: {stages} этап(ов)',
            'status.ended': 'Бой завершён',
            'log.patched': 'Клиент найден, патч наложен',
            'log.freeOn': 'Бесплатный скип: вкл',
            'log.freeOff': 'Бесплатный скип: выкл',
            'log.autoOn': 'Авто-скип: вкл',
            'log.autoOff': 'Авто-скип: выкл',
            'log.nothing': 'Боя нет — пропускать нечего',
            'log.stages': 'Пропущено этапов: {n}',
            'log.autoSkipped': 'Авто-скип: бой пропущен',
            'log.battle': 'Бой #{seq}: {parts}',
            'log.win': 'победа',
            'log.loss': 'поражение',
            'log.type': 'тип {type}',
            'log.monsters': 'мобов {n}',
            'log.replay': 'повтор',
            'log.auto': 'авто-скип',
            'log.rewards': 'награды: {list}',
            'reward.fallback': 'тип {type} #{id}',
            'reward.more': '… ещё {n}',
        },
    };

    function normLang(value) {
        const v = String(value == null ? '' : value).toLowerCase();
        return LANGS.indexOf(v) >= 0 ? v : DEFAULT_LANG;
    }

    function currentLang() {
        try {
            const api = sharedHost && sharedHost.__S777_ALL__;
            if (api && typeof api.getLang === 'function') return normLang(api.getLang());
            if (sharedHost && sharedHost.__S777_LANG__ != null) return normLang(sharedHost.__S777_LANG__);
        } catch { /* ignore */ }
        return normLang(shared.lang);
    }

    function t(key, vars, lang) {
        const code = normLang(lang || currentLang());
        const table = I18N[code] || I18N[DEFAULT_LANG];
        let out = table[key];
        if (out == null) out = I18N[DEFAULT_LANG][key];
        if (out == null) out = String(key);
        if (vars) {
            for (const k of Object.keys(vars)) out = out.split('{' + k + '}').join(String(vars[k]));
        }
        return out;
    }

    // ------------------------------------------------------------------ поиск игры
    let gameKeyCache = null;
    let gameObjCache = null;

    // SLogicsCore/SNetworkCore регистрируются ленивыми getter'ами: читать их
    // до boot() нельзя (иначе сеть игры ломается и загрузка зависает).
    function dataProp(obj, key) {
        try {
            const d = Object.getOwnPropertyDescriptor(obj, key);
            return d && Object.prototype.hasOwnProperty.call(d, 'value') ? d.value : undefined;
        } catch { return undefined; }
    }

    function looksLikeGame(obj) {
        try {
            if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return false;
            return !!dataProp(obj, 'SLogicsCore') && !!dataProp(obj, 'SNetworkCore');
        } catch { return false; }
    }

    // Клиент теперь ES-модуль: namespace не лежит в window.i, его кладёт сюда
    // shell после перехвата play.js. Игру ищем и в same-origin iframe.
    function gameFromWindow(w) {
        try {
            if (looksLikeGame(w.__NW_GAME__)) return w.__NW_GAME__;
            if (looksLikeGame(w.i)) return w.i;
        } catch { /* cross-origin */ }
        return null;
    }

    function getGameDeep() {
        const seen = new Set();
        const scan = (w, depth) => {
            if (!w || depth > 6 || seen.has(w)) return null;
            seen.add(w);
            const direct = gameFromWindow(w);
            if (direct) return direct;
            try {
                const frames = w.frames;
                for (let n = 0; n < frames.length; n++) {
                    const found = scan(frames[n], depth + 1);
                    if (found) return found;
                }
            } catch { /* cross-origin */ }
            return null;
        };
        try { return scan(win.top || win, 0); } catch { return null; }
    }

    function getGame() {
        if (looksLikeGame(gameObjCache)) return gameObjCache;
        if (gameKeyCache) {
            try {
                const cached = win[gameKeyCache];
                if (looksLikeGame(cached)) {
                    gameObjCache = cached;
                    return cached;
                }
            } catch { /* ignore */ }
            gameKeyCache = null;
        }
        const known = ['i', 'game', '__game', 'Game', 'app', '__nwGame', '__NW_GAME__'];
        for (let n = 0; n < known.length; n++) {
            try {
                const value = win[known[n]];
                if (looksLikeGame(value)) {
                    gameKeyCache = known[n];
                    gameObjCache = value;
                    return value;
                }
            } catch { /* ignore */ }
        }
        try {
            const keys = Object.keys(win);
            for (let n = 0; n < keys.length; n++) {
                const key = keys[n];
                if (known.indexOf(key) >= 0) continue;
                let value;
                try { value = win[key]; } catch { continue; }
                if (looksLikeGame(value)) {
                    gameKeyCache = key;
                    gameObjCache = value;
                    return value;
                }
            }
        } catch { /* ignore */ }
        const deep = getGameDeep();
        if (deep) {
            gameObjCache = deep;
            return deep;
        }
        return null;
    }

    // ------------------------------------------------------------------ патчи клиента
    let autoTimer = 0;

    function skipStageList(handle) {
        const stages = (handle && handle.FBattleStages) || [];
        let done = 0;
        for (let i = 0; i < stages.length; i++) {
            const stage = stages[i];
            if (!stage) continue;
            try {
                if (typeof stage.ButtonSkipOnClick === 'function') {
                    stage.ButtonSkipOnClick();
                    done++;
                } else if (!stage.FEndStatues) {
                    stage.FEndStatues = true;
                    if (typeof stage.FOnEndBattle === 'function') stage.FOnEndBattle(stage);
                    done++;
                }
            } catch (err) { log('stage skip', err); }
        }
        return done;
    }

    function scheduleSkip(handle) {
        if (!handle) return;
        try { if (autoTimer) clearTimeout(autoTimer); } catch { /* ignore */ }
        autoTimer = setTimeout(() => {
            autoTimer = 0;
            try {
                if (!handle.FBattleStages || !handle.FBattleStages.length) return;
                handle.ButtonSkipOnClick(null);
                addLog(t('log.autoSkipped'));
                refreshStatus();
                updatePanel();
            } catch (err) { log('auto skip', err); }
        }, 250);
    }

    // ------------------------------------------------------------------ журнал боёв
    // Название типа боя берём из статических констант TBattleHandle, чтобы в
    // журнале было «CAMP/TREASUREMAP/...», а не голое число.
    function enterTypeName(value) {
        const v = num(value);
        if (!v) return '';
        try {
            const T = (getGame() || {}).TBattleHandle;
            if (T) {
                const keys = Object.getOwnPropertyNames(T);
                for (let i = 0; i < keys.length; i++) {
                    const key = keys[i];
                    if (key.indexOf('ENTER_TYPE_') !== 0) continue;
                    let cv = 0;
                    try { cv = num(T[key]); } catch { continue; }
                    if (cv === v) return key.slice('ENTER_TYPE_'.length);
                }
            }
        } catch { /* ignore */ }
        return '#' + v;
    }

    // Награды боя: TItems (FReward) — плоский список Type/ID/Count. Имя берём
    // из STRING_COMMON, а если его нет — показываем тип и номер.
    function rewardItems(handle) {
        const out = [];
        let items = null;
        try { items = (handle && handle.FReward && (handle.FReward.Items || handle.FReward.FItems)) || []; } catch { /* ignore */ }
        let g = null;
        try { g = getGame(); } catch { /* ignore */ }
        for (let i = 0; i < items.length && out.length < 6; i++) {
            const it = items[i];
            if (!it) continue;
            let type = 0, id = 0, count = 1;
            try { type = num(it.Type); } catch { /* ignore */ }
            try { id = num(it.ID); } catch { /* ignore */ }
            try { count = num(it.Count, 1); } catch { /* ignore */ }
            if (!count) count = 1;
            let name = '';
            try {
                if (g && g.STRING_COMMON && typeof g.STRING_COMMON.GetItemNameByType === 'function') {
                    name = String(g.STRING_COMMON.GetItemNameByType(type, id) || '');
                }
            } catch { /* ignore */ }
            out.push((name || t('reward.fallback', { type, id })) + ' ×' + count);
        }
        if (items.length > 6) out.push(t('reward.more', { n: items.length - 6 }));
        return out;
    }

    function logBattleResult(handle) {
        if (!handle) return;
        const now = Date.now();
        // Новый пакет результата — это новый бой. Дублируется только путь
        // «пакет + OnEndBattle», и его гасит logBattleEnd (по записи state.battle).

        const winFlag = (() => { try { return !!handle.FIsWin; } catch { return false; } })();
        const type = enterTypeName((() => { try { return handle.FEnterType; } catch { return 0; } })());
        const monsters = (() => { try { return num(handle.FMonsterCount); } catch { return 0; } })();
        const replay = (() => { try { return !!handle.FIsReplay; } catch { return false; } })();
        const rewards = rewardItems(handle);
        const skipped = !!(state.lastSkip && state.lastSkip.handle === handle &&
            now - state.lastSkip.at < 1500 && state.lastSkip.auto);
        state.lastSkip = null;

        state.battleSeq = num(state.battleSeq) + 1;
        state.battle = {
            seq: state.battleSeq, handle, at: now, ended: false,
            win: winFlag, type, monsters, replay, rewards,
        };

        const parts = [winFlag ? t('log.win') : t('log.loss')];
        if (type) parts.push(t('log.type', { type }));
        if (monsters) parts.push(t('log.monsters', { n: monsters }));
        if (replay) parts.push(t('log.replay'));
        if (skipped) parts.push(t('log.auto'));
        let line = t('log.battle', { seq: state.battleSeq, parts: parts.join(', ') });
        if (rewards.length) line += ' · ' + t('log.rewards', { list: rewards.join(', ') });
        addLog(line);
    }

    // OnEndBattle клиент вызывает несколько раз за бой; запись о результате уже
    // есть — просто помечаем бой завершённым.
    function logBattleEnd(handle) {
        if (!handle) return;
        // Авто-скип: клиент вызывает OnEndBattle прямо внутри обработчика
        // результата, до того как мы запишем бой. Не логируем здесь — запись
        // сделает PacketPerform_SC_SingleBattleResult сразу после оригинала.
        if (state.inResult) return;
        let know = false;
        try { know = !!handle.FknowRezult; } catch { /* ignore */ }
        if (!know) return;
        const b = state.battle;
        if (b && b.handle === handle) {
            b.ended = true;
            return;
        }
        // Результат пришёл не через SingleBattleResult — фиксируем хотя бы итог.
        logBattleResult(handle);
        if (state.battle) state.battle.ended = true;
    }

    function ensurePatched(g) {
        try {
            const Handle = g && g.TBattleHandle;
            const proto = Handle && Handle.prototype;
            if (!proto || proto.__bsPatched) return false;

            // 1. Кнопка скипа: без проверки VIP и карточек.
            const origSkip = proto.ButtonSkipOnClick;
            if (typeof origSkip === 'function') {
                bsSetOnPage(proto, 'ButtonSkipOnClick', function (e) {
                    state.handle = this;
                    if (!cfg.freeSkip) {
                        try { return origSkip.apply(this, arguments); }
                        catch (err) { log('vanilla skip', err); }
                        return undefined;
                    }
                    try {
                        const done = skipStageList(this);
                        if (done > 0) {
                            addLog(t('log.stages', { n: done }));
                            refreshStatus();
                            updatePanel();
                            return undefined;
                        }
                    } catch (err) { log('free skip', err); }
                    return undefined;
                });
            }

            // 2. Клиент гасит кнопку по VIP/карточкам в `LoadResourcesEnd`.
            //    Заставляем её быть активной и (при авто-скипе) страхуемся
            //    таймером, если бой всё же дошёл до анимации.
            const origLoad = proto.LoadResourcesEnd;
            if (typeof origLoad === 'function') {
                bsSetOnPage(proto, 'LoadResourcesEnd', function () {
                    const out = origLoad.apply(this, arguments);
                    try {
                        state.handle = this;
                        state.enterType = num(this.FEnterType);
                        // Новый бой: старая запись о результате больше не нужна,
                        // чтобы OnEndBattle не принял её за текущий бой.
                        try { if (!this.FknowRezult) state.battle = null; } catch { /* ignore */ }
                        if (cfg.freeSkip) this.Skip = true;
                        if (cfg.autoSkip) scheduleSkip(this);
                        refreshStatus();
                        updatePanel();
                    } catch (err) { log('load end', err); }
                    return out;
                });
            }

            // 3. Сеттер `Skip` в клиенте включает/выключает кнопку.
            const skipDesc = Object.getOwnPropertyDescriptor(proto, 'Skip');
            if (skipDesc && typeof skipDesc.get === 'function' && typeof skipDesc.set === 'function') {
                bsDefineOnPage(proto, 'Skip', {
                    configurable: true,
                    enumerable: skipDesc.enumerable,
                    get: skipDesc.get,
                    set(v) {
                        try { skipDesc.set.call(this, cfg.freeSkip ? true : v); }
                        catch (err) { log('skip setter', err); }
                    },
                });
            }

            // 4. Авто-скип: штатная проверка «не показывать бой этого типа».
            const origCheck = proto.CheckBattleSkip;
            if (typeof origCheck === 'function') {
                bsSetOnPage(proto, 'CheckBattleSkip', function () {
                    state.handle = this;
                    try {
                        if (cfg.autoSkip && (!this.FIsReplay || cfg.skipReplays)) {
                            state.lastSkip = { at: Date.now(), handle: this, auto: true };
                            return true;
                        }
                    } catch { /* ignore */ }
                    return origCheck.apply(this, arguments);
                });
            }

            // 5. Журнал боёв: серверный результат приходит этим пакетом —
            //    в нём есть победа/поражение и список наград.
            const origResult = proto.PacketPerform_SC_SingleBattleResult;
            if (typeof origResult === 'function') {
                bsSetOnPage(proto, 'PacketPerform_SC_SingleBattleResult', function (e) {
                    state.handle = this;
                    let out;
                    state.inResult = true;
                    try {
                        out = origResult.apply(this, arguments);
                    } catch (err) {
                        state.inResult = false;
                        log('battle result', err);
                        throw err;
                    }
                    state.inResult = false;
                    try { logBattleResult(this); } catch (err) { log('battle log', err); }
                    return out;
                });
            }

            // 6. Завершение боя (в том числе авто-скип) — тоже в журнал.
            const origEnd = proto.OnEndBattle;
            if (typeof origEnd === 'function') {
                bsSetOnPage(proto, 'OnEndBattle', function (e) {
                    const out = origEnd.apply(this, arguments);
                    try { logBattleEnd(this); } catch (err) { log('battle end', err); }
                    return out;
                });
            }

            bsSetOnPage(proto, '__bsPatched', true);
            addLog(t('log.patched'));
            return true;
        } catch (err) {
            log('patch', err);
            return false;
        }
    }

    function skipNow() {
        const handle = state.handle;
        if (!handle || !handle.FBattleStages || !handle.FBattleStages.length) {
            addLog(t('log.nothing'));
            refreshStatus();
            updatePanel();
            return false;
        }
        try {
            handle.ButtonSkipOnClick(null);
            refreshStatus();
            updatePanel();
            return true;
        } catch (err) {
            log('skip now', err);
            return false;
        }
    }

    // ------------------------------------------------------------------ экран хаба
    // Отдельного плавающего окна больше нет: модуль регистрирует экран в хабе
    // __S777. Если хаба нет, доступен ручной mount(host) через публичный API.
    const ui = shared.ui || (shared.ui = {
        host: null,
        root: null,
        free: null,
        auto: null,
        now: null,
        status: null,
        log: null,
    });

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function isGameFrame() {
        try { return !!looksLikeGame(getGame()); } catch { return false; }
    }

    function addLog(line) {
        try {
            state.log.push(new Date().toLocaleTimeString() + ' ' + line);
            if (state.log.length > 80) state.log.splice(0, state.log.length - 80);
        } catch { /* ignore */ }
        // Дублируем в общий журнал suite: там строки помечаются «[Скип боя]».
        log(line);
    }

    function readVip() {
        try {
            const g = getGame();
            const ch = g && g.SLogicsCore && g.SLogicsCore.Character;
            return { vip: num(ch && ch.VipLevel), cards: 0 };
        } catch { return { vip: 0, cards: 0 }; }
    }

    function refreshStatus() {
        let text = t('status.idle');
        try {
            const handle = state.handle;
            if (!getGame()) {
                text = t('status.waiting');
            } else if (handle && handle.FBattleStages && handle.FBattleStages.length) {
                const v = readVip();
                let cards = 0;
                try { cards = num(handle.GetSkipCardNum && handle.GetSkipCardNum()); } catch { /* ignore */ }
                text = t('status.battle', { stages: handle.FBattleStages.length, vip: v.vip, cards });
            } else if (handle) {
                text = t('status.ended');
            }
        } catch { /* ignore */ }
        state.status = text;
        if (ui.root && ui.status) ui.status.textContent = text;
        return text;
    }

    function setText(sel, text) {
        if (!ui.root) return;
        try {
            const el = ui.root.querySelector(sel);
            if (el) el.textContent = text;
        } catch { /* ignore */ }
    }

    function updateScreen(ctx) {
        const lang = normLang(ctx && ctx.lang ? ctx.lang : currentLang());
        shared.lang = lang;
        if (!ui.root) return false;
        try {
            setText('[data-bs-text="free"]', t('ui.free', null, lang));
            setText('[data-bs-text="freeHint"]', t('ui.freeHint', null, lang));
            setText('[data-bs-text="auto"]', t('ui.auto', null, lang));
            setText('[data-bs-text="autoHint"]', t('ui.autoHint', null, lang));
            setText('[data-bs-text="now"]', t('ui.now', null, lang));
            setText('[data-bs-text="logTitle"]', t('ui.logTitle', null, lang));
            const freeLabel = ui.root.querySelector('[data-bs-label="free"]');
            const autoLabel = ui.root.querySelector('[data-bs-label="auto"]');
            if (freeLabel) freeLabel.title = t('hint.free', null, lang);
            if (autoLabel) autoLabel.title = t('hint.auto', null, lang);
            if (ui.now) ui.now.title = t('hint.now', null, lang);
            if (ui.free) ui.free.checked = !!cfg.freeSkip;
            if (ui.auto) ui.auto.checked = !!cfg.autoSkip;
            if (ui.status) ui.status.textContent = refreshStatus();
            if (ui.log) ui.log.textContent = state.log.length ? state.log.join('\n') : t('ui.logEmpty', null, lang);
        } catch { /* ignore */ }
        return true;
    }

    function destroyScreen() {
        try { if (ui.root && ui.root.remove) ui.root.remove(); } catch { /* ignore */ }
        ui.host = null; ui.root = null; ui.free = null; ui.auto = null;
        ui.now = null; ui.status = null; ui.log = null;
    }

    function mountScreen(host, ctx) {
        if (!host) return false;
        try {
            if (ui.host === host && ui.root && (!host.contains || host.contains(ui.root))) {
                updateScreen(ctx);
                return true;
            }
        } catch { /* ignore */ }
        destroyScreen();
        const doc = host.ownerDocument || docOf(host) || document;
        const root = doc.createElement('div');
        root.className = 's777-module s777-screen s777-bs';
        root.setAttribute('data-s777-module', 'battleskip');
        root.innerHTML = [
            '<label class="s777-toggle" data-bs-label="free">',
            '  <span class="s777-toggle-main"><span class="s777-toggle-title" data-bs-text="free"></span>',
            '  <span class="s777-toggle-hint" data-bs-text="freeHint"></span></span>',
            '  <input type="checkbox" data-bs="free">',
            '  <span class="s777-toggle-track" aria-hidden="true"></span>',
            '</label>',
            '<label class="s777-toggle" data-bs-label="auto">',
            '  <span class="s777-toggle-main"><span class="s777-toggle-title" data-bs-text="auto"></span>',
            '  <span class="s777-toggle-hint" data-bs-text="autoHint"></span></span>',
            '  <input type="checkbox" data-bs="auto">',
            '  <span class="s777-toggle-track" aria-hidden="true"></span>',
            '</label>',
            '<button type="button" class="s777-btn primary wide" data-bs="now" data-bs-text="now"></button>',
            '<div class="s777-status-line" data-bs="status" role="status" aria-live="polite"></div>',
            '<details class="s777-details"><summary><span data-bs-text="logTitle"></span></summary>',
            '  <div class="s777-details-body"><pre class="s777-log" data-bs="log"></pre></div>',
            '</details>',
        ].join('');
        host.appendChild(root);
        ui.host = host;
        ui.root = root;
        ui.free = root.querySelector('[data-bs="free"]');
        ui.auto = root.querySelector('[data-bs="auto"]');
        ui.now = root.querySelector('[data-bs="now"]');
        ui.status = root.querySelector('[data-bs="status"]');
        ui.log = root.querySelector('[data-bs="log"]');

        if (ui.free) ui.free.addEventListener('change', () => {
            cfg.freeSkip = !!ui.free.checked;
            saveJSON(CFG_KEY, cfg);
            broadcastCfg();
            addLog(t(cfg.freeSkip ? 'log.freeOn' : 'log.freeOff'));
            updateScreen();
        });
        if (ui.auto) ui.auto.addEventListener('change', () => {
            cfg.autoSkip = !!ui.auto.checked;
            saveJSON(CFG_KEY, cfg);
            broadcastCfg();
            addLog(t(cfg.autoSkip ? 'log.autoOn' : 'log.autoOff'));
            updateScreen();
        });
        if (ui.now) ui.now.addEventListener('click', (e) => {
            if (e && e.preventDefault) e.preventDefault();
            skipNow();
        });

        updateScreen(ctx);
        return true;
    }

    function docOf(node) {
        try { return node && node.ownerDocument; } catch { return null; }
    }

    function screenSpec() {
        return {
            id: 'battleskip',
            mount: (host, ctx) => mountScreen(host, ctx),
            update: (ctx) => updateScreen(ctx),
            destroy: () => destroyScreen(),
            getLang: () => currentLang(),
            setLang: (lang) => setLang(lang),
        };
    }

    function ensureScreenRegistered() {
        if (shared.screenRegistered) return true;
        if (win !== sharedHost) return false;
        try {
            const api = sharedHost.__S777_ALL__;
            if (!api || typeof api.registerScreen !== 'function') return false;
            const ok = api.registerScreen('battleskip', screenSpec());
            if (ok) shared.screenRegistered = true;
            return !!ok;
        } catch { return false; }
    }

    function setLang(lang) {
        const code = normLang(lang);
        shared.lang = code;
        try {
            const api = sharedHost.__S777_ALL__;
            if (api && typeof api.setLang === 'function') {
                if (typeof api.getLang !== 'function' || normLang(api.getLang()) !== code) api.setLang(code);
            }
        } catch { /* ignore */ }
        updateScreen({ lang: code });
        return code;
    }

    function initI18n() {
        if (shared.langInit) return;
        shared.langInit = true;
        const handler = (e) => {
            const code = normLang(e && e.detail && e.detail.lang ? e.detail.lang : currentLang());
            shared.lang = code;
            updateScreen({ lang: code });
        };
        try { if (win && typeof win.addEventListener === 'function') win.addEventListener('s777:lang', handler); } catch { /* ignore */ }
        try {
            if (sharedHost && sharedHost !== win && sharedHost.addEventListener) sharedHost.addEventListener('s777:lang', handler);
        } catch { /* ignore */ }
    }

    // Совместимость со старым API: панель больше не создаёт DOM-окно, а
    // открывает зарегистрированный экран хаба.
    function makePanel() {
        if (!ensureScreenRegistered()) return false;
        try {
            const api = sharedHost.__S777_ALL__;
            if (api && typeof api.openPanel === 'function') api.openPanel('battleskip');
        } catch { /* ignore */ }
        return true;
    }

    function panelHost() {
        let doc = document;
        let view = win;
        try {
            if (win.top && win.top !== win && win.top.document) {
                doc = win.top.document;
                view = win.top;
            }
        } catch { /* cross-origin — остаёмся в своём окне */ }
        return { doc, view };
    }

    function updatePanel() {
        return updateScreen();
    }

    // ------------------------------------------------------------------ цикл
    let lastTick = 0;
    let lastStatusCheck = 0;

    function tick() {
        try {
            const now = Date.now();
            const g = getGame();
            if (g && g.TBattleHandle && g.TBattleHandle.prototype && !g.TBattleHandle.prototype.__bsPatched) {
                ensurePatched(g);
            }
            ensureScreenRegistered();
            if (now - lastTick < 150) return;
            lastTick = now;
            if (now - lastStatusCheck >= 1000) {
                lastStatusCheck = now;
                refreshStatus();
                updateScreen();
            }
        } catch (err) { log('tick', err); }
    }

    // ------------------------------------------------------------------ запуск
    initI18n();
    ensureScreenRegistered();

    if (typeof document !== 'undefined' && document) {
        try {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => { tick(); }, { once: true });
            } else {
                tick();
            }
            setInterval(tick, 150);
        } catch { /* ignore */ }
    }

    // ------------------------------------------------------------------ API для тестов
    const internals = {
        cfg,
        defaultCfg,
        state,
        getGame,
        looksLikeGame,
        ensurePatched,
        skipStageList,
        scheduleSkip,
        skipNow,
        logBattleResult,
        logBattleEnd,
        enterTypeName,
        rewardItems,
        refreshStatus,
        updatePanel,
        makePanel,
        panelHost,
        isGameFrame,
        tick,
        num,
        t,
        I18N,
        DEFAULT_LANG,
        LANGS,
        getLang: currentLang,
        setLang,
        mountScreen,
        updateScreen,
        destroyScreen,
        registerScreen: ensureScreenRegistered,
    };
    try { win.__BATTLE_SKIP_INTERNALS__ = internals; } catch { /* ignore */ }
    try {
        win.BattleSkip = bsPublishToPage({
            cfg,
            skipNow,
            getState: () => state,
            getHandle: () => state.handle,
            getLang: currentLang,
            setLang,
            t,
            mount: mountScreen,
            openPanel: makePanel,
        });
    } catch { /* ignore */ }
})();
}

// =====================================================================
// Встроенный модуль: Speedhack (anim-speed.user.js) — флаг «speedhack»
// =====================================================================
if (__S777.enabled('speedhack')) {
(function () {
    'use strict';

    const win = (() => {
        const w = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
        try { return w?.wrappedJSObject || w; } catch { return w; }
    })();

    /* all-in-one guard отключён: модуль встроен */


    const isTop = (() => {
        try { return win.top === win.self; } catch { return true; }
    })();

    const hasFFExport = typeof exportFunction === 'function';
    const exportedFnSet = new WeakSet();
    const externalPageFns = new WeakSet();

    function exportToPage(fn, targetWin = win) {
        if (typeof fn !== 'function' || !hasFFExport) return fn;
        if (exportedFnSet.has(fn) || externalPageFns.has(fn)) return fn;
        const pWin = targetWin?.wrappedJSObject || targetWin;
        let res = fn;
        try {
            res = exportFunction(fn, pWin, { allowCrossOriginArguments: true });
        } catch {
            try {
                res = exportFunction(fn, pWin);
            } catch {
                res = fn;
            }
        }
        exportedFnSet.add(res);
        return res;
    }

    function cloneToPage(val, targetWin = win) {
        if (val === null || (typeof val !== 'object' && typeof val !== 'function')) return val;
        if (typeof cloneInto !== 'function') return val;
        const pWin = targetWin?.wrappedJSObject || targetWin;
        try {
            return cloneInto(val, pWin, { cloneFunctions: true });
        } catch {
            try {
                return cloneInto(val, pWin);
            } catch {
                return val;
            }
        }
    }

    function definePropOnPage(targetWin, obj, prop, desc) {
        const pWin = targetWin?.wrappedJSObject || targetWin;
        const pageObj = obj?.wrappedJSObject || obj;
        if (!pageObj) return false;
        const pageDefProp = pWin?.Object?.defineProperty || Object.defineProperty;

        const prep = {};
        if ('configurable' in desc) prep.configurable = desc.configurable;
        if ('enumerable' in desc) prep.enumerable = desc.enumerable;
        if ('writable' in desc) prep.writable = desc.writable;
        if ('value' in desc) {
            prep.value = typeof desc.value === 'function' ? exportToPage(desc.value, pWin) : desc.value;
        }
        if ('get' in desc && typeof desc.get === 'function') {
            prep.get = exportToPage(desc.get, pWin);
        }
        if ('set' in desc && typeof desc.set === 'function') {
            prep.set = exportToPage(desc.set, pWin);
        }

        if (hasFFExport && pWin?.Object) {
            try {
                const pageDesc = new pWin.Object();
                for (const k of Object.keys(prep)) {
                    pageDesc[k] = prep[k];
                }
                pageDefProp(pageObj, prop, pageDesc);
                return true;
            } catch { /* fallback */ }
        }
        try {
            pageDefProp(pageObj, prop, prep);
            return true;
        } catch {
            return false;
        }
    }

    function assignMethodOnPage(targetWin, obj, prop, fn) {
        const pWin = targetWin?.wrappedJSObject || targetWin;
        const pageObj = obj?.wrappedJSObject || obj;
        if (!pageObj) return false;
        const exported = typeof fn === 'function' ? exportToPage(fn, pWin) : fn;
        try {
            pageObj[prop] = exported;
            return true;
        } catch {
            return definePropOnPage(pWin, pageObj, prop, {
                value: exported,
                configurable: true,
                writable: true,
            });
        }
    }

    const STORAGE_KEY_SPEED = 'ninja777_speed_v1';
    const STORAGE_KEY_MEDIA = 'ninja777_speed_media_v1';
    const STORAGE_KEY_UI = 'ninja777_speed_ui_v1';
    const STORAGE_KEY_AUTOCLEAN = 'ninja777_autoclean_v1';
    const STORAGE_KEY_CLEAN_NOW = 'ninja777_clean_now_v1';
    const STORAGE_KEY_DIAG_REQ = 'ninja777_diag_req_v1';
    const STORAGE_KEY_DIAG_RES = 'ninja777_diag_res_v1';
    const STORAGE_KEY_RESET_GAME = 'ninja777_reset_game_v1';
    const STORAGE_KEY_RESET_ACK = 'ninja777_reset_ack_v1';
    const STORAGE_KEY_MENU_TOGGLE = 'ninja777_menu_toggle_v1';
    const STORAGE_KEY_ANTIDEVTOOLS = 'ninja777_antidevtools_v1';

    const PRESETS = [0.5, 1, 2, 3, 5, 10, 20, 50];

    // Строки интерфейса. EN — язык по умолчанию; RU переключается на лету.
    const SPEED_TEXT = {
        en: {
            title: 'Speed',
            presets: 'Quick presets',
            multiplier: 'Current speed',
            autoClean: 'Automatic buffer/GC clean',
            autoCleanHint: 'Every 5 minutes, including the game cache; hiding the tab only clears the buffer/GC.',
            anti: 'Anti-DevTools shield',
            antiHint: 'Blocks the page’s DevTools kick and traps.',
            maintenance: 'Cache & maintenance',
            clean: 'Clear cache',
            diag: 'Diagnostics',
            reset: 'Reset textures (in battle)',
            hint: 'Alt+M — menu · Alt+R — reset textures.',
            autoEvery: 'Auto-clean: every 5 min',
            autoOff: 'Auto-clean: off',
            cleanSummary: '{time} ({mode}): {detail}',
            modeManual: 'manual',
            modeAuto: 'auto',
            kickSummary: '{time} (kick blocked): {detail}',
            resetSummary: '{time} (reset in battle): WebGL={gl}, buffer={buffer}, caches={caches}',
            resetting: 'Resetting GPU textures without reload…',
            cachesN: 'caches: {n}',
            bufferN: 'buffer: {n}',
            cleanWord: 'clean',
            diagLine: '{frame}: canvas={canvases} ({mp} MP), rAF={raf} ms, timers={timers}, buffer={buffer}, CacheStorage={cache}, Storage={storage} MB, shield={traps}/{kicks}',
            hud: 'Multiplier {value}',
        },
        ru: {
            title: 'Скорость',
            presets: 'Быстрые пресеты',
            multiplier: 'Текущая скорость',
            autoClean: 'Авто-очистка буфера/GC',
            autoCleanHint: 'Каждые 5 минут, вместе с кэшем игры; при скрытии вкладки — только буфер/GC.',
            anti: 'Защита от DevTools',
            antiHint: 'Блокирует кик и ловушки страницы через DevTools.',
            maintenance: 'Кэш и обслуживание',
            clean: 'Очистить кэш',
            diag: 'Диагностика',
            reset: 'Сбросить текстуры (в бою)',
            hint: 'Alt+M — меню · Alt+R — сброс текстур.',
            autoEvery: 'Авто-очистка: каждые 5 мин',
            autoOff: 'Авто-очистка выкл',
            cleanSummary: '{time} ({mode}): {detail}',
            modeManual: 'вручную',
            modeAuto: 'авто',
            kickSummary: '{time} (блок кика): {detail}',
            resetSummary: '{time} (сброс в бою): WebGL={gl}, буфер={buffer}, кэшей={caches}',
            resetting: 'Сброс GPU-текстур без перезагрузки…',
            cachesN: 'кэшей: {n}',
            bufferN: 'буфер: {n}',
            cleanWord: 'чисто',
            diagLine: '{frame}: canvas={canvases} ({mp} Мп), rAF={raf} мс, таймеров={timers}, буфер={buffer}, CacheStorage={cache}, Storage={storage} МБ, щит={traps}/{kicks}',
            hud: 'Множитель {value}',
        },
    };
    let lastCleanMeta = null;

    function hubApi() {
        try { return win.__S777_ALL__ || null; } catch { return null; }
    }

    function speedLang() {
        try {
            const api = hubApi();
            const lang = api && typeof api.getLang === 'function' ? api.getLang() : 'en';
            return lang === 'ru' ? 'ru' : 'en';
        } catch { return 'en'; }
    }

    // Строка по ключу на текущем языке хаба. Значения подставляются через {name}.
    function t(key, vars) {
        const dict = SPEED_TEXT[speedLang()] || SPEED_TEXT.en;
        let s = dict[key] != null ? dict[key] : (SPEED_TEXT.en[key] != null ? SPEED_TEXT.en[key] : key);
        if (vars) {
            for (const k of Object.keys(vars)) s = s.split('{' + k + '}').join(String(vars[k]));
        }
        return s;
    }

    function fmtSpeed(v) {
        const n = Math.round(v * 100) / 100;
        return (Math.abs(n - Math.round(n)) < 0.001 ? String(Math.round(n)) : String(n)) + 'x';
    }

    // Итог очистки хранится структурой, поэтому собирается на текущем языке.
    function cleanSummaryText() {
        const m = lastCleanMeta;
        if (!m) return autoCleanEnabled ? t('autoEvery') : t('autoOff');
        if (m.kind === 'pending') return t('resetting');
        if (m.kind === 'kick') return t('kickSummary', { time: m.timeStr, detail: m.detail });
        if (m.kind === 'reset') {
            return t('resetSummary', { time: m.timeStr, gl: m.glReset, buffer: m.timings, caches: m.caches });
        }
        const parts = [];
        if (m.deletedCaches > 0) parts.push(t('cachesN', { n: m.deletedCaches }));
        if (m.clearedTimings > 0) parts.push(t('bufferN', { n: m.clearedTimings }));
        if (m.pixiSwept) parts.push('Pixi GC');
        const detail = parts.length > 0 ? parts.join(', ') : t('cleanWord');
        return t('cleanSummary', {
            time: m.timeStr,
            mode: m.reason === 'manual' ? t('modeManual') : t('modeAuto'),
            detail,
        });
    }

    const MAX_STEPS_PER_FRAME = 30;
    const FRAME_BUDGET_MS = 10;
    const MAX_INTERVAL_CATCHUP = 20;
    const AUTO_CLEAN_INTERVAL_MS = 5 * 60 * 1000;

    // -------------------------------------------------------------------------
    // 1. Native API references (captured at document-start)
    // -------------------------------------------------------------------------
    const nativePerf = win.performance;
    const nativePerfNow = nativePerf.now.bind(nativePerf);
    const NativeDate = win.Date;
    const nativeDateNow = NativeDate.now.bind(NativeDate);
    const nativeRAF = win.requestAnimationFrame.bind(win);
    const nativeCAF = win.cancelAnimationFrame.bind(win);
    const nativeSetTimeout = win.setTimeout.bind(win);
    const nativeClearTimeout = win.clearTimeout.bind(win);
    const nativeSetInterval = win.setInterval.bind(win);
    const nativeClearInterval = win.clearInterval.bind(win);
    const NativeFunction = win.Function;
    const nativeFuncToString = NativeFunction.prototype.toString;
    const nativeConsole = win.console;
    const nativeConsoleError = nativeConsole?.error ? nativeConsole.error.bind(nativeConsole) : () => {};

    // -------------------------------------------------------------------------
    // 2. Virtual Clock State
    // -------------------------------------------------------------------------
    let speed = loadSpeed();
    // Медиа-ускорение скрыто из UI, но работает как раньше (включено).
    let mediaEnabled = true;
    // Auto-clean и Anti-DevTools убраны из UI, но всегда включены: авто-режим
    // чистит буфер ресурсов и гоняет GC текстур (без удаления CacheStorage),
    // а щит защищает от кика страницы. Сохранённые значения игнорируем.
    let autoCleanEnabled = true;
    let antiDevtoolsEnabled = true;

    const realPerfStart = nativePerfNow();
    const realDateStart = nativeDateNow();
    let lastRealPerf = realPerfStart;
    let virtualElapsed = 0;
    let virtualPerf = realPerfStart;
    let inSubStep = false;

    function loadSpeed() {
        try {
            const v = typeof GM_getValue === 'function' ? GM_getValue(STORAGE_KEY_SPEED, 1) : 1;
            const n = parseFloat(v);
            return Number.isFinite(n) && n > 0 ? clampSpeed(n) : 1;
        } catch {
            return 1;
        }
    }

    function clampSpeed(v) {
        return Math.min(200, Math.max(0.05, Math.round(v * 100) / 100));
    }

    function syncVirtualClock() {
        if (inSubStep) return virtualPerf;
        const now = nativePerfNow();
        const dt = Math.max(0, now - lastRealPerf);
        lastRealPerf = now;
        virtualElapsed += dt * speed;
        virtualPerf = realPerfStart + virtualElapsed;
        return virtualPerf;
    }

    // -------------------------------------------------------------------------
    // 2b. Anti-DevTools Detection & Kick Protection
    //     Installed at document-start across top and game iframes
    // -------------------------------------------------------------------------
    const antiDevtoolsStats = { traps: 0, kicks: 0, lastAt: 0 };
    const protectedWindows = new WeakSet();
    const nativeToStringMap = new WeakMap();

    function registerNativeToString(wrapper, nativeFn, fallbackName) {
        if (typeof wrapper !== 'function') return wrapper;
        let str = `function ${fallbackName || ''}() { [native code] }`;
        if (typeof nativeFn === 'function') {
            try { str = nativeFuncToString.call(nativeFn); } catch { /* ignore */ }
        }
        nativeToStringMap.set(wrapper, str);
        return wrapper;
    }

    const REGEX_PREV_KEYWORDS = new Set([
        'return', 'throw', 'case', 'delete', 'void', 'typeof',
        'in', 'of', 'instanceof', 'new', 'else', 'do', 'yield', 'await',
    ]);
    const isIdentStart = (ch) => {
        const c = ch.charCodeAt(0);
        return (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95 || c === 36;
    };
    const isIdentPart = (ch) => {
        const c = ch.charCodeAt(0);
        return (c >= 48 && c <= 57) || isIdentStart(ch);
    };

    function scanAndStripDebugger(code) {
        if (typeof code !== 'string') return { code, stripped: false };
        const trimmed = code.trim();
        if (/^(?:;*\s*)while\s*\(\s*(?:true|!0|!\[\s*\])\s*\)\s*\{\s*\}(?:\s*;*)$/.test(trimmed)) {
            return { code: '', stripped: true };
        }
        if (!code.includes('debugger')) return { code, stripped: false };

        let out = '';
        let i = 0;
        const n = code.length;
        let stripped = false;
        let lastNonWs = '';
        let lastToken = '';

        while (i < n) {
            const ch = code[i];
            if (ch === "'" || ch === '"' || ch === '`') {
                const quote = ch;
                const start = i++;
                while (i < n) {
                    const c = code[i];
                    if (c === '\\') { i += 2; continue; }
                    if (c === quote) { i++; break; }
                    if (quote === '`' && c === '$' && code[i + 1] === '{') {
                        i += 2;
                        let depth = 1;
                        while (i < n && depth > 0) {
                            if (code[i] === '\\') { i += 2; continue; }
                            if (code[i] === '{') depth++;
                            else if (code[i] === '}') depth--;
                            i++;
                        }
                        continue;
                    }
                    i++;
                }
                out += code.slice(start, i);
                lastNonWs = quote;
                lastToken = '';
                continue;
            }
            if (ch === '/' && code[i + 1] === '/') {
                const start = i;
                i += 2;
                while (i < n && code[i] !== '\n' && code[i] !== '\r') i++;
                out += code.slice(start, i);
                continue;
            }
            if (ch === '/' && code[i + 1] === '*') {
                const start = i;
                i += 2;
                while (i < n && !(code[i] === '*' && code[i + 1] === '/')) i++;
                if (i < n) i += 2;
                out += code.slice(start, i);
                continue;
            }
            if (ch === '/' && (lastNonWs === '' || '(=,:[!&|?{};~+-*%<>^'.includes(lastNonWs) || REGEX_PREV_KEYWORDS.has(lastToken))) {
                const start = i++;
                let inClass = false;
                while (i < n) {
                    const c = code[i];
                    if (c === '\\') { i += 2; continue; }
                    if (c === '[') inClass = true;
                    else if (c === ']') inClass = false;
                    else if (c === '/' && !inClass) { i++; break; }
                    else if (c === '\n' || c === '\r') break;
                    i++;
                }
                out += code.slice(start, i);
                lastNonWs = '/';
                lastToken = '';
                continue;
            }
            if (isIdentStart(ch)) {
                const start = i++;
                while (i < n && isIdentPart(code[i])) i++;
                const word = code.slice(start, i);
                if (word === 'debugger' && lastNonWs !== '.') {
                    let k = i;
                    while (k < n && (code[k] === ' ' || code[k] === '\t')) k++;
                    if (code[k] !== ':') {
                        out += 'void 0';
                        stripped = true;
                        lastNonWs = '0';
                        lastToken = '';
                        continue;
                    }
                }
                out += word;
                lastToken = lastNonWs === '.' ? '' : word;
                lastNonWs = word[word.length - 1];
                continue;
            }
            out += ch;
            if (ch !== ' ' && ch !== '\t' && ch !== '\n' && ch !== '\r') {
                lastNonWs = ch;
                lastToken = '';
            }
            i++;
        }
        return { code: stripped ? out : code, stripped };
    }

    function recordAntiDevtools(kind, detail) {
        antiDevtoolsStats.lastAt = nativeDateNow();
        if (kind === 'trap') {
            antiDevtoolsStats.traps++;
        } else if (kind === 'kick') {
            antiDevtoolsStats.kicks++;
            if (isTop) {
                const timeStr = new NativeDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                lastCleanMeta = { kind: 'kick', timeStr, detail: String(detail || '') };
                if (uiRefs?.cleanStatus) uiRefs.cleanStatus.textContent = cleanSummaryText();
            }
        }
    }

    function isConsolePrimitive(v) {
        return v === null || (typeof v !== 'object' && typeof v !== 'function');
    }

    function isLikelyTrapArg(arg) {
        if (isConsolePrimitive(arg)) return false;
        if (typeof arg === 'function') return true;
        // Проверяем и realm страницы: в Firefox аргументы из console приходят
        // обёрнутыми Xray, и sandbox-конструкторы их не узнают.
        try {
            if (arg instanceof RegExp || arg instanceof Date) return true;
            if ((win.RegExp && arg instanceof win.RegExp) || (win.Date && arg instanceof win.Date)) return true;
        } catch { /* ignore */ }
        if (Array.isArray(arg) && arg.length >= 20) return true;
        try {
            if (Object.getOwnPropertyDescriptor(arg, 'id')?.get) return true;
            if (Object.getOwnPropertyDescriptor(arg, 'stack')?.get) return true;
            if (Object.prototype.hasOwnProperty.call(arg, 'toString')) return true;
        } catch {
            return true;
        }
        return false;
    }

    function patchConsoleForWindow(targetWin) {
        const con = targetWin.console;
        if (!con) return;
        const boundNative = {};
        const methods = ['log', 'info', 'warn', 'error', 'debug', 'dir', 'dirxml', 'table', 'trace', 'group', 'groupCollapsed', 'clear'];
        for (let i = 0; i < methods.length; i++) {
            const m = methods[i];
            if (typeof con[m] === 'function') {
                boundNative[m] = con[m].bind(con);
            }
        }

        if (boundNative.clear) {
            const origClear = con.clear;
            const expClear = exportToPage(function clear() {
                if (antiDevtoolsEnabled) {
                    recordAntiDevtools('trap', 'console.clear');
                    return;
                }
                return boundNative.clear();
            }, targetWin);
            registerNativeToString(expClear, origClear, 'clear');
            assignMethodOnPage(targetWin, con, 'clear', expClear);
        }

        if (boundNative.table) {
            const origTable = con.table;
            const expTable = exportToPage(function table(...args) {
                if (antiDevtoolsEnabled) {
                    recordAntiDevtools('trap', 'console.table');
                    return;
                }
                return boundNative.table(...args);
            }, targetWin);
            registerNativeToString(expTable, origTable, 'table');
            assignMethodOnPage(targetWin, con, 'table', expTable);
        }

        const inspected = ['log', 'info', 'warn', 'error', 'debug', 'dir', 'dirxml', 'trace', 'group', 'groupCollapsed', 'assert'];
        for (let i = 0; i < inspected.length; i++) {
            const name = inspected[i];
            const nativeFn = boundNative[name];
            if (!nativeFn) continue;
            const origRef = con[name];
            const keepPrimitivesOnly = name === 'warn' || name === 'error';
            const isAssert = name === 'assert';
            const expMethod = exportToPage(function consoleMethod(...args) {
                if (!antiDevtoolsEnabled) return nativeFn(...args);
                if (isAssert && args[0]) return;
                const startIdx = isAssert ? 1 : 0;
                let hasNonPrimitive = false;
                for (let j = startIdx; j < args.length; j++) {
                    if (!isConsolePrimitive(args[j])) {
                        hasNonPrimitive = true;
                        if (isLikelyTrapArg(args[j])) {
                            recordAntiDevtools('trap', `console.${name}`);
                        }
                    }
                }
                if (!hasNonPrimitive) return nativeFn(...args);
                if (!keepPrimitivesOnly) return;
                const safeArgs = new Array(args.length);
                for (let j = 0; j < args.length; j++) {
                    const a = args[j];
                    safeArgs[j] = isConsolePrimitive(a) ? a : (typeof a === 'function' ? '[function]' : '[object]');
                }
                return nativeFn(...safeArgs);
            }, targetWin);
            registerNativeToString(expMethod, origRef, name);
            assignMethodOnPage(targetWin, con, name, expMethod);
        }
    }

    function patchFunctionAndEval(targetWin) {
        const TargetNativeFn = targetWin.Function;
        if (!TargetNativeFn) return;

        try {
            const proto = TargetNativeFn.prototype;
            const origToString = proto.toString;
            const expToString = exportToPage(function toString() {
                if (nativeToStringMap.has(this)) return nativeToStringMap.get(this);
                return origToString.call(this);
            }, targetWin);
            registerNativeToString(expToString, origToString, 'toString');
            definePropOnPage(targetWin, proto, 'toString', {
                value: expToString,
                configurable: true,
                writable: true,
            });
        } catch { /* ignore */ }

        let PatchedFunction;
        const sanitizeFnArgs = (args) => {
            const arr = targetWin.Array ? targetWin.Array.from(args || []) : Array.from(args || []);
            if (antiDevtoolsEnabled && arr.length > 0) {
                const last = arr.length - 1;
                if (typeof arr[last] === 'string') {
                    const res = scanAndStripDebugger(arr[last]);
                    if (res.stripped) {
                        arr[last] = res.code;
                        recordAntiDevtools('trap', 'Function(debugger)');
                    }
                }
            }
            return arr;
        };

        if (hasFFExport && targetWin.Proxy && targetWin.Reflect?.construct && targetWin.Object) {
            const fnHandler = new targetWin.Object();
            fnHandler.apply = exportToPage((target, thisArg, args) => {
                return target.apply(thisArg, sanitizeFnArgs(args));
            }, targetWin);
            fnHandler.construct = exportToPage((target, args, newTarget) => {
                const realNewTarget = newTarget === PatchedFunction ? target : newTarget;
                return targetWin.Reflect.construct(target, sanitizeFnArgs(args), realNewTarget);
            }, targetWin);
            PatchedFunction = new targetWin.Proxy(TargetNativeFn, fnHandler);
            registerNativeToString(PatchedFunction, TargetNativeFn, 'Function');
        } else {
            PatchedFunction = function Function(...args) {
                return TargetNativeFn.apply(this, sanitizeFnArgs(args));
            };
            PatchedFunction.prototype = TargetNativeFn.prototype;
            try { Object.setPrototypeOf(PatchedFunction, TargetNativeFn); } catch { /* ignore */ }
            registerNativeToString(PatchedFunction, TargetNativeFn, 'Function');
        }

        definePropOnPage(targetWin, TargetNativeFn.prototype, 'constructor', {
            value: PatchedFunction,
            configurable: true,
            writable: true,
        });
        if (!definePropOnPage(targetWin, targetWin, 'Function', {
            value: PatchedFunction,
            configurable: true,
            writable: true,
        })) {
            assignMethodOnPage(targetWin, targetWin, 'Function', PatchedFunction);
        }

        if (typeof targetWin.eval === 'function') {
            const targetNativeEval = targetWin.eval;
            const expEval = exportToPage(function patchedEval(code) {
                if (antiDevtoolsEnabled && typeof code === 'string') {
                    const res = scanAndStripDebugger(code);
                    if (res.stripped) {
                        code = res.code;
                        recordAntiDevtools('trap', 'eval(debugger)');
                    }
                }
                return targetNativeEval.call(targetWin, code);
            }, targetWin);
            try { Object.defineProperty(expEval, 'name', { value: 'eval', configurable: true }); } catch { /* ignore */ }
            registerNativeToString(expEval, targetNativeEval, 'eval');
            if (!definePropOnPage(targetWin, targetWin, 'eval', {
                value: expEval,
                configurable: true,
                writable: true,
            })) {
                assignMethodOnPage(targetWin, targetWin, 'eval', expEval);
            }
        }
    }

    function patchWindowDimensions(targetWin) {
        const proto = targetWin.Window?.prototype;
        const ownOuterW = Object.getOwnPropertyDescriptor(targetWin, 'outerWidth');
        const ownOuterH = Object.getOwnPropertyDescriptor(targetWin, 'outerHeight');
        const host = ownOuterW ? targetWin : proto;
        const outerWDesc = ownOuterW || (proto && Object.getOwnPropertyDescriptor(proto, 'outerWidth'));
        const outerHDesc = ownOuterH || (proto && Object.getOwnPropertyDescriptor(proto, 'outerHeight'));
        const innerWDesc = Object.getOwnPropertyDescriptor(targetWin, 'innerWidth') || (proto && Object.getOwnPropertyDescriptor(proto, 'innerWidth'));
        const innerHDesc = Object.getOwnPropertyDescriptor(targetWin, 'innerHeight') || (proto && Object.getOwnPropertyDescriptor(proto, 'innerHeight'));

        const readInnerW = (self) => (innerWDesc?.get ? innerWDesc.get.call(self) : self.innerWidth);
        const readInnerH = (self) => (innerHDesc?.get ? innerHDesc.get.call(self) : self.innerHeight);

        if (host && outerWDesc?.configurable !== false) {
            definePropOnPage(targetWin, host, 'outerWidth', {
                configurable: true,
                enumerable: outerWDesc?.enumerable ?? true,
                get() {
                    if (!antiDevtoolsEnabled && outerWDesc?.get) return outerWDesc.get.call(this);
                    return readInnerW(this);
                },
            });
        }
        if (host && outerHDesc?.configurable !== false) {
            definePropOnPage(targetWin, host, 'outerHeight', {
                configurable: true,
                enumerable: outerHDesc?.enumerable ?? true,
                get() {
                    if (!antiDevtoolsEnabled && outerHDesc?.get) return outerHDesc.get.call(this);
                    return readInnerH(this) + 80;
                },
            });
        }
    }

    const GUARD_HIT_RE = /\/guard\/(?:hit|report|ban|close|block)(?:$|[/?#])/i;
    const GUARD_ASK_RE = /\/guard\/ask(?:$|[/?#])/i;
    const KICK_URL_RE = /(?:[?&]closed=tools\b|devtool|blocked|forbidden|anti[-_]?debug)/i;

    function sanitizeGuardAskText(raw) {
        if (typeof raw !== 'string') return raw;
        const trimmed = raw.trim();
        if (trimmed === '1' || trimmed === 'true' || trimmed === '"hit"' || trimmed === 'hit' || trimmed === 'closed') {
            return trimmed === '1' ? '0' : 'false';
        }
        if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
            try {
                const obj = JSON.parse(trimmed);
                const badKeys = [
                    'hit', 'open', 'opened', 'detected', 'devtools', 'tools',
                    'closed', 'kick', 'kicked', 'ban', 'banned', 'block', 'blocked',
                    'triggered', 'close', 'reload', 'alert',
                ];
                for (let i = 0; i < badKeys.length; i++) {
                    const k = badKeys[i];
                    if (k in obj) obj[k] = typeof obj[k] === 'number' ? 0 : false;
                }
                for (const k of ['redirect', 'url', 'goto', 'href', 'location']) {
                    if (k in obj) obj[k] = '';
                }
                for (const k of ['ok', 'clean', 'safe', 'allow', 'allowed']) {
                    if (k in obj) obj[k] = typeof obj[k] === 'number' ? 1 : true;
                }
                if ('action' in obj && obj.action && obj.action !== 'none' && obj.action !== 'ok') {
                    obj.action = 'ok';
                }
                if ('status' in obj && typeof obj.status === 'string' && /hit|open|close|kick|ban|block|detect|tool/i.test(obj.status)) {
                    obj.status = 'ok';
                }
                return JSON.stringify(obj);
            } catch { /* ignore */ }
        }
        return raw;
    }

    function patchNetworkGuards(targetWin) {
        if (typeof targetWin.fetch === 'function') {
            const nativeFetch = targetWin.fetch;
            const expFetch = exportToPage(function fetch(input, init) {
                const urlStr = typeof input === 'string' ? input : String(input?.url || '');
                if (antiDevtoolsEnabled && GUARD_HIT_RE.test(urlStr)) {
                    recordAntiDevtools('kick', 'fetch(/guard/hit)');
                    const PageObj = targetWin.Object || Object;
                    const PagePromise = targetWin.Promise || Promise;
                    if (targetWin.Response && PagePromise) {
                        const respInit = new PageObj();
                        respInit.status = 204;
                        respInit.statusText = 'No Content';
                        return PagePromise.resolve(new targetWin.Response('', respInit));
                    }
                }
                const p = nativeFetch.call(targetWin, input, init);
                if (antiDevtoolsEnabled && GUARD_ASK_RE.test(urlStr) && p && typeof p.then === 'function') {
                    return p.then(exportToPage((resp) => {
                        try {
                            if (!resp || typeof resp.text !== 'function') return resp;
                            return resp.text().then(exportToPage((rawText) => {
                                const clean = sanitizeGuardAskText(rawText);
                                if (clean !== rawText) recordAntiDevtools('trap', 'fetch(/guard/ask)');
                                const PageObj = targetWin.Object || Object;
                                const respInit = new PageObj();
                                respInit.status = resp.status || 200;
                                respInit.statusText = resp.statusText || 'OK';
                                if (resp.headers) respInit.headers = resp.headers;
                                return new targetWin.Response(clean, respInit);
                            }, targetWin));
                        } catch {
                            return resp;
                        }
                    }, targetWin));
                }
                return p;
            }, targetWin);
            registerNativeToString(expFetch, nativeFetch, 'fetch');
            assignMethodOnPage(targetWin, targetWin, 'fetch', expFetch);
        }

        const nav = targetWin.navigator;
        if (nav && typeof nav.sendBeacon === 'function') {
            const nativeBeacon = nav.sendBeacon;
            const expBeacon = exportToPage(function sendBeacon(url, data) {
                if (antiDevtoolsEnabled && GUARD_HIT_RE.test(String(url || ''))) {
                    recordAntiDevtools('kick', 'sendBeacon(/guard/hit)');
                    return true;
                }
                return nativeBeacon.call(nav, url, data);
            }, targetWin);
            registerNativeToString(expBeacon, nativeBeacon, 'sendBeacon');
            assignMethodOnPage(targetWin, nav, 'sendBeacon', expBeacon);
        }

        const xhrProto = targetWin.XMLHttpRequest?.prototype;
        if (xhrProto && typeof xhrProto.open === 'function' && typeof xhrProto.send === 'function') {
            const nativeOpen = xhrProto.open;
            const nativeSend = xhrProto.send;
            const xhrMeta = new WeakMap();

            const expOpen = exportToPage(function open(method, url, ...rest) {
                const key = this?.wrappedJSObject || this;
                const u = String(url || '');
                if (antiDevtoolsEnabled) {
                    if (GUARD_HIT_RE.test(u)) xhrMeta.set(key, 'hit');
                    else if (GUARD_ASK_RE.test(u)) xhrMeta.set(key, 'ask');
                    else xhrMeta.delete(key);
                }
                return nativeOpen.call(this, method, url, ...rest);
            }, targetWin);
            registerNativeToString(expOpen, nativeOpen, 'open');
            assignMethodOnPage(targetWin, xhrProto, 'open', expOpen);

            const expSend = exportToPage(function send(body) {
                const key = this?.wrappedJSObject || this;
                if (antiDevtoolsEnabled && xhrMeta.get(key) === 'hit') {
                    recordAntiDevtools('kick', 'xhr(/guard/hit)');
                    const self = this;
                    definePropOnPage(targetWin, self, 'readyState', { value: 4, configurable: true });
                    definePropOnPage(targetWin, self, 'status', { value: 204, configurable: true });
                    definePropOnPage(targetWin, self, 'statusText', { value: 'No Content', configurable: true });
                    definePropOnPage(targetWin, self, 'responseText', { value: '', configurable: true });
                    definePropOnPage(targetWin, self, 'response', { value: '', configurable: true });
                    nativeSetTimeout(() => {
                        try {
                            if (typeof self.onreadystatechange === 'function') self.onreadystatechange();
                            if (typeof self.onload === 'function') self.onload();
                            if (typeof self.onloadend === 'function') self.onloadend();
                        } catch { /* ignore */ }
                    }, 0);
                    return;
                }
                return nativeSend.call(this, body);
            }, targetWin);
            registerNativeToString(expSend, nativeSend, 'send');
            assignMethodOnPage(targetWin, xhrProto, 'send', expSend);

            const rtDesc = Object.getOwnPropertyDescriptor(xhrProto, 'responseText');
            if (rtDesc?.get && rtDesc.configurable) {
                definePropOnPage(targetWin, xhrProto, 'responseText', {
                    configurable: true,
                    enumerable: rtDesc.enumerable,
                    get() {
                        const raw = rtDesc.get.call(this);
                        const key = this?.wrappedJSObject || this;
                        if (!antiDevtoolsEnabled || xhrMeta.get(key) !== 'ask' || typeof raw !== 'string') return raw;
                        const clean = sanitizeGuardAskText(raw);
                        if (clean !== raw) recordAntiDevtools('trap', 'xhr(/guard/ask)');
                        return clean;
                    },
                });
            }

            const respDesc = Object.getOwnPropertyDescriptor(xhrProto, 'response');
            if (respDesc?.get && respDesc.configurable) {
                definePropOnPage(targetWin, xhrProto, 'response', {
                    configurable: true,
                    enumerable: respDesc.enumerable,
                    get() {
                        const raw = respDesc.get.call(this);
                        const key = this?.wrappedJSObject || this;
                        if (!antiDevtoolsEnabled || xhrMeta.get(key) !== 'ask') return raw;
                        if (typeof raw === 'string') {
                            const clean = sanitizeGuardAskText(raw);
                            if (clean !== raw) recordAntiDevtools('trap', 'xhr(/guard/ask)');
                            return clean;
                        }
                        if (raw && typeof raw === 'object') {
                            try {
                                const cleanJson = sanitizeGuardAskText(JSON.stringify(raw));
                                const parsed = JSON.parse(cleanJson);
                                recordAntiDevtools('trap', 'xhr(/guard/ask)');
                                return cloneToPage(parsed, targetWin);
                            } catch { /* ignore */ }
                        }
                        return raw;
                    },
                });
            }
        }
    }

    function isKickRedirectUrl(urlStr, targetWin) {
        const lower = String(urlStr || '').toLowerCase();
        if (!lower || lower === 'about:blank' || lower.startsWith('javascript:')) return true;
        try {
            const dest = new URL(urlStr, targetWin.location.href);
            const curHost = targetWin.location.hostname;
            if (dest.hostname && curHost && dest.hostname !== curHost && !dest.hostname.endsWith('.' + curHost)) {
                return true;
            }
            if (KICK_URL_RE.test(dest.pathname + dest.search)) return true;
        } catch {
            return true;
        }
        return false;
    }

    function shouldBlockNavigation(event, targetWin) {
        if (!antiDevtoolsEnabled || !event || event.userInitiated) return false;
        if (event.destination?.sameDocument) return false;

        const destUrl = String(event.destination?.url || '');
        if (isKickRedirectUrl(destUrl, targetWin)) return true;
        if (event.navigationType === 'traverse') return true;

        const hasTransientActivation = Boolean(targetWin.navigator?.userActivation?.isActive);
        if (!hasTransientActivation) {
            const docReady = targetWin.document?.readyState !== 'loading';
            const recentTrap = (nativeDateNow() - antiDevtoolsStats.lastAt) < 15000;
            if (recentTrap) return true;
            if (docReady && (event.navigationType === 'replace' || event.navigationType === 'reload')) {
                return true;
            }
        }
        return false;
    }

    function patchNavigationAndKickSinks(targetWin) {
        if (typeof targetWin.close === 'function') {
            const origClose = targetWin.close;
            const nativeClose = origClose.bind(targetWin);
            const expClose = exportToPage(function close() {
                if (antiDevtoolsEnabled) {
                    recordAntiDevtools('kick', 'window.close()');
                    return;
                }
                return nativeClose();
            }, targetWin);
            registerNativeToString(expClose, origClose, 'close');
            assignMethodOnPage(targetWin, targetWin, 'close', expClose);
        }

        if (typeof targetWin.open === 'function') {
            const nativeOpen = targetWin.open;
            const expOpen = exportToPage(function open(url = '', target = '_blank', features) {
                const u = String(url || '').toLowerCase();
                const t = String(target || '').toLowerCase();
                if (antiDevtoolsEnabled && (t === '_self' || u === '' || u === 'about:blank' || KICK_URL_RE.test(u)) && !targetWin.navigator?.userActivation?.isActive) {
                    recordAntiDevtools('kick', `window.open(${url || 'blank'})`);
                    return cloneToPage({ closed: true, close() {}, focus() {}, blur() {}, location: { href: '' } }, targetWin);
                }
                return nativeOpen.call(targetWin, url, target, features);
            }, targetWin);
            registerNativeToString(expOpen, nativeOpen, 'open');
            assignMethodOnPage(targetWin, targetWin, 'open', expOpen);
        }

        if (targetWin.history) {
            const hist = targetWin.history;
            if (typeof hist.back === 'function') {
                const origBack = hist.back;
                const nativeBack = origBack.bind(hist);
                const expBack = exportToPage(function back() {
                    if (antiDevtoolsEnabled && !targetWin.navigator?.userActivation?.isActive) {
                        recordAntiDevtools('kick', 'history.back()');
                        return;
                    }
                    return nativeBack();
                }, targetWin);
                registerNativeToString(expBack, origBack, 'back');
                assignMethodOnPage(targetWin, hist, 'back', expBack);
            }
            if (typeof hist.go === 'function') {
                const origGo = hist.go;
                const nativeGo = origGo.bind(hist);
                const expGo = exportToPage(function go(delta) {
                    if (antiDevtoolsEnabled && (!delta || Number(delta) <= 0) && !targetWin.navigator?.userActivation?.isActive) {
                        recordAntiDevtools('kick', `history.go(${delta ?? 0})`);
                        return;
                    }
                    return nativeGo(delta);
                }, targetWin);
                registerNativeToString(expGo, origGo, 'go');
                assignMethodOnPage(targetWin, hist, 'go', expGo);
            }
        }

        const locProto = targetWin.Location?.prototype;
        if (locProto) {
            for (const m of ['replace', 'assign']) {
                if (typeof locProto[m] !== 'function') continue;
                const origLocFn = locProto[m];
                const expLocFn = exportToPage(function guardedLocNav(url) {
                    const u = String(url || '');
                    const recentTrap = (nativeDateNow() - antiDevtoolsStats.lastAt) < 15000;
                    if (antiDevtoolsEnabled && (isKickRedirectUrl(u, targetWin) || (recentTrap && !targetWin.navigator?.userActivation?.isActive))) {
                        recordAntiDevtools('kick', `location.${m}(${u})`);
                        return;
                    }
                    return origLocFn.call(this, url);
                }, targetWin);
                registerNativeToString(expLocFn, origLocFn, m);
                assignMethodOnPage(targetWin, locProto, m, expLocFn);
            }
            if (typeof locProto.reload === 'function') {
                const origReload = locProto.reload;
                const expReload = exportToPage(function reload(...args) {
                    const recentTrap = (nativeDateNow() - antiDevtoolsStats.lastAt) < 15000;
                    if (antiDevtoolsEnabled && recentTrap && !targetWin.navigator?.userActivation?.isActive) {
                        recordAntiDevtools('kick', 'location.reload()');
                        return;
                    }
                    return origReload.apply(this, args);
                }, targetWin);
                registerNativeToString(expReload, origReload, 'reload');
                assignMethodOnPage(targetWin, locProto, 'reload', expReload);
            }
        }

        if (targetWin.navigation?.addEventListener) {
            targetWin.navigation.addEventListener('navigate', exportToPage((event) => {
                if (shouldBlockNavigation(event, targetWin) && event.cancelable) {
                    event.preventDefault();
                    recordAntiDevtools('kick', `redirect(${event.navigationType})`);
                }
            }, targetWin), true);
        } else if (targetWin.addEventListener) {
            targetWin.addEventListener('beforeunload', exportToPage((e) => {
                if (!antiDevtoolsEnabled) return;
                const recent = (nativeDateNow() - antiDevtoolsStats.lastAt) < 20000;
                if (recent && !targetWin.navigator?.userActivation?.isActive) {
                    recordAntiDevtools('kick', 'beforeunload');
                    e.preventDefault();
                    e.returnValue = '';
                }
            }, targetWin), true);
        }

        const docProto = targetWin.Document?.prototype;
        if (docProto) {
            for (const m of ['open', 'write', 'writeln']) {
                if (typeof docProto[m] !== 'function') continue;
                const orig = docProto[m];
                const expWrite = exportToPage(function docWriteGuard(...args) {
                    if (antiDevtoolsEnabled && this === targetWin.document && this.readyState !== 'loading') {
                        recordAntiDevtools('kick', `document.${m}()`);
                        return;
                    }
                    return orig.apply(this, args);
                }, targetWin);
                registerNativeToString(expWrite, orig, m);
                assignMethodOnPage(targetWin, docProto, m, expWrite);
            }
        }

        const elemProto = targetWin.Element?.prototype;
        const innerDesc = elemProto && Object.getOwnPropertyDescriptor(elemProto, 'innerHTML');
        if (innerDesc?.set && innerDesc.configurable) {
            if (typeof innerDesc.get === 'function') externalPageFns.add(innerDesc.get);
            definePropOnPage(targetWin, elemProto, 'innerHTML', {
                configurable: true,
                enumerable: innerDesc.enumerable,
                get: innerDesc.get,
                set(val) {
                    const doc = targetWin.document;
                    if (
                        antiDevtoolsEnabled &&
                        doc &&
                        doc.readyState !== 'loading' &&
                        (this === doc.body || this === doc.documentElement) &&
                        typeof val === 'string' &&
                        (val.trim() === '' || /devtool|debug|blocked|forbidden|disable|closed=tools/i.test(val)) &&
                        !targetWin.navigator?.userActivation?.isActive
                    ) {
                        recordAntiDevtools('kick', 'DOM wipe');
                        return;
                    }
                    return innerDesc.set.call(this, val);
                },
            });
        }
    }

    function patchShortcutsAndContextMenu(targetWin) {
        const isDevtoolsKey = (e) => {
            if (e.key === 'F12' || e.code === 'F12') return true;
            const mod = e.ctrlKey || e.metaKey;
            if (mod && e.shiftKey && (e.code === 'KeyI' || e.code === 'KeyJ' || e.code === 'KeyC' || e.code === 'KeyK')) return true;
            if (e.metaKey && e.altKey && (e.code === 'KeyI' || e.code === 'KeyJ' || e.code === 'KeyC')) return true;
            if (mod && !e.shiftKey && !e.altKey && e.code === 'KeyU') return true;
            return false;
        };
        const onKey = exportToPage((e) => {
            if (!antiDevtoolsEnabled || !isDevtoolsKey(e)) return;
            e.stopImmediatePropagation();
            antiDevtoolsStats.lastAt = nativeDateNow();
        }, targetWin);
        const onCtx = exportToPage((e) => {
            if (!antiDevtoolsEnabled) return;
            e.stopImmediatePropagation();
        }, targetWin);
        targetWin.addEventListener('keydown', onKey, true);
        targetWin.addEventListener('keyup', onKey, true);
        targetWin.addEventListener('keypress', onKey, true);
        targetWin.addEventListener('contextmenu', onCtx, true);
    }

    function patchBlankIframes(targetWin) {
        const iframeProto = targetWin.HTMLIFrameElement?.prototype;
        if (!iframeProto) return;
        const cwDesc = Object.getOwnPropertyDescriptor(iframeProto, 'contentWindow');
        if (cwDesc?.get && cwDesc.configurable) {
            definePropOnPage(targetWin, iframeProto, 'contentWindow', {
                configurable: true,
                enumerable: cwDesc.enumerable,
                get() {
                    const cw = cwDesc.get.call(this);
                    if (cw) {
                        try {
                            const rawCw = cw.wrappedJSObject || cw;
                            void rawCw.Object;
                            applyAntiDevtoolsToWindow(rawCw);
                        } catch { /* cross-origin iframe */ }
                    }
                    return cw;
                },
            });
        }
        const cdDesc = Object.getOwnPropertyDescriptor(iframeProto, 'contentDocument');
        if (cdDesc?.get && cdDesc.configurable) {
            definePropOnPage(targetWin, iframeProto, 'contentDocument', {
                configurable: true,
                enumerable: cdDesc.enumerable,
                get() {
                    const cd = cdDesc.get.call(this);
                    if (cd) {
                        try {
                            const cw = cd.defaultView;
                            if (cw) {
                                const rawCw = cw.wrappedJSObject || cw;
                                void rawCw.Object;
                                applyAntiDevtoolsToWindow(rawCw);
                            }
                        } catch { /* cross-origin iframe */ }
                    }
                    return cd;
                },
            });
        }
    }

    function applyAntiDevtoolsToWindow(targetWin) {
        const rawWin = targetWin?.wrappedJSObject || targetWin;
        if (!rawWin || protectedWindows.has(rawWin)) return;
        protectedWindows.add(rawWin);
        patchFunctionAndEval(rawWin);
        patchConsoleForWindow(rawWin);
        patchWindowDimensions(rawWin);
        patchNetworkGuards(rawWin);
        patchNavigationAndKickSinks(rawWin);
        patchShortcutsAndContextMenu(rawWin);
        patchBlankIframes(rawWin);
    }

    applyAntiDevtoolsToWindow(win);

    // -------------------------------------------------------------------------
    // 3. Hook performance.now & Date
    // -------------------------------------------------------------------------
    const hookedPerfNow = exportToPage(function now() {
        return syncVirtualClock();
    }, win);
    registerNativeToString(hookedPerfNow, nativePerfNow, 'now');

    if (!definePropOnPage(win, nativePerf, 'now', {
        value: hookedPerfNow,
        configurable: true,
        writable: true,
    })) {
        assignMethodOnPage(win, nativePerf, 'now', hookedPerfNow);
    }

    const virtualDateNow = exportToPage(function now() {
        return Math.floor(realDateStart + (syncVirtualClock() - realPerfStart));
    }, win);
    registerNativeToString(virtualDateNow, nativeDateNow, 'now');

    let VirtualDate;
    if (hasFFExport && win.Proxy && win.Reflect?.construct && win.Object) {
        const dateHandler = new win.Object();
        dateHandler.apply = exportToPage(() => {
            return new NativeDate(virtualDateNow()).toString();
        }, win);
        dateHandler.construct = exportToPage((target, args, newTarget) => {
            const pArgs = win.Array ? win.Array.from(args || []) : Array.from(args || []);
            if (pArgs.length === 0) return new NativeDate(virtualDateNow());
            const realTarget = newTarget === VirtualDate ? target : newTarget;
            return win.Reflect.construct(target, pArgs, realTarget);
        }, win);
        dateHandler.get = exportToPage((target, prop, recv) => {
            if (prop === 'now') return virtualDateNow;
            return win.Reflect.get(target, prop, recv);
        }, win);
        VirtualDate = new win.Proxy(NativeDate, dateHandler);
    } else {
        VirtualDate = function Date(...args) {
            if (new.target) {
                if (args.length === 0) return new NativeDate(VirtualDate.now());
                return new NativeDate(...args);
            }
            return new NativeDate(VirtualDate.now()).toString();
        };
        VirtualDate.prototype = NativeDate.prototype;
        Object.setPrototypeOf(VirtualDate, NativeDate);
        VirtualDate.now = virtualDateNow;
    }

    if (!definePropOnPage(win, win, 'Date', {
        value: VirtualDate,
        configurable: true,
        writable: true,
    })) {
        try { win.Date = VirtualDate; } catch { /* ignore */ }
    }

    // -------------------------------------------------------------------------
    // 4. Virtual Timer Scheduler (setTimeout / setInterval)
    //    Bypasses browser 4ms clamp & reacts immediately to speed changes
    // -------------------------------------------------------------------------
    let nextTimerId = 1;
    const timers = new Map();
    const dueTimersBuf = [];
    let earliestTriggerCache = Infinity;
    let pumpTimeoutId = null;
    let pumpAtVirtual = Infinity;
    let pumpingTimers = false;

    function recomputeEarliestTrigger() {
        let min = Infinity;
        for (const t of timers.values()) {
            if (t.triggerAt < min) min = t.triggerAt;
        }
        earliestTriggerCache = min;
        return min;
    }

    function noteEarliest(triggerAt) {
        if (triggerAt < earliestTriggerCache) earliestTriggerCache = triggerAt;
    }

    function rescheduleTimerPump(force = false) {
        if (timers.size === 0) {
            if (pumpTimeoutId !== null) {
                nativeClearTimeout(pumpTimeoutId);
                pumpTimeoutId = null;
            }
            pumpAtVirtual = Infinity;
            earliestTriggerCache = Infinity;
            return;
        }
        if (pumpingTimers) return;
        if (!Number.isFinite(earliestTriggerCache)) recomputeEarliestTrigger();
        if (!Number.isFinite(earliestTriggerCache)) return;
        // Уже запланирован pump на этот же (или более ранний) момент —
        // переставлять native-таймер на каждый setTimeout игры не нужно.
        if (pumpTimeoutId !== null && !force && earliestTriggerCache >= pumpAtVirtual) return;
        if (pumpTimeoutId !== null) {
            nativeClearTimeout(pumpTimeoutId);
            pumpTimeoutId = null;
            pumpAtVirtual = Infinity;
        }
        const now = syncVirtualClock();
        const virtualWait = Math.max(0, earliestTriggerCache - now);
        const curSpeed = Math.max(0.05, speed);
        const realWait = Math.min(2147483647, Math.max(0, Math.floor(virtualWait / curSpeed)));
        pumpAtVirtual = earliestTriggerCache;
        pumpTimeoutId = nativeSetTimeout(() => {
            pumpTimeoutId = null;
            pumpAtVirtual = Infinity;
            pumpTimers();
        }, realWait);
    }

    function pumpTimers() {
        if (pumpingTimers || timers.size === 0) return;
        const now = syncVirtualClock();
        if (earliestTriggerCache > now) {
            // Проснулись раньше из-за удаления самого раннего таймера.
            rescheduleTimerPump();
            return;
        }

        pumpingTimers = true;
        dueTimersBuf.length = 0;
        try {
            for (const t of timers.values()) {
                if (t.triggerAt <= now) dueTimersBuf.push(t);
            }
            if (dueTimersBuf.length > 1) {
                dueTimersBuf.sort((a, b) => a.triggerAt - b.triggerAt);
            }

            for (let i = 0; i < dueTimersBuf.length; i++) {
                const t = dueTimersBuf[i];
                if (!timers.has(t.id)) continue;
                if (!t.isInterval) {
                    timers.delete(t.id);
                    try {
                        t.fn.apply(win, t.args);
                    } catch (err) {
                        nativeConsoleError('[777Ninja Speedhack] setTimeout error:', err);
                    }
                } else {
                    const step = Math.max(1, t.delay);
                    let fires = 0;
                    while (timers.has(t.id) && t.triggerAt <= now && fires < MAX_INTERVAL_CATCHUP) {
                        t.triggerAt += step;
                        fires++;
                        try {
                            t.fn.apply(win, t.args);
                        } catch (err) {
                            nativeConsoleError('[777Ninja Speedhack] setInterval error:', err);
                        }
                    }
                    if (timers.has(t.id) && t.triggerAt <= now) {
                        t.triggerAt = now + step;
                    }
                }
            }
        } finally {
            dueTimersBuf.length = 0;
            pumpingTimers = false;
            recomputeEarliestTrigger();
            rescheduleTimerPump();
        }
    }

    const timerScanCache = new WeakMap();
    function isSuspiciousTimerCallback(fn) {
        if (!antiDevtoolsEnabled || typeof fn !== 'function') return false;
        const cached = timerScanCache.get(fn);
        if (cached !== undefined) return cached;
        let result = false;
        try {
            const src = nativeFuncToString.call(fn);
            if (src.length <= 1500 && src.includes('debugger') && scanAndStripDebugger(src).stripped) {
                result = true;
            }
        } catch { /* ignore */ }
        // Одна и та же функция-колбэк обычно ставится сотни раз; toString и
        // разбор исходника на каждом setTimeout — лишняя нагрузка.
        timerScanCache.set(fn, result);
        return result;
    }

    function parseTimerArgs(fn, delay, args) {
        let callback;
        if (typeof fn === 'function') {
            callback = fn;
        } else {
            const raw = String(fn);
            const res = antiDevtoolsEnabled ? scanAndStripDebugger(raw) : { code: raw, stripped: false };
            if (res.stripped) recordAntiDevtools('trap', 'timer(debugger)');
            callback = new NativeFunction(res.code);
        }
        const ms = Math.max(0, Number(delay) || 0);
        return { callback, ms, args };
    }

    const expSetTimeout = exportToPage(function setTimeout(fn, delay, ...args) {
        const { callback, ms } = parseTimerArgs(fn, delay, args);
        if (isSuspiciousTimerCallback(callback)) {
            recordAntiDevtools('trap', 'setTimeout(debugger)');
            return nextTimerId++;
        }
        // Zero-delay micro-batching (e.g. texture batching) runs natively when speed >= 1
        if (ms === 0 && speed >= 1) {
            return nativeSetTimeout(callback, 0, ...args);
        }
        const id = nextTimerId++;
        const now = syncVirtualClock();
        const triggerAt = now + ms;
        timers.set(id, {
            id,
            fn: callback,
            args,
            delay: ms,
            isInterval: false,
            triggerAt,
        });
        noteEarliest(triggerAt);
        rescheduleTimerPump();
        return id;
    }, win);
    const expClearTimeout = exportToPage(function clearTimeout(id) {
        const t = timers.get(id);
        if (t) {
            timers.delete(id);
            if (t.triggerAt <= earliestTriggerCache) recomputeEarliestTrigger();
            rescheduleTimerPump();
            return;
        }
        nativeClearTimeout(id);
    }, win);
    const expSetInterval = exportToPage(function setInterval(fn, delay, ...args) {
        const { callback, ms } = parseTimerArgs(fn, delay, args);
        if (isSuspiciousTimerCallback(callback)) {
            recordAntiDevtools('trap', 'setInterval(debugger)');
            return nextTimerId++;
        }
        const id = nextTimerId++;
        const now = syncVirtualClock();
        const effectiveDelay = Math.max(1, ms);
        const triggerAt = now + effectiveDelay;
        timers.set(id, {
            id,
            fn: callback,
            args,
            delay: effectiveDelay,
            isInterval: true,
            triggerAt,
        });
        noteEarliest(triggerAt);
        rescheduleTimerPump();
        return id;
    }, win);
    const expClearInterval = exportToPage(function clearInterval(id) {
        const t = timers.get(id);
        if (t) {
            timers.delete(id);
            if (t.triggerAt <= earliestTriggerCache) recomputeEarliestTrigger();
            rescheduleTimerPump();
            return;
        }
        nativeClearInterval(id);
    }, win);
    registerNativeToString(expSetTimeout, nativeSetTimeout, 'setTimeout');
    registerNativeToString(expClearTimeout, nativeClearTimeout, 'clearTimeout');
    registerNativeToString(expSetInterval, nativeSetInterval, 'setInterval');
    registerNativeToString(expClearInterval, nativeClearInterval, 'clearInterval');
    assignMethodOnPage(win, win, 'setTimeout', expSetTimeout);
    assignMethodOnPage(win, win, 'clearTimeout', expClearTimeout);
    assignMethodOnPage(win, win, 'setInterval', expSetInterval);
    assignMethodOnPage(win, win, 'clearInterval', expClearInterval);

    // -------------------------------------------------------------------------
    // 5. Sub-stepped requestAnimationFrame
    //    Defeats PixiJS Ticker._maxElapsedMS (100ms) clamp AND speeds up
    //    frame-based ENTER_FRAME / MovieClip loops beyond 60fps
    // -------------------------------------------------------------------------
    let nextRafId = 1;
    const rafQueue = new Map();
    const rafBatchBuf = [];
    let nativeRafScheduled = false;
    let lastRafDurationMs = 0;

    function scheduleNativeRaf() {
        if (nativeRafScheduled || rafQueue.size === 0) return;
        nativeRafScheduled = true;
        nativeRAF(onNativeRaf);
    }

    function onNativeRaf() {
        nativeRafScheduled = false;
        if (rafQueue.size === 0) return;

        const loopRealStart = nativePerfNow();
        const frameStartVirtual = virtualPerf;
        const targetVirtual = syncVirtualClock();
        const totalVirtualDt = Math.max(0, targetVirtual - frameStartVirtual);

        const curSpeed = speed;
        let steps = 1;
        if (curSpeed > 1 && totalVirtualDt > 0) {
            steps = Math.max(1, Math.min(MAX_STEPS_PER_FRAME, Math.round(totalVirtualDt / 16.6667)));
        }

        inSubStep = true;
        try {
            for (let i = 1; i <= steps; i++) {
                if (rafQueue.size === 0) break;

                // Stop sub-stepping early when real frame budget is exceeded to avoid browser LongTask stalls
                if (i > 1 && nativePerfNow() - loopRealStart > FRAME_BUDGET_MS) {
                    break;
                }

                virtualPerf = frameStartVirtual + (totalVirtualDt * i) / steps;
                if (timers.size > 0 && earliestTriggerCache <= virtualPerf) {
                    pumpTimers();
                }
                runRafBatch(virtualPerf);
            }
        } finally {
            virtualPerf = targetVirtual;
            inSubStep = false;
            lastRafDurationMs = nativePerfNow() - loopRealStart;
        }

        if (rafQueue.size > 0) {
            scheduleNativeRaf();
        }
    }

    function runRafBatch(timestamp) {
        rafBatchBuf.length = 0;
        for (const cb of rafQueue.values()) {
            rafBatchBuf.push(cb);
        }
        rafQueue.clear();
        for (let i = 0; i < rafBatchBuf.length; i++) {
            try {
                rafBatchBuf[i](timestamp);
            } catch (err) {
                nativeConsoleError('[777Ninja Speedhack] rAF error:', err);
            }
        }
        rafBatchBuf.length = 0;
    }

    const expRAF = exportToPage(function requestAnimationFrame(cb) {
        const id = nextRafId++;
        rafQueue.set(id, cb);
        scheduleNativeRaf();
        return id;
    }, win);
    const expCAF = exportToPage(function cancelAnimationFrame(id) {
        rafQueue.delete(id);
    }, win);
    registerNativeToString(expRAF, nativeRAF, 'requestAnimationFrame');
    registerNativeToString(expCAF, nativeCAF, 'cancelAnimationFrame');
    assignMethodOnPage(win, win, 'requestAnimationFrame', expRAF);
    assignMethodOnPage(win, win, 'cancelAnimationFrame', expCAF);

    // -------------------------------------------------------------------------
    // 6. Audio / Video (HTMLMediaElement) & Web Animations API (WAAPI / CSS)
    // -------------------------------------------------------------------------
    function applyMediaSpeed(el) {
        if (!el) return;
        const targetRate = mediaEnabled ? Math.min(16, Math.max(0.0625, speed)) : 1;
        try {
            if (el.playbackRate !== targetRate) el.playbackRate = targetRate;
        } catch { /* ignore unsupported rate */ }
    }

    function applyAllMediaAndAnimations() {
        const doc = win.document;
        if (!doc) return;

        if (doc.querySelectorAll) {
            const mediaEls = doc.querySelectorAll('audio, video');
            for (const el of mediaEls) applyMediaSpeed(el);
        }

        if (typeof doc.getAnimations === 'function') {
            try {
                const anims = doc.getAnimations();
                for (const anim of anims) {
                    anim.playbackRate = speed;
                }
            } catch { /* ignore */ }
        }
    }

    if (win.HTMLMediaElement && win.HTMLMediaElement.prototype) {
        const nativePlay = win.HTMLMediaElement.prototype.play;
        assignMethodOnPage(win, win.HTMLMediaElement.prototype, 'play', function play(...args) {
            applyMediaSpeed(this);
            return nativePlay.apply(this, args);
        });
    }

    if (win.Element && win.Element.prototype && win.Element.prototype.animate) {
        const nativeAnimate = win.Element.prototype.animate;
        assignMethodOnPage(win, win.Element.prototype, 'animate', function animate(...args) {
            const anim = nativeAnimate.apply(this, args);
            try { anim.playbackRate = speed; } catch { /* ignore */ }
            return anim;
        });
    }

    // -------------------------------------------------------------------------
    // 7. Cache & Memory Cleaner (CacheStorage, ResourceTiming, PixiJS GC)
    // -------------------------------------------------------------------------
    let cleanInFlight = false;

    // Limit resource timing buffer so long sessions don't accumulate thousands of entries
    if (typeof nativePerf.setResourceTimingBufferSize === 'function') {
        try { nativePerf.setResourceTimingBufferSize(100); } catch { /* ignore */ }
    }

    // Track WebGL contexts via WeakRef so reset can release GPU VRAM immediately without leaking contexts
    const trackedWebGLRefs = new Set();
    if (win.HTMLCanvasElement && win.HTMLCanvasElement.prototype && win.HTMLCanvasElement.prototype.getContext) {
        const nativeGetContext = win.HTMLCanvasElement.prototype.getContext;
        assignMethodOnPage(win, win.HTMLCanvasElement.prototype, 'getContext', function getContext(type, ...args) {
            const ctx = nativeGetContext.call(this, type, ...args);
            if (ctx && typeof type === 'string' && type.startsWith('webgl') && typeof win.WeakRef === 'function') {
                trackedWebGLRefs.add(new win.WeakRef(ctx));
            }
            return ctx;
        });
    }

    function resetWebGLContextsLive(restoreDelayMs = 80) {
        let resetCount = 0;
        for (const ref of trackedWebGLRefs) {
            const ctx = ref.deref();
            if (!ctx) {
                trackedWebGLRefs.delete(ref);
                continue;
            }
            try {
                if (ctx.isContextLost?.()) continue;
                const ext = ctx.getExtension?.('WEBGL_lose_context');
                if (!ext) continue;
                ext.loseContext();
                resetCount++;
                nativeSetTimeout(() => {
                    try { ext.restoreContext(); } catch { /* ignore */ }
                }, restoreDelayMs);
            } catch { /* ignore */ }
        }
        return resetCount;
    }

    function tunePixiGC() {
        const pixi = win.PIXI;
        if (!pixi) return false;
        try {
            if (pixi.settings) {
                if (typeof pixi.settings.GC_MAX_IDLE === 'number' && pixi.settings.GC_MAX_IDLE > 600) {
                    pixi.settings.GC_MAX_IDLE = 600;
                }
                if (typeof pixi.settings.GC_MAX_CHECK_COUNT === 'number' && pixi.settings.GC_MAX_CHECK_COUNT > 120) {
                    pixi.settings.GC_MAX_CHECK_COUNT = 120;
                }
            }
            const renderer = win.__PIXI_RENDERER__ || pixi.Renderer?.lastObjectRendered;
            if (renderer?.textureGC?.run) {
                renderer.textureGC.run();
                return true;
            }
            if (renderer?.gc?.run) {
                renderer.gc.run();
                return true;
            }
        } catch { /* ignore */ }
        return false;
    }

    async function runCacheCleanup(reason = 'auto', includeCaches = reason === 'manual' || reason === 'interval') {
        if (cleanInFlight) return null;
        cleanInFlight = true;
        try {
            let deletedCaches = 0;
            let clearedTimings = 0;

            if (typeof nativePerf.getEntriesByType === 'function') {
                clearedTimings = nativePerf.getEntriesByType('resource').length;
            }
            if (typeof nativePerf.clearResourceTimings === 'function') {
                nativePerf.clearResourceTimings();
            }

            // Кэш игры чистим раз в 5 минут ('interval') и вручную. При
            // скрытии вкладки ('auto') CacheStorage не трогаем: иначе каждое
            // переключение окна заставляло бы браузер заново качать текстуры
            // и давало лаги при возврате в игру.
            if (includeCaches && win.caches && typeof win.caches.keys === 'function') {
                try {
                    const keys = await win.caches.keys();
                    for (let i = 0; i < keys.length; i++) {
                        if (await win.caches.delete(keys[i])) deletedCaches++;
                    }
                } catch { /* ignore restricted/opaque cache errors */ }
            }

            const pixiSwept = tunePixiGC();
            if (typeof win.gc === 'function') {
                try { win.gc(); } catch { /* ignore */ }
            }

            const timeStr = new NativeDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            lastCleanMeta = {
                kind: 'clean',
                timeStr,
                reason: reason === 'manual' ? 'manual' : 'auto',
                deletedCaches,
                clearedTimings,
                pixiSwept,
            };

            if (isTop) updateMenuUI();
            return { deletedCaches, clearedTimings, pixiSwept };
        } finally {
            cleanInFlight = false;
        }
    }

    let autoCleanTimerId = null;
    function syncAutoCleanTimer() {
        if (autoCleanTimerId !== null) {
            nativeClearInterval(autoCleanTimerId);
            autoCleanTimerId = null;
        }
        if (autoCleanEnabled) {
            autoCleanTimerId = nativeSetInterval(() => {
                runCacheCleanup('interval');
            }, AUTO_CLEAN_INTERVAL_MS);
        }
    }

    win.document?.addEventListener?.('visibilitychange', () => {
        if (document.hidden && autoCleanEnabled) {
            runCacheCleanup('auto');
        }
    });

    syncAutoCleanTimer();

    // -------------------------------------------------------------------------
    // 8. Speed Setter & Cross-Frame Sync (top <-> game iframe)
    // -------------------------------------------------------------------------
    function setSpeedLocal(newSpeed, persist = false) {
        const clamped = clampSpeed(newSpeed);
        syncVirtualClock();
        speed = clamped;
        rescheduleTimerPump(true);
        applyAllMediaAndAnimations();

        if (persist && typeof GM_setValue === 'function') {
            GM_setValue(STORAGE_KEY_SPEED, clamped);
        }
        if (isTop) updateMenuUI();
    }

    function setMediaEnabledLocal(enabled, persist = false) {
        mediaEnabled = Boolean(enabled);
        applyAllMediaAndAnimations();
        if (persist && typeof GM_setValue === 'function') {
            GM_setValue(STORAGE_KEY_MEDIA, mediaEnabled);
        }
        if (isTop) updateMenuUI();
    }

    function setAutoCleanLocal(enabled, persist = false) {
        autoCleanEnabled = Boolean(enabled);
        syncAutoCleanTimer();
        if (persist && typeof GM_setValue === 'function') {
            GM_setValue(STORAGE_KEY_AUTOCLEAN, autoCleanEnabled);
        }
        if (isTop) updateMenuUI();
    }

    function setAntiDevtoolsLocal(enabled, persist = false) {
        antiDevtoolsEnabled = Boolean(enabled);
        if (persist && typeof GM_setValue === 'function') {
            GM_setValue(STORAGE_KEY_ANTIDEVTOOLS, antiDevtoolsEnabled);
        }
        if (isTop) updateMenuUI();
    }

    function triggerManualCleanAllFrames() {
        runCacheCleanup('manual');
        if (typeof GM_setValue === 'function') {
            GM_setValue(STORAGE_KEY_CLEAN_NOW, nativeDateNow());
        }
    }

    async function resetLocalFrameResources() {
        const glReset = resetWebGLContextsLive(80);
        const cleanRes = await runCacheCleanup('manual');
        if (!isTop && typeof GM_setValue === 'function') {
            GM_setValue(STORAGE_KEY_RESET_ACK, JSON.stringify({
                ts: nativeDateNow(),
                glReset,
                timings: cleanRes?.clearedTimings || 0,
                caches: cleanRes?.deletedCaches || 0,
            }));
        }
    }

    function triggerGameResourceReset() {
        if (!isTop) {
            resetLocalFrameResources();
            return;
        }
        lastCleanMeta = { kind: 'pending' };
        if (uiRefs?.cleanStatus) {
            uiRefs.cleanStatus.textContent = cleanSummaryText();
        }
        if (typeof GM_setValue === 'function') {
            GM_setValue(STORAGE_KEY_RESET_GAME, nativeDateNow());
        }
    }

    async function collectFrameDiagnostics() {
        const doc = win.document;
        const canvases = doc?.querySelectorAll ? [...doc.querySelectorAll('canvas')] : [];
        let px = 0;
        for (let i = 0; i < canvases.length; i++) {
            px += (canvases[i].width || 0) * (canvases[i].height || 0);
        }
        const timings = typeof nativePerf.getEntriesByType === 'function'
            ? nativePerf.getEntriesByType('resource').length
            : 0;
        let cacheCount = 0;
        if (win.caches && typeof win.caches.keys === 'function') {
            try { cacheCount = (await win.caches.keys()).length; } catch { /* ignore */ }
        }
        let storageMb = 'n/a';
        if (win.navigator?.storage?.estimate) {
            try {
                const est = await win.navigator.storage.estimate();
                if (typeof est.usage === 'number') {
                    storageMb = (est.usage / 1048576).toFixed(1);
                }
            } catch { /* ignore */ }
        }
        return {
            frame: isTop ? 'top' : 'game',
            href: String(win.location?.pathname || ''),
            canvases: canvases.length,
            canvasMp: +(px / 1e6).toFixed(2),
            timings,
            cacheCount,
            storageMb,
            rafMs: +lastRafDurationMs.toFixed(2),
            timers: timers.size,
            traps: antiDevtoolsStats.traps,
            kicks: antiDevtoolsStats.kicks,
        };
    }

    function formatDiagLine(d) {
        return t('diagLine', {
            frame: d.frame,
            canvases: d.canvases,
            mp: d.canvasMp,
            raf: d.rafMs,
            timers: d.timers,
            buffer: d.timings,
            cache: d.cacheCount,
            storage: d.storageMb,
            traps: d.traps == null ? 0 : d.traps,
            kicks: d.kicks == null ? 0 : d.kicks,
        });
    }

    async function requestDiagnosticsAllFrames() {
        const topStats = await collectFrameDiagnostics();
        if (uiRefs?.diagBox) {
            uiRefs.diagBox.style.display = 'block';
            uiRefs.diagBox.textContent = formatDiagLine(topStats);
        }
        if (typeof GM_setValue === 'function') {
            GM_setValue(STORAGE_KEY_DIAG_REQ, nativeDateNow());
        }
    }

    if (typeof GM_addValueChangeListener === 'function') {
        GM_addValueChangeListener(STORAGE_KEY_SPEED, (_name, _oldVal, newVal, remote) => {
            if (remote || !isTop) {
                const n = parseFloat(newVal);
                if (Number.isFinite(n) && n > 0) setSpeedLocal(n, false);
            }
        });
        GM_addValueChangeListener(STORAGE_KEY_MEDIA, (_name, _oldVal, newVal, remote) => {
            if (remote || !isTop) {
                setMediaEnabledLocal(Boolean(newVal), false);
            }
        });
        GM_addValueChangeListener(STORAGE_KEY_AUTOCLEAN, (_name, _oldVal, newVal, remote) => {
            if (remote || !isTop) {
                setAutoCleanLocal(Boolean(newVal), false);
            }
        });
        GM_addValueChangeListener(STORAGE_KEY_ANTIDEVTOOLS, (_name, _oldVal, newVal, remote) => {
            if (remote || !isTop) {
                setAntiDevtoolsLocal(Boolean(newVal), false);
            }
        });
        GM_addValueChangeListener(STORAGE_KEY_CLEAN_NOW, (_name, _oldVal, _newVal, remote) => {
            if (remote || !isTop) {
                runCacheCleanup('manual');
            }
        });
        GM_addValueChangeListener(STORAGE_KEY_DIAG_REQ, async (_name, _oldVal, _newVal, remote) => {
            if ((remote || !isTop) && !isTop) {
                const stats = await collectFrameDiagnostics();
                if (typeof GM_setValue === 'function') {
                    GM_setValue(STORAGE_KEY_DIAG_RES, JSON.stringify({ ts: nativeDateNow(), stats }));
                }
            }
        });
        GM_addValueChangeListener(STORAGE_KEY_DIAG_RES, (_name, _oldVal, newVal, remote) => {
            if (isTop && remote && newVal && uiRefs?.diagBox) {
                try {
                    const parsed = JSON.parse(newVal);
                    if (parsed?.stats) {
                        const prev = uiRefs.diagBox.textContent ? uiRefs.diagBox.textContent.split('\n')[0] : '';
                        uiRefs.diagBox.style.display = 'block';
                        uiRefs.diagBox.textContent = (prev ? prev + '\n' : '') + formatDiagLine(parsed.stats);
                    }
                } catch { /* ignore */ }
            }
        });
        GM_addValueChangeListener(STORAGE_KEY_RESET_GAME, (_name, _oldVal, _newVal, remote) => {
            if ((remote || !isTop) && !isTop) {
                resetLocalFrameResources();
            }
        });
        GM_addValueChangeListener(STORAGE_KEY_RESET_ACK, (_name, _oldVal, newVal, remote) => {
            if (isTop && remote && newVal && uiRefs?.cleanStatus) {
                try {
                    const r = JSON.parse(newVal);
                    const timeStr = new NativeDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                    lastCleanMeta = { kind: 'reset', timeStr, glReset: r.glReset, timings: r.timings, caches: r.caches };
                    uiRefs.cleanStatus.textContent = cleanSummaryText();
                } catch { /* ignore */ }
            }
        });
    }

    // -------------------------------------------------------------------------
    // Alt+M: show / hide the menu. Registered in EVERY frame (capture phase) so it
    // works even when keyboard focus is inside the game iframe; frames relay the
    // request to the top window, which owns the menu.
    // -------------------------------------------------------------------------
    function toggleMenuVisible() {
        try {
            if (win.__S777_ALL__ && typeof win.__S777_ALL__.togglePanel === 'function') {
                win.__S777_ALL__.togglePanel('speed');
            }
        } catch { /* ignore */ }
    }

    window.addEventListener('keydown', (e) => {
        if (e.code !== 'KeyM' || !e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat) return;
        e.preventDefault();
        e.stopPropagation();
        if (isTop) {
            toggleMenuVisible();
        } else if (typeof GM_setValue === 'function') {
            GM_setValue(STORAGE_KEY_MENU_TOGGLE, nativeDateNow());
        }
    }, true);

    if (typeof GM_addValueChangeListener === 'function') {
        GM_addValueChangeListener(STORAGE_KEY_MENU_TOGGLE, (_name, _oldVal, _newVal, remote) => {
            if (isTop && remote) toggleMenuVisible();
        });
    }

    // Expose console helpers too
    win.__setNinjaSpeed = (v) => setSpeedLocal(v, true);
    win.__cleanNinjaCache = () => triggerManualCleanAllFrames();
    win.__resetNinjaResources = () => triggerGameResourceReset();

    // -------------------------------------------------------------------------
    // 8. Hub panel (top window only)
    // -------------------------------------------------------------------------
    let uiRefs = null;

    const SPEED_CSS =
        '.s777-speed-panel .s777-range{accent-color:var(--s777-accent);}' +
        '.s777-speed-panel .s777-log[hidden]{display:none!important;}';

    function buildPanel() {
        const root = document.createElement('div');
        root.className = 's777-screen s777-speed-panel';

        const hero = document.createElement('div');
        hero.className = 's777-speed-hero';
        const value = document.createElement('div');
        value.className = 's777-speed-value';
        value.textContent = fmtSpeed(speed);
        const caption = document.createElement('div');
        caption.className = 's777-speed-caption';
        hero.append(value, caption);

        const presetsWrap = document.createElement('div');
        presetsWrap.className = 's777-presets';
        const presetBtns = PRESETS.map((val) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 's777-preset';
            btn.dataset.speed = String(val);
            btn.textContent = `${val}x`;
            btn.addEventListener('click', () => setSpeedLocal(val, true));
            presetsWrap.appendChild(btn);
            return btn;
        });

        const sliderRow = document.createElement('div');
        sliderRow.className = 's777-slider-row';
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.className = 's777-range';
        slider.min = '0.1';
        slider.max = '50';
        slider.step = '0.1';
        slider.setAttribute('aria-label', t('multiplier'));
        slider.addEventListener('input', () => {
            setSpeedLocal(parseFloat(slider.value), true);
        });
        const input = document.createElement('input');
        input.type = 'number';
        input.className = 's777-num';
        input.min = '0.05';
        input.max = '200';
        input.step = '0.1';
        input.inputMode = 'decimal';
        input.setAttribute('aria-label', t('multiplier'));
        input.addEventListener('change', () => {
            const val = parseFloat(input.value);
            if (Number.isFinite(val) && val > 0) setSpeedLocal(val, true);
            else updateMenuUI();
        });
        sliderRow.append(slider, input);

        const details = document.createElement('details');
        details.className = 's777-details';
        const summary = document.createElement('summary');
        const summaryText = document.createElement('span');
        summary.appendChild(summaryText);
        const detailsBody = document.createElement('div');
        detailsBody.className = 's777-details-body';
        details.append(summary, detailsBody);

        const actions = document.createElement('div');
        actions.className = 's777-row';
        const cleanBtn = document.createElement('button');
        cleanBtn.type = 'button';
        cleanBtn.className = 's777-btn';
        cleanBtn.addEventListener('click', () => triggerManualCleanAllFrames());
        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 's777-btn danger';
        resetBtn.addEventListener('click', () => triggerGameResourceReset());
        const diagBtn = document.createElement('button');
        diagBtn.type = 'button';
        diagBtn.className = 's777-btn ghost';
        diagBtn.addEventListener('click', () => {
            if (uiRefs?.diagBox) {
                uiRefs.diagBox.hidden = false;
                uiRefs.diagBox.textContent = '';
            }
            requestDiagnosticsAllFrames();
        });
        actions.append(cleanBtn, resetBtn, diagBtn);

        const cleanStatus = document.createElement('div');
        cleanStatus.className = 's777-status-line';
        const diagBox = document.createElement('pre');
        diagBox.className = 's777-log';
        diagBox.hidden = true;
        const hint = document.createElement('div');
        hint.className = 's777-hint';

        detailsBody.append(actions, cleanStatus, diagBox, hint);
        root.append(hero, presetsWrap, sliderRow, details);

        return {
            root,
            valueText: value,
            input,
            slider,
            cleanStatus,
            diagBox,
            presetBtns,
            labels: [
                [caption, 'multiplier'],
                [summaryText, 'maintenance'],
                [cleanBtn, 'clean'],
                [diagBtn, 'diag'],
                [resetBtn, 'reset'],
                [hint, 'hint'],
            ],
        };
    }

    function updateMenuUI() {
        const api = hubApi();
        if (api && typeof api.setStatus === 'function') {
            try {
                api.setStatus('speed', {
                    text: '⚡ ' + fmtSpeed(speed),
                    title: t('hud', { value: fmtSpeed(speed) }),
                    level: Math.abs(speed - 1) < 0.001 ? 'ok' : 'go',
                });
            } catch { /* ignore */ }
        }
        const r = uiRefs;
        if (!r) return;
        if (r.valueText) r.valueText.textContent = fmtSpeed(speed);
        r.input.value = String(speed);
        r.slider.value = String(Math.min(50, speed));
        for (const [el, key] of r.labels) if (el) el.textContent = t(key);
        r.cleanStatus.textContent = cleanSummaryText();
        for (const btn of r.presetBtns) {
            const val = parseFloat(btn.dataset.speed);
            btn.classList.toggle('active', Math.abs(val - speed) < 0.001);
            btn.setAttribute('aria-pressed', Math.abs(val - speed) < 0.001 ? 'true' : 'false');
        }
    }

    function createMenu() {
        if (!isTop || uiRefs) return;
        const api = hubApi();
        if (!api || typeof api.mountPanel !== 'function') return;
        if (typeof api.addStyle === 'function') {
            try { api.addStyle('speed', SPEED_CSS); } catch { /* ignore */ }
        }
        const refs = buildPanel();
        try {
            api.mountPanel('speed', refs.root);
        } catch { return; }
        uiRefs = refs;
        if (typeof api.onLang === 'function') {
            try { api.onLang(() => updateMenuUI()); } catch { /* ignore */ }
        }
        updateMenuUI();
    }

    // Hotkey (top only): Alt+R resets textures. Alt+M lives above and is
    // registered in every frame.
    function installHotkeys() {
        if (!isTop) return;
        window.addEventListener('keydown', (e) => {
            if (!e.altKey) return;
            if (e.code === 'KeyR') {
                e.preventDefault();
                triggerGameResourceReset();
            }
        });
    }

    if (isTop) {
        installHotkeys();
        updateMenuUI();
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => { createMenu(); updateMenuUI(); }, { once: true });
        } else {
            createMenu();
        }
    }
})();
}

// =====================================================================
// Встроенный модуль: Blue & Purple Soul Janken (janken.user.js) — флаг «janken»
// =====================================================================
if (__S777.enabled('janken')) {
/*
 * Как это работает
 * ----------------
 * 1. На document-start патчим WebSocket (send/addEventListener/onmessage) и
 *    расшифровываем TPacketCipher — тем же алгоритмом, что в ws_decoder.py.
 *    Состояние шифра ведётся отдельно для каждого сокета и каждого направления.
 * 2. Слушаем пакеты таверны:
 *      SC_TavernMoraRet       0x01180C00 — старт сессии (MoraType + список героев)
 *      SC_TavernNormalMoraRet 0x01180C01 — результат раунда (error, heroId, isWin, money)
 *      SC_Enter_Tavern        0x01180205 — вход в таверну (тот же список)
 * 3. Автонажатие: через хук __PIXI_RENDERER_INIT__ получаем рендерер, из
 *    renderer.lastObjectRendered поднимаемся к корню сцены, ищем AS3-объект
 *    по имени (mc_mora_0..2), считаем его экранные координаты и отправляем
 *    настоящие pointerdown/pointerup на canvas. Игра сама обрабатывает их
 *    через bindInput -> targetAt -> OnMoraClick.
 * 4. Статистика по героям хранится в localStorage.
 * 5. Анимации окна моры (mc_moraEffect/movie_icon) прокручиваются за 0 мс:
 *    перехватываются gotoAndPlay и delay-опа кадров, скрипты игры
 *    (playTalk/endMovie) выполняются, а видимой анимации нет.
 * 6. Зал таверны (Blue/Purple Soul) выбирается в панели: авто-старт жмёт
 *    кнопку зала mc_MornBtn_<slot> (0 — Blue, 1 — Purple). Выбор сохраняется
 *    в настройках и применяется сразу, без перезагрузки.
 * 7. Поиск оппонентов гасится окном «Мгновенный поиск»: при появлении
 *    списка залов и между кликом и окном моры все играющие клипы таверны
 *    прокручиваются в конец (руки/служебные клипы не трогаем). Сам выбор
 *    противника — это не клип, а цепочка ft-таймеров
 *    StartRandomChoose -> ft(...,250) x9 и EndShow -> ft(...,1000); в этом
 *    окне такие таймеры схлопываются в 0 мс, поэтому выбор происходит сразу.
 *
 * ВАЖНО (честно): сервер присылает только «победил/проиграл». Выбранная рука
 * в пакет не попадает (OnMoraClick всегда пишет writeByte(0)), а рука
 * оппонента в анимации ВЫЧИСЛЯЕТСЯ из нашей руки и результата. Поэтому
 * «предсказать» руку оппонента нельзя; статистика ниже — это реальные
 * win/loss по каждому герою плюс распределение показанной руки.
 */

(function () {
    'use strict';

    // ------------------------------------------------------------------ окружение
    const win = (() => {
        const w = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
        try { return w?.wrappedJSObject || w; } catch { return w; }
    })();

    /* all-in-one guard отключён: модуль встроен */


    const hasFFExport = typeof exportFunction === 'function';
    const exportedFns = new WeakSet();

    function exportToPage(fn, targetWin = win) {
        if (typeof fn !== 'function' || !hasFFExport) return fn;
        if (exportedFns.has(fn)) return fn;
        const pWin = targetWin?.wrappedJSObject || targetWin;
        let res = fn;
        try {
            res = exportFunction(fn, pWin, { allowCrossOriginArguments: true });
        } catch {
            try { res = exportFunction(fn, pWin); } catch { res = fn; }
        }
        exportedFns.add(res);
        return res;
    }

    function definePropOnPage(targetWin, obj, prop, desc) {
        const pWin = targetWin?.wrappedJSObject || targetWin;
        const pageObj = obj?.wrappedJSObject || obj;
        if (!pageObj) return false;
        const pageDef = pWin?.Object?.defineProperty || Object.defineProperty;
        const prep = {};
        if ('configurable' in desc) prep.configurable = desc.configurable;
        if ('enumerable' in desc) prep.enumerable = desc.enumerable;
        if ('writable' in desc) prep.writable = desc.writable;
        if ('value' in desc) {
            prep.value = typeof desc.value === 'function' ? exportToPage(desc.value, pWin) : desc.value;
        }
        if ('get' in desc) prep.get = typeof desc.get === 'function' ? exportToPage(desc.get, pWin) : desc.get;
        if ('set' in desc) prep.set = typeof desc.set === 'function' ? exportToPage(desc.set, pWin) : desc.set;
        try { pageDef(pageObj, prop, prep); return true; } catch { return false; }
    }

    function assignMethodOnPage(targetWin, obj, prop, fn) {
        const pWin = targetWin?.wrappedJSObject || targetWin;
        const pageObj = obj?.wrappedJSObject || obj;
        if (!pageObj) return false;
        const exp = exportToPage(fn, pWin);
        try { pageObj[prop] = exp; return true; } catch { return false; }
    }

    // Публикация объекта с методами в окно страницы для Firefox (Xray).
    // На Chromium и в Node cloneInto отсутствует — объект публикуется как есть.
    function publishToPage(obj, targetWin = win) {
        if (!obj || typeof obj !== 'object') return obj;
        if (typeof cloneInto !== 'function') return obj;
        const pWin = targetWin?.wrappedJSObject || targetWin;
        try { return cloneInto(obj, pWin, { cloneFunctions: true }); } catch { return obj; }
    }

    function log(...args) {
        try { console.log('[janken]', ...args); } catch { /* ignore */ }
    }

    // ------------------------------------------------------------------ i18n / хаб
    // Интерфейс встраивается в хаб __S777 и следует его языку. Без хаба
    // (отдельный userscript) остаётся прежний русский вариант.
    const I18N = {
        en: {
            title: 'Tavern',
            soul: 'Soul',
            soulHint: 'Which soul auto-start enters. The choice is saved.',
            soulBlue: 'Blue Soul',
            soulPurple: 'Purple Soul',
            soulMissing: '{name} button not found',
            auto: 'Auto-click hand',
            autoHint: 'Press a hand automatically when it is your turn.',
            start: 'Auto-start',
            startHint: 'Starts a new run by itself. Spends resources.',
            anim: 'No animations',
            animHint: 'Play hand and result animations instantly (0 ms).',
            search: 'Instant search',
            searchHint: 'Skip the opponent search: animations and pick timers (250/1000 ms). May lag slightly.',
            waiting: 'Waiting for the game',
            round: 'Round {n}/3',
            renderNone: 'Waiting for the tavern screen',
            ended: 'Session finished',
            canPress: 'Ready to press',
            waitAnswer: 'Waiting for the result',
            session: 'Heroes: {list}',
            sessionNone: 'No active session',
            thHero: 'Hero',
            thWl: 'W/L',
            thWin: 'Winrate',
            thOpp: 'Shown 1/2/3',
            thHands: 'Our hands',
            tableEmpty: 'No results yet',
            errMoraList: 'Hand list error {n}',
            errResult: 'Result error {n}',
        },
        ru: {
            title: 'Таверна',
            soul: 'Зал',
            soulHint: 'В какой зал заходит авто-старт. Выбор запоминается.',
            soulBlue: 'Blue Soul',
            soulPurple: 'Purple Soul',
            soulMissing: 'Кнопка «{name}» не найдена',
            auto: 'Авто-клик руки',
            autoHint: 'Жать руку автоматически, когда придёт очередь.',
            start: 'Авто-старт',
            startHint: 'Сам начинает новый забег. Тратит ресурсы.',
            anim: 'Без анимаций',
            animHint: 'Прокручивать анимации рук и результата мгновенно (0 мс).',
            search: 'Мгновенный поиск',
            searchHint: 'Гасить поиск оппонентов: анимацию и таймеры выбора (250/1000 мс).',
            waiting: 'Ожидание игры',
            round: 'Раунд {n}/3',
            renderNone: 'Ждём экран таверны',
            ended: 'Сессия завершена',
            canPress: 'Можно жать',
            waitAnswer: 'Ждём результат',
            session: 'Герои: {list}',
            sessionNone: 'Нет активной сессии',
            thHero: 'Герой',
            thWl: 'В/П',
            thWin: 'Винрейт',
            thOpp: 'Показанная 1/2/3',
            thHands: 'Наши руки',
            tableEmpty: 'Пока нет результатов',
            errMoraList: 'Ошибка списка рук: {n}',
            errResult: 'Ошибка результата: {n}',
        },
    };

    function hubApi() {
        // Хаб живёт в верхнем окне; игровой iframe монтирует панель туда.
        try {
            if (win.top && win.top !== win && win.top.__S777_ALL__) return win.top.__S777_ALL__;
        } catch { /* cross-origin */ }
        try { return win.__S777_ALL__ || null; } catch { return null; }
    }

    function uiLang() {
        const h = hubApi();
        if (h && typeof h.getLang === 'function') {
            try { return h.getLang() === 'ru' ? 'ru' : 'en'; } catch { /* ignore */ }
        }
        return 'ru';
    }

    function t(key, vars) {
        const lang = uiLang();
        let cur = I18N[lang] && I18N[lang];
        let fallback = I18N.en;
        for (const part of String(key || '').split('.')) {
            cur = cur && cur[part];
            fallback = fallback && fallback[part];
        }
        let out = String(cur != null ? cur : (fallback != null ? fallback : key));
        if (vars) {
            for (const k of Object.keys(vars)) out = out.split('{' + k + '}').join(String(vars[k]));
        }
        return out;
    }

    function escHtml(s) {
        return String(s == null ? '' : s).replace(/[&<>]/g, (c) => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;'));
    }
    function escAttr(s) {
        return escHtml(s).replace(/"/g, '&quot;');
    }

    // Короткий статус для Micro-HUD хаба.
    function pushHud() {
        const h = hubApi();
        if (!h || typeof h.setStatus !== 'function') return;
        // В многофреймовой странице модуль работает в каждом кадре, но статус
        // должен писать только кадр с игрой/панелью, иначе верхнее окно
        // затирает «нет рендера» поверх живого состояния.
        if (!panel && !state.renderer && !document.querySelector('canvas')) return;
        try {
            let level = 'info';
            let text = '';
            if (!state.renderer) { level = 'wait'; text = t('renderNone'); }
            else if (state.lastError) { level = 'wait'; text = state.lastError; }
            else if (state.soulNote && cfg.autoStart) { level = 'wait'; text = state.soulNote; }
            else if (state.active && !state.ended) {
                const nextHero = state.heroes[state.rounds];
                text = autoMode()
                    ? (moraInputEnabled() ? t('canPress') : t('waitAnswer'))
                    : t('waiting');
                if (nextHero) text += ' · #' + nextHero;
                level = moraInputEnabled() ? 'go' : 'wait';
            } else if (state.heroes.length) {
                text = t('ended');
                level = 'ok';
            } else {
                text = t('waiting');
            }
            h.setStatus('janken', { text, level, title: state.lastError || '' });
        } catch { /* ignore */ }
    }

    // ------------------------------------------------------------------ константы
    const PACKETID_SC_ENTER_TAVERN = 18350597;        // 0x01180205
    const PACKETID_SC_TAVERN_MORA = 18353152;         // 0x01180C00
    const PACKETID_SC_TAVERN_NORMAL_MORA = 18353153;  // 0x01180C01

    const MORA_MODE_NORMAL = 0;
    const MORA_MODE_ADVANCE = 1;
    const MORA_MODE_TEN = 2;
    const MORA_MODE_TEN_WIN = 3;
    const MORA_MODE_VIOLENT = 4;

    // Режимы, в которых реально идёт игра руками. TEN_WIN — экран награды,
    // там авто-клик не нужен.
    const PLAYABLE_MODES = [MORA_MODE_NORMAL, MORA_MODE_ADVANCE, MORA_MODE_TEN, MORA_MODE_VIOLENT];

    // ==JANKEN-CIPHER-BEGIN==
    const PACKET_KEY = 3346777707;
    const MAPPING_CREVASSE_MAP = [
        81, 161, 158, 176, 30, 131, 28, 45, 233, 119, 61, 19, 147, 16, 69, 255,
        109, 201, 32, 47, 27, 130, 26, 125, 245, 207, 82, 168, 210, 164, 180, 11,
        49, 151, 87, 25, 52, 223, 91, 65, 88, 73, 170, 95, 10, 239, 136, 1,
        220, 149, 212, 175, 123, 227, 17, 142, 157, 22, 97, 140, 132, 60, 31, 90,
        2, 79, 57, 254, 4, 7, 92, 139, 238, 102, 51, 196, 200, 89, 181, 93,
        194, 108, 246, 77, 251, 174, 74, 75, 243, 53, 44, 202, 33, 120, 59, 3,
        253, 36, 189, 37, 55, 41, 172, 78, 249, 146, 58, 50, 76, 218, 6, 94,
        0, 148, 96, 236, 23, 152, 215, 62, 203, 106, 169, 217, 156, 187, 8, 143,
        64, 160, 111, 85, 103, 135, 84, 128, 178, 54, 71, 34, 68, 99, 5, 107,
        240, 15, 199, 144, 197, 101, 226, 100, 250, 213, 219, 18, 122, 14, 216, 126,
        153, 209, 232, 214, 134, 39, 191, 193, 110, 222, 154, 9, 13, 171, 225, 145,
        86, 205, 179, 118, 12, 195, 211, 159, 66, 182, 155, 229, 35, 167, 173, 24,
        198, 244, 184, 190, 21, 67, 112, 224, 231, 188, 241, 186, 165, 166, 83, 117,
        228, 235, 230, 133, 20, 72, 221, 56, 42, 204, 127, 177, 192, 113, 150, 248,
        63, 40, 242, 105, 116, 104, 183, 163, 80, 208, 121, 29, 252, 206, 138, 141,
        46, 98, 48, 234, 237, 43, 38, 185, 129, 124, 70, 137, 115, 162, 247, 114,
    ];

    function seedRandMap(t) {
        return ((Math.imul(t >>> 0, 241103) + 2933101) >>> 0) >>> 16;
    }
    function readU32LE(b, o) {
        return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
    }
    function readU32BE(b, o) {
        return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
    }
    function writeU32LE(b, o, v) {
        b[o] = v & 255;
        b[o + 1] = (v >>> 8) & 255;
        b[o + 2] = (v >>> 16) & 255;
        b[o + 3] = (v >>> 24) & 255;
    }

    class CipherSession {
        constructor() {
            this.sendCount = 0;
            this.recvCount = 0;
            this.sendRound = 0;
            this.sendRoundEx = 0;
            this.recvRoundEx = 0;
            this.roundStep = 0;
            this.sendXorKey = 0;
            this.recvXorKey = 0;
            this.encryptMaps = new Uint8Array(256);
            this.crevasseMaps = new Uint8Array(256);
        }

        clone() {
            const c = new CipherSession();
            c.sendCount = this.sendCount;
            c.recvCount = this.recvCount;
            c.sendRound = this.sendRound;
            c.sendRoundEx = this.sendRoundEx;
            c.recvRoundEx = this.recvRoundEx;
            c.roundStep = this.roundStep;
            c.sendXorKey = this.sendXorKey;
            c.recvXorKey = this.recvXorKey;
            c.encryptMaps.set(this.encryptMaps);
            c.crevasseMaps.set(this.crevasseMaps);
            return c;
        }

        decryptIn(body) {
            const e = body.length;
            if (e < 5) return null;
            const pad = (4 - (e & 3)) & 3;
            const buf = new Uint8Array(e + pad);
            buf.set(body);

            let d = 0;
            if (this.recvCount === 0) {
                if (e < 4 + 513 + 5) return null;
                this.recvXorKey = readU32LE(buf, 0);
                d = 4;
            }
            let f = this.recvXorKey >>> 0;
            const numWords = (buf.length - d) >>> 2;
            const out = new Uint8Array(numWords * 4);
            for (let i = 0; i < numWords; i++) {
                const off = d + i * 4;
                if (i === numWords - 1 && pad > 0) {
                    const fb = [f & 255, (f >>> 8) & 255, (f >>> 16) & 255, (f >>> 24) & 255];
                    for (let k = e - d - i * 4; k < 4; k++) buf[off + k] = fb[k];
                }
                const w0 = buf[off] | (buf[off + 1] << 8);
                const w1 = buf[off + 2] | (buf[off + 3] << 8);
                const nf = ((seedRandMap(w0) | (seedRandMap(w1) << 16)) ^ PACKET_KEY) >>> 0;
                const cw = readU32LE(buf, off);
                writeU32LE(out, i * 4, (cw ^ f) >>> 0);
                f = nf;
            }
            this.recvXorKey = f;

            let res = out.subarray(0, e - d);
            if (this.recvCount === 0) {
                this.roundStep = res[0];
                this.encryptMaps.set(res.subarray(1, 257));
                this.crevasseMaps.set(res.subarray(257, 513));
                res = res.subarray(513);
            }
            if (res.length < 5) return null;

            const check = res[res.length - 1];
            const payload = res.slice(0, res.length - 1);
            let s = check;
            for (let i = 0; i < payload.length; i++) {
                const b = (this.crevasseMaps[payload[i]] - this.recvRoundEx) & 255;
                this.recvRoundEx = (this.recvRoundEx + this.roundStep) & 255;
                payload[i] = b;
                s = (s + b) & 255;
            }
            this.recvCount++;
            return { id: readU32BE(payload, 0), data: payload.subarray(4), ok: s === 0 };
        }

        decryptOut(body) {
            const e = body.length;
            if (e < 5) return null;
            const pad = (4 - (e & 3)) & 3;
            const buf = new Uint8Array(e + pad);
            buf.set(body);

            let d = 0;
            if (this.sendCount === 0) {
                if (e < 9) return null;
                this.sendXorKey = readU32LE(buf, 0);
                d = 4;
            }
            let h = this.sendXorKey >>> 0;
            const numWords = (buf.length - d) >>> 2;
            const out = new Uint8Array(numWords * 4);
            for (let i = 0; i < numWords; i++) {
                const off = d + i * 4;
                if (i === numWords - 1 && pad > 0) {
                    const hb = [h & 255, (h >>> 8) & 255, (h >>> 16) & 255, (h >>> 24) & 255];
                    for (let k = e - d - i * 4; k < 4; k++) buf[off + k] = hb[k];
                }
                const cw = readU32LE(buf, off);
                writeU32LE(out, i * 4, (cw ^ h) >>> 0);
                const w0 = buf[off] | (buf[off + 1] << 8);
                const w1 = buf[off + 2] | (buf[off + 3] << 8);
                h = ((seedRandMap(w0) | (seedRandMap(w1) << 16)) ^ PACKET_KEY) >>> 0;
            }
            this.sendXorKey = h;

            const res = out.subarray(0, e - d);
            if (res.length < 5) return null;

            const check = res[res.length - 1];
            const payload = res.slice(0, res.length - 1);
            let s = check;
            if (this.sendCount === 0) {
                for (let i = 0; i < payload.length; i++) {
                    const b = (MAPPING_CREVASSE_MAP[payload[i]] - this.sendRound) & 255;
                    this.sendRound = (this.sendRound + 3) & 255;
                    payload[i] = b;
                    s = (s + b) & 255;
                }
            } else {
                for (let i = 0; i < payload.length; i++) {
                    const b = (this.crevasseMaps[payload[i]] - this.sendRoundEx) & 255;
                    this.sendRoundEx = (this.sendRoundEx + this.roundStep) & 255;
                    payload[i] = b;
                    s = (s + b) & 255;
                }
            }
            this.sendCount++;
            return { id: readU32BE(payload, 0), data: payload.subarray(4), ok: s === 0 };
        }
    }

    function splitPackets(bytes) {
        const out = [];
        const n = bytes.length;
        let pos = 0;
        while (pos < n) {
            if (pos + 4 > n) return null;
            const len = readU32BE(bytes, pos);
            if (len < 4 || pos + len > n) return null;
            out.push(bytes.subarray(pos + 4, pos + len));
            pos += len;
        }
        return out.length ? out : null;
    }
    // ==JANKEN-CIPHER-END==

    // ------------------------------------------------------------------ настройки / статистика
    const LS_KEY = 'ninja777_janken_v1';
    const LS_CFG = 'ninja777_janken_cfg_v1';
    const LS_POS = 'ninja777_janken_pos_v1';

    // Два зала таверны: Blue Soul и Purple Soul. На экране списка каждый зал —
    // отдельная кнопка mc_MornBtn_N (N — позиция в списке). Blue Soul первая,
    // Purple Soul вторая. Если игра переставит залы, достаточно поправить slot.
    const SOULS = [
        { id: 'blue', slot: 0, labelKey: 'soulBlue' },
        { id: 'purple', slot: 1, labelKey: 'soulPurple' },
    ];
    function soulById(id) {
        for (const s of SOULS) { if (s.id === id) return s; }
        return SOULS[0];
    }

    const defaultCfg = {
        auto: false,
        autoStart: false,    // жать выбранный зал в списке героев (тратит ресурсы)
        fastAnim: true,      // прокручивать анимации джянкена мгновенно
        fastSearch: true,    // пропускать анимацию поиска оппонентов
        soul: 'blue',        // выбранный зал: 'blue' | 'purple'
    };

    function loadJSON(key, fallback) {
        try {
            const raw = win.localStorage?.getItem(key);
            if (!raw) return fallback;
            const obj = JSON.parse(raw);
            return obj && typeof obj === 'object' ? obj : fallback;
        } catch { return fallback; }
    }

    function saveJSON(key, obj) {
        try { win.localStorage?.setItem(key, JSON.stringify(obj)); } catch { /* ignore */ }
    }

    function emptyHero(id) {
        return {
            id: Number(id) || 0,
            w: 0, l: 0,
            hands: [0, 0, 0],
            handWins: [0, 0, 0],
            handLosses: [0, 0, 0],
            opp: [0, 0, 0],
            last: 0,
            ret: 0,
        };
    }

    const stats = (() => {
        const s = loadJSON(LS_KEY, null);
        if (!s || s.version !== 1) {
            return { version: 1, heroes: {}, createdAt: Date.now() };
        }
        return {
            version: 1,
            heroes: s.heroes && typeof s.heroes === 'object' ? s.heroes : {},
            createdAt: Number(s.createdAt) || Date.now(),
        };
    })();

    const cfg = Object.assign({}, defaultCfg, loadJSON(LS_CFG, {}));
    // Старые настройки не знают про зал — по умолчанию Blue Soul.
    if (cfg.soul !== 'blue' && cfg.soul !== 'purple') cfg.soul = 'blue';

    let saveTimer = 0;
    function saveStatsSoon() {
        if (saveTimer) return;
        saveTimer = setTimeout(() => {
            saveTimer = 0;
            saveJSON(LS_KEY, stats);
        }, 400);
    }

    // ------------------------------------------------------------------ модель результата
    // SetMoraResult: на победе показанная рука оппонента = 1 + (ourHand+1)%3,
    // на поражении = 1 + ourHand%3. Это НЕ данные сервера, а анимация.
    function opponentHand(ourHand, isWin) {
        const h = Number(ourHand) || 0;
        if (h < 1 || h > 3) return 0;
        return isWin ? (1 + ((h + 1) % 3)) : (1 + (h % 3));
    }

    function recordResult(heroId, ourHand, isWin, returnMoney) {
        const id = String(Number(heroId) || 0);
        let hero = stats.heroes[id];
        if (!hero) hero = stats.heroes[id] = emptyHero(id);

        hero.w += isWin ? 1 : 0;
        hero.l += isWin ? 0 : 1;
        hero.last = Date.now();
        hero.ret = Number(returnMoney) || 0;

        const h = Number(ourHand) || 0;
        if (h >= 1 && h <= 3) {
            hero.hands[h - 1] += 1;
            if (isWin) hero.handWins[h - 1] += 1;
            else hero.handLosses[h - 1] += 1;
            const oh = opponentHand(h, isWin);
            if (oh >= 1 && oh <= 3) hero.opp[oh - 1] += 1;
        }

        saveStatsSoon();
    }

    // ------------------------------------------------------------------ состояние сессии
    const state = {
        mode: -1,
        heroes: [],
        rounds: 0,
        ended: true,
        active: false,
        sessionAt: 0,
        wasVisible: false,
        lastClickAt: 0,
        pendingHand: 0,
        pendingAt: 0,
        pendingResult: null,
        renderer: null,
        canvas: null,
        lastError: '',
        soulNote: '',        // выбранный зал не найден в списке героев
        idxAt: 0,
        idxStage: null,
        idxChildren: null,
        idx: null,
        canvasCheckAt: 0,
        keepTopAt: 0,
        autoStartAt: 0,
        autoStartTries: 0,
        heroListShown: false,
        listWasVisible: false,
        listRevealUntil: 0,   // окно «список залов только появился»
        listSeenAt: 0,        // когда список залов видели в последний раз
        moraRevealUntil: 0,   // окно «окно моры только появилось»
        searchUntil: 0,       // окно «идёт поиск/старт забега»
        wasSearching: false,  // для однократного лога анимаций поиска
        skipTavernAt: 0,      // троттлинг скана тавернских клипов
        instantOps: false,   // сейчас прокручиваем кадры анимации -> delay-опа в 0 мс
        wsHooked: false,
        rendererHooked: false,
        panelAt: 0,
    };

    function resetSession(mode, heroes) {
        state.mode = Number(mode);
        state.heroes = heroes.map((h) => h.heroId);
        // IsMoraWin в списке — это уже пройденные герои (прогресс забега),
        // FMoraTimes в SetMoraData стартует ровно с их количества.
        state.rounds = heroes.reduce((n, h) => n + (h.isWin ? 1 : 0), 0);
        state.active = PLAYABLE_MODES.indexOf(state.mode) >= 0;
        state.ended = !state.active || state.rounds >= 3;
        state.sessionAt = Date.now();
        state.pendingHand = 0;
        state.pendingResult = null;
        state.autoStartTries = 0;
        state.soulNote = '';
        log('session', state.mode, state.heroes, 'already won', state.rounds);
        updatePanel();
    }

    function onMoraList(data) {
        if (!data || data.length < 7) return;
        const error = readU32BE(data, 0);
        if (error !== 0) { state.lastError = t('errMoraList', { n: error }); return; }
        let off = 4;
        const mode = data[off++];
        const count = (data[off] << 8) | data[off + 1];
        off += 2;
        const heroes = [];
        for (let i = 0; i < count; i++) {
            if (off + 9 > data.length) break;
            const heroId = readU32BE(data, off); off += 4;
            const isWin = data[off++] !== 0;
            const returnMoney = readU32BE(data, off); off += 4;
            heroes.push({ heroId, isWin, returnMoney });
        }
        resetSession(mode, heroes);
    }

    function onMoraResult(data) {
        if (!data || data.length < 13) return;
        const error = readU32BE(data, 0);
        if (error !== 0) {
            state.lastError = t('errResult', { n: error });
            state.ended = true;
            updatePanel();
            return;
        }
        const heroId = readU32BE(data, 4);
        const isWin = data[8] !== 0;
        const returnMoney = readU32BE(data, 9);

        // Запоминаем и обработаем на следующем тике: к этому моменту
        // SetMoraResult уже выставил mc_handDown.currentFrame.
        state.pendingResult = { heroId, isWin, returnMoney, at: Date.now() };
        state.rounds += 1;
        // Поражение сразу завершает забег (SetMoraResult: FMoraTimes = MAX),
        // три раунда — тоже.
        if (!isWin || state.rounds >= 3) state.ended = true;
        updatePanel();
    }

    function flushPendingResult() {
        const r = state.pendingResult;
        if (!r) return;
        if (Date.now() - r.at < 120) return; // дать игре доиграть SetMoraResult
        state.pendingResult = null;

        let ourHand = state.pendingHand || 0;
        if (!ourHand) ourHand = readEffectHand();
        state.pendingHand = 0;
        recordResult(r.heroId, ourHand, r.isWin, r.returnMoney);
        log('result', r.heroId, ourHand, r.isWin ? 'WIN' : 'LOSE');
        updatePanel();
    }

    // ------------------------------------------------------------------ WebSocket
    const sockets = new WeakMap();
    let lastClosedSession = null;
    let nativeAddEventListener = null;

    function socketState(ws) {
        let st = sockets.get(ws);
        if (!st) {
            st = {
                in: new CipherSession(),
                out: new CipherSession(),
                inQ: Promise.resolve(),
                outQ: Promise.resolve(),
            };
            sockets.set(ws, st);
        }
        return st;
    }

    function toU8(data) {
        try {
            if (data == null || typeof data === 'string') return null;
            if (data instanceof ArrayBuffer || (win.ArrayBuffer && data instanceof win.ArrayBuffer)) {
                return new Uint8Array(data);
            }
            if (ArrayBuffer.isView(data) || (win.ArrayBuffer?.isView && win.ArrayBuffer.isView(data))) {
                return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
            }
        } catch { /* ignore */ }
        return null;
    }

    function handlePacket(dir, id, data) {
        if (dir === 'IN') {
            if (id === PACKETID_SC_ENTER_TAVERN && cfg.fastSearch) {
                // Вход в таверну: игра проигрывает «поиск оппонентов» ещё до
                // появления списка залов. Открываем широкое окно прокрутки,
                // чтобы анимация не задерживала показ таверны.
                state.searchUntil = Date.now() + 6000;
            }
            if (id === PACKETID_SC_TAVERN_MORA || id === PACKETID_SC_ENTER_TAVERN) onMoraList(data);
            else if (id === PACKETID_SC_TAVERN_NORMAL_MORA) onMoraResult(data);
        }
    }

    function feed(st, dir, u8) {
        const packets = splitPackets(u8);
        if (!packets) return;
        const sess = dir === 'IN' ? st.in : st.out;
        for (const body of packets) {
            let res = null;
            try { res = dir === 'IN' ? sess.decryptIn(body) : sess.decryptOut(body); } catch { res = null; }
            if (res && res.ok) handlePacket(dir, res.id, res.data);
        }
    }

    function feedAsync(st, dir, data) {
        const key = dir === 'IN' ? 'inQ' : 'outQ';
        st[key] = st[key].then(async () => {
            let u8 = toU8(data);
            if (!u8 && data && typeof data.arrayBuffer === 'function') {
                try { u8 = new Uint8Array(await data.arrayBuffer()); } catch { u8 = null; }
            }
            if (u8) feed(st, dir, u8);
        }).catch(() => { /* ignore */ });
    }

    function handleResumeText(st, text) {
        if (typeof text !== 'string' || text.indexOf('nw:resume') < 0) return;
        try {
            const obj = JSON.parse(text);
            if (!obj || obj.type !== 'nw:resume') return;
            if (obj.resumed === false) {
                st.in = new CipherSession();
                st.out = new CipherSession();
                st.inQ = Promise.resolve();
                st.outQ = Promise.resolve();
                log('cipher reset (resumed=false)');
            } else if (obj.resumed === true && lastClosedSession) {
                st.in = lastClosedSession.in.clone();
                st.out = lastClosedSession.out.clone();
                log('cipher inherited (resumed=true)');
            }
        } catch { /* ignore */ }
    }

    function attachIncomingHook(ws, url) {
        const key = ws?.wrappedJSObject || ws;
        if (!key) return;
        const st = socketState(key);
        if (st.hooked) return;
        st.hooked = true;

        try {
            const nativeAdd = nativeAddEventListener || win.WebSocket.prototype.addEventListener;
            if (typeof nativeAdd !== 'function') return;
            nativeAdd.call(ws, 'message', exportToPage((evt) => {
                try {
                    const data = evt?.data;
                    if (typeof data === 'string') handleResumeText(st, data);
                    feedAsync(st, 'IN', data);
                } catch { /* ignore */ }
            }, win));
            nativeAdd.call(ws, 'close', exportToPage(() => {
                try { lastClosedSession = { in: st.in.clone(), out: st.out.clone() }; } catch { /* ignore */ }
            }, win));
        } catch { /* ignore */ }
    }

    function hookWebSocket() {
        const NativeWS = win.WebSocket;
        if (!NativeWS || !NativeWS.prototype) return;
        nativeAddEventListener = NativeWS.prototype.addEventListener;

        const nativeSend = NativeWS.prototype.send;
        if (typeof nativeSend === 'function') {
            assignMethodOnPage(win, NativeWS.prototype, 'send', function jankenSend(data) {
                try {
                    const key = this?.wrappedJSObject || this;
                    const st = socketState(key);
                    if (!st.hooked) attachIncomingHook(this, String(this?.url || ''));
                    feedAsync(st, 'OUT', data);
                } catch { /* ignore */ }
                return nativeSend.call(this, data);
            });
        }

        const nativeAdd = NativeWS.prototype.addEventListener;
        if (typeof nativeAdd === 'function') {
            assignMethodOnPage(win, NativeWS.prototype, 'addEventListener', function jankenAdd(type, listener, options) {
                try {
                    if (String(type) === 'message') attachIncomingHook(this, String(this?.url || ''));
                } catch { /* ignore */ }
                return nativeAdd.apply(this, arguments);
            });
        }

        try {
            const desc = Object.getOwnPropertyDescriptor(NativeWS.prototype, 'onmessage');
            if (desc && typeof desc.set === 'function' && typeof desc.get === 'function') {
                definePropOnPage(win, NativeWS.prototype, 'onmessage', {
                    configurable: true,
                    enumerable: desc.enumerable,
                    get: function () { return desc.get.call(this); },
                    set: function (fn) {
                        try { attachIncomingHook(this, String(this?.url || '')); } catch { /* ignore */ }
                        return desc.set.call(this, fn);
                    },
                });
            }
        } catch { /* ignore */ }

        let PatchedWS;
        if (hasFFExport && win.Proxy && win.Reflect?.construct && win.Object) {
            const handler = new win.Object();
            handler.construct = exportToPage((target, args, newTarget) => {
                const pArgs = win.Array ? win.Array.from(args || []) : Array.from(args || []);
                const realTarget = newTarget === PatchedWS ? target : newTarget;
                const ws = win.Reflect.construct(target, pArgs, realTarget);
                attachIncomingHook(ws, String(pArgs[0] || ''));
                return ws;
            }, win);
            PatchedWS = new win.Proxy(NativeWS, handler);
        } else {
            PatchedWS = function WebSocket(...args) {
                const ws = new NativeWS(...args);
                attachIncomingHook(ws, String(args[0] || ''));
                return ws;
            };
            PatchedWS.prototype = NativeWS.prototype;
            try { Object.setPrototypeOf(PatchedWS, NativeWS); } catch { /* ignore */ }
        }
        const ok = definePropOnPage(win, win, 'WebSocket', { value: PatchedWS, configurable: true, writable: true });
        state.wsHooked = !!ok;
        log(ok ? 'WebSocket hooked' : 'WebSocket hook FAILED');
    }

    // ------------------------------------------------------------------ PixiJS / клики
    function installRendererHook() {
        try {
            const prev = win.__PIXI_RENDERER_INIT__;
            const ok = definePropOnPage(win, win, '__PIXI_RENDERER_INIT__', {
                configurable: true,
                writable: true,
                value: exportToPage(function jankenRendererInit(renderer, version) {
                    try {
                        state.renderer = renderer;
                        state.canvas = renderer?.canvas || renderer?.view?.canvas || renderer?.view || null;
                        state.rendererHooked = true;
                        log('renderer captured', version || '');
                    } catch { /* ignore */ }
                    if (typeof prev === 'function') {
                        try { prev(renderer, version); } catch { /* ignore */ }
                    }
                }, win),
            });
            state.rendererHookInstalled = !!ok;
            log(ok ? 'renderer hook installed' : 'renderer hook FAILED');
        } catch { /* ignore */ }
    }

    // Клик по canvas, когда список залов только что был на экране, — это
    // почти наверняка выбор зала. Открываем окно широкой прокрутки ещё до
    // того, как список исчезнет, чтобы «поиск оппонентов» погасить с первого
    // кадра (а не с первого тика после исчезновения кнопок).
    function installCanvasClickWatch() {
        try {
            const doc = win.document;
            if (!doc || doc.__jnkClickWatch) return;
            doc.__jnkClickWatch = true;
            doc.addEventListener('pointerdown', (e) => {
                try {
                    if (!cfg.fastSearch) return;
                    const t = e && e.target;
                    if (!t || String(t.tagName || '').toUpperCase() !== 'CANVAS') return;
                    if (state.wasVisible) return;
                    if (!state.listWasVisible && Date.now() - state.listSeenAt > 3000) return;
                    state.searchUntil = Date.now() + 6000;
                } catch { /* ignore */ }
            }, true);
            log('canvas click watch installed');
        } catch { /* ignore */ }
    }

    function getStage() {
        try {
            const r = state.renderer;
            let o = r && r.lastObjectRendered;
            if (!o) return null;
            let guard = 0;
            while (o.parent && guard++ < 10000) o = o.parent;
            return o;
        } catch { return null; }
    }

    function walkNodes(root, visit) {
        if (!root) return;
        const stack = [root];
        let guard = 0;
        while (stack.length && guard++ < 200000) {
            const n = stack.pop();
            if (!n) continue;
            if (visit(n) === false) continue;
            const ch = n.children;
            if (ch && ch.length) {
                for (let i = ch.length - 1; i >= 0; i--) stack.push(ch[i]);
            }
        }
    }

    function flashVisible(f) {
        let o = f;
        let guard = 0;
        while (o && guard++ < 1000) {
            try { if (o.visible === false) return false; } catch { /* ignore */ }
            o = o.parent;
        }
        return true;
    }

    function buildIndex() {
        const stage = getStage();
        state.idx = null;
        state.idxStage = null;
        state.idxChildren = null;
        if (!stage) return null;
        const map = new Map();
        walkNodes(stage, (n) => {
            try {
                // Уничтоженные клипы не должны попадать в индекс: они уже
                // отвязаны от сцены и только держали бы память.
                if (n.destroyed) return false;
                const f = n.$flash;
                const nm = f && f.$name;
                if (typeof nm === 'string' && nm) {
                    let arr = map.get(nm);
                    if (!arr) { arr = []; map.set(nm, arr); }
                    arr.push(n);
                }
            } catch { /* ignore */ }
            return true;
        });
        state.idx = map;
        state.idxStage = stage;
        state.idxChildren = rememberChildren(stage);
        state.idxAt = Date.now();
        return map;
    }

    // Прямые дети stage меняются при переключении экранов игры. Это дешёвая
    // проверка (десятки ссылок), которая заменяет полный обход сцены каждые
    // 900 мс: пока игрок стоит в другом экране, Pixi-дерево не сканируется.
    function rememberChildren(stage) {
        try {
            const kids = stage.children;
            if (!kids) return null;
            const copy = new Array(kids.length);
            for (let i = 0; i < kids.length; i++) copy[i] = kids[i];
            return copy;
        } catch { return null; }
    }

    function childrenChanged(stage) {
        const prev = state.idxChildren;
        if (!prev) return true;
        try {
            const kids = stage.children;
            if (!kids || kids.length !== prev.length) return true;
            for (let i = 0; i < kids.length; i++) {
                if (kids[i] !== prev[i]) return true;
            }
            return false;
        } catch { return true; }
    }

    function indexFor() {
        const stage = getStage();
        if (!stage) return null;
        if (!state.idx || state.idxStage !== stage || childrenChanged(stage)) {
            return buildIndex();
        }
        return state.idx;
    }

    function hasLiveNode(nodes) {
        if (!nodes || !nodes.length) return false;
        for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            try {
                if (n && !n.destroyed && n.parent) return true;
            } catch { /* ignore */ }
        }
        return false;
    }

    function findNamedNodes(name) {
        const map = indexFor();
        if (!map) return [];
        const nodes = map.get(name);
        if (hasLiveNode(nodes)) return nodes;
        // Имя пропало/клипы уничтожены — сцена могла пересоздать ветку без
        // смены прямых детей stage. Перестраиваем индекс, но не чаще раза в
        // секунду, чтобы не вернуть обход дерева на каждый тик.
        if (Date.now() - state.idxAt >= 1000) {
            const fresh = buildIndex();
            return (fresh && fresh.get(name)) || [];
        }
        return nodes || [];
    }

    function findVisibleNamed(name) {
        const nodes = findNamedNodes(name);
        for (const n of nodes) {
            try {
                if (flashVisible(n.$flash)) return n;
            } catch { /* ignore */ }
        }
        // Мягкий предохранитель для редких пересборок сцены: только в сессии
        // джянкена и не чаще одного полного обхода в 4 секунды.
        const jankenContext = state.active || state.wasVisible || state.pendingResult ||
            (state.sessionAt > 0 && Date.now() - state.sessionAt < 30000);
        if (jankenContext && Date.now() - state.idxAt >= 4000) {
            const fresh = buildIndex();
            const again = (fresh && fresh.get(name)) || [];
            for (const n of again) {
                try {
                    if (flashVisible(n.$flash)) return n;
                } catch { /* ignore */ }
            }
        }
        return null;
    }

    // ------------------------------------------------------------------ анимации
    // Окно моры анимируется отдельным MovieClip'ом mc_moraEffect: кадры рук,
    // победа/поражение, реплики. Игра играет его на 30 кадров/с, поэтому после
    // клика рука «появляется» больше секунды. Здесь мы мгновенно проходим все
    // кадры, на которых висят скрипты игры (playTalk/endMovie и т.п.), и
    // останавливаем клип в конце: визуально 0 мс, а внутренние события игры
    // (прятанье эффекта, смена NPC) успевают выполниться.
    const MORA_ANIM_NAMES = ['mc_moraEffect', 'movie_icon'];

    // «Поиск оппонентов»: перед списком залов и между выбором зала и окном
    // моры игра проигрывает отдельные анимации. В эти короткие окна мы
    // прокручиваем все играющие клипы таверны, чтобы не ждать впустую.
    // Руки и служебные клипы не трогаем: их кадр важен для клика/статистики.
    // Остальные клипы берём только «тавернские» по имени — так поиск не
    // задевает анимации лобби и других экранов.
    const INSTANT_SKIP_DENY = [/^mc_mora_[0-2]$/, /^mc_hand/, /^mc_dialogue$/];
    const TAVERN_ANIM_RE = /(?:mora|morn|tavern|soul|janken|match|search|find|opponent|rival|enemy|shuffle|slot|reel|spinner|random|card)/i;

    function isSkipDeniedName(name) {
        for (const re of INSTANT_SKIP_DENY) { if (re.test(name)) return true; }
        return false;
    }

    // Имя «тавернского» клипа: такие можно прокручивать в любой момент.
    function isSkippableAnimName(name) {
        if (typeof name !== 'string' || !name) return false;
        if (!TAVERN_ANIM_RE.test(name)) return false;
        return !isSkipDeniedName(name);
    }

    // В коротком окне поиска допускаем и клипы без «тавернского» имени:
    // анимация поиска может называться как угодно. Руки всё равно не трогаем.
    function isAnySkippableAnimName(name) {
        if (typeof name !== 'string' || !name) return false;
        return !isSkipDeniedName(name);
    }

    function tavernAnimWindow() {
        if (!cfg.fastSearch) return false;
        const now = Date.now();
        return now < state.listRevealUntil || now < state.moraRevealUntil || now < state.searchUntil;
    }

    // Окно «оппоненты ищутся»: список залов ещё не показан. Здесь имя
    // анимации неизвестно, поэтому можно прокручивать любые клипы (кроме рук).
    // Флаги state обновляет tick, поэтому проверка дешёвая: этот код
    // вызывается на каждый gotoAndPlay в игре.
    function searchWindow() {
        if (!cfg.fastSearch) return false;
        if (Date.now() >= state.searchUntil) return false;
        if (state.wasVisible || state.listWasVisible) return false;
        return true;
    }

    // Таверна «жива», пока идёт забег, висит её список залов или только что
    // был клик по залу. Вне таверны чужие анимации (лобби, бой) не трогаем,
    // даже если имя случайно совпало с «тавернским».
    function inTavernContext() {
        if (state.active || state.wasVisible || state.pendingResult) return true;
        if (state.listWasVisible || state.heroListShown) return true;
        return state.sessionAt > 0 && Date.now() - state.sessionAt < 30000;
    }

    function shouldFastFinishClip(name) {
        if (MORA_ANIM_NAMES.indexOf(name) >= 0) return !!cfg.fastAnim;
        if (!cfg.fastSearch) return false;
        // В окне поиска имя анимации неизвестно — берём любые клипы, кроме рук.
        if (searchWindow()) return isAnySkippableAnimName(name);
        return inTavernContext() && isSkippableAnimName(name);
    }

    // Клип, который нельзя прокручивать ни при каких условиях: руки, диалог,
    // сам эффект моры и movie_icon. Проверяем всю цепочку родителей, чтобы не
    // задеть дочерние клипы внутри руки/эффекта (у них может не быть имён).
    function sceneSkipDenied(f) {
        let o = f;
        let guard = 0;
        while (o && guard++ < 300) {
            let nm = '';
            try { nm = o.$name; } catch { nm = ''; }
            if (typeof nm === 'string' && nm) {
                if (MORA_ANIM_NAMES.indexOf(nm) >= 0) return true;
                if (isSkipDeniedName(nm)) return true;
            }
            o = o.parent;
        }
        return false;
    }

    // Широкий скан сцены: имя анимации поиска заранее неизвестно, а многие
    // клипы в SWF вообще без instance name. В окне поиска прокручиваем всё,
    // что видно и играет, кроме запрещённых веток (руки/эффект/диалог).
    function skipSceneAnimations() {
        const stage = getStage();
        if (!stage) return 0;
        let skipped = 0;
        walkNodes(stage, (n) => {
            const f = n && n.$flash;
            if (!f) return true;
            try {
                if (!flashVisible(f)) return true;
                if (sceneSkipDenied(f)) return false;
                if (fastForwardClip(f)) skipped += 1;
            } catch { /* ignore */ }
            return true;
        });
        return skipped;
    }

    // Отладка: какие анимации реально играют в момент старта поиска. Строка
    // в консоли помогает понять, что именно игра проигрывает после клика.
    function describeSceneAnims() {
        const stage = getStage();
        if (!stage) return [];
        const out = [];
        walkNodes(stage, (n) => {
            const f = n && n.$flash;
            if (!f) return true;
            try {
                if (!flashVisible(f)) return true;
                const total = Math.floor(Number(f.totalFrames) || 0);
                const playing = f.$playing === true || f.isPlaying === true;
                if (!playing || total <= 1) return true;
                const nm = typeof f.$name === 'string' && f.$name ? f.$name : '(no name)';
                out.push(nm + ' ' + (Number(f.currentFrame) || 0) + '/' + total);
                if (out.length >= 80) return false;
            } catch { /* ignore */ }
            return true;
        });
        return out;
    }

    function clipScriptFrames(f) {
        const frames = new Set();
        try {
            const swf = f.$def && f.$def.scripts && f.$def.scripts.frames;
            if (swf) {
                for (const key of Object.keys(swf)) {
                    const n = Number(key) + 1; // ключи SWF-скриптов нулевые
                    if (Number.isFinite(n) && n >= 1) frames.add(n);
                }
            }
        } catch { /* ignore */ }
        try {
            if (f.$scripts && typeof f.$scripts.forEach === 'function') {
                f.$scripts.forEach((_, n) => {
                    const k = Number(n);
                    if (Number.isFinite(k) && k >= 1) frames.add(k);
                });
            }
        } catch { /* ignore */ }
        return frames;
    }

    function fastForwardClip(f) {
        if (!f) return false;
        let total = 1;
        let playing = false;
        try {
            total = Math.max(1, Math.floor(Number(f.totalFrames) || 1));
            playing = f.$playing === true || f.isPlaying === true;
        } catch { return false; }
        if (!playing || total <= 1) return false;

        const frames = clipScriptFrames(f);
        frames.add(total);
        const order = Array.from(frames)
            .filter((n) => n >= 1 && n <= total)
            .sort((a, b) => a - b);

        const prevInstant = state.instantOps;
        state.instantOps = true; // delay-опы внутри кадров тоже станут 0 мс
        try {
            try { f.stop(); } catch { /* ignore */ }
            for (const frame of order) {
                try {
                    if (f.currentFrame === frame) continue;
                    f.gotoAndStop(frame);
                } catch { /* ignore */ }
            }
            try { if (f.$playing) f.stop(); } catch { /* ignore */ }
        } finally {
            state.instantOps = prevInstant;
        }

        // Если последний кадр не прислал endMovie, игра оставит эффект висеть.
        // Досылаем событие вручную: обработчик только прячет эффект и диалог.
        try {
            if (f.$name === 'mc_moraEffect') {
                if (f.visible) {
                    let ev;
                    try { ev = win.Object ? new win.Object() : {}; } catch { ev = {}; }
                    ev.$type = 'endMovie';
                    f.dispatchEvent(ev);
                }
                // Страховка: даже если событие не дошло, эффект не должен
                // висеть статичной картинкой результата.
                f.visible = false;
                // Реплика тоже часть анимации результата — не оставляем её
                // висеть, если endMovie не успел/не смог её спрятать.
                try {
                    const dlg = findVisibleNamed('mc_dialogue');
                    if (dlg && dlg.$flash) dlg.$flash.visible = false;
                } catch { /* ignore */ }
            }
        } catch { /* ignore */ }
        return true;
    }

    // Прототипы разных клипов SWF могут отличаться (кнопка, эффект,
    // вложенный movie_icon), поэтому храним все уже обёрнутые.
    const clipProtosHooked = new WeakSet();
    let clipHookInstalls = 0;

    function ensureClipHook(f) {
        try {
            if (!f) return null;
            const proto = Object.getPrototypeOf(f);
            if (!proto || typeof proto.gotoAndPlay !== 'function') return null;
            // Важно не обернуть один и тот же метод дважды.
            if (clipProtosHooked.has(proto)) return proto;
            if (clipHookInstalls >= 8) return null;
            if (proto.__jnkInstantAnim) { clipProtosHooked.add(proto); return proto; }
            const orig = proto.gotoAndPlay;
            const wrapped = function jankenGotoAndPlay() {
                const res = orig.apply(this, arguments);
                try {
                    if (this && shouldFastFinishClip(this.$name)) {
                        scheduleClipFinish(this);
                    }
                } catch { /* ignore */ }
                return res;
            };
            const ok = definePropOnPage(win, proto, 'gotoAndPlay', {
                value: wrapped,
                configurable: true,
                writable: true,
            });
            if (!ok) {
                try { proto.gotoAndPlay = exportToPage(wrapped, win); } catch { return null; }
            }

            // Часть анимаций в конвертированном SWF идёт не кадрами, а
            // delay-опами ($runOps -> setTimeout). Для клипов джянкена
            // помечаем такие вызовы как мгновенные — обёртка setTimeout
            // превратит их задержку в 0 мс.
            const origRunOps = proto.$runOps;
            if (typeof origRunOps === 'function') {
                const wrappedOps = function jankenRunOps() {
                    const prev = state.instantOps;
                    let fast = false;
                    try {
                        fast = !!this && shouldFastFinishClip(this.$name);
                    } catch { /* ignore */ }
                    if (fast) state.instantOps = true;
                    try {
                        return origRunOps.apply(this, arguments);
                    } finally {
                        state.instantOps = prev;
                    }
                };
                const okOps = definePropOnPage(win, proto, '$runOps', {
                    value: wrappedOps,
                    configurable: true,
                    writable: true,
                });
                if (!okOps) {
                    try { proto.$runOps = exportToPage(wrappedOps, win); } catch { /* ignore */ }
                }
            }

            try { proto.__jnkInstantAnim = true; } catch { /* ignore */ }
            clipProtosHooked.add(proto);
            clipHookInstalls += 1;
            log('clip hooks installed: анимации джянкена и поиска 0 мс');
            return proto;
        } catch { return null; }
    }

    function scheduleClipFinish(f) {
        const run = () => {
            // Решение уже принято shouldFastFinishClip(): не перепроверяем
            // fastAnim, иначе «Мгновенный поиск» не работал бы без «Без анимаций».
            try { fastForwardClip(f); } catch { /* ignore */ }
        };
        try {
            if (typeof Promise !== 'undefined') { Promise.resolve().then(run); return; }
        } catch { /* ignore */ }
        try { win.setTimeout(run, 0); } catch { /* ignore */ }
    }

    function ensureMoraClipHook() {
        // Кнопка списка героев видна раньше эффекта — начинаем с неё, а
        // затем добираем прототипы рук и самого эффекта, если они другие.
        for (const name of ['mc_MornBtn_0', 'mc_mora_0', 'mc_moraEffect']) {
            const n = findVisibleNamed(name);
            if (n && n.$flash) ensureClipHook(n.$flash);
        }
    }

    function skipMoraClips() {
        if (!cfg.fastAnim) return;
        for (const name of MORA_ANIM_NAMES) {
            const n = findVisibleNamed(name);
            if (!n || !n.$flash) continue;
            ensureClipHook(n.$flash);
            fastForwardClip(n.$flash);
        }
    }

    // Отслеживаем два коротких окна, в которых игра играет «поиск»:
    //  1) только что появился список залов (анимация появления оппонентов);
    //  2) список залов исчез, а окно моры ещё не открылось (поиск/старт).
    // Второе окно гасится, как только появились руки или истекло время.
    function updateTavernWindows(moraVis) {
        const now = Date.now();
        if (moraVis) state.searchUntil = 0;
        const listVis = heroListVisible();
        if (listVis) {
            if (!state.listWasVisible) state.listRevealUntil = now + 2600;
            state.listWasVisible = true;
            state.listSeenAt = now;
        } else {
            if (state.listWasVisible && !moraVis) state.searchUntil = now + 5000;
            state.listWasVisible = false;
        }
    }

    // Прокручиваем видимые играющие клипы таверны. В обычном режиме берём
    // только клипы с «тавернским» именем; в окне поиска — любые, кроме рук и
    // служебных узлов, потому что имя анимации поиска заранее неизвестно.
    function skipTavernClips() {
        if (!cfg.fastSearch) return;
        const now = Date.now();
        const broad = searchWindow();
        if (!broad && !tavernAnimWindow() && !inTavernContext()) return;
        if (now - state.skipTavernAt < (broad ? 80 : 300)) return;
        state.skipTavernAt = now;
        // В окне поиска имя анимации неизвестно (и у клипов может не быть
        // имени вообще) — прокручиваем всю сцену, кроме рук и эффекта.
        if (broad) { skipSceneAnimations(); return; }
        const map = indexFor();
        if (!map) return;
        for (const [name, nodes] of map) {
            if (!nodes || !nodes.length) continue;
            // Эффекты рук/результата — зона «Без анимаций», у них свой путь
            // (skipMoraClips + endMovie), здесь их не трогаем.
            if (MORA_ANIM_NAMES.indexOf(name) >= 0) continue;
            const allowed = broad ? isAnySkippableAnimName(name) : isSkippableAnimName(name);
            if (!allowed) continue;
            for (const n of nodes) {
                const f = n && n.$flash;
                if (!f) continue;
                try {
                    if (!flashVisible(f)) continue;
                    fastForwardClip(f);
                } catch { /* ignore */ }
            }
        }
    }

    // EnableBtn(t) выставляет mouseEnabled/mouseChildren на клипе окна моры.
    // Пока идёт запрос, кнопки рук не принимают ввод — это надёжный признак
    // «можно жать» вместо таймеров. В $hit контейнер с mouseChildren === false
    // отдаёт клик самому себе, а InteractiveObject с mouseEnabled === false не
    // получает его вовсе, поэтому проверять нужно всю цепочку предков: клип
    // окна может быть выше непосредственного родителя кнопки.
    function moraInputEnabled() {
        const n = findVisibleNamed('mc_mora_0');
        if (!n) return false;
        try {
            const f = n.$flash;
            if (!f) return true;
            if (f.mouseEnabled === false) return false;
            let p = f.parent;
            let guard = 0;
            while (p && guard++ < 200) {
                if (p.mouseEnabled === false) return false;
                if (p.mouseChildren === false) return false;
                p = p.parent;
            }
        } catch { /* ignore */ }
        return true;
    }

    function readEffectHand() {
        // mc_handDown.currentFrame = FSelectIndex (1..3) после SetMoraResult.
        const n = findVisibleNamed('mc_handDown');
        if (!n) return 0;
        try {
            const cf = n.$flash?.currentFrame;
            if (typeof cf === 'number' && cf >= 1 && cf <= 3) return cf;
        } catch { /* ignore */ }
        return 0;
    }

    function nodeCenter(n) {
        try {
            const b = n.getBounds();
            if (b && b.width > 0 && b.height > 0) {
                return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
            }
        } catch { /* ignore */ }
        try {
            const p = n.getGlobalPosition();
            return { x: p.x, y: p.y };
        } catch { return null; }
    }

    function clickNode(n) {
        const canvas = state.canvas || state.renderer?.canvas;
        if (!canvas) return false;
        const pos = nodeCenter(n);
        if (!pos) return false;
        let rect;
        try { rect = canvas.getBoundingClientRect(); } catch { return false; }
        // getBounds() — в логических пикселях рендерера; если canvas растянут
        // через CSS, пересчитываем в клиентские координаты.
        let scaleX = 1;
        let scaleY = 1;
        try {
            const screen = state.renderer?.screen;
            if (screen && screen.width > 0 && rect.width > 0) scaleX = rect.width / screen.width;
            if (screen && screen.height > 0 && rect.height > 0) scaleY = rect.height / screen.height;
        } catch { /* ignore */ }
        const clientX = rect.left + pos.x * scaleX;
        const clientY = rect.top + pos.y * scaleY;
        if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return false;

        const base = {
            clientX, clientY,
            button: 0,
            buttons: 1,
            bubbles: true,
            cancelable: true,
            composed: true,
            pointerId: 1,
            pointerType: 'mouse',
            isPrimary: true,
            view: win,
        };
        // Игра в pointerdown делает canvas.setPointerCapture(n.pointerId).
        // Для синтетического события активного pointer нет, и Chrome бросает
        // NotFoundError. Исключение обрывает обработчик игры до buttonDown и
        // pressed, поэтому на pointerup цель не находится и CLICK не приходит —
        // снаружи это выглядит как «клик не сработал». На время синтетического
        // клика подменяем capture-методы пустышками.
        const captureNames = ['setPointerCapture', 'releasePointerCapture', 'hasPointerCapture'];
        const savedCapture = {};
        for (const name of captureNames) {
            savedCapture[name] = canvas[name];
            try {
                canvas[name] = name === 'hasPointerCapture' ? () => false : () => undefined;
            } catch { /* ignore */ }
        }
        try {
            canvas.dispatchEvent(new win.PointerEvent('pointerdown', base));
            canvas.dispatchEvent(new win.PointerEvent('pointerup', Object.assign({}, base, { buttons: 0 })));
            return true;
        } catch (err) {
            log('click failed', err);
            return false;
        } finally {
            for (const name of captureNames) {
                try { canvas[name] = savedCapture[name]; } catch { /* ignore */ }
            }
        }
    }

    function isMoraVisible() {
        for (let i = 0; i < 3; i++) {
            if (findVisibleNamed('mc_mora_' + i)) return true;
        }
        return false;
    }

    // Сервер присылает только win/lose и не получает выбранную руку
    // (OnMoraClick всегда пишет 0), поэтому любая «стратегия» бессмысленна:
    // выбираем руку случайно.
    function chooseHand() {
        return 1 + Math.floor(Math.random() * 3);
    }

    // «старт» включает и авто-игру: иначе галочка старт сама по себе ничего
    // не делала (tryAutoClick требовал отдельную галочку «авто»).
    function autoMode() {
        return !!(cfg.auto || cfg.autoStart);
    }

    // Переключение зала: выбор сохраняется в LS_CFG и сразу влияет на
    // авто-старт. Статистика общая — она по героям, а не по залам.
    function setSoul(id) {
        const soul = soulById(id);
        if (cfg.soul === soul.id) return;
        cfg.soul = soul.id;
        saveJSON(LS_CFG, cfg);
        state.heroListShown = false;
        state.autoStartTries = 0;
        state.autoStartAt = 0;
        state.soulNote = '';
        updatePanel();
        log('soul: ' + soul.id + ' (slot ' + soul.slot + ')');
    }

    // В декомпилированном коде кнопки залов называются mc_MornBtn_0..4
    // (опечатка игры, не mc_moraBtn). Старое имя оставлено как запасной
    // вариант, а номер — это позиция зала в списке: Blue Soul = 0,
    // Purple Soul = 1 (см. SOULS).
    const START_BTN_PREFIXES = ['mc_MornBtn_', 'mc_moraBtn_'];
    const START_BTN_SLOTS = 8;
    // Авто-старт: первый клик — сразу, как только показался список героев.
    // Повторы — только если клик не сработал; лимит — чтобы не спамить.
    const AUTO_START_RETRY_MS = 600;
    const AUTO_START_MAX_TRIES = 6;

    function visibleStartButtons() {
        const seen = new Set();
        const out = [];
        for (const prefix of START_BTN_PREFIXES) {
            for (let i = 0; i < START_BTN_SLOTS; i++) {
                if (seen.has(i)) continue;
                const node = findVisibleNamed(prefix + i);
                if (node) { seen.add(i); out.push({ slot: i, name: prefix + i, node }); }
            }
        }
        return out;
    }

    function findStartButton() {
        const soul = soulById(cfg.soul);
        const buttons = visibleStartButtons();
        for (const b of buttons) {
            if (b.slot === soul.slot) return b.node;
        }
        // Запасной вариант: если в списке всего два зала, а ожидаемый слот не
        // совпал — Purple Soul это единственный зал, кроме первого.
        if (soul.slot !== 0 && buttons.length === 2) {
            const other = buttons.find((b) => b.slot !== 0);
            if (other) return other.node;
        }
        return null;
    }

    function heroListVisible() {
        for (const prefix of START_BTN_PREFIXES) {
            for (let i = 0; i < START_BTN_SLOTS; i++) {
                if (findVisibleNamed(prefix + i)) return true;
            }
        }
        return false;
    }

    function tryAutoStart() {
        if (!autoMode()) return;
        if (!cfg.autoStart) return;
        // Пока открыто окно дзянкена, список героев скрыт; как только он
        // вернулся — забег закончен и можно стартовать следующий.
        if (isMoraVisible()) {
            state.heroListShown = false;
            state.autoStartTries = 0;
            state.soulNote = '';
            return;
        }
        if (!heroListVisible()) {
            state.heroListShown = false;
            state.autoStartTries = 0;
            state.soulNote = '';
            return;
        }
        // Список появился заново: счётчики прошлого забега не должны мешать,
        // и первый клик делаем сразу, без паузы.
        if (!state.heroListShown) {
            state.heroListShown = true;
            state.autoStartTries = 0;
            state.autoStartAt = 0;
            // Один раз на появление списка: какие залы реально видит игра.
            // Помогает проверить слот, если Purple Soul окажется не на 1.
            try {
                const seen = visibleStartButtons();
                if (seen.length) log('soul list: ' + seen.map((b) => b.name).join(', '));
            } catch { /* ignore */ }
        }
        // Ограничение только против «залипания»: если кнопка не сработала
        // (нет ресурсов, окно задизейблено), не долбим её бесконечно.
        if (state.autoStartTries >= AUTO_START_MAX_TRIES) return;
        // Короткая пауза между попытками, чтобы один старт не превратился
        // в двойной клик, пока сервер не прислал ответ.
        if (Date.now() - state.autoStartAt < AUTO_START_RETRY_MS) return;
        const btn = findStartButton();
        if (!btn) {
            // Выбранного зала нет в списке (например, он ещё не открыт) —
            // не жмём чужой зал, просто показываем подсказку в панели.
            const note = t('soulMissing', { name: t(soulById(cfg.soul).labelKey) });
            if (state.soulNote !== note) {
                state.soulNote = note;
                log(note + ' (slot ' + soulById(cfg.soul).slot + ')');
            }
            return;
        }
        if (state.soulNote) state.soulNote = '';
        if (clickNode(btn)) {
            state.autoStartAt = Date.now();
            state.autoStartTries += 1;
            state.lastError = '';
            // Точное окно поиска: мы сами нажали зал, сейчас пойдёт анимация.
            state.searchUntil = Date.now() + 5000;
            log('auto-start: ' + (btn.$flash?.$name || 'start') + ' (try ' + state.autoStartTries + ')');
        }
    }

    function tryAutoClick() {
        if (!autoMode()) return;
        if (state.ended) return;
        // Не жмём следующую руку, пока не разобрали предыдущий результат:
        // иначе pendingHand перезапишется и рука припишется не тому раунду.
        if (state.pendingResult) return;
        if (!isMoraVisible()) return;
        // Небольшой зазор, чтобы не долбить один и тот же клик; реальный темп
        // задаёт игра: пока идёт запрос, moraInputEnabled() == false.
        if (Date.now() - state.lastClickAt < 120) return;
        if (!moraInputEnabled()) return;

        const hand = chooseHand();
        const node = findVisibleNamed('mc_mora_' + (hand - 1));
        if (!node) return;
        if (!clickNode(node)) return;
        state.lastClickAt = Date.now();
        state.pendingHand = hand;
        state.pendingAt = state.lastClickAt;
        // OnMoraClick при отправке запроса сразу вызывает EnableBtn(false), т.е.
        // ввод гаснет синхронно. Если он всё ещё доступен — сработал 20 %
        // «планиш» (SetPlanish) или клик не дошёл до кнопки: запрос не ушёл и
        // результата не будет. Тогда не приписываем эту руку следующему раунду.
        if (moraInputEnabled()) {
            state.pendingHand = 0;
            state.pendingAt = 0;
        }
        updatePanel();
    }

    // ------------------------------------------------------------------ панель
    // Содержимое — обычный DOM-узел: его встраивает хаб __S777, а без хаба
    // он висит отдельным компактным блоком.
    let panel = null;
    let styleEl = null;
    let mountedInHub = false;
    let tableEl = null;
    let statusEl = null;
    let sessionEl = null;
    let autoEl = null;
    let autoStartEl = null;
    let animEl = null;
    let searchEl = null;

    function fmtPct(n, d) {
        if (!d) return '—';
        return (100 * n / d).toFixed(1) + '%';
    }

    function heroRows() {
        const rows = [];
        for (const key of Object.keys(stats.heroes)) {
            const h = stats.heroes[key];
            if (!h) continue;
            const total = (h.w || 0) + (h.l || 0);
            if (!total) continue;
            rows.push(h);
        }
        rows.sort((a, b) => ((b.w + b.l) - (a.w + a.l)) || (b.last - a.last));
        return rows.slice(0, 10);
    }

    function updatePanel() {
        if (!panel) {
            // Панель живёт в хабе верхнего окна: состояние всё равно пишем
            // в строку статуса, чтобы индикатор хаба был актуальным.
            try { pushHud(); } catch { /* ignore */ }
            return;
        }

        // Статические подписи и подсказки перерисовываются на смене языка.
        try {
            for (const el of panel.querySelectorAll('[data-jnk-text]')) {
                el.textContent = t(el.getAttribute('data-jnk-text'));
            }
            for (const el of panel.querySelectorAll('[data-jnk-title]')) {
                el.title = t(el.getAttribute('data-jnk-title'));
            }
        } catch { /* ignore */ }

        if (statusEl) {
            let cls = 's777-status-line';
            let text = t('waiting');
            if (!state.renderer) {
                text = t('renderNone');
                cls += ' wait';
            } else if (state.lastError) {
                text = state.lastError;
                cls += ' wait';
            } else if (state.soulNote && cfg.autoStart) {
                text = state.soulNote;
                cls += ' wait';
            } else if (state.ended) {
                text = t('ended');
                cls += ' ok';
            } else if (state.active) {
                const round = Math.min(state.rounds + 1, 3);
                const ready = moraInputEnabled();
                text = t('round', { n: round }) + ' · ' + t(ready ? 'canPress' : 'waitAnswer');
                cls += ready ? ' ok' : ' wait';
            }
            statusEl.className = cls;
            statusEl.textContent = text;
        }

        if (sessionEl) {
            sessionEl.textContent = state.heroes.length
                ? t('session', { list: state.heroes.map((x) => '#' + x).join(', ') })
                : t('sessionNone');
        }

        if (tableEl) {
            const rows = heroRows();
            if (!rows.length) {
                tableEl.innerHTML = '<tr><td colspan="5" class="s777-hint">' + escHtml(t('tableEmpty')) + '</td></tr>';
            } else {
                const html = ['<tr><th>' + escHtml(t('thHero')) + '</th><th class="num">' + escHtml(t('thWl')) +
                    '</th><th class="num">' + escHtml(t('thWin')) + '</th><th class="num">' + escHtml(t('thOpp')) +
                    '</th><th class="num">' + escHtml(t('thHands')) + '</th></tr>'];
                for (const h of rows) {
                    const total = h.w + h.l;
                    const opp = h.opp || [0, 0, 0];
                    const hands = h.hands || [0, 0, 0];
                    html.push('<tr><td>#' + h.id + '</td><td class="num">' + h.w + '/' + h.l +
                        '</td><td class="num">' + fmtPct(h.w, total) +
                        '</td><td class="num">' + opp.join(' / ') +
                        '</td><td class="num">' + hands.join(' / ') + '</td></tr>');
                }
                tableEl.innerHTML = html.join('');
            }
        }

        if (autoEl) autoEl.checked = !!cfg.auto;
        if (autoStartEl) autoStartEl.checked = !!cfg.autoStart;
        if (animEl) animEl.checked = cfg.fastAnim !== false;
        if (searchEl) searchEl.checked = cfg.fastSearch !== false;
        try {
            for (const btn of panel.querySelectorAll('[data-jnk-soul]')) {
                btn.setAttribute('aria-pressed', btn.getAttribute('data-jnk-soul') === cfg.soul ? 'true' : 'false');
            }
        } catch { /* ignore */ }
        pushHud();
    }

    let panelHostCache = null;

    function panelHost() {
        if (panelHostCache) {
            try { if (panelHostCache.doc && panelHostCache.doc.documentElement) return panelHostCache; } catch { /* ignore */ }
            panelHostCache = null;
        }
        let doc = document, view = win;
        try {
            if (win.top && win.top !== win && win.top.document) { doc = win.top.document; view = win.top; }
        } catch { /* cross-origin */ }
        panelHostCache = { doc, view };
        return panelHostCache;
    }

    function makePanel() {
        if (panel) return;
        const { doc: hostDoc, view: hostView } = panelHost();
        const h = hubApi();

        panel = hostDoc.createElement('div');
        panel.className = 's777-screen s777-jnk';
        panel.innerHTML = [
            '<div class="s777-field s777-soul-field">',
            '  <span class="s777-field-label" data-jnk-text="soul"></span>',
            '  <div class="s777-soul-seg" role="group" data-jnk="soulseg">',
            '    <button type="button" class="s777-soul-btn blue" data-jnk-soul="blue" aria-pressed="false">',
            '      <span class="s777-soul-dot" aria-hidden="true"></span><span data-jnk-text="soulBlue"></span>',
            '    </button>',
            '    <button type="button" class="s777-soul-btn purple" data-jnk-soul="purple" aria-pressed="false">',
            '      <span class="s777-soul-dot" aria-hidden="true"></span><span data-jnk-text="soulPurple"></span>',
            '    </button>',
            '  </div>',
            '  <span class="s777-toggle-hint" data-jnk-text="soulHint"></span>',
            '</div>',
            '<div class="s777-list">',
            '  <label class="s777-toggle">',
            '    <span class="s777-toggle-main"><span class="s777-toggle-title" data-jnk-text="auto"></span>',
            '    <span class="s777-toggle-hint" data-jnk-text="autoHint"></span></span>',
            '    <input type="checkbox" data-jnk="auto">',
            '    <span class="s777-toggle-track" aria-hidden="true"></span>',
            '  </label>',
            '  <label class="s777-toggle">',
            '    <span class="s777-toggle-main"><span class="s777-toggle-title" data-jnk-text="start"></span>',
            '    <span class="s777-toggle-hint" data-jnk-text="startHint"></span></span>',
            '    <input type="checkbox" data-jnk="autostart">',
            '    <span class="s777-toggle-track" aria-hidden="true"></span>',
            '  </label>',
            '  <label class="s777-toggle">',
            '    <span class="s777-toggle-main"><span class="s777-toggle-title" data-jnk-text="anim"></span>',
            '    <span class="s777-toggle-hint" data-jnk-text="animHint"></span></span>',
            '    <input type="checkbox" data-jnk="anim">',
            '    <span class="s777-toggle-track" aria-hidden="true"></span>',
            '  </label>',
            '  <label class="s777-toggle">',
            '    <span class="s777-toggle-main"><span class="s777-toggle-title" data-jnk-text="search"></span>',
            '    <span class="s777-toggle-hint" data-jnk-text="searchHint"></span></span>',
            '    <input type="checkbox" data-jnk="search">',
            '    <span class="s777-toggle-track" aria-hidden="true"></span>',
            '  </label>',
            '</div>',
            '<div class="s777-status-line" data-jnk="status" role="status" aria-live="polite"></div>',
            '<div class="s777-session" data-jnk="session"></div>',
            '<div class="s777-table-wrap"><table class="s777-table" data-jnk="table"></table></div>',
        ].join('');
        if (h && typeof h.mountPanel === 'function') {
            mountedInHub = !!h.mountPanel('janken', panel);
        }
        if (!mountedInHub) {
            const host = hostDoc.body || hostDoc.documentElement;
            if (!host) { panel = null; return; }
            // Отдельный режим (хаба нет или mountPanel недоступен): свой id,
            // чтобы работали локальные стили ниже.
            panel.id = 'jnk-mount';
            panel.style.cssText = 'position:fixed;top:10px;right:10px;z-index:2147483646;width:min(370px,calc(100vw - 8px));' +
                'padding:9px;display:flex;flex-direction:column;gap:7px;max-height:calc(100vh - 24px);overflow:auto;' +
                'background:rgba(13,16,25,.96);color:#e9edf6;border:1px solid rgba(139,92,246,.45);border-radius:12px;' +
                'box-shadow:0 12px 34px rgba(0,0,0,.6);font:12px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;';
            host.appendChild(panel);
        }

        if (!mountedInHub) {
            const style = hostDoc.createElement('style');
            styleEl = style;
            style.textContent = [
                '#jnk-mount{box-sizing:border-box}',
                '#jnk-mount *,#jnk-mount *::before,#jnk-mount *::after{box-sizing:border-box}',
                '#jnk-mount .s777-list{display:flex;flex-direction:column;gap:6px}',
                '#jnk-mount .s777-field{display:flex;flex-direction:column;gap:7px}',
                '#jnk-mount .s777-field-label{color:#aebbd0;font-size:10.5px;font-weight:700}',
                '#jnk-mount .s777-soul-seg{display:flex;gap:6px}',
                '#jnk-mount .s777-soul-btn{display:flex;align-items:center;justify-content:center;gap:7px;flex:1 1 0;min-height:36px;' +
                    'padding:0 8px;border-radius:9px;border:1px solid rgba(148,163,184,.2);background:rgba(255,255,255,.04);' +
                    'color:#c7d2e4;font-size:11px;font-weight:700;cursor:pointer;appearance:none;-webkit-appearance:none;' +
                    'transition:border-color .15s ease,background .15s ease,box-shadow .15s ease}',
                '#jnk-mount .s777-soul-btn:hover{border-color:rgba(148,163,184,.42);color:#e9edf6}',
                '#jnk-mount .s777-soul-dot{width:9px;height:9px;border-radius:999px;flex:0 0 auto}',
                '#jnk-mount .s777-soul-btn.blue .s777-soul-dot{background:#4d8bff}',
                '#jnk-mount .s777-soul-btn.purple .s777-soul-dot{background:#a855f7}',
                '#jnk-mount .s777-soul-btn.blue[aria-pressed="true"]{border-color:rgba(77,139,255,.6);' +
                    'background:linear-gradient(180deg,rgba(77,139,255,.22),rgba(77,139,255,.05));box-shadow:0 0 12px rgba(77,139,255,.25)}',
                '#jnk-mount .s777-soul-btn.purple[aria-pressed="true"]{border-color:rgba(168,85,247,.6);' +
                    'background:linear-gradient(180deg,rgba(168,85,247,.22),rgba(168,85,247,.05));box-shadow:0 0 12px rgba(168,85,247,.25)}',
                '#jnk-mount .s777-soul-btn.blue[aria-pressed="true"] .s777-soul-dot{box-shadow:0 0 0 3px rgba(77,139,255,.22)}',
                '#jnk-mount .s777-soul-btn.purple[aria-pressed="true"] .s777-soul-dot{box-shadow:0 0 0 3px rgba(168,85,247,.22)}',
                '#jnk-mount .s777-toggle{position:relative;display:flex;align-items:center;gap:9px;min-height:42px;padding:7px 9px;' +
                    'border-radius:10px;background:rgba(255,255,255,.04);border:1px solid rgba(148,163,184,.2);cursor:pointer}',
                '#jnk-mount .s777-toggle-main{display:flex;flex-direction:column;gap:2px;flex:1 1 auto;min-width:0}',
                '#jnk-mount .s777-toggle-title{color:#e2e9f4;font-size:11px;font-weight:700}',
                '#jnk-mount .s777-toggle-hint{color:#8f9bb3;font-size:10px;line-height:1.35}',
                '#jnk-mount .s777-toggle input{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}',
                '#jnk-mount .s777-toggle-track{position:relative;flex:0 0 auto;width:36px;height:20px;border-radius:999px;' +
                    'background:rgba(148,163,184,.22);border:1px solid rgba(148,163,184,.2)}',
                '#jnk-mount .s777-toggle-track::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;' +
                    'border-radius:999px;background:#cbd5e1;transition:transform .16s ease}',
                '#jnk-mount .s777-toggle input:checked + .s777-toggle-track{background:#6d8cff;border-color:transparent}',
                '#jnk-mount .s777-toggle input:checked + .s777-toggle-track::after{transform:translateX(16px);background:#fff}',
                '#jnk-mount .s777-status-line{padding:7px 9px;border-radius:9px;background:rgba(255,255,255,.035);' +
                    'border:1px solid rgba(148,163,184,.2);color:#aebbd0;font-size:10.5px;line-height:1.4}',
                '#jnk-mount .s777-status-line.ok{border-color:rgba(52,211,153,.32);background:rgba(52,211,153,.08);color:#a7f3d0}',
                '#jnk-mount .s777-status-line.wait{border-color:rgba(251,191,36,.3);background:rgba(251,191,36,.07);color:#fde9b0}',
                '#jnk-mount .s777-session{color:#8f9bb3;font-size:10px;line-height:1.4}',
                '#jnk-mount .s777-table-wrap{max-height:180px;overflow:auto;border:1px solid rgba(148,163,184,.2);border-radius:9px}',
                '#jnk-mount .s777-table{width:100%;border-collapse:collapse;font-size:10px;font-variant-numeric:tabular-nums}',
                '#jnk-mount .s777-table th{position:sticky;top:0;z-index:1;padding:4px 6px;text-align:left;background:#0d1320;' +
                    'color:#98a6bd;font-weight:700;border-bottom:1px solid rgba(148,163,184,.2);white-space:nowrap}',
                '#jnk-mount .s777-table td{padding:4px 6px;border-bottom:1px solid rgba(148,163,184,.1);color:#d3ddeb;white-space:nowrap}',
                '#jnk-mount .s777-table .num{text-align:right}',
                '#jnk-mount .s777-hint{color:#8f9bb3;font-size:10px}',
            ].join('');
            (hostDoc.head || hostDoc.documentElement).appendChild(style);
        }

        if (!mountedInHub) {
            // восстановить позицию, если панель уже таскали
            try {
                const pos = loadJSON(LS_POS, null);
                if (pos && Number.isFinite(pos.left) && Number.isFinite(pos.top)) {
                    // После уменьшения окна панель не должна уехать за край целиком.
                    const w = panel.offsetWidth || 370;
                    const minLeft = 44 - w;
                    const maxLeft = hostView.innerWidth - 44;
                    const maxTop = hostView.innerHeight - 28;
                    panel.style.left = Math.min(maxLeft, Math.max(minLeft, pos.left)) + 'px';
                    panel.style.top = Math.min(maxTop, Math.max(0, pos.top)) + 'px';
                    panel.style.right = 'auto';
                }
            } catch { /* ignore */ }

            // В отдельном режиме перетаскивание — за заголовок панели.
            let drag = null;
            panel.addEventListener('pointerdown', (e) => {
                if (e.target && e.target.closest && e.target.closest('button,input,select,label,table,details')) return;
                const r = panel.getBoundingClientRect();
                drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
                e.preventDefault();
                e.stopPropagation();
            });
            panel.addEventListener('pointermove', (e) => {
                if (!drag) return;
                const w = panel.offsetWidth || 370;
                const minLeft = 44 - w;
                const maxLeft = hostView.innerWidth - 44;
                const maxTop = hostView.innerHeight - 28;
                panel.style.left = Math.min(maxLeft, Math.max(minLeft, e.clientX - drag.dx)) + 'px';
                panel.style.top = Math.min(maxTop, Math.max(0, e.clientY - drag.dy)) + 'px';
                e.stopPropagation();
            });
            const endDrag = (e) => {
                if (!drag) return;
                drag = null;
                try { saveJSON(LS_POS, { left: panel.offsetLeft, top: panel.offsetTop }); } catch { /* ignore */ }
                e.stopPropagation();
            };
            panel.addEventListener('pointerup', endDrag);
            panel.addEventListener('pointercancel', endDrag);
        }

        statusEl = panel.querySelector('[data-jnk="status"]');
        sessionEl = panel.querySelector('[data-jnk="session"]');
        tableEl = panel.querySelector('[data-jnk="table"]');
        autoEl = panel.querySelector('[data-jnk="auto"]');
        autoStartEl = panel.querySelector('[data-jnk="autostart"]');
        animEl = panel.querySelector('[data-jnk="anim"]');
        searchEl = panel.querySelector('[data-jnk="search"]');

        const soulSegEl = panel.querySelector('[data-jnk="soulseg"]');
        if (soulSegEl) {
            soulSegEl.addEventListener('click', (e) => {
                const btn = e.target && e.target.closest ? e.target.closest('[data-jnk-soul]') : null;
                if (btn) setSoul(btn.getAttribute('data-jnk-soul'));
            });
        }

        autoEl.addEventListener('change', () => {
            cfg.auto = !!autoEl.checked;
            saveJSON(LS_CFG, cfg);
            state.lastClickAt = 0;
            state.autoStartAt = 0;
            updatePanel();
        });
        autoStartEl.addEventListener('change', () => {
            cfg.autoStart = !!autoStartEl.checked;
            // «старт» сам включает авто-игру — не нужно ставить две галочки.
            if (cfg.autoStart) cfg.auto = true;
            saveJSON(LS_CFG, cfg);
            state.lastClickAt = 0;
            state.autoStartAt = 0;
            state.autoStartTries = 0;
            updatePanel();
        });
        animEl.addEventListener('change', () => {
            cfg.fastAnim = !!animEl.checked;
            saveJSON(LS_CFG, cfg);
            if (cfg.fastAnim) skipMoraClips();
            updatePanel();
        });
        searchEl.addEventListener('change', () => {
            cfg.fastSearch = !!searchEl.checked;
            saveJSON(LS_CFG, cfg);
            if (cfg.fastSearch) skipTavernClips();
            updatePanel();
        });

        // Клики по панели не должны уходить в игру. В хабе панель живёт в
        // Shadow DOM и события всё равно не достигают canvas, но в отдельном
        // режиме это важно.
        if (!mountedInHub) {
            for (const ev of ['pointerdown', 'pointerup', 'click', 'mousedown', 'mouseup', 'wheel']) {
                panel.addEventListener(ev, (e) => e.stopPropagation());
            }
        }

        updatePanel();
    }

    function keepPanelOnTop() {
        if (!panel || mountedInHub) return;
        const now = Date.now();
        if (now - state.keepTopAt < 1000) return;
        state.keepTopAt = now;
        try {
            const hostDoc = (panel && panel.ownerDocument) || panelHost().doc;
            const host = hostDoc.body || hostDoc.documentElement;
            if (!host) return;
            const all = hostDoc.querySelectorAll('#jnk-mount');
            for (const el of all) {
                if (el !== panel) { try { el.remove(); } catch { /* ignore */ } }
            }
            if (panel.parentNode !== host) host.appendChild(panel);
        } catch { /* ignore */ }
    }

    function ensurePanel() {
        if (panel) { keepPanelOnTop(); return true; }
        if (!document.body) return false;
        // В хабе панель уже смонтирована; вне хаба не сканируем DOM 16 раз в
        // секунду — canvas появляется один раз при старте игры.
        const now = Date.now();
        if (now - state.canvasCheckAt < 500) return false;
        state.canvasCheckAt = now;
        if (!document.querySelector('canvas')) return false;
        makePanel();
        return !!panel;
    }

    // ------------------------------------------------------------------ таймеры игры
    // После последнего раунда игра держит окно результата 3 секунды:
    //   ft(c(this,"OnOutMora"), 3e3) внутри SetMoraResult.
    // Если включён «старт», этот таймер можно сократить: список героев
    // вернётся сразу, и tick() тут же начнёт новый забег. Остальные таймеры
    // не трогаем — нужный вызов узнаём по стеку (SetMoraResult -> ft -> pst).
    const MORA_RETURN_FAST_MS = 40;

    function shouldSpeedUpMoraReturn(delay, stack, autoStart) {
        if (!autoStart) return false;
        const d = Number(delay);
        // Совсем короткие таймеры нечего ускорять (например, anim-speed уже
        // поделил 3000 мс на большую скорость).
        if (!Number.isFinite(d) || d < 250) return false;
        return String(stack || '').indexOf('SetMoraResult') >= 0;
    }

    // «Мгновенный поиск»: выбор противника — это не клип, а цепочка
    // ft-таймеров самой игры (TProcessorWindowTavernHeroList):
    //   StartRandomChoose() -> ft(..., 250), пока не переберёт 3 x 3 вариантов;
    //   EndShow()           -> ft(..., 1000).
    // Прокрутка клипов такие таймеры не ловит, поэтому в окне «список залов
    // открыт, окно моры ещё не показано» схлопываем их в 0 мс.
    const SEARCH_TIMER_METHODS = ['StartRandomChoose', 'EndShow'];
    let searchTimerHits = 0;

    function tavernSearchTimerWindow() {
        // Пока открыто окно моры (раунд/результат) — не вмешиваемся.
        if (state.wasVisible || state.pendingResult) return false;
        const now = Date.now();
        if (state.listWasVisible) return true;
        // tick обновляет флаги раз в 60 мс: список может быть уже открыт, но
        // ещё не отмечен. listSeenAt/searchUntil закрывают этот зазор.
        if (state.listSeenAt > 0 && now - state.listSeenAt < 500) return true;
        return now < state.searchUntil;
    }

    function isSearchTimerStack(stack) {
        const s = String(stack || '');
        for (let i = 0; i < SEARCH_TIMER_METHODS.length; i++) {
            if (s.indexOf(SEARCH_TIMER_METHODS[i]) >= 0) return true;
        }
        return false;
    }

    let timerHookWrapper = null;
    let timerHookAttempts = 0;
    let timerHookNextTry = 0;
    let timerHookHits = 0;

    // Оборачиваем setTimeout так, чтобы это переживало порядок загрузки
    // userscript'ов: anim-speed тоже подменяет setTimeout и может сделать это
    // после нас. Тогда повторная установка (не чаще раза в секунду, максимум
    // 4 раза) обернёт уже его функцию, а не наоборот.
    function installTimerHook() {
        const nativeSetTimeout = win.setTimeout;
        if (typeof nativeSetTimeout !== 'function') return false;
        if (timerHookWrapper && String(nativeSetTimeout) === String(timerHookWrapper)) return false;
        if (timerHookAttempts >= 4) return false;

        const wrapped = function jankenSetTimeout(fn, delay) {
            try {
                // delay-опы внутри кадров анимации (playTalk/endMovie и т.п.):
                // пока прокручиваем клип, они не должны ждать реальное время.
                if (state.instantOps && Number(delay) > 0) {
                    // $runOps должен быть в первых кадрах стека: это именно
                    // delay-опа кадра, а не таймер из обработчика события.
                    const opStack = String(new Error().stack || '').split('\n').slice(0, 5).join('\n');
                    if (opStack.indexOf('$runOps') >= 0) {
                        const args = Array.prototype.slice.call(arguments);
                        args[1] = 0;
                        return nativeSetTimeout.apply(win, args);
                    }
                }
                // «Мгновенный поиск»: цепочка таймеров выбора противника
                // (StartRandomChoose/EndShow) — единственное, что нельзя
                // прокрутить как клип. Стек снимаем только пока открыт список
                // залов и не показана мора, иначе это лишний расход.
                if (cfg.fastSearch && typeof fn === 'function' && Number(delay) > 0
                    && tavernSearchTimerWindow()) {
                    const searchStack = String(new Error().stack || '');
                    if (isSearchTimerStack(searchStack)) {
                        const searchArgs = Array.prototype.slice.call(arguments);
                        searchArgs[1] = 0;
                        searchTimerHits += 1;
                        if (searchTimerHits === 1) log('tavern search timer: ' + delay + ' ms -> 0 ms');
                        return nativeSetTimeout.apply(win, searchArgs);
                    }
                }
                // «старт» убирает паузу, чтобы сразу начать новый забег;
                // «0 аним» — чтобы результат не висел даже при ручной игре.
                // Стек снимаем только внутри сессии джянкена: new Error().stack
                // на каждый setTimeout игры — заметный лишний расход в лобби.
                const fastReturn = !!(cfg.autoStart || cfg.fastAnim);
                const jankenContext = !!(state.active || state.wasVisible || state.pendingResult);
                if (typeof fn === 'function' && fastReturn && jankenContext && Number(delay) >= 250) {
                    const stack = String(new Error().stack || '');
                    if (shouldSpeedUpMoraReturn(delay, stack, fastReturn)) {
                        const args = Array.prototype.slice.call(arguments);
                        args[1] = MORA_RETURN_FAST_MS;
                        timerHookHits += 1;
                        if (timerHookHits === 1) log('mora return timer: ' + delay + ' ms -> ' + MORA_RETURN_FAST_MS + ' ms');
                        return nativeSetTimeout.apply(win, args);
                    }
                }
            } catch { /* ignore */ }
            return nativeSetTimeout.apply(win, arguments);
        };

        const ok = definePropOnPage(win, win, 'setTimeout', {
            value: wrapped,
            configurable: true,
            writable: true,
        });
        if (!ok) {
            try { win.setTimeout = wrapped; } catch { return false; }
        }
        // Запоминаем именно установленную функцию: в Firefox exportFunction
        // возвращает другую обёртку, и сравнение со sandbox-версией не ловило
        // повторную установку (хук накручивался на самого себя).
        timerHookWrapper = win.setTimeout;
        timerHookAttempts += 1;
        return true;
    }

    function retryTimerHook() {
        if (timerHookAttempts >= 4) return;
        const now = Date.now();
        if (now < timerHookNextTry) return;
        timerHookNextTry = now + 1000;
        installTimerHook();
    }

    // ------------------------------------------------------------------ цикл
    function tick() {
        try {
            // Результат раунда учитываем даже в фоновой вкладке: статистика не
            // должна терять руки, пока игрок переключился на другое окно.
            flushPendingResult();
            if (win.document && win.document.hidden) return;
            const vis = isMoraVisible();
            if (vis && !state.wasVisible) {
                // Если стартовый пакет не поймали (скрипт включили посреди
                // забега), считаем это новым забегом.
                if (Date.now() - state.sessionAt > 15000) {
                    state.rounds = 0;
                    state.heroes = [];
                    state.mode = -1;
                    state.sessionAt = Date.now();
                    state.ended = false;
                }
                state.pendingHand = 0;
                state.moraRevealUntil = Date.now() + 1600;
            }
            state.wasVisible = vis;
            if (cfg.fastSearch) updateTavernWindows(vis);
            retryTimerHook();
            // Хук ставим заранее, ещё на списке героев (mc_MornBtn_0), чтобы
            // первая же анимация после клика уже была мгновенной. Он нужен и
            // «Мгновенному поиску»: иначе клипы гаснут только раз в тик.
            if (cfg.fastAnim || cfg.fastSearch) ensureMoraClipHook();
            tryAutoStart();
            tryAutoClick();
            skipMoraClips();
            skipTavernClips();
            ensurePanel();
            // Панель перерисовываем реже, чем опрашиваем игру: таблица —
            // innerHTML, на 60 мс это лишняя нагрузка.
            if (Date.now() - state.panelAt > 300) {
                state.panelAt = Date.now();
                updatePanel();
                pushHud();
            }
        } catch (err) {
            log('tick error', err);
        }
    }

    // ------------------------------------------------------------------ init
    function init() {
        // Один экземпляр на кадр: если janken-код случайно вставлен в два
        // userscript'а, второй не будет вешать свои хуки и панель.
        try {
            if (win.__NINJA777_JANKEN_RUNNING__) { log('another instance already running, skip'); return; }
            win.__NINJA777_JANKEN_RUNNING__ = true;
        } catch { /* ignore */ }
        log('init', location.href);
        installTimerHook();
        installRendererHook();
        installCanvasClickWatch();
        hookWebSocket();
        ensurePanel();
        // Переключение языка в хабе просто перерисовывает подписи панели:
        // разметка уже содержит data-jnk-text / data-jnk-title.
        try {
            const h = hubApi();
            if (h && typeof h.onLang === 'function') {
                h.onLang(() => {
                    if (!panel) { try { ensurePanel(); } catch { /* ignore */ } return; }
                    try { updatePanel(); } catch { /* ignore */ }
                });
            }
        } catch { /* ignore */ }
        setInterval(tick, 60);
        setTimeout(ensurePanel, 1000);
        setTimeout(ensurePanel, 3000);

        try {
            const api = {
                getStats: () => JSON.parse(JSON.stringify(stats)),
                reset: () => { stats.heroes = {}; saveStatsSoon(); },
                getState: () => ({ mode: state.mode, heroes: state.heroes.slice(), rounds: state.rounds, ended: state.ended, soul: cfg.soul }),
                setSoul: (id) => setSoul(id),
                start: () => {
                    cfg.auto = true;
                    cfg.autoStart = true;
                    saveJSON(LS_CFG, cfg);
                    state.lastClickAt = 0;
                    state.autoStartAt = 0;
                    state.autoStartTries = 0;
                    updatePanel();
                },
                stop: () => {
                    cfg.auto = false;
                    cfg.autoStart = false;
                    saveJSON(LS_CFG, cfg);
                    updatePanel();
                },
            };
            win.JankenHelper = publishToPage(api, win);
            // Внутренности — только для отладки/тестов (страница их не видит).
            win.__JANKEN_INTERNALS__ = {
                state, stats, cfg,
                opponentHand, recordResult, onMoraList, onMoraResult, flushPendingResult,
                tick, tryAutoClick, tryAutoStart, findVisibleNamed, clickNode,
                findStartButton, heroListVisible, autoMode,
                isMoraVisible, moraInputEnabled, chooseHand,
                SOULS, soulById, setSoul,
                shouldSpeedUpMoraReturn, fastForwardClip, clipScriptFrames, skipMoraClips,
                tavernSearchTimerWindow, isSearchTimerStack,
                tavernAnimWindow, searchWindow, inTavernContext, skipTavernClips, updateTavernWindows, isSkippableAnimName,
                CipherSession, splitPackets, readU32BE,
                setRenderer: (r) => { state.renderer = r || null; state.canvas = (r && r.canvas) || null; state.idx = null; state.idxStage = null; },
            };
        } catch { /* ignore */ }
    }

    try {
        init();
    } catch (err) {
        log('fatal', err);
    }
})();
}

