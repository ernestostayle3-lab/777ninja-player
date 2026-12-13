// ==UserScript==
// @name         777Ninja Player Pack (Battle Skip + Janken + Speed + Quests)
// @namespace    https://777ninja.net/
// @version      5.5.3
// @description  All-in-one player pack: free battle skip (+ auto-skip), Blue & Purple Soul Janken helper (stats, auto-play, instant hands, instant opponent search, Blue/Purple hall switch with saved state), game speed-up (Speedhack: timers, animations, cache), Auto Quests (all Current / Available quests with target and progress, auto-accept / auto-turn-in / stage navigation). Shared menu with EN/RU.
// @downloadURL  https://raw.githubusercontent.com/ernestostayle3-lab/777ninja-player/main/for_player.user.js
// @updateURL    https://raw.githubusercontent.com/ernestostayle3-lab/777ninja-player/main/for_player.user.js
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
// ==/UserScript==

const __S777 = (() => {
    'use strict';

    const VERSION = '5.5.3';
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
                    desc: 'Stats, instant animations, auto-play and instant opponent search in the Blue and Purple Soul taverns. Hall switch with saved state.',
                },
                ru: {
                    label: 'Таверна', short: 'Таверна',
                    desc: 'Статистика, мгновенные анимации, авто-игра и мгновенный поиск оппонентов в тавернах Blue Soul и Purple Soul. Переключение зала с сохранением.',
                },
            },
        },
        {
            id: 'autoquest', flag: 'autoQuest', defaultOn: true, priority: 4,
            icon: '📜', tabKey: 'autoquest',
            text: {
                en: {
                    label: 'Auto Quests', short: 'Quests',
                    desc: 'All Current / Available quests with target and progress, auto-accept, auto-turn-in and stage navigation.',
                },
                ru: {
                    label: 'Авто-квесты', short: 'Квесты',
                    desc: 'Все задания Current / Available с целью и прогрессом, авто-приём, авто-сдача и прохождение стадий.',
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
        // Изменился размер/масштаб окна — иконка не должна оставаться за краем.
        applyPillGeometry();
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
        const x = Math.round(clampNum(prefs.pillX, 0, Math.max(0, vp.w - pw)));
        const y = Math.round(clampNum(prefs.pillY, 0, Math.max(0, vp.h - ph)));
        // Окно браузера уменьшили или отмасштабировали — возвращаем иконку
        // внутрь видимой области и запоминаем новую позицию, иначе она так и
        // осталась бы за правым/нижним краем на старых координатах.
        if (x !== prefs.pillX || y !== prefs.pillY) {
            prefs.pillX = x;
            prefs.pillY = y;
            savePrefs();
        }
        try {
            hub.style.setProperty('--s777-pill-x', x + 'px');
            hub.style.setProperty('--s777-pill-y', y + 'px');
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
            const onViewportResize = () => {
                if (resizeRaf) return;
                const sched = typeof win.requestAnimationFrame === 'function' ? win.requestAnimationFrame.bind(win) : (fn) => win.setTimeout(fn, 50);
                resizeRaf = sched(() => {
                    resizeRaf = 0;
                    syncUi();
                    try { applyPillGeometry(); } catch { /* ignore */ }
                });
            };
            win.addEventListener('resize', onViewportResize);
            // Пинч-зум/мобильный масштаб меняет visualViewport без window.resize.
            try {
                if (win.visualViewport && typeof win.visualViewport.addEventListener === 'function') {
                    win.visualViewport.addEventListener('resize', onViewportResize);
                }
            } catch { /* ignore */ }
            try { win.addEventListener('orientationchange', onViewportResize); } catch { /* ignore */ }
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

    // Стадия боя инициализирована, когда клиент уже создал `TBattleStage`
    // (это делает `StartBattle` внутри `LoadResourcesEnd`). До этого момента
    // сцена ещё грузится.
    function battleStageReady(handle) {
        try {
            return !!(handle && handle.FBattleStages && handle.FBattleStages.length);
        } catch { return true; }
    }

    // Пауза авто-скипа нужна только для самого первого авто-квестового боя
    // за сессию: ждём, пока игра прогрузит боевую сцену со стадией
    // («Monsters Left: 3»). Дальше ресурсы боя в кэше, и любые бои — и
    // авто-квестовые, и все остальные — скипаются как раньше, без ожиданий.
    function questGateBlocks(handle) {
        try {
            if (!state.bsQuestGate || state.bsSceneSeen) return false;
            // Бой так и не начался (пакет отклонён) — пауза не должна висеть.
            if (Date.now() - num(state.bsQuestGate) > 15000) {
                state.bsQuestGate = 0;
                return false;
            }
            if (battleStageReady(handle)) {
                state.bsSceneSeen = true;
                state.bsQuestGate = 0;
                return false;
            }
            return true;
        } catch { return false; }
    }

    function scheduleSkip(handle) {
        if (!handle) return;
        try { if (autoTimer) clearTimeout(autoTimer); } catch { /* ignore */ }
        autoTimer = setTimeout(() => {
            autoTimer = 0;
            try {
                if (!handle.FBattleStages || !handle.FBattleStages.length) return;
                // Сцена ещё грузится (первый авто-квестовый бой) — не скипаем,
                // таймер переставит `LoadResourcesEnd`, когда сцена появится.
                if (questGateBlocks(handle)) return;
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
                        // Сцена боя загружена (в этот момент клиент вызывает
                        // `StartBattle` и рисует «Monsters Left»). Впервые за
                        // сессию это снимает паузу авто-скипа: дальше ресурсы
                        // боя уже в кэше, и скипать можно сразу.
                        state.bsSceneSeen = true;
                        state.bsQuestGate = 0;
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
                            // Пауза только для первого авто-квестового боя
                            // сессии: пока не загрузилась сцена со стадией.
                            // Все остальные бои скипаются сразу, как раньше.
                            if (questGateBlocks(this)) return false;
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
                    // Результат уже есть, но клиент не завершил бой (стадия не
                    // была готова в момент проверки) — страхуемся таймером,
                    // чтобы авто-скип сработал сразу после появления стадии.
                    try {
                        if (cfg.autoSkip && this.FBattleStages && this.FBattleStages.length) scheduleSkip(this);
                    } catch (err) { log('auto skip', err); }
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
 *    кнопку зала mc_MornBtn_<slot>. Номер слота — это позиция зала в текущем
 *    списке, и она зависит от страницы таверны (в Tavern_Grade на первых
 *    страницах [Blue, Purple], с третьей — [Purple, Gold]). Поэтому зал
 *    определяется по символу, из которого игра собрала кнопку
 *    (KeyBlue/KeyPurple), а слот — только запасной вариант. Выбор сохраняется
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
    // отдельная кнопка mc_MornBtn_N (N — позиция в списке). Позиция НЕ
    // постоянная: в данных игры (Tavern_Grade) на первых страницах залы
    // [Blue, Purple], а с третьей — [Purple, Gold]. Поэтому основой служит
    // символ, из которого игра собрала кнопку (KeyBlue/KeyPurple), а slot
    // остаётся запасным ориентиром для нестандартных сборок клиента.
    const SOULS = [
        { id: 'blue', slot: 0, labelKey: 'soulBlue' },
        { id: 'purple', slot: 1, labelKey: 'soulPurple' },
    ];
    // TProcessorWindowTavernHeroList создаёт залы через
    // CreateDisplayObjectInstance("KeyBlue"/"KeyPurple"). У такого клипа
    // constructor.name равен имени символа и переживает переименование в
    // mc_MornBtn_N, так что зал можно узнать на любой странице таверны.
    const SOUL_CLASS = { blue: 'KeyBlue', purple: 'KeyPurple' };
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
    // вариант. Номер — позиция в списке, а не тип зала: на разных страницах
    // таверны порядок разный, поэтому основной признак — класс клипа
    // (KeyBlue/KeyPurple), см. SOUL_CLASS.
    const START_BTN_PREFIXES = ['mc_MornBtn_', 'mc_moraBtn_'];
    const START_BTN_SLOTS = 8;
    // Авто-старт: первый клик — сразу, как только показался список героев.
    // Повторы — только если клик не сработал; лимит — чтобы не спамить.
    const AUTO_START_RETRY_MS = 600;
    const AUTO_START_MAX_TRIES = 6;

    // Имя символа, из которого игра собрала клип. У кнопок зала это
    // KeyBlue/KeyPurple; у служебных кнопок — KeyTen (x10), KeyWin, KeyViolent.
    // Если конструктор недоступен (иная сборка клиента) — пустая строка.
    function startButtonClass(node) {
        try {
            const ctor = node && node.$flash && node.$flash.constructor;
            const name = ctor && ctor.name;
            if (typeof name === 'string' && name) {
                const dot = name.lastIndexOf('.');
                const short = dot >= 0 ? name.slice(dot + 1) : name;
                // Берём только символы залов/служебных кнопок (KeyBlue,
                // KeyPurple, KeyTen...). Прочие имена (Object, MovieClip)
                // означают, что конструктор не от библиотеки — не доверяем.
                if (/^Key[A-Z]/.test(short)) return short;
            }
        } catch { /* ignore */ }
        return '';
    }

    function visibleStartButtons() {
        const seen = new Set();
        const out = [];
        for (const prefix of START_BTN_PREFIXES) {
            for (let i = 0; i < START_BTN_SLOTS; i++) {
                if (seen.has(i)) continue;
                const node = findVisibleNamed(prefix + i);
                if (node) {
                    seen.add(i);
                    out.push({ slot: i, name: prefix + i, node, cls: startButtonClass(node) });
                }
            }
        }
        return out;
    }

    function findStartButton() {
        const soul = soulById(cfg.soul);
        const buttons = visibleStartButtons();
        if (!buttons.length) return null;
        // 1. Точное совпадение по символу: работает на любой странице, даже
        //    когда Purple стоит первым, а не вторым.
        const known = buttons.some((b) => b.cls);
        if (known) {
            const want = SOUL_CLASS[soul.id];
            const hit = buttons.find((b) => b.cls === want);
            // Классы читаются, но нужного зала в списке нет (например, Blue
            // ещё не открыт) — чужой зал не жмём.
            return hit ? hit.node : null;
        }
        // 2. Классы недоступны — по позиции (старое поведение).
        const bySlot = buttons.find((b) => b.slot === soul.slot);
        if (bySlot) return bySlot.node;
        // 3. Последний шанс: два зала, а ожидаемый слот не совпал.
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
            // Символ (?KeyPurple) показывает настоящий зал, имя — позицию.
            try {
                const seen = visibleStartButtons();
                if (seen.length) {
                    log('soul list: ' + seen.map((b) => b.name + (b.cls ? '=' + b.cls : '')).join(', '));
                }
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

// =====================================================================
// Встроенный модуль: Auto Quests (auto-quest.user.js) — флаг «autoQuest»
// =====================================================================
if (__S777.enabled('autoQuest')) {
/*
 * Как это работает
 * ----------------
 * В игре есть два списка заданий (main story Task/Quest, не DailyTask):
 *   • MainQuestsCanAccept / SubQuestsCanAccept — доступные (STATE_ACCEPT = 0);
 *   • MainQuestsAlreadyAccept / SubQuestsAlreadyAccept — текущие
 *     (STATE_TASKING = 1, STATE_TASKBACK = 2, STATE_ALREADYBACK = 3).
 * Оба списка живут в `SLogicsCore.Character` и общие с процессором
 * `Processors.Game.Lobby.Quests.TProcessorQuest`.
 *
 * Модуль:
 *   1. патчит прототип TProcessorQuest (Mount/LogicsPerform), чтобы поймать
 *      живой экземпляр и вызывать его же методы, а не собирать пакеты руками;
 *   2. доступные задания принимает через `PerformPacket_CS_UserTaskReq`
 *      (ACTIONID_ACCEPT = 0), готовые к сдаче — ACTIONID_COMPLETE = 1;
 *   3. для текущих заданий в работе в обычном режиме вызывает `HandleSearchWay` —
 *      это тот же «Go!», что и кнопка в панели квестов: персонаж сам идёт к NPC,
 *      на карту мира или на вход в стадию (включая «Clear stage»).
 *   4. в «мгновенном» режиме (галочка «мгновенно», `cfg.instant`) персонаж
 *      никуда не идёт: приём, сдача и попытка закрыть активное задание идут
 *      только пакетами `CS_Task_QuestActionReq`. Ответ сервера
 *      (`SC_Task_QuestActionRet`, `ResultCode`) пишется в журнал; после отказа
 *      пакет повторяется с длинной паузой. Если открыт модуль Battle Skip, ему
 *      автоматически включается «авто-скип», чтобы бой не проигрывался.
 *   5. задания типа `QuestEventTypeKillMonster` (например, «иди на Тропу и
 *      отбей вторжение (0/1)») НЕЛЬЗЯ сдать запросом до боя. Цепочка целиком
 *      пакетная: город → `CS_Enter_WorldMap`, карта мира → `CS_Enter_Hurdle`,
 *      бой → `CS_BattleStart(0)`, зачищенный слой → `CS_LOBBY_Hurdle_EnterNextLayer`
 *      (повторяется до `SC_StarInfo`). Сдача `ACTION_COMPLETE` отправляется
 *      только после `CurrentfKillTime >= KillTime`.
 *   6. после `SC_StarInfo` модуль сам просит `CS_LOBBY_Enter_Town` с
 *      `Character.TownID` — персонаж возвращается в NoviceVillage, не оставаясь
 *      в пройденной стадии. Перед боем открытая клиентом миссия
 *      (`FSceneModel.MissionId`) сверяется с заданием и последним входом
 *      (`state.enterTry`): чужая стадия не воюется, модуль выходит в город и
 *      перецеливается. Повторный Stage cleared тоже сразу уводит в город.
 *   7. награду стадии (три карточки `TPassNodalWindow`) забирает сам: сразу
 *      выбирает случайную карточку, без запроса содержимого у сервера;
 *      закрывает окно сразу после выбора, без пауз на анимацию.
 *   8. проигранный кампанийный бой (`SC_SingleBattleResult`, `FIsWin = false`)
 *      сразу останавливает автоматику и серию стамины: после поражения нет ни
 *      повторного BattleStart, ни ожидания «бой идёт». Окно поражения остаётся
 *      игроку.
 *
 * ВАЖНО: мгновенное закрытие активного задания возможно только если сервер это
 * разрешает (флаг задания `Instant`); иначе он вернёт код ошибки, и задание
 * останется в списке. Прогресс kill-заданий сервер считает по боям — их не
 * подменить запросом, помогает только авто-скип анимации. Финальное
 * подтверждение результата всегда за игроком.
 */

(function () {
    'use strict';

    // ------------------------------------------------------------------ окружение
    const win = (() => {
        const w = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
        try { return w?.wrappedJSObject || w; } catch { return w; }
    })();

    /* all-in-one guard отключён: модуль встроен */


    // Клиент — ES-модуль: его namespace не попадает в window.i. Перехватываем
    // play.js и кладём namespace в __NW_GAME__/i, иначе getGame() не найдёт игру.
    (function installGameCapture() {
        const marker = '/*__NW_CAPTURE_V2__*/';
        const inject = (text) => {
            if (typeof text !== 'string' || text.indexOf(marker) >= 0) return text;
            return text + '\n;' + marker + 'try{var __nw=null;' +
                'var __safe=function(o,k){try{var d=Object.getOwnPropertyDescriptor(o,k);return !!(d&&Object.prototype.hasOwnProperty.call(d,"value")&&d.value);}catch(e){return false;}};' +
                'try{if(typeof i!=="undefined"&&i&&(typeof i==="object"||typeof i==="function"))__nw=i;}catch(e){}' +
                'if(!__nw){try{var __ks=Object.keys(globalThis);for(var __ki=0;__ki<__ks.length;__ki++){var __v=globalThis[__ks[__ki]];' +
                'if(__v&&typeof __v==="object"&&__safe(__v,"SLogicsCore")&&__safe(__v,"SNetworkCore")){__nw=__v;break;}}}catch(e){}}' +
                'if(__nw){globalThis.__NW_GAME__=__nw;globalThis.i=__nw;try{console.log("[auto-quest] game captured");}catch(e){}' +
                // Ловим живые экземпляры процессоров в момент создания. Прототипы
                // можно пропатчить и раньше, но экземпляр — надёжнее: сцены и
                // трекер заданий не зависят от того, вызвался ли Mount/LogicsPerform.
                'try{var __aqHook=function(__name,__kind){var __C=__nw[__name];if(typeof __C!=="function"||__C.__aqHooked)return;' +
                'var __W=class extends __C{constructor(){super(...arguments);try{if(typeof globalThis.__AQ_ON_PROC__==="function")globalThis.__AQ_ON_PROC__(__kind,this);}catch(e){}}};' +
                '__W.__aqHooked=true;try{__W.__qname=__C.__qname;}catch(e){}__nw[__name]=__W;};' +
                '__aqHook("TProcessorLobby","lobby");__aqHook("TProcessorQuest","quest");' +
                '__aqHook("TProcessorBattleScene","battle");__aqHook("TProcessorWorldMap","world");}catch(e){}' +
                'try{if(typeof globalThis.__AQ_ON_CAPTURE__==="function")globalThis.__AQ_ON_CAPTURE__(__nw);}catch(e){try{console.warn("[auto-quest] oncapture",e);}catch(e2){}}}' +
                '}catch(e){try{console.warn("[auto-quest] capture error",e);}catch(e2){}}\n';
        };
        const install = (w) => {
            if (!w) return;
            try {
                if (w.__S777_CAPTURE_INSTALLED__) return;
                w.__S777_CAPTURE_INSTALLED__ = true;
            } catch { return; }
            try {
                if (typeof w.fetch === 'function' && !w.__S777_FETCH_HOOKED__) {
                    const nativeFetch = w.fetch.bind(w);
                    w.__S777_FETCH_HOOKED__ = true;
                    w.fetch = function (input, init) {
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
                }
            } catch { /* ignore */ }
            try {
                const proto = w.HTMLScriptElement && w.HTMLScriptElement.prototype;
                const desc = proto && Object.getOwnPropertyDescriptor(proto, 'src');
                if (desc && typeof desc.set === 'function' && !proto.__S777_SRC_HOOKED__) {
                    const nativeSet = desc.set;
                    Object.defineProperty(proto, 'src', {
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
                    });
                    proto.__S777_SRC_HOOKED__ = true;
                }
            } catch { /* ignore */ }
            try {
                const elProto = w.Element && w.Element.prototype;
                if (elProto && typeof elProto.setAttribute === 'function' && !elProto.__S777_ATTR_HOOKED__) {
                    const nativeAttr = elProto.setAttribute;
                    elProto.setAttribute = function (name, value) {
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
                    elProto.__S777_ATTR_HOOKED__ = true;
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

    const LOG_PREFIX = '[auto-quest]';
    const CFG_KEY = 'aq_cfg_v1';
    const MODULE_VERSION = '1.10.32';
    // Уровни журнала: в панели каждая строка окрашена, в консоли — префикс.
    const LOG_LEVELS = { info: '·', action: '▶', ok: '✓', warn: '!', err: '✕' };
    const LOG_LIMIT = 200;       // сколько строк хранить
    const LOG_DEDUP_MS = 12000;  // одинаковые строки схлопываются в «×N»

    function log(...args) {
        try { console.log(LOG_PREFIX, ...args); } catch { /* ignore */ }
    }

    // Время с миллисекундами: по нему видно, какая именно стадия цепочки
    // занимает время (раньше строки шли с точностью до секунды).
    function stamp() {
        try {
            const d = new Date();
            const p = (n, w) => String(n).padStart(w || 2, '0');
            return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()) +
                '.' + p(d.getMilliseconds(), 3);
        } catch { return ''; }
    }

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

    // ------------------------------------------------------------------ i18n
    // EN — язык первого запуска, RU — второй. Язык берётся из хаба __S777
    // (кнопка EN/RU в его тулбаре) и применяется к панели на лету; отдельный
    // модуль без хаба запоминает выбор в localStorage. Внутренние журналы и
    // диагностические строки остаются русскими: это технический вывод, а не
    // интерфейс, и по ним настроены тесты. На экран статус попадает через
    // ключи (status.* / reason.*), поэтому подпись переводится, а state.*
    // продолжает хранить исходный русский текст для диагностики.
    const AQ_LANGS = ['en', 'ru'];
    const AQ_DEFAULT_LANG = 'en';
    const AQ_LANG_KEY = 'aq_lang_v1';
    const AQ_I18N = {
        en: {
            'panel.title': 'Auto Quests',
            'panel.subtitle': 'quests · battles · return',
            'panel.langTitle': 'Interface language',
            'master.on': 'Automation: ON',
            'master.off': 'Automation: OFF',
            'master.titleOn': 'Automation is on — click to pause quests, battles and returns',
            'master.titleOff': 'Automation is off — click to resume quests, battles and returns',
            'sec.options': 'Options',
            'sec.spend': 'Spend Vitality',
            'toggle.instant': 'Instant',
            'toggle.accept': 'Accept',
            'toggle.complete': 'Complete',
            'toggle.go': 'Go',
            'toggle.fight': 'Fight',
            'toggle.home': 'Return',
            'hint.instant': 'Packets only: no NPC travel, close quests with requests; battles auto-skip',
            'hint.accept': 'Accept available quests',
            'hint.complete': 'Complete quests that are ready to turn in',
            'hint.go': 'Walk the character to the current quest target',
            'hint.fight': 'Kill quests: fight first, turn in only after progress',
            'hint.home': 'Return to town after a cleared stage',
            'btn.scan': 'Scan',
            'btn.scanHint': 'Re-read the quest lists',
            'btn.copy': 'copy',
            'btn.copyTitle': 'Copy the journal to the clipboard',
            'btn.clear': 'clear',
            'btn.clearTitle': 'Clear the journal',
            'status.idle': 'Idle',
            'status.waitingGame': 'Waiting for game',
            'status.waitingChar': 'Waiting for character',
            'status.waitingData': 'Loading game resources',
            'status.paused': 'Paused',
            'status.running': 'Running',
            'status.spending': 'Spending Vitality',
            'status.spendPre': 'Quests first',
            'reason.autoOff': 'automation off',
            'reason.defeat': 'battle lost',
            'reason.badGroups': 'Monsters Left {groups}, expected 3 — automation off',
            'reason.noProc': 'quest processor not found yet',
            'reason.modeInstant': 'instant · {available} available · {current} current{extra}',
            'reason.modeWalk': 'with NPC travel · {available} available · {current} current{extra}',
            'reason.noVitality': 'no vitality ({value}), waiting for recovery',
            'reason.fight': 'battle needed: {quest}{progress}',
            'reason.fightOff': 'battle off: {quest}{progress}',
            'reason.returning': 'returning to town',
            'reason.spend': '{stage} · {done}/{total}',
            'reason.spendPre': '{available} available · {current} current · then Vitality',
            'stamina.label': 'Vitality: {value}',
            'stamina.unknown': '?',
            'stamina.value': '{total}/{max}{buff}',
            'stamina.buff': ' (reserve {buff})',
            'stamina.low': ' · not enough, waiting for recovery (1 per 30 min)',
            'spend.hint': 'Go: first complete the quests your level allows, then clear the latest available stage N times (1 Vitality per clear). Entry must show Monsters Left: 3.',
            'spend.preHint': 'Quests first: {available} available · {current} current — then Vitality',
            'spend.progress': 'Spending: {done}/{total} · {stage}',
            'spend.done': 'Done: {done}/{total} stages cleared',
            'spend.stopped': 'Stopped: {done}/{total}',
            'spend.defeat': 'Stopped: battle lost ({done}/{total})',
            'spend.noVitality': 'No Vitality left: {done}/{total}',
            'spend.noVitalityServer': 'Server refused (code 86): {done}/{total}',
            'spend.wrongMission': 'Wrong mission opened: {stage} · {done}/{total}',
            'spend.enterFailed': 'Cannot enter: {stage} (code {code}) · {done}/{total}',
            'spend.stageCleared': 'Stage already cleared: {stage} — a manual Reset is required · {done}/{total}',
            'spend.noStage': 'No available stage — see the journal for details',
            'spend.groupsNotThree': 'Stage entry: Monsters Left {groups}, expected 3 — stopped, returning to town ({done}/{total})',
            'btn.spendGo': 'Go!',
            'btn.spendGoHint': 'Spend Vitality: clear the latest available stage N times',
            'btn.spendStop': 'Stop',
            'btn.spendStopHint': 'Stop spending Vitality',
            'available': 'Available',
            'current': 'Current',
            'noQuests': 'No quests',
            'stats': 'Total: accepted {accepted} · completed {completed} · battles {battles} · layers {layers} · stages {stages} · escapes {escapes} · rejects {rejected}',
            'server': 'Server: #{id} {state}',
            'serverOk': 'ok',
            'serverCode': 'code {code}',
            'delays.title': '⏱ Delays, seconds',
            'delays.hint': 'Values apply immediately; the cycle period restarts the timer.',
            'unit.seconds': 's',
            'preset.fast': 'Fast',
            'preset.normal': 'Normal',
            'preset.careful': 'Careful',
            'preset.reset': 'Reset',
            'log.title': 'Journal',
            'log.empty': 'Journal is empty',
            'qstate.accept': 'available',
            'qstate.task': 'in progress',
            'qstate.back': 'ready',
            'qstate.done': 'done',
            'qstate.unknown': '?',
            'locked.badge': 'lvl {need}',
            'locked.title': 'Requires level {need} — your level is {you}',
            'info.automation': 'Automation: {state} · mode: {mode}',
            'info.on': 'ON',
            'info.off': 'OFF',
            'info.modeInstant': 'instant (requests only)',
            'info.modeWalk': 'walking to NPC',
            'info.return': 'Return to town: {yes}',
            'info.yes': 'yes',
            'info.no': 'no',
            'info.counts': 'Available: {available} · Current: {current} · tracker: {tracker}',
            'info.trackerYes': 'yes',
            'info.trackerNo': 'no',
            'info.stamina': 'Vitality: {value}{low}',
            'info.low': ' · not enough, waiting for recovery (1 per 30 min)',
            'info.stats': 'Total: accepted {accepted} · completed {completed} · battles {battles} · layers {layers} · stages {stages} · escapes {escapes} · rejects {rejected}',
            'info.delays': 'Delays: cycle {tick} · battle {combat} · accept {accept}',
            'info.server': 'Server: #{id} {state}',
            'info.availableHead': '— available —',
            'info.currentHead': '— current —',
            'info.noData': 'no quest data',
            'menu.masterOn': '📜 Auto Quests — automation ON',
            'menu.masterOff': '📜 Auto Quests — automation OFF',
            'menu.masterTitle': 'Toggle all auto-quest automation without reloading',
        },
        ru: {
            'panel.title': 'Авто-квесты',
            'panel.subtitle': 'задания · бои · возврат',
            'panel.langTitle': 'Язык интерфейса',
            'master.on': 'Авто: ВКЛ',
            'master.off': 'Авто: ВЫКЛ',
            'master.titleOn': 'автоматика включена — нажмите, чтобы выключить',
            'master.titleOff': 'автоматика выключена — нажмите, чтобы включить',
            'sec.options': 'Настройки',
            'sec.spend': 'Потратить стамину',
            'toggle.instant': 'мгновенно',
            'toggle.accept': 'принимать',
            'toggle.complete': 'сдавать',
            'toggle.go': 'вести',
            'toggle.fight': 'бой',
            'toggle.home': 'в город',
            'hint.instant': 'только пакеты: не ходить к NPC, закрывать задания запросом; бои — авто-скип',
            'hint.accept': 'принимать доступные задания',
            'hint.complete': 'сдавать задания, готовые к сдаче',
            'hint.go': 'вести персонажа к цели текущего задания',
            'hint.fight': 'kill-задания: сначала бой, сдача только после прогресса',
            'hint.home': 'после пройденной стадии возвращаться в город',
            'btn.scan': 'Сканировать',
            'btn.scanHint': 'перечитать списки заданий',
            'btn.copy': 'копировать',
            'btn.copyTitle': 'скопировать журнал',
            'btn.clear': 'очистить',
            'btn.clearTitle': 'очистить журнал',
            'status.idle': 'ожидание',
            'status.waitingGame': 'ожидание игры',
            'status.waitingChar': 'ожидание персонажа',
            'status.waitingData': 'загрузка ресурсов игры',
            'status.paused': 'пауза',
            'status.running': 'работает',
            'status.spending': 'трата стамины',
            'status.spendPre': 'сначала квесты',
            'reason.autoOff': 'авто выключено',
            'reason.defeat': 'бой проигран',
            'reason.badGroups': 'Monsters Left {groups}, а нужно 3 — автоматика выключена',
            'reason.noProc': 'процессор заданий ещё не найден',
            'reason.modeInstant': 'мгновенно · {available} доступно · {current} текущих{extra}',
            'reason.modeWalk': 'с переходом · {available} доступно · {current} текущих{extra}',
            'reason.noVitality': 'нет выносливости ({value}), жду восстановления',
            'reason.fight': 'нужен бой: {quest}{progress}',
            'reason.fightOff': 'бой выключен: {quest}{progress}',
            'reason.returning': 'возврат в город',
            'reason.spend': '{stage} · {done}/{total}',
            'reason.spendPre': '{available} доступно · {current} текущих · затем стамина',
            'stamina.label': 'Выносливость: {value}',
            'stamina.unknown': '?',
            'stamina.value': '{total}/{max}{buff}',
            'stamina.buff': ' (запас {buff})',
            'stamina.low': ' · не хватает, жду восстановления (1 за 30 мин)',
            'spend.hint': 'Go: сначала выполнить доступные по уровню задания, затем пройти последнюю доступную стадию N раз (1 выносливость за проход). На входе должно быть Monsters Left: 3.',
            'spend.preHint': 'Сначала задания: {available} доступно · {current} текущих — затем стамина',
            'spend.progress': 'Трата: {done}/{total} · {stage}',
            'spend.done': 'Готово: пройдено {done}/{total} стадий',
            'spend.stopped': 'Остановлено: {done}/{total}',
            'spend.defeat': 'Остановлено: бой проигран ({done}/{total})',
            'spend.noVitality': 'Выносливость 0: {done}/{total}',
            'spend.noVitalityServer': 'Сервер отказал (код 86): {done}/{total}',
            'spend.wrongMission': 'Открыта чужая миссия: {stage} · {done}/{total}',
            'spend.enterFailed': 'Не пускает: {stage} (код {code}) · {done}/{total}',
            'spend.stageCleared': 'Стадия уже зачищена: {stage} — нужен ручной Reset · {done}/{total}',
            'spend.noStage': 'Нет доступной стадии — подробности в журнале',
            'spend.groupsNotThree': 'На входе Monsters Left {groups}, а должно быть 3 — остановлено, выхожу в город ({done}/{total})',
            'btn.spendGo': 'Go!',
            'btn.spendGoHint': 'потратить выносливость: пройти последнюю доступную стадию N раз',
            'btn.spendStop': 'Стоп',
            'btn.spendStopHint': 'остановить трату выносливости',
            'available': 'Доступно',
            'current': 'Текущие',
            'noQuests': 'нет заданий',
            'stats': 'Итог: принято {accepted} · сдано {completed} · бой {battles} · слои {layers} · стадии {stages} · выходы {escapes} · отказы {rejected}',
            'server': 'Сервер: #{id} {state}',
            'serverOk': 'ок',
            'serverCode': 'код {code}',
            'delays.title': '⏱ задержки, секунды',
            'delays.hint': 'значения применяются сразу; период цикла перезапускает таймер',
            'unit.seconds': 'с',
            'preset.fast': 'быстро',
            'preset.normal': 'обычно',
            'preset.careful': 'осторожно',
            'preset.reset': 'сбросить',
            'log.title': 'журнал',
            'log.empty': 'журнал пуст',
            'qstate.accept': 'доступно',
            'qstate.task': 'в работе',
            'qstate.back': 'к сдаче',
            'qstate.done': 'завершено',
            'qstate.unknown': '?',
            'locked.badge': 'ур. {need}',
            'locked.title': 'нужен уровень {need} — у вас {you}',
            'info.automation': 'Автоматика: {state} · режим: {mode}',
            'info.on': 'ВКЛ',
            'info.off': 'ВЫКЛ',
            'info.modeInstant': 'мгновенно (только запросы)',
            'info.modeWalk': 'с переходом к NPC',
            'info.return': 'Возврат в город: {yes}',
            'info.yes': 'да',
            'info.no': 'нет',
            'info.counts': 'Доступно: {available} · Текущие: {current} · трекер: {tracker}',
            'info.trackerYes': 'да',
            'info.trackerNo': 'нет',
            'info.stamina': 'Выносливость: {value}{low}',
            'info.low': ' · не хватает, жду восстановления (1 за 30 мин)',
            'info.stats': 'Итог: принято {accepted} · сдано {completed} · бой {battles} · слои {layers} · стадии {stages} · выходы {escapes} · отказы {rejected}',
            'info.delays': 'Задержки: цикл {tick} · бой {combat} · приём {accept}',
            'info.server': 'Сервер: #{id} {state}',
            'info.availableHead': '— доступные —',
            'info.currentHead': '— текущие —',
            'info.noData': 'нет данных о заданиях',
            'menu.masterOn': '📜 Авто-квесты — автоматика ВКЛ',
            'menu.masterOff': '📜 Авто-квесты — автоматика ВЫКЛ',
            'menu.masterTitle': 'Включить или выключить всю автоматику авто-квестов без перезагрузки',
        },
    };

    function hubApi() {
        // Хаб живёт в верхнем окне: панель игрового iframe монтируется туда,
        // поэтому top.__S777_ALL__ важнее локального API.
        try {
            const top = win.top;
            if (top && top !== win && top.__S777_ALL__) return top.__S777_ALL__;
        } catch { /* cross-origin */ }
        try { return win.__S777_ALL__ || null; } catch { return null; }
    }

    function normUiLang(value) {
        const code = String(value == null ? '' : value).toLowerCase();
        return AQ_LANGS.indexOf(code) >= 0 ? code : AQ_DEFAULT_LANG;
    }

    function currentUiLang() {
        try {
            const api = hubApi();
            if (api && typeof api.getLang === 'function') return normUiLang(api.getLang());
        } catch { /* ignore */ }
        try {
            const saved = win.localStorage && win.localStorage.getItem(AQ_LANG_KEY);
            if (saved) return normUiLang(saved);
        } catch { /* ignore */ }
        return AQ_DEFAULT_LANG;
    }

    function trKey(key, vars, lang) {
        const code = normUiLang(lang || currentUiLang());
        const table = AQ_I18N[code] || AQ_I18N[AQ_DEFAULT_LANG];
        let out = table[key];
        if (out == null) out = AQ_I18N[AQ_DEFAULT_LANG][key];
        if (out == null) out = String(key);
        if (vars) {
            for (const name of Object.keys(vars)) {
                out = out.split('{' + name + '}').join(String(vars[name] == null ? '' : vars[name]));
            }
        }
        return out;
    }

    // ------------------------------------------------------- журнал: перевод
    // Строки в state.log остаются русскими: это исходная диагностика, по ней
    // работает дедупликация и консоль. В панель, буфер обмена и экспорт
    // попадает перевод, соответствующий выбранному языку. Поэтому строки
    // шаблонов ниже повторяют тексты addLog/detail, а не переписывают сотни
    // мест вызова.
    const LOG_I18N = [
        [/^журнал очищен$/, 'Journal cleared'],
        [/^автоматика (ВКЛ|ВЫКЛ)( \(.+\))?$/, 'Automation $1$2'],
        [/^задержка «(.+)»: (.+) → (.+)$/, 'Delay "$1": $2 → $3'],
        [/^трекер заданий найден$/, 'Quest tracker found'],
        [/^\[energy\] выносливость (.+) → (.+) \(−(.+)\), макс (.+)$/, '[energy] Vitality $1 → $2 (−$3), max $4'],
        [/^SC_StarInfo с ошибкой: код (\d+)( «.+»)? — стадия не засчитана$/, 'SC_StarInfo error: code $1$2 — stage not counted'],
        [/^SC_StarInfo: миссия (\d+)( \(входили в \d+\))? засчитана(, слой\/звезда \d+)?$/, 'SC_StarInfo: mission $1$2 counted$3'],
        [/^повторный Stage cleared \(миссия (\d+)\): выхожу в город$/, 'repeated Stage cleared (mission $1): returning to town'],
        [/^стадия (.+?) уже засчитана сервером \(Stage cleared\): бой не начнётся — вернусь к ней позже или после Reset$/, 'stage $1 is already counted by the server (Stage cleared): no battle will start — I will return to it later or after a Reset'],
        [/^стадия (.+?) уже засчитана \(Stage cleared, код 87\): бой не начать — вернусь позже или после Reset$/, 'stage $1 is already counted (Stage cleared, code 87): cannot start a battle — I will return later or after a Reset'],
        [/^\[quest\] стадий недоступно \(Stage cleared\): (\d+)( \((.+)\))? — обхожу до повторной попытки$/, '[quest] stages unavailable (Stage cleared): $1$2 — skipped until the next attempt'],
        [/^\[stage\] миссия (\d+) уже засчитана \(Stage cleared\): вход не повторяю до Reset или повтора$/, '[stage] mission $1 is already counted (Stage cleared): not entering again until a Reset or retry'],
        [/^\[stage\] миссия (\d+) уже засчитана сервером: бой не начинаю, выхожу в город$/, '[stage] mission $1 is already counted by the server: not starting a battle, returning to town'],
        [/^сцена миссии (.+) уже засчитана: бой не начинаю, выхожу в город$/, 'scene of mission $1 is already counted: not starting a battle, returning to town'],
        [/^\[spend\] Стадия уже зачищена: (.+?) — нужен ручной Reset · (\d+)\/(\d+)$/, '[spend] Stage already cleared: $1 — a manual Reset is required · $2/$3'],
        [/^сброс стадии( \((.+)\))?: отметки «Stage cleared» сняты$/, 'stage reset$1: "Stage cleared" marks cleared'],
        [/^бой не начался: сервер ответил кодом 86 «(.+)» — не хватает выносливости \((.+)\)\. Она восстанавливается 1 за 30 минут: стадию не трогаю, чтобы не крутить вход\/выход\.$/, 'Battle did not start: server replied code 86 "$1" — not enough Vitality ($2). It recovers 1 per 30 minutes: not touching the stage to avoid enter/exit loops.'],
        [/^сервер не начал бой \((.+)\): код (\d+)( «.+»)?, выносливость (.+)$/, 'server did not start the battle ($1): code $2$3, Vitality $4'],
        [/^\[battle\] бой подтверждён сервером \((.+)\): выносливость (.+)(, код неизвестен)?$/, '[battle] battle confirmed by server ($1): Vitality $2$3'],
        [/^\[battle\] поражение: авто-квесты остановлены$/, '[battle] defeat: auto quests stopped'],
        [/^бой завершён: окно подтверждено автоматически, дальше — следующая волна\/выход$/, 'Battle finished: result window confirmed automatically, next wave/exit'],
        [/^\[reward\] карточка (\d+) из 3: (.+)$/, '[reward] card $1 of 3: $2'],
        [/^\[reward\] карточки: (.+)$/, '[reward] cards: $1'],
        [/^следующий слой не открылся \((.+)\): код (\d+)( «.+»)?$/, 'next layer did not open ($1): code $2$3'],
        [/^\[spend\] сервер не открывает следующий слой: стадия окончена, выхожу в город$/, '[spend] server does not open the next layer: stage over, exiting to town'],
        [/^пакет боя (\d+) \((.+)\)$/, 'battle packet $1 ($2)'],
        [/^стадия недоступна \((.+)\): код (\d+)( «.+»)?, пауза$/, 'stage unavailable ($1): code $2$3, paused'],
        [/^сервер: #(\d+) сдано$/, 'server: #$1 turned in'],
        [/^сервер: #(\d+) принято$/, 'server: #$1 accepted'],
        [/^сервер отказал: #(\d+) \(код (\d+)\)$/, 'server refused: #$1 (code $2)'],
        [/^стадия пройдена( \(.+\))?( \(всего \d+\))?$/, 'stage cleared$1$2'],
        [/^авто-скип боя включён$/, 'battle auto-skip enabled'],
        [/^патчи клиента наложены$/, 'client patches applied'],
        [/^выход в город \((.+)\)$/, 'exit to town ($1)'],
        [/^в городе$/, 'in town'],
        [/^город: флаги стадии сброшены \(cleared\/return\/escape\)$/, 'town: stage flags reset (cleared/return/escape)'],
        [/^возврат в город: жду смены сцены, повтор через (\d+) с$/, 'returning to town: waiting for the scene, retry in $1 s'],
        [/^возврат в город: сначала карточка награды$/, 'returning to town: reward card first'],
        [/^в город \(пакет\)$/, 'to town (packet)'],
        [/^шаг боя (.+?): сцена (.+), CurMissionID (\d+)$/, 'battle step $1: scene $2, CurMissionID $3'],
        [/^выносливость (.+): бой не начать \(сервер ответит кодом 86 «Not enough Orders»\)\. Она восстанавливается 1 за 30 минут — стадию не открываю, жду\.$/, 'Vitality $1: cannot start battle (server will reply code 86 "Not enough Orders"). It recovers 1 per 30 minutes — not opening the stage, waiting.'],
        [/^выносливость снова есть: (.+)$/, 'Vitality is back: $1'],
        [/^протухший FIsPass сброшен: в слое (\d+) групп монстров, стадия ещё не пройдена$/, 'stale FIsPass reset: $1 monster groups in the layer, stage not cleared yet'],
        [/^боевая сцена (.+?): групп (-?\d+), FIsPass (да|нет)( \(окно наград\))?, дверь (открыта|закрыта)(, экземпляр не пойман)?(.*)$/, 'battle scene $1: groups $2, FIsPass $3$4, door $5$6$7'],
        [/^стадия не та: (.+) — выхожу в город и перецеливаюсь на текущее задание$/, 'wrong stage: $1 — exiting to town and retargeting to the current quest'],
        [/^волна зачищена: осталось групп (\d+) · (.+)$/, 'wave cleared: groups left $1 · $2'],
        [/^\[battle\] BattleStart уже отправлен при входе \(миссия (\d+)\): жду бой без дубля, групп (\d+)$/, '[battle] BattleStart already sent on entry (mission $1): waiting for the battle without a duplicate, groups $2'],
        [/^\[stage\] жду загрузку карты мира: миссия (\d+)$/, '[stage] waiting for the world map to load: mission $1'],
        [/^\[battle\] жду загрузку боевой сцены: групп (-?\d+)$/, '[battle] waiting for the battle scene to load: groups $1'],
        [/^\[spend\] жду загрузку карты мира$/, '[spend] waiting for the world map to load'],
        [/^\[spend\] жду загрузку боевой сцены$/, '[spend] waiting for the battle scene to load'],
        [/^\[battle\] бой идёт \(SC_FightOk подтверждён, групп (\d+)\): повторный BattleStart не шлю$/, '[battle] battle in progress (SC_FightOk confirmed, groups $1): not sending another BattleStart'],
        [/^\[battle\] старт боя: (.+?) · групп в слое (\d+) · выносливость (.+)$/, '[battle] battle start: $1 · groups in layer $2 · Vitality $3'],
        [/^\[battle\] повтор BattleStart \(бой не подтверждён\): групп (\d+), выносливость (.+)$/, '[battle] BattleStart retry (battle not confirmed): groups $1, Vitality $2'],
        [/^\[battle\] жду повтор BattleStart: ещё (\d+) с$/, '[battle] waiting for BattleStart retry: $1 s left'],
        [/^слой без монстров, дверь ещё закрыта: жду (\d+) с$/, 'layer without monsters, door still closed: waiting $1 s'],
        [/^сцена не поймана, но прогресс задания растёт \((.+)\): бой идёт, жду$/, 'scene not captured, but quest progress is growing ($1): battle in progress, waiting'],
        [/^сцена боя не поймана: (BattleStart отправлен, жду экземпляр |вслепую не воюю, жду экземпляр )(\d+) с, затем выход в город$/, 'battle scene not captured: $1$2 s, then exit to town'],
        [/^сцена не поймана после BattleStart: выход в город без повторов$/, 'scene not captured after BattleStart: exit to town without retries'],
        [/^сцена боя не поймана: выход в город без боя \(вслепую не воюю\)$/, 'battle scene not captured: exit to town without battle (no blind fighting)'],
        [/^следующий слой \(пакет\): (.+)$/, 'next layer (packet): $1'],
        [/^вход в стадию (.+?): город (\d+), миссия (\d+)( \(подрезана с \d+ до CurMissionID \d+\))?$/, 'entering stage $1: city $2, mission $3$4'],
        [/^вход в миссию (\d+) на паузе после кода (\d+): ещё (\d+) с$/, 'entering mission $1 paused after code $2: $3 s left'],
        [/^миссия (\d+) на паузе: боевая сцена не поймана, повтор через (\d+) с$/, 'mission $1 paused: battle scene not captured, retry in $2 s'],
        [/^\[stage\] вход уже отправлен (\d+) с назад \(миссия (\d+)\): жду смену сцены без повторов$/, '[stage] entry already sent $1 s ago (mission $2): waiting for the scene without retries'],
        [/^\[battle\] вход в бой \(пакет\): (предстадия (\d+) → )?(.+?) · город (\d+), миссия (\d+) · выносливость (.+)$/, '[battle] entering battle (packet): $1$3 · city $4, mission $5 · Vitality $6'],
        [/^\[stage\] вход в стадию \(пакет\): (предстадия (\d+) → )?(.+?) · город (\d+), миссия (\d+) · выносливость (.+)$/, '[stage] entering stage (packet): $1$3 · city $4, mission $5 · Vitality $6'],
        [/^\[stage\] нужен бой \(не удалось отправить Enter_Hurdle\): (.+)$/, '[stage] battle needed (failed to send Enter_Hurdle): $1'],
        [/^на карту мира \(пакет\): (.+?) · сцена (.+)$/, 'to the world map (packet): $1 · scene $2'],
        [/^нужен бой \(не удалось отправить Enter_WorldMap\): (.+)$/, 'battle needed (failed to send Enter_WorldMap): $1'],
        [/^\[spend\] запрошено (\d+), есть (\d+): уменьшаю до \d+$/, '[spend] requested $1, available $2: reducing to $2'],
        [/^\[spend\] выносливость 0 — тратить нечего$/, '[spend] Vitality 0 — nothing to spend'],
        [/^\[spend\] нет доступной стадии: CurMissionID=(\d+) · уровень=(\d+) · заданий (\d+) \(в работе (\d+), доступно (\d+)\)$/, '[spend] no available stage: CurMissionID=$1 · level=$2 · quests $3 (in progress $4, available $5)'],
        [/^\[spend\]   цель: (.+)$/, '[spend]   target: $1'],
        [/^\[spend\]   (.+)$/, '[spend]   $1'],
        [/^\[spend\] старт: (.+?) · город (\d+) · (.+) × (\d+) · выносливость (.+)$/, '[spend] start: $1 · city $2 · $3 × $4 · Vitality $5'],
        [/^\[spend\] остановлено вручную: (\d+)\/(\d+)$/, '[spend] stopped manually: $1/$2'],
        [/^\[spend\] сначала задания \((\d+)\) — затем трата выносливости$/, '[spend] quests first ($1) — then spending Vitality'],
        [/^\[spend\] задания выполнены — запускаю трату выносливости$/, '[spend] quests done — starting to spend Vitality'],
        [/^\[spend\] задания не продвигаются — перехожу к трате выносливости$/, '[spend] quests are not progressing — moving on to spend Vitality'],
        [/^\[spend\] предварительные задания отменены( \((.+)\))?$/, '[spend] pre-quests cancelled$1'],
        [/^\[spend\] стадия (.+?) пройдена: (\d+)\/(\d+)( · осталось \d+)? · выносливость (.+)$/, '[spend] stage $1 cleared: $2/$3$4 · Vitality $5'],
        [/^\[spend\] в город$/, '[spend] to town'],
        [/^\[spend\] автоматический выход в город не удался$/, '[spend] automatic exit to town failed'],
        [/^\[spend\] выход в город после проверки Monsters Left$/, '[spend] exiting to town after the Monsters Left check'],
        [/^\[spend\] (.+): боя не было — серия завершена$/, '[spend] $1: no battle — run finished'],
        [/^\[spend\] (.+): засчитываю проход и выхожу в город$/, '[spend] $1: counting the clear and exiting to town'],
        [/^\[spend\] некуда перецеливаться: (.+)$/, '[spend] nowhere to retarget: $1'],
        [/^\[spend\] перецеливание: та же стадия (.+?) — других доступных нет$/, '[spend] retarget: same stage $1 — no other available'],
        [/^\[spend\] стадия (.+?) не пускает: перецеливаюсь на (.+?) · город (\d+) · (.+)$/, '[spend] stage $1 will not let in: retargeting to $2 · city $3 · $4'],
        [/^\[spend\] не удалось отправить Enter_WorldMap$/, '[spend] failed to send Enter_WorldMap'],
        [/^\[spend\] вход в стадию (.+?) на паузе после кода (\d+): ещё (\d+) с$/, '[spend] entering stage $1 paused after code $2: $3 s left'],
        [/^\[spend\] вход в стадию (.+?) · город (\d+) · проход (\d+)\/(\d+) · выносливость (.+)$/, '[spend] entering stage $1 · city $2 · pass $3/$4 · Vitality $5'],
        [/^\[spend\] не удалось отправить Enter_Hurdle$/, '[spend] failed to send Enter_Hurdle'],
        [/^\[spend\] открыта миссия (.+?), нужна (.+?): перецеливаюсь на открытую (.+?) · город (\d+)$/, '[spend] opened mission $1, need $2: retargeting to opened $3 · city $4'],
        [/^\[spend\] вход подтверждён: Monsters Left (\d+) — условие выполнено$/, '[spend] entry confirmed: Monsters Left $1 — condition met'],
        [/^\[spend\] жду Monsters Left для проверки входа: (.+)$/, '[spend] waiting for Monsters Left to verify entry: $1'],
        [/^\[spend\] боевая сцена не поймана: выход в город без боя$/, '[spend] battle scene not captured: exit to town without battle'],
        [/^\[spend\] волна зачищена: осталось групп (\d+) · стадия (.+)$/, '[spend] wave cleared: groups left $1 · stage $2'],
        [/^\[spend\] бой: стадия (.+?), групп (\d+) · выносливость (.+)$/, '[spend] battle: stage $1, groups $2 · Vitality $3'],
        [/^\[spend\] следующий слой: стадия (.+)$/, '[spend] next layer: stage $1'],
        [/^\[spend\] (.+) · выносливость (.+)$/, '[spend] $1 · Vitality $2'],
        [/^\[gate\] (.+?) не принято: нужен уровень (\d+), персонаж (\d+)$/, '[gate] $1 not accepted: level $2 required, character $3'],
        [/^(мгновенно )?(принять|сдать): (.+)$/, '$1$2: $3'],
        [/^повтор (принять|сдать) \(мгновенно\): (.+)$/, 'retry $1 (instant): $2'],
        [/^(принять|сдать) → к NPC: (.+)$/, '$1 → to NPC: $2'],
        [/^к NPC \(повтор\): (.+)$/, 'to NPC (retry): $1'],
        [/^у NPC, (принять|сдать): (.+)$/, 'at NPC, $1: $2'],
        [/^\[scene\] сцена=(.+?) pos=(-?\d+) mission=(\d+) autoSearch=(\d) level=(.+?) выносливость=(.+)$/, '[scene] scene=$1 pos=$2 mission=$3 autoSearch=$4 level=$5 Vitality=$6'],
        [/^текущие \((\d+)\): (.+)$/, 'current ($1): $2'],
        [/^доступные \((\d+)\): (.+)$/, 'available ($1): $2'],
        [/^последний отказ входа: миссия (\d+), код (\d+), (\d+) с назад$/, 'last entry refusal: mission $1, code $2, $3 s ago'],
        [/^ручная команда: (.+)$/, 'manual command: $1'],
        [/^\[quest\] (.+?): state=(\d+) \(к сдаче\) → complete$/, '[quest] $1: state=$2 (ready) → complete'],
        [/^\[quest\] (.+?): state=(\d+) event=(\d+) kill=(.+?) lvl=(\d+) → fight; stage city=(\d+) mission=(\d+)( \(clamped \d+→\d+\))?; energy_need=(.+?) \(1 бой = 1 выносливость\)$/, '[quest] $1: state=$2 event=$3 kill=$4 lvl=$5 → fight; stage city=$6 mission=$7$8; energy_need=$9 (1 battle = 1 Vitality)'],
        [/^\[quest\] (.+?): state=(\d+) event=(\d+) lvl=(\d+) → (.+)$/, '[quest] $1: state=$2 event=$3 lvl=$4 → $5'],
        [/^\[quest\] пропуск сдачи (.+?): сцена=(.+) town=(\d) returning=(\d) complete=(\d) mode=(.+)$/, '[quest] skipping turn-in $1: scene=$2 town=$3 returning=$4 complete=$5 mode=$6'],
        [/^\[queue\] kill-заданий=(\d+), веду=(.+?); ждут: (.+)$/, '[queue] kill quests=$1, leading=$2; waiting: $3'],
        [/^вести: (.+)$/, 'leading: $1'],
        [/^нет игры$/, 'no game'],
        [/^модуль (.+?) запущен, автоматика (ВКЛ|ВЫКЛ)$/, 'module $1 started, automation $2'],
        [/^ресурсы игры загружены — начинаю работу$/, 'game resources loaded — starting work'],
    ];

    // Частые фрагменты внутри строк: значения why/source/verb, подписи
    // выносливости и стадий. Порядок — от длинных фраз к отдельным словам.
    const LOG_FRAGMENTS = [
        [/игра запущена: заставка загрузки скрыта/g, 'game started: loading overlay hidden'],
        [/бой завис: группы (\d+) не меняются (\d+) с/g, 'battle stuck: groups $1 unchanged for $2 s'],
        [/бой завис/g, 'battle stuck'],
        [/SC_FightOk подтверждён/g, 'SC_FightOk confirmed'],
        [/повторный BattleStart не шлю/g, 'not sending another BattleStart'],
        [/выхожу в город/g, 'exiting to town'],
        [/ \(запас (\d+)\)/g, ' (reserve $1)'],
        [/ · не хватает, жду восстановления \(1 за 30 мин\)/g, ' · not enough, waiting for recovery (1 per 30 min)'],
        [/Готово: пройдено /g, 'Done: cleared '],
        [/ стадий(?![А-Яа-яЁё])/g, ' stages'],
        [/Остановлено: бой проигран/g, 'Stopped: battle lost'],
        [/Остановлено:/g, 'Stopped:'],
        [/Выносливость 0/g, 'Vitality 0'],
        [/Сервер отказал \(код (\d+)\)/g, 'Server refused (code $1)'],
        [/Открыта чужая миссия/g, 'Wrong mission opened'],
        [/Не пускает:/g, 'Cannot enter:'],
        [/Нет доступной стадии — подробности в журнале/g, 'No available stage — see the journal'],
        [/На входе Monsters Left (.+?), а должно быть (\d+)/g, 'At entry Monsters Left $1, but expected $2'],
        [/ — остановлено, выхожу в город/g, ' — stopped, exiting to town'],
        [/слой без монстров и без двери/g, 'layer without monsters and without a door'],
        [/следующего слоя нет/g, 'no next layer'],
        [/слой не открылся/g, 'layer did not open'],
        [/нет активного боя/g, 'no active battle'],
        [/нет выносливости/g, 'no Vitality'],
        [/сцена не поймана после BattleStart/g, 'scene not captured after BattleStart'],
        [/боевая сцена не поймана/g, 'battle scene not captured'],
        [/дверь слоя не открылась/g, 'layer door did not open'],
        [/трата стамины: чужая миссия/g, 'Vitality run: wrong mission'],
        [/трата стамины: сцена не поймана/g, 'Vitality run: scene not captured'],
        [/трата стамины завершена/g, 'Vitality run finished'],
        [/трата стамины/g, 'Vitality run'],
        [/стадия пройдена/g, 'stage cleared'],
        [/сцена пройдена/g, 'scene cleared'],
        [/чужая миссия/g, 'wrong mission'],
        [/повторный Stage cleared/g, 'repeated Stage cleared'],
        [/автоматика выключена/g, 'automation off'],
        [/сначала задания/g, 'quests first'],
        [/по звёздам/g, 'by stars'],
        [/по заданию/g, 'by quest'],
        [/по прошлому проходу/g, 'by previous clear'],
        [/по уровню героя/g, 'by hero level'],
        [/заданий нет — примите задание или откройте карту мира/g, 'no quests — accept a quest or open the world map'],
        [/ → нет campId/g, ' → no campId'],
        [/записи BlockPoint нет/g, 'no BlockPoint record'],
        [/нет записи BlockPoint/g, 'no BlockPoint record'],
        [/нет данных/g, 'no data'],
        [/, код неизвестен/g, ', code unknown'],
        [/не раскрыты/g, 'not revealed'],
        [/предыдущей доступной стадии нет/g, 'no previous available stage'],
        [/предыдущей стадии нет/g, 'no previous stage'],
        [/уже засчитана сервером/g, 'already counted by the server'],
        [/уже засчитан — беру другую стадию/g, 'already counted — taking another stage'],
        [/\(ур\. (\d+)\)/g, '(lvl $1)'],
        [/выше уровня /g, 'above level '],
        [/звезда #/g, 'star #'],
        [/открыта миссия /g, 'opened mission '],
        [/входили в /g, 'entered '],
        [/задание требует /g, 'quest requires '],
        [/сцена ещё не отдала число/g, 'scene has not returned a number'],
        [/текущее /g, 'current '],
        [/подрезана с (\d+) до CurMissionID (\d+)/g, 'clamped $1→CurMissionID $2'],
        [/предстадия /g, 'pre-stage '],
        [/без имени/g, 'unnamed'],
        [/окно наград/g, 'reward window'],
        [/экземпляр не пойман/g, 'instance not captured'],
        [/жду экземпляр/g, 'waiting for instance'],
        [/карточка награды/g, 'reward card'],
        [/карточки/g, 'cards'],
        [/карточку/g, 'card'],
        [/сдачи/g, 'turn-in'],
        [/сдачу/g, 'turn-in'],
        [/сдать/g, 'turn in'],
        [/принять/g, 'accept'],
        [/мгновенно/g, 'instant'],
        [/меню Tampermonkey/g, 'Tampermonkey menu'],
        [/диспетчер/g, 'dispatcher'],
        [/экземпляр/g, 'instance'],
        [/прототип/g, 'prototype'],
        [/поражение/g, 'defeat'],
        [/панель/g, 'panel'],
        [/кнопка/g, 'button'],
        [/в работе/g, 'in progress'],
        [/к сдаче/g, 'ready'],
        [/доступно/g, 'available'],
        [/завершено/g, 'done'],
        [/период цикла/g, 'cycle period'],
        [/повтор приёма\/сдачи/g, 'accept/turn-in retry'],
        [/повтор «Go!»/g, 'Go! retry'],
        [/мгновенный повтор/g, 'instant retry'],
        [/пауза после отказа/g, 'pause after refusal'],
        [/пакеты боя/g, 'battle packets'],
        [/повтор BattleStart/g, 'BattleStart retry'],
        [/следующий слой/g, 'next layer'],
        [/ожидание сцены/g, 'scene settle'],
        [/пауза входа/g, 'entry pause'],
        [/слепое восстановление/g, 'blind recovery'],
        [/выход из тупика/g, 'stall escape'],
        [/возврат в город/g, 'returning to town'],
        [/в город/g, 'to town'],
        [/в бою/g, 'in battle'],
        [/на карте мира/g, 'on the world map'],
        [/неизвестна/g, 'unknown'],
        [/ВЫКЛ/g, 'OFF'],
        [/ВКЛ/g, 'ON'],
        [/(?<![А-Яа-яЁё])да(?![А-Яа-яЁё])/g, 'yes'],
        [/(?<![А-Яа-яЁё])нет(?![А-Яа-яЁё])/g, 'no'],
        [/вместо/g, 'instead of'],
        [/\(всего (\d+)\)/g, '(total $1)'],
        [/ · осталось (\d+)/g, ' · $1 left'],
        [/случайный выбор/g, 'random pick'],
        [/(\d+): опыт (\d+), серебро (\d+)/g, '$1: exp $2, silver $3'],
        [/, предметы (\d+)/g, ', items $1'],
        [/←взята/g, '←taken'],
        [/\(входили в (\d+)\)/g, '(entered $1)'],
        [/слой\/звезда/g, 'layer/star'],
        [/SC_StarInfo, миссия/g, 'SC_StarInfo, mission'],
        [/выносливость=/g, 'Vitality='],
        [/выносливость/gi, 'Vitality'],
        [/1 бой = 1/g, '1 battle = 1'],
        [/(\d+(?:[.,]\d+)?) с назад/g, '$1 s ago'],
        [/(\d+(?:[.,]\d+)?) с(?![А-Яа-яЁё])/g, '$1 s'],
        [/1 за 30 минут/g, '1 per 30 minutes'],
        [/больше не запрашиваю/g, 'not requesting again'],
        [/жду смены сцены/g, 'waiting for the scene change'],
        [/повтор через/g, 'retry in'],
        [/ещё не пройдена/g, 'not cleared yet'],
        [/ещё /g, 'still '],
        [/бой идёт/g, 'battle in progress'],
        [/без повторного BattleStart/g, 'without a repeated BattleStart'],
        [/BattleStart отправлен/g, 'BattleStart sent'],
        [/жду повтор/g, 'waiting for retry'],
        [/вслепую не воюю/g, 'not fighting blind'],
        [/, затем выход в город/g, ', then exit to town'],
        [/вход в стадию/g, 'entering stage'],
        [/вход в миссию/g, 'entering mission'],
        [/на паузе после кода/g, 'paused after code'],
        [/на паузе/g, 'paused'],
        [/после кода/g, 'after code'],
        [/дверь закрыта/g, 'door closed'],
        [/дверь открыта/g, 'door open'],
        [/открыта(?![А-Яа-яЁё])/g, 'open'],
        [/закрыта(?![А-Яа-яЁё])/g, 'closed'],
        [/боевая сцена /g, 'battle scene '],
        [/мобов в модели /g, 'mobs in model '],
        [/миссия /g, 'mission '],
        [/город /g, 'city '],
        [/групп /g, 'groups '],
        [/(?<![А-Яа-яЁё])жду /g, 'waiting for '],
        [/модуль /g, 'module '],
    ];

    const logTrCache = new Map();

    function logFragment(text) {
        let out = String(text == null ? '' : text);
        for (const rule of LOG_FRAGMENTS) out = out.replace(rule[0], rule[1]);
        return out;
    }

    function translateLog(text, lang) {
        const src = String(text == null ? '' : text);
        if (normUiLang(lang || currentUiLang()) === 'ru') return src;
        const hit = logTrCache.get(src);
        if (hit != null) return hit;
        let out = '';
        for (const rule of LOG_I18N) {
            const m = rule[0].exec(src);
            if (!m) continue;
            out = rule[1].replace(/\$(\d+)/g, (all, n) => logFragment(m[Number(n)] == null ? '' : m[Number(n)]));
            break;
        }
        if (!out) out = logFragment(src);
        if (logTrCache.size > 800) logTrCache.clear();
        logTrCache.set(src, out);
        return out;
    }

    function notifyHub() {
        try {
            const api = hubApi();
            if (api && typeof api.tick === 'function') api.tick();
        } catch { /* ignore */ }
    }

    function setUiLang(lang) {
        const code = normUiLang(lang);
        try {
            const api = hubApi();
            if (api && typeof api.setLang === 'function' && normUiLang(api.getLang()) !== code) api.setLang(code);
        } catch { /* ignore */ }
        try { win.localStorage && win.localStorage.setItem(AQ_LANG_KEY, code); } catch { /* ignore */ }
        syncMenuCaption();
        updatePanel();
        notifyHub();
        return code;
    }

    // Хаб может появиться позже модуля, поэтому подписку пробуем и на старте,
    // и после монтирования панели. onLang() живёт в верхнем окне и работает
    // даже когда модуль запущен в игровом iframe.
    let hubLangUnsub = null;
    function bindHubLang() {
        if (hubLangUnsub) return;
        try {
            const api = hubApi();
            if (api && typeof api.onLang === 'function') {
                hubLangUnsub = api.onLang(() => { syncMenuCaption(); updatePanel(); });
            }
        } catch { /* ignore */ }
    }

    // Настраиваемые задержки (мс). В панели показываются в секундах. min/max
    // не дают выставить «0» и устроить спам пакетами; def — значение по
    // умолчанию. Повтор BattleStart сокращён с 5 с до 1 с, чтобы бой не
    // простаивал, пока сервер не подтвердил старт.
    const DELAY_SPECS = [
        { key: 'tickMs', label: 'период цикла', min: 200, max: 5000, def: 700,
          hint: 'как часто модуль проверяет задания и сцену' },
        { key: 'actionRetryMs', label: 'повтор приёма/сдачи', min: 1000, max: 600000, def: 8000,
          hint: 'пауза перед повтором пакета, если задание не ушло из списка' },
        { key: 'goRetryMs', label: 'повтор «Go!»', min: 1000, max: 600000, def: 8000,
          hint: 'повторно вести персонажа, если навигация зависла' },
        { key: 'instantRetryMs', label: 'мгновенный повтор', min: 1000, max: 600000, def: 12000,
          hint: 'повтор пакета в мгновенном режиме, без ходьбы' },
        { key: 'instantFailMs', label: 'пауза после отказа', min: 1000, max: 600000, def: 45000,
          hint: 'пауза после ResultCode != 0, чтобы не спамить сервер' },
        { key: 'combatRetryMs', label: 'пакеты боя', min: 200, max: 60000, def: 1000,
          hint: 'как часто повторять Enter_Hurdle / Enter_Town / бой' },
        { key: 'battleResendMs', label: 'повтор BattleStart', min: 500, max: 300000, def: 1000,
          hint: 'пауза перед повтором старта боя, если сервер не подтвердил его' },
        { key: 'layerRetryMs', label: 'следующий слой', min: 300, max: 120000, def: 1800,
          hint: 'повтор EnterNextLayer, если слой не сменился' },
        { key: 'stageSettleMs', label: 'ожидание сцены', min: 0, max: 60000, def: 3000,
          hint: 'дать стадии создать монстров и дверь после входа' },
        { key: 'hurdleFailMs', label: 'пауза входа', min: 1000, max: 600000, def: 20000,
          hint: 'пауза после отказа сервера войти в стадию' },
        { key: 'blindRecoverMs', label: 'слепое восстановление', min: 1000, max: 300000, def: 15000,
          hint: 'без живого экземпляра сцены пробовать дверь/возврат' },
        { key: 'stallEscapeMs', label: 'выход из тупика', min: 5000, max: 600000, def: 25000,
          hint: 'если стадия зависла на экране результата — выйти в город, как кнопка Back → Back to City' },
    ];
    const DELAY_BY_KEY = Object.create(null);
    const DELAY_DEFAULTS = Object.create(null);
    for (const spec of DELAY_SPECS) {
        DELAY_BY_KEY[spec.key] = spec;
        DELAY_DEFAULTS[spec.key] = spec.def;
    }

    const defaultCfg = {
        // Плеер-пак грузится на сайте сам, поэтому автоматика по умолчанию выключена:
        // вкладка «Квесты» показывает задания, а приём/сдача/бой включаются кнопкой.
        master: false,       // общий выключатель автоматики
        autoAccept: true,    // принимать доступные задания
        autoComplete: true,  // сдавать задания, готовые к сдаче
        autoGo: true,        // вести персонажа к цели текущего задания («Go!»)
        autoFight: true,     // kill-задания всегда добиваются боем (переключателя нет)
        instant: true,       // задания всегда закрываются пакетом, без ходьбы к NPC
        fast: true,          // сразу после входа в стадию просить бой пакетом
        returnHome: true,    // после пройденной стадии вернуться в город
        homeTownId: 0,       // 0 — брать Character.TownID (NoviceVillage)
        spendAmount: 1,      // сколько проходов стадии запускать кнопкой «Потратить стамину»
        ...DELAY_DEFAULTS,   // tickMs, actionRetryMs, combatRetryMs и т.д.
    };
    const cfg = Object.assign({}, defaultCfg, loadJSON(CFG_KEY, {}));
    // Миграция v1.10.12: повтор BattleStart уменьшен до 1 с. Один раз переносим
    // сохранённые старые дефолты (5 с и промежуточные 2 с) на новый; вручную
    // выставленные значения, отличные от них, не трогаем.
    const CFG_MIGRATIONS_KEY = 'aq_cfg_migrations_v1';
    const savedMigrations = loadJSON(CFG_MIGRATIONS_KEY, {});
    const cfgMigrations = savedMigrations && typeof savedMigrations === 'object' ? savedMigrations : {};
    if (!cfgMigrations.battleResend1s) {
        const savedBattleResend = num(cfg.battleResendMs, DELAY_DEFAULTS.battleResendMs);
        if (savedBattleResend === 5000 || savedBattleResend === 2000) {
            cfg.battleResendMs = DELAY_DEFAULTS.battleResendMs;
            saveJSON(CFG_KEY, cfg);
        }
        cfgMigrations.battleResend1s = true;
        cfgMigrations.battleResend2s = true;
        saveJSON(CFG_MIGRATIONS_KEY, cfgMigrations);
    }
    // Панель упрощена: приём, сдача, навигация, бой и возврат в город всегда
    // включены, задания закрываются пакетом (без ходьбы к NPC). Старые
    // сохранённые значения (когда для них были переключатели) больше не
    // должны тихо отключать автоматику.
    cfg.autoAccept = true;
    cfg.autoComplete = true;
    cfg.autoGo = true;
    cfg.returnHome = true;
    cfg.autoFight = true;
    cfg.instant = true;

    // Значения CONST_QUEST (проверены по play.js): STATE_* и ACTIONID_*.
    const STATE_ACCEPT = 0;
    const STATE_TASKING = 1;
    const STATE_TASKBACK = 2;
    const STATE_ALREADYBACK = 3;
    const ACTION_ACCEPT = 0;
    const ACTION_COMPLETE = 1;
    const QUEST_EVENT_JUST_RUN = 1;      // QuestEventTypeJustRun
    const QUEST_EVENT_KILL_MONSTER = 2;  // QuestEventTypeKillMonster

    // Рабочие копии cfg.*: их обновляет syncDelayVars() и applyDelay(),
    // поэтому весь код ниже по-прежнему читает простые переменные.
    let TICK_MS = 700;              // период основного цикла
    let ACTION_RETRY_MS = 8000;     // не повторять пакет, пока сервер отвечает
    let GO_RETRY_MS = 8000;         // повторно звать «Go!», если персонаж завис
    let INSTANT_RETRY_MS = 12000;   // повтор «мгновенного» пакета без ходьбы
    let INSTANT_FAIL_MS = 45000;    // пауза после отказа сервера (ResultCode)
    let COMBAT_RETRY_MS = 1000;     // повтор пакетов боя/входа/возврата без ходьбы
    let BATTLE_RESEND_MS = 1000;    // повтор BattleStart, если сервер не подтвердил бой
    let LAYER_RETRY_MS = 1800;      // повтор EnterNextLayer, если слой не сменился
    let STAGE_SETTLE_MS = 3000;     // даём сцене создать монстров/дверь после входа
    let HURDLE_FAIL_MS = 20000;     // пауза после отказа входа в стадию (код сервера)
    let BLIND_RECOVER_MS = 15000;   // без экземпляра сцены пробуем дверь/возврат
    let STALL_ESCAPE_MS = 25000;    // зависший экран результата → выход в город
    const ESCAPE_GRACE_MS = 4000;   // пауза после аварийного Enter_Town, ждём смену сцены
    const NOVITAL_BACKOFF_MS = 30000; // после отказа 86 не долбим сервер чаще, чем раз в 30 с
    const FIGHT_GUARD_MS = 45000;    // после SC_FightOk не шлём BattleStart, пока бой не разрешён
    const FIGHT_LOG_MS = 15000;      // «пульс» строки «бой идёт» (текст без секунд, иначе дедуп не работает)
    const FIGHT_STUCK_MS = 150000;   // группы не меняются дольше — бой считается зависшим
    const FIGHT_STUCK_BACKOFF_MS = 60000; // после зависшего боя не входим в ту же миссию минуту
    const FAST_ENTRY_GUARD_MS = 3000; // после быстрого входа не дублируем BattleStart, пока грузится сцена
    const SPEND_REQUIRED_GROUPS = 3; // «Потратить стамину»: на входе должно быть ровно 3 группы
    const NO_SCENE_BACKOFF_MS = 60000; // не входим в ту же стадию без живой сцены минуту
    const WORLD_SETTLE_MS = 1500;    // после входа на карту ждём её данные и отрисовку
    const BATTLE_SETTLE_MS = 800;    // после появления боевой сцены ждём монстров/дверь
    const WORLD_READY_TIMEOUT_MS = 20000; // карта так и не прислала данные — не висим
    const STAGE_DONE_MS = 3600000;   // «Stage cleared»: стадию не трогаем (снимает Reset/перезапуск)
    const ENTER_ASSESS_MS = 8000;    // SC_StarInfo в это время после входа = оценка уже зачищенной стадии
    const CLEARED_SCENE_MS = 15000;  // сцену засчитанной стадии не воюем (сервер ответит «Stage cleared»)
    const SPEND_TICK_MS = 300;       // ускоренный цикл на время серии «Потратить стамину»
    const SPEND_COMBAT_MS = 400;     // ускоренный шаг цепочки город → карта → вход в серии
    // Сколько ждать прогресса заданий перед тем, как перейти к трате
    // выносливости: задание могло застрять на навигации или на экране боя.
    // Подпись учитывает сцену и позицию, поэтому ходьба таймер сбрасывает,
    // а 5 минут покрывают самый долгий бой с волнами.
    const PRE_QUEST_STALL_MS = 300000;
    const FAST_TICK_DELAY_MS = 0;    // событийный добег: тик сразу после пакета боя
    const LOOP_SLICE_MS = 150;       // период таймера цикла (защита от «двойного тика»)

    // Приводит сохранённые значения к допустимым и переносит их в переменные.
    // Вызывается при старте и после каждого изменения в панели.
    function syncDelayVars() {
        for (const spec of DELAY_SPECS) {
            const raw = num(cfg[spec.key], spec.def);
            cfg[spec.key] = Math.round(Math.min(spec.max, Math.max(spec.min, raw)));
        }
        TICK_MS = cfg.tickMs;
        ACTION_RETRY_MS = cfg.actionRetryMs;
        GO_RETRY_MS = cfg.goRetryMs;
        INSTANT_RETRY_MS = cfg.instantRetryMs;
        INSTANT_FAIL_MS = cfg.instantFailMs;
        COMBAT_RETRY_MS = cfg.combatRetryMs;
        BATTLE_RESEND_MS = cfg.battleResendMs;
        LAYER_RETRY_MS = cfg.layerRetryMs;
        STAGE_SETTLE_MS = cfg.stageSettleMs;
        HURDLE_FAIL_MS = cfg.hurdleFailMs;
        BLIND_RECOVER_MS = cfg.blindRecoverMs;
        STALL_ESCAPE_MS = cfg.stallEscapeMs;
        return cfg;
    }
    syncDelayVars();

    // Ускорение только на время ручной серии: обычный режим остаётся с
    // задержками из панели, а серия идёт быстрее без изменения настроек.
    function tickPeriodMs() {
        return (state.spend.active || state.spendPre.active) ? Math.min(TICK_MS, SPEND_TICK_MS) : TICK_MS;
    }
    function combatPeriodMs() {
        return (state.spend.active || state.spendPre.active) ? Math.min(COMBAT_RETRY_MS, SPEND_COMBAT_MS) : COMBAT_RETRY_MS;
    }

    const state = {
        proc: null,
        mainScene: null,
        battleScene: null,
        lobby: null,
        world: null,
        enterErr: null,       // { code, at, mission } — последний отказ CS_Enter_Hurdle
        enterTry: null,       // { city, mission, clamped, at } — последняя попытка входа
        stageDone: new Map(), // mission -> { at, reason }: сервер ответил «Stage cleared», бой невозможен
        available: [],
        current: [],
        availableCount: 0,
        currentCount: 0,
        hasData: false,
        resourcesReady: false, // первичная прогрузка ресурсов игры завершена (гейт первого действия)
        bootSince: 0,         // когда впервые дошли до гейта ресурсов
        loadSince: 0,         // когда началась текущая подгрузка ресурсов (вход в бой и т.п.)
        sceneSeen: '',        // последняя замеченная сцена (для паузы после перехода)
        sceneAt: 0,           // когда сцена сменилась на sceneSeen
        bsSceneSeen: false,   // первая боевая сцена сессии загружена (гейт авто-скипа)
        bsQuestGate: 0,       // когда авто-квесты отправили BattleStart (ждать сцену)
        charLevel: 0,         // уровень главного героя для подсветки доступных заданий
        pending: new Map(),   // ключ "a:<id>" / "c:<id>" -> { at, stage, fail, tries }
        combat: new Map(),    // id kill-задания -> { at, tries } (боевая навигация)
        goId: 0,
        goAt: 0,
        status: 'ожидание',
        reason: '',
        // Ключи для перевода на экране: state.status/reason остаются русскими
        // для журнала и тестов, а панель берёт statusKey/reasonKey. Сам журнал
        // переводится при отрисовке (translateLog), поэтому хранит русский текст.
        statusKey: 'status.idle',
        statusVars: null,
        reasonKey: '',
        reasonVars: null,
        lastStatusKey: '',
        lastResult: null,     // последний ответ сервера: { id, action, code, at }
        skipSynced: false,    // авто-скип боя уже включён в живом модуле
        skipPersisted: false, // авто-скип уже записан в localStorage Battle Skip
        clearedAt: 0,         // время SC_StarInfo: стадия пройдена, нужен возврат в город
        clearedCooldownUntil: 0, // не повторять «стадия пройдена» сразу после города
        clearedMission: null, // { mission, at } — стадия, засчитанная в этом заходе (сцену не воюем)
        lastWaveAt: 0,        // время последней зачищенной волны в бою (реальный прогресс стадии)
        lastStar: null,       // { city, mission, star, at } — последний SC_StarInfo: какая миссия зачищена
        returnAt: 0,          // время последнего CS_LOBBY_Enter_Town (обычно или аварийно)
        escapeAt: 0,          // время последнего аварийного «Back → Back to City»
        spendExitAt: 0,       // серия стамины прервана: держим выход в город до смены сцены
        spendExitNext: 0,     // время следующей попытки Enter_Town для этого выхода
        battleIdleSince: 0,   // стоим в бою без активного боя: кандидат на выход
        noVitality: null,     // { at, code, total } — сервер отказал в бою из-за нехватки выносливости
        vitLast: null,        // { total, main, buff, max, at } — предыдущее значение выносливости
        fightAt: 0,           // время последнего подтверждённого SC_FightOk (бой реально начался)
        fightGroups: -1,      // сколько групп было в слое в момент SC_FightOk
        pendingBattle: null,  // { mission, at, groups } — BattleStart сразу после входа в стадию
        battleHandle: null,   // живой TBattleHandle: окно итога боя (нужно для Confirm)
        battleResult: null,   // { at, confirmed } — последний серверный результат боя
        defeat: null,         // { handle, at } — проигранный бой уже обработан
        noScene: null,        // { at, mission } — вышли из стадии, не поймав живую боевую сцену
        fightStuck: null,     // { at, mission } — бой завис (группы не менялись), пауза миссии
        // Окно награды (три карточки): какой выбор уже сделан и какая карточка
        // оказалась лучшей в прошлый раз (в серии стадия повторяется).
        reward: {
            win: null,        // живое окно TPassNodalWindow
            status: -1,       // последний увиденный FStatus
            mission: 0,       // FPassNodalId окна
            at: 0,            // когда увидели новое окно (Status_CanGet)
            pickAt: 0,        // когда отправили выбор карточки
            index: -1,        // выбранная карточка (0..2)
            reported: false,  // награда уже записана в журнал
        },
        // Ручная серия «Потратить стамину»: N проходов одной последней
        // доступной стадии. Пока active, авто-квесты не трогают сцену.
        spend: {
            active: false,
            total: 0,          // сколько проходов запрошено
            done: 0,           // сколько стадий уже засчитано сервером
            city: 0,           // город стадии (BlockPoint.Campaign)
            mission: 0,        // зафиксированная миссия на всю серию
            at: 0,             // троттлинг текущего шага цепочки
            enterAt: 0,        // время последнего CS_Enter_Hurdle
            battleAt: 0,       // время последнего CS_BattleStart
            groups: -1,        // групп монстров в слое
            groupsAt: 0,       // когда впервые увидели текущую картину слоя
            entryChecked: false, // проверено обязательное условие «Monsters Left = 3» на входе
            entrySeenAt: 0,    // когда впервые увидели боевую сцену после входа
            fought: false,     // в этом заходе уже был бой (BattleStart ушёл)
            layerFails: 0,     // подряд отказов «следующий слой» (слоёв больше нет)
            layerSince: 0,     // когда слой опустел и ждём дверь/следующий слой
            counted: false,    // проход уже посчитан в этом заходе
            endedAt: 0,        // когда серия/проход завершились (окно боя ещё могут закрыть)
            startedAt: 0,
            worldAt: 0,        // время запроса Enter_WorldMap: цикл уже начат
            errCode: 0,        // последний код отказа входа
            errTries: 0,       // сколько раз подряд он повторился
            resultKey: '',     // i18n-ключ итога для панели
            resultVars: null,
        },
        // Кнопка «Go!» в «Потратить стамину»: сначала выполняем задания,
        // доступные текущему уровню, и только потом запускаем серию.
        spendPre: {
            active: false,
            amount: 0,         // сколько проходов запустить после заданий
            startedAt: 0,
            sig: '',           // подпись состава/прогресса заданий
            sigAt: 0,          // когда подпись менялась в последний раз
        },
        log: [],                   // [{ at, time, text, level, count }] — журнал панели
        logIndex: new Map(),       // ключ "level|text" -> запись (дедупликация)
        stats: {                   // счётчики для панели и диагностики
            accepted: 0, completed: 0, rejected: 0,
            battles: 0, layers: 0, stages: 0, returns: 0, escapes: 0,
        },
    };

    // Единая точка журналирования. Одинаковые строки в пределах
    // LOG_DEDUP_MS не засоряют панель: у существующей строки растёт счётчик
    // «×N», а в консоль повтор уходит только каждый пятый раз.
    function addLog(line, level) {
        const text = String(line == null ? '' : line);
        const lvl = LOG_LEVELS[level] ? level : 'info';
        const now = Date.now();
        const key = lvl + '|' + text;
        let entry = state.logIndex.get(key);
        if (entry && now - entry.at < LOG_DEDUP_MS) {
            entry.count = (entry.count || 1) + 1;
            entry.at = now;
        } else {
            entry = { at: now, time: stamp(), text, level: lvl, count: 1 };
            state.log.push(entry);
            state.logIndex.set(key, entry);
            if (state.log.length > LOG_LIMIT) {
                const removed = state.log.splice(0, state.log.length - LOG_LIMIT);
                for (const old of removed) {
                    const oldKey = old.level + '|' + old.text;
                    if (state.logIndex.get(oldKey) === old) state.logIndex.delete(oldKey);
                }
            }
        }
        try {
            if (entry.count === 1) log(text);
            else if (entry.count % 5 === 0) log(text + ' (×' + entry.count + ')');
        } catch { /* ignore */ }
    }

    // Подробная диагностика. В отличие от addLog эта запись пишется только
    // когда значение изменилось, либо раз в minMs — «пульс» для неизменных
    // полей. Так журнал остаётся мега-подробным, но не тонет в повторах.
    const detailSeen = new Map();
    function detail(key, text, level, minMs) {
        const now = Date.now();
        const prev = detailSeen.get(key);
        const same = !!(prev && prev.text === text);
        const gap = num(minMs, 0);
        if (same && (gap <= 0 || now - prev.at < gap)) return false;
        detailSeen.set(key, { text, at: now });
        addLog(text, level || 'info');
        return true;
    }

    // Текст журнала для копирования/экспорта (без HTML) — на выбранном языке.
    function logText() {
        const lang = currentUiLang();
        return state.log.map((e) => e.time + ' ' + translateLog(e.text, lang) +
            (e.count > 1 ? ' ×' + e.count : '')).join('\n');
    }

    // Сброс журнала: счётчики, дедупликация и сами строки.
    function clearLog() {
        state.log.length = 0;
        state.logIndex.clear();
        detailSeen.clear();
        addLog('журнал очищен');
    }

    function copyLog() {
        const text = logText();
        try {
            if (win.navigator && win.navigator.clipboard && win.navigator.clipboard.writeText) {
                win.navigator.clipboard.writeText(text);
                return true;
            }
        } catch { /* ignore */ }
        try {
            const doc = (panelHost() || {}).doc || document;
            const ta = doc.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            (doc.body || doc.documentElement).appendChild(ta);
            ta.select();
            ta.remove();
            return true;
        } catch { return false; }
    }

    function setStatus(text, reason, meta) {
        state.status = text;
        state.reason = reason || '';
        const m = meta || {};
        state.statusKey = m.statusKey || '';
        state.statusVars = m.statusVars || null;
        state.reasonKey = m.reasonKey || '';
        state.reasonVars = m.reasonVars || null;
        state.lastStatusKey = text + '|' + state.reason;
    }

    function escHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    // Общий ON/OFF всей автоматики. Выключение сбрасывает таймеры боя/пакетов,
    // чтобы после повторного включения модуль не ждал старых пауз.
    // Ручные кнопки панели продолжают работать.
    function applyMaster(on, source) {
        const next = !!on;
        const changed = !!cfg.master !== next;
        // Выключение автоматики останавливает и ручную серию «Потратить
        // стамину»: иначе мастер выглядел бы выключенным, а бои шли бы дальше.
        if (!next && state.spend.active) stopSpend();
        if (!next && state.spendPre.active) stopSpendPre(source || 'автоматика выключена');
        cfg.master = next;
        saveJSON(CFG_KEY, cfg);
        if (!next) {
            state.combat.clear();
            state.pending.clear();
            state.clearedAt = 0;
            state.returnAt = 0;
            state.pendingBattle = null;
            state.fightAt = 0;
        } else {
            state.pending.clear();
        }
        if (changed) {
            addLog('автоматика ' + (next ? 'ВКЛ' : 'ВЫКЛ') + (source ? ' (' + source + ')' : ''),
                next ? 'ok' : 'warn');
        }
        if (!next) {
            setStatus('пауза', 'авто выключено', {
                statusKey: 'status.paused', reasonKey: 'reason.autoOff',
            });
        }
        updatePanel();
        syncMenuCaption();
        notifyHub();
        return next;
    }

    function toggleMaster(source) {
        return applyMaster(!cfg.master, source || 'кнопка');
    }

    // ---------------------------------------------------------------- задержки
    // Без lang — русский вариант: так fmtSeconds остаётся прежним для
    // внутренних расчётов; журнал переводится при отрисовке
    // (translateLog), панель передаёт язык явно.
    function fmtSeconds(ms, lang) {
        const s = num(ms) / 1000;
        const digits = s >= 10 ? Math.round(s * 10) / 10 : Math.round(s * 100) / 100;
        return digits + ' ' + trKey('unit.seconds', null, lang || 'ru');
    }

    // Меняет одну задержку, сохраняет cfg и сразу применяет её к рабочим
    // переменным. Период цикла дополнительно перезапускает таймер.
    function applyDelay(key, ms, source) {
        const spec = DELAY_BY_KEY[key];
        if (!spec) return false;
        const prev = num(cfg[key], spec.def);
        cfg[key] = Math.round(Math.min(spec.max, Math.max(spec.min, num(ms, spec.def))));
        saveJSON(CFG_KEY, cfg);
        syncDelayVars();
        if (key === 'tickMs') restartLoop();
        if (cfg[key] !== prev) {
            addLog('задержка «' + spec.label + '»: ' + fmtSeconds(prev) + ' → ' +
                fmtSeconds(cfg[key]) + (source ? ' (' + source + ')' : ''), 'action');
        }
        updatePanel();
        notifyHub();
        return cfg[key];
    }

    function plain(value) {
        return String(value == null ? '' : value)
            .replace(/<[^>]*>/g, ' ')
            .replace(/&nbsp;/gi, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    // ------------------------------------------------------------------ поиск игры
    let gameKeyCache = null;
    let gameObjCache = null;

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

    // Namespace игры именно в этом окне, без обхода frames. Нужен, чтобы
    // автоматика крутилась только в игровом iframe, а не ещё и в родителе.
    function localGame() {
        const known = ['i', 'game', '__game', 'Game', 'app', '__nwGame', '__NW_GAME__'];
        for (let n = 0; n < known.length; n++) {
            try {
                const value = win[known[n]];
                if (looksLikeGame(value)) return value;
            } catch { /* ignore */ }
        }
        return null;
    }

    function getGame() {
        if (looksLikeGame(gameObjCache)) return gameObjCache;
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
        const deep = getGameDeep();
        if (deep) {
            gameObjCache = deep;
            return deep;
        }
        return null;
    }

    function characterOf(g) {
        try { return (g && g.SLogicsCore && g.SLogicsCore.Character) || null; } catch { return null; }
    }

    // Уровень главного героя. В клиенте это Character.GetMainLevel() →
    // Heros.GetHeroByIndex(0).Level. В тестовых макетах метода/списка может не
    // быть — тогда 0 означает «уровень неизвестен», и уровень заданий не
    // блокирует приём (иначе автоматика встала бы на пустом месте).
    function charLevelOf(g, ch) {
        const c = ch || characterOf(g);
        if (!c) return 0;
        try {
            if (typeof c.GetMainLevel === 'function') {
                const value = num(c.GetMainLevel());
                if (value > 0) return value;
            }
        } catch { /* ignore */ }
        try {
            const hero = c.MainHero;
            const value = num(hero && hero.Level);
            if (value > 0) return value;
        } catch { /* ignore */ }
        try {
            const list = c.Heros;
            const n = listCount(list);
            let fallback = 0;
            for (let i = 0; i < n; i++) {
                const hero = listAt(list, i);
                if (!hero) continue;
                const value = num(hero.Level);
                if (value <= 0) continue;
                if (hero.IsMain || num(hero.FightPosition) === 1) return value;
                if (!fallback) fallback = value;
            }
            if (fallback > 0) return fallback;
        } catch { /* ignore */ }
        return 0;
    }

    // Уровень задания выше уровня персонажа: клиент в этом случае пишет
    // «Cannot receive» и не даёт принять задание (GetTaskLable в play.js).
    function levelBlocked(snap, charLevel) {
        return !!(snap && snap.level > 0 && charLevel > 0 && snap.level > charLevel);
    }

    // Сколько боёв осталось до сдачи kill-задания. Один бой тратит ровно
    // 1 выносливость, поэтому это же число — ожидаемый расход.
    function killRemaining(snap) {
        if (!snap || !(snap.killTime > 0)) return 0;
        return Math.max(0, snap.killTime - snap.killDone);
    }

    // ------------------------------------------------------------------ патчи клиента
    let evalScheduled = false;

    function scheduleEvaluate() {
        if (evalScheduled) return;
        evalScheduled = true;
        const run = () => {
            evalScheduled = false;
            try {
                const g = getGame();
                if (g) evaluateTick(g);
            } catch (err) { log('scheduled evaluate', err); }
        };
        try {
            if (typeof setTimeout === 'function') setTimeout(run, 0);
            else run();
        } catch { evalScheduled = false; }
    }

    function wrapMethod(proto, name, after) {
        if (!proto) return false;
        let orig;
        try { orig = proto[name]; } catch { return false; }
        if (typeof orig !== 'function' || orig.__aqWrapped) return false;
        const wrapped = function () {
            let out;
            try {
                out = orig.apply(this, arguments);
            } finally {
                try { after.apply(this, arguments); } catch (err) { log('patch ' + name, err); }
            }
            return out;
        };
        wrapped.__aqWrapped = true;
        try {
            proto[name] = wrapped;
            return true;
        } catch { return false; }
    }

    function looksLikeQuestProcessor(proc) {
        try {
            return !!(proc && (
                proc.FMainQuestsCanAccept ||
                proc.FMainQuestsAlreadyAccept ||
                typeof proc.PerformPacket_CS_UserTaskReq === 'function'
            ));
        } catch { return false; }
    }

    function onQuestProcessor(proc) {
        if (!looksLikeQuestProcessor(proc)) return;
        patchProcessor(proc);
        if (state.proc !== proc) {
            state.proc = proc;
            addLog('трекер заданий найден', 'ok');
        }
    }

    // Живой экземпляр боевой сцены. Патчим `SC_StarInfo` ещё и на экземпляре:
    // подмена класса загрузчиком (см. installGameCapture) делает прототипную
    // ловушку ненадёжной, а именно по этому пакету понятно, что стадия пройдена.
    // Заодно читаем код ответа сервера на CS_BattleStart (SC_FightOk): по нему
    // видно, почему бой не начался (нет выносливости, монстр уже мёртв и т.п.).
    function readResultCode(packet) {
        try {
            const data = packet && packet.Data;
            if (!data || typeof data.readUnsignedInt !== 'function') return -1;
            const pos = data.position;
            const code = num(data.readUnsignedInt(), -1);
            if (typeof pos === 'number') data.position = pos;
            return code;
        } catch { return -1; }
    }

    // Полезная нагрузка SC_StarInfo (PACKETID_SC_LOBBY_Hurdle_Assessment):
    //   code(u32), city(u32), mission(u32), star(u8)
    // — ровно то, что читает TProcessorBattleScene.PacketPerform_SC_StarInfo.
    // По `mission` видно, какую именно миссию сервер засчитал: это позволяет
    // сверить стадию с текущим заданием, а не действовать вслепую.
    function readStarInfo(packet) {
        try {
            const data = packet && packet.Data;
            if (!data || typeof data.readUnsignedInt !== 'function') return null;
            const pos = data.position;
            const code = num(data.readUnsignedInt(), -1);
            const city = num(data.readUnsignedInt());
            const mission = num(data.readUnsignedInt());
            let star = 0;
            try { star = num(data.readUnsignedByte()); } catch { star = 0; }
            if (typeof pos === 'number') data.position = pos;
            return { code, city, mission, star };
        } catch { return null; }
    }

    // Текст ошибки сервера по коду из клиентской базы ErrorCode: в журнале
    // видно «Not enough Orders» вместо безликого «код 86». Коды приходят в
    // SC_FightOk / SC_StarInfo / SC_MoveToNextLayerRet и раньше терялись.
    const errorTextCache = new Map();
    function errorTextOf(g, code) {
        const id = num(code, 0);
        if (id <= 0) return '';
        if (errorTextCache.has(id)) return errorTextCache.get(id);
        let text = '';
        try {
            const R = g && g.SResourcesCore && g.SResourcesCore.ResourceBin;
            const D = g && g.CONST_DATEBASEVO;
            if (R && D && D.RESOURCEID_ErrorCode != null) {
                const row = R.GetDatebase(D.RESOURCEID_ErrorCode, id);
                if (row && row.Desc != null) text = String(row.Desc);
            }
        } catch { /* ignore */ }
        errorTextCache.set(id, text);
        return text;
    }

    // Выносливость («Vitality», в клиенте CreditMilitaryOrders). Каждый бой
    // стадии стоит 1, восстанавливается 1 за 30 минут (текст клиента). При 0
    // клиент не пускает в стадию («Not enough Power»), а сервер отвечает на
    // CS_BattleStart кодом 86 «Not enough Orders». Раньше модуль этого не
    // замечал: входил в стадию, не мог начать бой и бесконечно повторял цикл.
    function vitalityOf(g) {
        try {
            const ch = g.SLogicsCore.Character;
            const rawMain = ch.CreditMilitaryOrders;
            const rawBuff = ch.CreditMilitaryOrdersBuff;
            // Поля нет вовсе (например, в тестовом макете) — не блокируем бой.
            if (rawMain == null && rawBuff == null) return null;
            const main = num(rawMain);
            const buff = num(rawBuff);
            return { main, buff, total: main + buff, max: num(ch.XingDongLiMaxValue) };
        } catch { return null; }
    }
    function vitalityText(v) {
        if (!v) return '?';
        return v.total + '/' + (v.max || '?') +
            (v.buff > 0 ? ' (запас ' + v.buff + ')' : '');
    }

    // Отдельная строка на каждое уменьшение выносливости. 1 бой = 1 единица:
    // по журналу видно «12 → 11 (−1)», поэтому расход можно сверить с
    // прогрессом kill-задания (0/10 = 10 боёв = 10 единиц).
    function trackVitality(v) {
        if (!v) return;
        const prev = state.vitLast;
        // max > 0 с обеих сторон: иначе это ещё не загруженные данные
        // персонажа (0), а не реальный расход выносливости.
        if (prev && prev.total > v.total && prev.max > 0 && v.max > 0) {
            addLog('[energy] выносливость ' + prev.total + ' → ' + v.total +
                ' (−' + (prev.total - v.total) + '), макс ' + (v.max || '?'), 'info');
        }
        state.vitLast = { total: v.total, main: v.main, buff: v.buff, max: v.max, at: Date.now() };
    }

    // Один и тот же пакет может прийти дважды: через патч прототипа
    // `PacketPerform_SC_*` (если боевая сцена создана после патча) и через
    // диспетчер `PacketPerform`. Оба обработчика видят один объект пакета, так
    // что повторные вызовы в пределах 100 мс схлопываем.
    const noteSeen = new Map();
    function claimNote(key, packet) {
        const now = Date.now();
        const prev = noteSeen.get(key);
        if (prev && prev.packet === packet && now - prev.at < 100) return false;
        noteSeen.set(key, { packet, at: now });
        return true;
    }

    function noteStarInfo(proc, packet) {
        if (!claimNote('star', packet)) return;
        const info = readStarInfo(packet);
        const code = info ? info.code : readResultCode(packet);
        if (code > 0) {
            const g = getGame();
            const text = errorTextOf(g, code);
            detail('star-err:' + code, 'SC_StarInfo с ошибкой: код ' + code +
                (text ? ' «' + text + '»' : '') + ' — стадия не засчитана', 'warn', 5000);
            return;
        }
        const g = getGame();
        const mission = num(info && info.mission);
        const star = num(info && info.star);
        const now = Date.now();
        state.lastStar = {
            city: num(info && info.city), mission, star, at: now,
        };
        // Сверка с текущей стадией: сервер засчитал `mission`, а входили мы в
        // `entered`. Расхождение возможно только у предстадии кампании — тогда
        // это нормально; в остальных случаях пишем предупреждение.
        const entered = num(state.enterTry && state.enterTry.mission);
        const enteredAt = num(state.enterTry && state.enterTry.at);
        // Признак реального боя — зачищенная волна (группы в слое уменьшились)
        // после входа. SC_FightOk сам по себе ничего не доказывает: при входе в
        // уже пройденную стадию сервер тоже подтверждает бой, но тут же
        // присылает SC_StarInfo, не дав сцене ни одной волны.
        const waveSeen = !!(enteredAt > 0 && num(state.lastWaveAt) >= enteredAt);
        // Честная зачистка всегда поднимает звезду миссии. Если сервер вернул
        // ту же звезду, что была до входа, боя не было — стадия уже пройдена.
        const starBefore = num(state.enterTry && state.enterTry.starBefore);
        const starNotRaised = starBefore > 0 ? star <= starBefore : true;
        // Оценка уже пройденной стадии. Сервер присылает SC_StarInfo сразу
        // после входа в миссию, которую проходить больше не нужно; реального
        // боя в этом заходе не было (ни одна волна не зачищена, звезда та же).
        // Именно из-за этого модуль писал «стадия пройдена» без боя, уходил в
        // город и заходил снова — по кругу, пока сервер не отвечал на
        // BattleStart кодом 87 «Stage cleared». Запоминаем миссию и больше её
        // не трогаем до Reset или истечения паузы (STAGE_DONE_MS).
        // В мгновенном режиме бои пропускает Battle Skip, поэтому волн не
        // видно даже у честной зачистки — там оценку не применяем.
        const assessed = !!(mission > 0 && mission === entered && enteredAt > 0 &&
            now - enteredAt < ENTER_ASSESS_MS && !waveSeen && !cfg.instant && star > 0 &&
            starNotRaised);
        if (assessed) {
            if (noteStageDone(mission, 'SC_StarInfo сразу после входа')) {
                addLog('стадия ' + stageLabel(g, mission) + ' уже засчитана сервером ' +
                    '(Stage cleared): бой не начнётся — вернусь к ней позже или после Reset', 'warn');
            }
            state.clearedMission = { mission, at: now };
            // FIsPass после такой оценки «протух»: монстров нет, окно наград
            // показывать нечего. Снимаем флаг, чтобы он не считался зачисткой
            // следующей стадии.
            if (looksLikeBattleScene(proc)) state.battleScene = proc;
            resetPassFlag();
            state.enterErr = null;
            state.enterTry = null;
            state.combat.clear();
            if (g && sceneOf(g) === 'battle') {
                forceReturnToTown(g, 'стадия уже зачищена');
            }
            return;
        }
        if (mission > 0) {
            detail('star-mission:' + mission, 'SC_StarInfo: миссия ' + mission +
                (mission !== entered && entered > 0 ? ' (входили в ' + entered + ')' : '') +
                ' засчитана' + (star ? ', слой/звезда ' + star : ''), 'info', 4000);
        }
        // Повторный Stage cleared, пока персонаж всё ещё в бою: сцена не
        // отпускает (экран результата/платформа). Выходим в город сразу, а не
        // действуем вслепую — иначе стадия крутится по кругу и жжёт выносливость.
        const repeat = !!(state.clearedAt && g && sceneOf(g) === 'battle');
        onStageCleared(proc, info);
        if (repeat && g) {
            detail('star-repeat-' + mission, 'повторный Stage cleared (миссия ' + mission +
                '): выхожу в город', 'warn', 3000);
            forceReturnToTown(g, 'повторный Stage cleared');
        }
    }

    function noteFightOk(packet, source) {
        if (!claimNote('fight', packet)) return;
        const code = readResultCode(packet);
        const g = getGame();
        const v = vitalityOf(g);
        const text = errorTextOf(g, code);
        if (code > 0) {
            if (code === 86) {
                state.noVitality = { at: Date.now(), code, total: v ? v.total : -1 };
                detail('novital-srv', 'бой не начался: сервер ответил кодом 86 «' +
                    (text || 'Not enough Orders') + '» — не хватает выносливости (' +
                    vitalityText(v) + '). Она восстанавливается 1 за 30 минут: ' +
                    'стадию не трогаю, чтобы не крутить вход/выход.', 'err');
            } else if (code === 87) {
                // Код 87 — «Stage cleared»: стадия уже полностью пройдена,
                // сервер бой не начнёт. Запоминаем миссию, чтобы не входить в
                // неё по кругу (quest-цель могла остаться именно на ней).
                // state.enterTry мог уже обнулиться (например, после выхода в
                // город по SC_StarInfo), поэтому берём миссию из боевой сцены
                // и последней оценки: цель — не потерять миссию совсем.
                const mission = num(state.enterTry && state.enterTry.mission) ||
                    num(state.pendingBattle && state.pendingBattle.mission) ||
                    sceneMissionOf(state.battleScene) ||
                    num(state.lastStar && state.lastStar.mission);
                state.pendingBattle = null;
                if (noteStageDone(mission, 'SC_FightOk, код 87')) {
                    addLog('стадия ' + stageLabel(g, mission) + ' уже засчитана ' +
                        '(Stage cleared, код 87): бой не начать — вернусь позже или после Reset', 'warn');
                }
            } else {
                detail('fightok-err:' + code, 'сервер не начал бой (' + source + '): код ' +
                    code + (text ? ' «' + text + '»' : '') + ', выносливость ' + vitalityText(v),
                    'warn', 8000);
            }
        } else {
            if (state.noVitality) state.noVitality = null;
            state.fightAt = Date.now();
            try {
                state.fightGroups = num(state.battleScene &&
                    state.battleScene.FGroupMonsterVect &&
                    state.battleScene.FGroupMonsterVect.length, -1);
            } catch { state.fightGroups = -1; }
            trackVitality(v);
            addLog('[battle] бой подтверждён сервером (' + source + '): ' +
                'выносливость ' + vitalityText(v) +
                (code === 0 ? '' : ', код неизвестен'), 'ok');
        }
    }

    // Сервер прислал итог боя кампании. Клиент не снимает группу монстров сам:
    // после победы он показывает окно с Confirm (`FWinWindow.ClickCallBack =
    // TurnBack`) и ждёт нажатия. Пока окно не закрыто, `TurnBackBattleScene`
    // не делает `FGroupMonsterVect.shift`, поэтому «Monsters Left» не
    // уменьшается и следующая волна не начинается. Запоминаем результат —
    // окно закроет тик автоматики/серии стамины.
    function onBattleEnded(handle) {
        if (!handle) return;
        try { if (!handle.FknowRezult) return; } catch { return; }
        try { if (handle.FIsReplay) return; } catch { /* ignore */ }
        let type = -1;
        try { type = num(handle.FEnterType, -1); } catch { /* ignore */ }
        // ENTER_TYPE_NODAL = 1, ENTER_TYPE_CAMP = 2 — только кампанийные бои.
        if (type !== 1 && type !== 2) return;
        const now = Date.now();
        const prev = state.battleResult;
        // OnEndBattle клиент зовёт несколько раз за бой: тот же бой не сбрасываем.
        if (prev && !prev.confirmed && now - prev.at < 2000) return;
        state.battleHandle = handle;
        state.battleResult = { at: now, confirmed: false };
    }

    // Поражение в кампанийном бою: автоматика и серия стамины сразу
    // останавливаются. Без этого модуль продолжал считать бой идущим, ждал
    // FIGHT_GUARD_MS и повторял BattleStart — серия молотила в проигранную
    // стадию, а панель писала «бой идёт». Окно поражения оставляем игроку:
    // закрывать его автоматически нельзя.
    function stopOnDefeat(handle) {
        if (!handle) return false;
        let win = true, type = -1, replay = true;
        try { win = !!handle.FIsWin; } catch { /* ignore */ }
        if (win) return false;
        try { type = num(handle.FEnterType, -1); } catch { /* ignore */ }
        // ENTER_TYPE_NODAL = 1, ENTER_TYPE_CAMP = 2 — только кампанийные бои.
        if (type !== 1 && type !== 2) return false;
        try { replay = !!handle.FIsReplay; } catch { /* ignore */ }
        if (replay) return false;
        const now = Date.now();
        const prev = state.defeat;
        // Дубликат того же пакета/записи: второй раз не логируем и не трогаем
        // уже выключенную автоматику.
        if (prev && prev.handle === handle && now - num(prev.at) < 5000) return false;
        state.defeat = { handle, at: now };
        if (state.battleResult) state.battleResult.confirmed = true;
        const was = !!cfg.master || !!state.spend.active || !!state.spendPre.active;
        if (!was) return false;
        addLog('[battle] поражение: авто-квесты остановлены', 'warn');
        if (state.spend.active) {
            finishSpend(getGame(), 'spend.defeat', {
                done: state.spend.done, total: state.spend.total,
            });
            // Без «хвоста» серии: после поражения не шлём Enter_Town каждую
            // секунду — один аварийный выход уже сделан в finishSpend.
            state.spend.endedAt = 0;
        }
        applyMaster(false, 'поражение');
        setStatus('пауза', 'поражение', {
            statusKey: 'status.paused', reasonKey: 'reason.defeat',
        });
        updatePanel();
        return true;
    }

    // Закрыть окно итога боя вместо игрока — ровно то, что делает кнопка
    // Confirm: TBattleHandle.TurnBack → TurnBackBattleScene → сдвиг группы
    // монстров. Без этого каждая волна ждала ручного нажатия, а на последней
    // волне окно могло так и висеть поверх сцены с «Monsters Left: 0»,
    // блокируя возврат в город.
    function confirmBattleResult() {
        const r = state.battleResult;
        if (!r || r.confirmed) return;
        // Поражение: окно итога не подтверждаем и не закрываем — решение за
        // игроком, автоматика уже остановлена.
        if (state.defeat && num(state.defeat.at) >= num(r.at)) {
            r.confirmed = true;
            return;
        }
        const now = Date.now();
        const s = state.spend;
        // Автоматика/серия стамины идёт — подтверждаем сами. Короткое окно
        // после завершения серии тоже закрываем: иначе окно последней волны
        // останется висеть при ручном Stop.
        const auto = !!cfg.master || !!s.active || !!state.spendPre.active ||
            (num(s.endedAt) > 0 && now - num(s.endedAt) < 15000);
        if (!auto) { r.confirmed = true; return; }
        const h = state.battleHandle;
        if (!h) { r.confirmed = true; return; }
        let scene = '';
        try { scene = sceneOf(getGame()); } catch { /* ignore */ }
        if (scene !== 'battle') { r.confirmed = true; return; }
        if (now - r.at < 300) return;   // даём клиенту показать окно
        const shown = (w) => !!(w && (w.visible || w.Visible));
        let ready = false;
        try {
            ready = shown(h.FWinWindow) || shown(h.FResultWindow) || shown(h.FLostWindow);
        } catch { ready = false; }
        // Окно ещё не показано (идёт анимация боя) — ждём следующего тика.
        if (!ready) return;
        r.confirmed = true;
        // Монстров в слое уже нет: второй TurnBack сдвигал бы пустой вектор
        // (shift → undefined.SaveRole → ошибка). В этом случае просто прячем
        // окно, а в город ведёт Enter_Town.
        let groups = -1;
        try {
            const battle = state.battleScene;
            if (battle && battle.FGroupMonsterVect != null) {
                groups = num(battle.FGroupMonsterVect.length, -1);
            }
        } catch { /* ignore */ }
        try {
            detail('confirm-battle', 'бой завершён: окно подтверждено автоматически, ' +
                'дальше — следующая волна/выход', 'info', 5000);
            if (groups === 0) {
                for (const w of [h.FWinWindow, h.FResultWindow, h.FLostWindow]) {
                    try { if (w) { w.visible = false; w.Visible = false; } } catch { /* ignore */ }
                }
            } else {
                h.TurnBack();
                // TurnBack сразу сдвигает FGroupMonsterVect, поэтому следующую
                // волну можно начать немедленно, не дожидаясь тика.
                requestFastTick();
            }
        } catch (err) { log('confirm battle', err); }
    }

    // ------------------------------------------------------- награда за стадию
    // После зачистки клиент открывает TPassNodalWindow — три карточки награды;
    // игрок выбирает одну и затем кликает «в город». Автоматика делает оба
    // действия сама, иначе серия стамины уходила бы в следующую стадию, не
    // забрав награду, а окно оставалось бы висеть поверх сцены.
    //
    // Содержимое карточек больше не запрашиваем: выбор случайный, без
    // запроса просмотра (QueryChest). Сервер раскрывает все три карточки
    // только в ответе на сам выбор (ReceiveChestRet) — по нему пишем в
    // журнал, что было в карточках, но на выбор это уже не влияет.
    const REWARD_CAN_GET = 1;         // TPassNodalWindow.Status_CanGet
    const REWARD_CAN_RETURN = 2;      // TPassNodalWindow.Status_CanReturn
    const REWARD_SETTLE_MS = 250;     // окно дорисовывается после SC_StarInfo
    const REWARD_BUSY_MS = 6000;      // дольше не придерживаем выход из стадии

    function rewardValuesOf(win, index) {
        try {
            const r = win && win.FRewards && win.FRewards[index];
            if (!r) return null;
            let items = 0;
            const ids = r.ItemIDs || [];
            for (let i = 0; i < ids.length; i++) items += num(ids[i] && ids[i].Count);
            return { exp: num(r.Exp), money: num(r.Money), items };
        } catch { return null; }
    }

    // Случайная карточка: содержимое не смотрим и у сервера не спрашиваем.
    function randomRewardIndex() {
        return Math.floor(Math.random() * 3);
    }

    function rewardWindowOf() {
        for (const proc of [state.battleScene, state.world]) {
            try {
                const w = proc && proc.FPassNodalWindow;
                if (w && num(w.FStatus, -1) >= 0) return w;
            } catch { /* ignore */ }
        }
        return null;
    }

    // Выбор карточки — ровно то, что делает клик по «mc_box_N»: тот же пакет
    // CS_LOBBY_Hurdle_ReceiveChest с индексом. Клиент сразу переводит окно в
    // CanReturn, поэтому повторно выбор не отправится.
    function pickRewardCard(win, index, why) {
        const idx = Math.max(0, Math.min(2, Math.round(num(index, 0))));
        try {
            win.OnGetReward({ currentTarget: { name: 'mc_box_' + idx } });
            detail('reward-pick:' + num(win.FPassNodalId),
                '[reward] карточка ' + (idx + 1) + ' из 3: ' + why, 'action', 1500);
            return idx;
        } catch (err) { log('pick reward', err); return -1; }
    }

    function hideRewardWindow(win) {
        try { win.visible = false; } catch { /* ignore */ }
        try { win.Visible = false; } catch { /* ignore */ }
    }

    // Ответ на выбор содержит все три карточки: пишем в журнал, что было
    // в карточках. Выбор уже сделан случайно, на него это не влияет.
    function reportReward(win, index) {
        const parts = [];
        for (let i = 0; i < 3; i++) {
            const v = rewardValuesOf(win, i);
            if (!v) continue;
            parts.push((i + 1) + ': опыт ' + v.exp + ', серебро ' + v.money +
                (v.items ? ', предметы ' + v.items : '') + (i === index ? ' ←взята' : ''));
        }
        if (!parts.length) return;
        addLog('[reward] карточки: ' + parts.join(' · '), 'ok');
    }

    // Выход из стадии придерживается только до выбора карточки: Enter_Town
    // раньше ReceiveChest сервер обработал бы как «стадия уже оставлена».
    // Как только выбор отправлен, ждать нечего — уходим сразу, пауз нет.
    function rewardBusy(now) {
        const r = state.reward;
        const w = r.win;
        if (!w) return false;
        if (num(r.pickAt) > 0) return false;
        if (num(w.FStatus, -1) !== REWARD_CAN_GET) return false;
        const at = num(r.at);
        return !(at > 0 && now - at > REWARD_BUSY_MS);
    }

    function autoPickReward(g) {
        const now = Date.now();
        const s = state.spend;
        const r = state.reward;
        const auto = !!cfg.master || !!s.active || !!state.spendPre.active ||
            (num(s.endedAt) > 0 && now - num(s.endedAt) < 15000);
        if (!auto) { r.win = null; r.status = -1; return false; }
        const w = rewardWindowOf();
        if (!w) { r.win = null; r.status = -1; return false; }
        if (r.win !== w) {
            r.win = w; r.status = -1; r.at = 0;
            r.pickAt = 0; r.mission = 0; r.index = -1; r.reported = false;
        }
        const status = num(w.FStatus, -1);
        const mission = num(w.FPassNodalId);
        if (status === REWARD_CAN_GET) {
            // Повторный проход той же миссии тоже сбрасывает окно в CanGet.
            if (r.status !== REWARD_CAN_GET || mission !== r.mission) {
                r.status = REWARD_CAN_GET;
                r.mission = mission;
                r.at = now;
                r.pickAt = 0;
                r.index = -1;
                r.reported = false;
            }
            if (r.pickAt) return true;
            if (now - r.at < REWARD_SETTLE_MS) return true;
            // Содержимое не запрашиваем и не сравниваем: берём случайную
            // карточку сразу, как окно дорисовалось.
            const idx = pickRewardCard(w, randomRewardIndex(), 'случайный выбор');
            if (idx >= 0) { r.pickAt = now; r.index = idx; }
            return true;
        }
        if (status === REWARD_CAN_RETURN) {
            r.status = REWARD_CAN_RETURN;
            if (!r.pickAt) return false;   // карточку выбрал сам игрок — не мешаем
            if (!r.reported) {
                r.reported = true;
                reportReward(w, r.index);
            }
            // Прячем сразу и каждый тик: клиент может показать окно ещё раз
            // через ShowPassWindow после подтверждения последней волны.
            if (w.visible !== false) hideRewardWindow(w);
            return true;
        }
        r.status = status;
        return false;
    }

    // Ответ на просьбу открыть следующий слой. Код 301 «Warning, illegal
    // operation!» приходит, если слой не зачищен (или сервер не ждёт запрос):
    // раньше это молча повторялось каждые пару секунд.
    function noteMoveNextLayer(packet, source) {
        if (!claimNote('layer', packet)) return;
        const code = readResultCode(packet);
        const s = state.spend;
        if (code !== 0) {
            const text = errorTextOf(getGame(), code);
            detail('layer-err:' + code, 'следующий слой не открылся (' + source + '): код ' +
                code + (text ? ' «' + text + '»' : ''), 'warn', 8000);
            // Серия стамины: отказ на пустом слое значит «слоёв больше нет»
            // (повторный заход в зачищенную стадию). Второй отказ подряд —
            // стадия считается пройденной (см. finishSpendPass).
            if (s.active && s.mission > 0) {
                s.layerFails = num(s.layerFails) + 1;
                if (s.layerFails === 2) {
                    detail('spend-layer-stop', '[spend] сервер не открывает следующий слой: ' +
                        'стадия окончена, выхожу в город', 'warn', 8000);
                }
            }
        } else if (s.active) {
            s.layerFails = 0;
        }
    }

    // Человекочитаемые имена сетевых пакетов из CONST_NETWORK: в журнале
    // видно, что именно приходит в боевую сцену, а не безликие числа.
    const packetNames = new Map();
    let packetNamesGame = null;
    function packetLabel(g, id) {
        try {
            if (packetNamesGame !== g) {
                packetNames.clear();
                packetNamesGame = g;
                const C = (g && g.CONST_NETWORK) || {};
                for (const key of Object.keys(C)) {
                    if (key.indexOf('PACKETID_') !== 0) continue;
                    const value = num(C[key], NaN);
                    if (Number.isFinite(value) && !packetNames.has(value)) packetNames.set(value, key);
                }
            }
        } catch { /* ignore */ }
        return packetNames.get(id) || ('id ' + id);
    }

    // Все пакеты, которые доходят до боевой сцены (SC_FightOk, SC_StarInfo,
    // SC_MoveToNextLayerRet и т.д.). Именно диспетчер `PacketPerform` реально
    // вызывается клиентом: `FPacketRoutines` хранит методы, привязанные к
    // объекту в конструкторе, поэтому патчи `PacketPerform_SC_*` не срабатывают.
    function noteBattlePacket(proc, packet) {
        let id = -1;
        try { id = num(packet && packet.Identifier, -1); } catch { id = -1; }
        if (id < 0) return;
        const g = getGame();
        const C = (g && g.CONST_NETWORK) || {};
        const isId = (name) => C[name] != null && id === num(C[name], -2);
        try {
            if (isId('PACKETID_SC_LOBBY_Hurdle_FightOk')) noteFightOk(packet, 'диспетчер');
            else if (isId('PACKETID_SC_LOBBY_Hurdle_Assessment')) noteStarInfo(proc, packet);
            else if (isId('PACKETID_SC_LOBBY_Hurdle_MoveToNextLayerRet')) noteMoveNextLayer(packet, 'диспетчер');
        } catch (err) { log('packet note', err); }
        detail('pkt:' + id, 'пакет боя ' + id + ' (' + packetLabel(g, id) + ')', 'info', 5000);
        // Новая волна/сцена меняется сразу после пакета — не ждём тик.
        if (cfg.master || state.spend.active || state.spendPre.active) requestFastTick();
    }

    // Общий вход диспетчера пакетов процессора. Патч ставится на
    // `TProcessorGame.prototype.PacketPerform` ДО штатного обработчика:
    // через него клиент раздаёт пакеты по `FPacketRoutines`. Так `SC_StarInfo`
    // виден, даже если живой экземпляр боевой сцены не поймали, а ответ на
    // `CS_Enter_Hurdle` читается до того, как клиент сдвинет поток данных.
    function onAnyPacket(proc, packet) {
        try {
            if (!proc || !packet) return;
            const g = getGame();
            const C = (g && g.CONST_NETWORK) || {};
            const id = num(packet.Identifier, -1);
            if (looksLikeBattleScene(proc)) {
                state.battleScene = proc;
                noteBattlePacket(proc, packet);
                return;
            }
            if (id >= 0 && C.PACKETID_SC_Enter_Hurdle != null &&
                id === num(C.PACKETID_SC_Enter_Hurdle)) {
                noteEnterHurdle(packet, 'диспетчер');
            } else if (id >= 0 && C.PACKETID_SC_LOBBY_WorldMap_ResetFB != null &&
                id === num(C.PACKETID_SC_LOBBY_WorldMap_ResetFB)) {
                // Игрок сбросил кампанию (кнопка Reset) — стадии снова боевые.
                clearStageDone('Reset');
                // Сцену прошлой засчитанной стадии после Reset тоже не воюем.
                state.clearedMission = null;
            }
        } catch (err) { log('packet hub', err); }
    }

    // Ответ на вход в стадию: код != 0 — сервер отказал (например,
    // «Prerequisite stage not cleared»). Запоминаем его, чтобы не спамить
    // Enter_Hurdle и не множить текст ошибки на экране.
    function noteEnterHurdle(packet, source) {
        if (!claimNote('hurdle', packet)) return;
        const code = readResultCode(packet);
        const tryNow = state.enterTry || {};
        if (code > 0) {
            const text = errorTextOf(getGame(), code);
            state.enterErr = { code, at: Date.now(), mission: num(tryNow.mission) };
            addLog('стадия недоступна (' + source + '): код ' + code +
                (text ? ' «' + text + '»' : '') + ', пауза', 'warn');
        } else {
            state.enterErr = null;
        }
        // Сцена после ответа на вход обычно появляется сразу — просим тик.
        if (cfg.master || state.spend.active || state.spendPre.active) requestFastTick();
    }

    function onBattleScene(proc) {
        if (!looksLikeBattleScene(proc)) return;
        state.battleScene = proc;
        try {
            if (!proc.__aqStarPatched && typeof proc.PacketPerform_SC_StarInfo === 'function') {
                const orig = proc.PacketPerform_SC_StarInfo;
                proc.PacketPerform_SC_StarInfo = function (packet) {
                    let out;
                    try { out = orig.apply(this, arguments); }
                    finally { try { noteStarInfo(this, packet); } catch (err) { log('star', err); } }
                    return out;
                };
                proc.__aqStarPatched = true;
            }
            if (!proc.__aqFightPatched && typeof proc.PacketPerform_SC_FightOk === 'function') {
                const orig = proc.PacketPerform_SC_FightOk;
                proc.PacketPerform_SC_FightOk = function (packet) {
                    let out;
                    try { out = orig.apply(this, arguments); }
                    finally { try { noteFightOk(packet, 'экземпляр'); } catch (err) { log('fightok', err); } }
                    return out;
                };
                proc.__aqFightPatched = true;
            }
            if (!proc.__aqLayerPatched && typeof proc.PacketPerform_SC_MoveToNextLayerRet === 'function') {
                const orig = proc.PacketPerform_SC_MoveToNextLayerRet;
                proc.PacketPerform_SC_MoveToNextLayerRet = function (packet) {
                    let out;
                    try { out = orig.apply(this, arguments); }
                    finally { try { noteMoveNextLayer(packet, 'экземпляр'); } catch (err) { log('layer', err); } }
                    return out;
                };
                proc.__aqLayerPatched = true;
            }
            if (!proc.__aqPacketPatched && typeof proc.PacketPerform === 'function') {
                const orig = proc.PacketPerform;
                proc.PacketPerform = function (packet) {
                    try { noteBattlePacket(this, packet); } catch (err) { log('packet scene', err); }
                    return orig.apply(this, arguments);
                };
                proc.__aqPacketPatched = true;
            }
        } catch (err) { log('battle instance', err); }
    }

    // Единая точка входа для пойманных экземпляров: лобби тянет за собой все
    // процессоры (они создаются в его конструкторе), а те — свои.
    function onProcInstance(kind, proc) {
        if (!proc) return;
        try {
            if (kind === 'lobby') {
                state.lobby = proc;
                patchLobby(proc);
                onProcInstance('quest', proc.FProcessorQuest);
                onProcInstance('battle', proc.FProcessorBattleScene);
                onProcInstance('world', proc.FProcessorWorldMap);
                if (proc.FProcessorMainScene) state.mainScene = proc.FProcessorMainScene;
                return;
            }
            if (kind === 'quest') { onQuestProcessor(proc); return; }
            if (kind === 'battle') { onBattleScene(proc); return; }
            if (kind === 'world') { state.world = proc; return; }
        } catch (err) { log('proc ' + kind, err); }
    }

    // Ответ на вход в стадию. Код != 0 — сервер отказал (например,
    // «Prerequisite stage not cleared»); запоминаем его, чтобы не спамить
    // Enter_Hurdle и не множить текст ошибки на экране. Поток не сдвигаем:
    // сохраняем/восстанавливаем позицию чтения, штатный обработчик читает сам.
    function patchLobby(proc) {
        if (!proc || proc.__aqLobbyPatched) return;
        const orig = proc.PacketPerform_SC_Enter_Hurdle;
        if (typeof orig !== 'function') return;
        proc.PacketPerform_SC_Enter_Hurdle = function (packet) {
            try { noteEnterHurdle(packet, 'лобби'); } catch (err) { log('enter hurdle', err); }
            return orig.apply(this, arguments);
        };
        proc.__aqLobbyPatched = true;
    }

    // Ответ сервера на запрос задания приходит в `FTaskAction` и разбирается
    // `PerformPacket_SC_QuestActionRet` → `HandleQuestAction`. Перехватываем
    // вызов на живом экземпляре: так видно `ResultCode` (0 — успех) и можно
    // не повторять заведомо отклонённый пакет.
    function patchProcessor(proc) {
        try {
            if (!proc || proc.__aqInstPatched) return;
            if (typeof proc.HandleQuestAction !== 'function') return;
            const orig = proc.HandleQuestAction;
            proc.HandleQuestAction = function (action) {
                let out;
                try {
                    out = orig.apply(this, arguments);
                } finally {
                    try { noteQuestResult(action); } catch (err) { log('result', err); }
                }
                return out;
            };
            proc.__aqInstPatched = true;
        } catch (err) { log('patch processor', err); }
    }

    function noteQuestResult(action) {
        if (!action) return;
        const id = num(action.QuestID);
        const code = num(action.ResultCode, 0);
        const act = num(action.ActionID, -1);
        state.lastResult = { id, action: act, code, at: Date.now() };
        if (!id) return;
        if (code === 0) {
            if (act === ACTION_COMPLETE) {
                state.stats.completed++;
                addLog('сервер: #' + id + ' сдано', 'ok');
            } else {
                state.stats.accepted++;
                addLog('сервер: #' + id + ' принято', 'ok');
            }
            return;
        }
        state.stats.rejected++;
        addLog('сервер отказал: #' + id + ' (код ' + code + ')', 'err');
        // Отказ на «мгновенную» попытку: выдерживаем длинную паузу, чтобы не спамить.
        for (const prefix of ['a:', 'c:']) {
            const rec = state.pending.get(prefix + id);
            if (rec) {
                rec.fail = code;
                rec.at = Date.now();
            }
        }
    }

    function looksLikeBattleScene(proc) {
        try {
            return !!(proc && (proc.FGroupMonsterVect || proc.FSceneModel || proc.FPassDoor));
        } catch { return false; }
    }

    // Сервер считает миссию уже пройденной: вход в неё не начнёт бой (приходит
    // SC_StarInfo сразу после входа) или CS_BattleStart отклонён кодом 87
    // «Stage cleared». Запоминаем миссию и не входим в неё по кругу: без ручного
    // Reset (CS_LOBBY_WorldMap_ResetFB) бой там не начнётся, а старая kill-цель
    // задания так и будет тянуть модуль в эту стадию каждый тик.
    function noteStageDone(mission, reason) {
        const id = num(mission);
        if (!(id > 0)) return false;
        const now = Date.now();
        const prev = state.stageDone.get(id);
        if (prev && now - num(prev.at) < STAGE_DONE_MS) return false;
        state.stageDone.set(id, { at: now, reason: reason || '' });
        return true;
    }

    function stageDoneRecord(mission) {
        const id = num(mission);
        if (!(id > 0)) return null;
        const rec = state.stageDone.get(id);
        if (!rec) return null;
        if (Date.now() - num(rec.at) >= STAGE_DONE_MS) {
            state.stageDone.delete(id);
            return null;
        }
        return rec;
    }

    // Стадия, в которую модуль собирается войти по заданию. Цель подрезается
    // до CurMissionID так же, как в stageTargetOf: именно эта миссия и будет
    // открыта, поэтому проверяем её, а не campId задания.
    // Пропускаем стадию только тогда, когда сервер УЖЕ ответил по ней отказом
    // («Stage cleared» код 87 или мгновенный SC_StarInfo без волны). Оценку по
    // звёздам не делаем: полностью пройденную стадию часто можно перепройти
    // ради kill-заданий, а догадка «5 звёзд = недоступно» ошибочно резала всю
    // цепочку текущих заданий. Пусть решает реальная попытка входа.
    function stageDoneOf(g, snap) {
        const target = stageTargetOf(g, snap);
        if (!target || !(target.mission > 0)) return null;
        return stageDoneRecord(target.mission);
    }

    // Ручной Reset города (SC_ResetFB) снова делает стадии боевыми — снимаем
    // все отметки, чтобы задания можно было добить сразу, не перезагружая игру.
    function clearStageDone(source) {
        if (!state.stageDone.size) return false;
        state.stageDone.clear();
        addLog('сброс стадии' + (source ? ' (' + source + ')' : '') +
            ': отметки «Stage cleared» сняты', 'info');
        return true;
    }

    // SC_StarInfo приходит в боевой сцене только после полной зачистки миссии:
    // именно в этот момент `TProcessorBattleScene` вызывает FOnCheckTask.
    // Запоминаем событие, чтобы следующий тик вернул персонажа в город.
    // Повторные сигналы (StarInfo + FIsPass + прогресс) не должны плодить
    // одинаковые строки и накручивать счётчик стадий.
    function markStageCleared(reason, mission) {
        const now = Date.now();
        if (state.clearedAt) return false;
        if (now < state.clearedCooldownUntil) return false;
        // Миссию запоминаем ДО обнуления enterTry: боевая сцена может остаться
        // живой после выхода в город, и тогда модуль по ошибке отправит в неё
        // BattleStart. Сервер ответит 87 «Stage cleared» — именно этот цикл
        // забивал журнал.
        const id = num(mission) || num(state.enterTry && state.enterTry.mission) ||
            sceneMissionOf(state.battleScene);
        if (id > 0) state.clearedMission = { mission: id, at: now };
        state.clearedAt = now;
        state.clearedCooldownUntil = now + STALL_ESCAPE_MS;
        state.enterErr = null;
        state.enterTry = null;
        state.battleIdleSince = 0;
        state.combat.clear();
        state.stats.stages++;
        addLog('стадия пройдена' + (reason ? ' (' + reason + ')' : '') +
            (state.stats.stages > 1 ? ' (всего ' + state.stats.stages + ')' : ''), 'ok');
        return true;
    }

    function onStageCleared(proc, info) {
        // Ручная «трата стамины» и фаза «сначала задания» работают и при
        // выключенной автоматике: им тоже нужно отмечать зачистку, иначе
        // серия/квест не посчитают проход.
        const spending = !!state.spend.active || !!state.spendPre.active;
        if (!spending && (!cfg.master || !cfg.returnHome)) return;
        // SC_StarInfo — сам факт зачистки стадии, независимо от того, поймали
        // ли мы живой экземпляр сцены: раньше проверка `looksLikeBattleScene`
        // отбрасывала событие, и модуль «не видел» Stage cleared.
        if (looksLikeBattleScene(proc)) state.battleScene = proc;
        const mission = num(info && info.mission);
        markStageCleared(mission > 0 ? 'SC_StarInfo, миссия ' + mission : 'SC_StarInfo', mission);
    }

    // Снимаем «протухший» признак пройденной стадии. Клиент поднимает FIsPass
    // в SC_StarInfo и гасит его только в ShowPassWindow; так как мы уходим в
    // город пакетом, окно наград не показывается и флаг остаётся включённым.
    // Без сброса следующая стадия считалась бы зачищенной до боя.
    function resetPassFlag() {
        try {
            const battle = state.battleScene;
            if (!battle) return;
            if (battle.FIsPass) battle.FIsPass = false;
            if (battle.FPassNodalWindow) battle.FPassNodalWindow.visible = false;
        } catch { /* ignore */ }
    }

    // Мгновенный режим не должен показывать бои: если рядом есть наш модуль
    // Battle Skip, включаем ему авто-скип (и сохраняем в его localStorage).
    // Модули стартуют в произвольном порядке, поэтому, пока живого объекта нет,
    // продолжаем проверять каждый тик, а в localStorage пишем только один раз.
    function syncBattleSkip() {
        if (!cfg.instant || state.skipSynced) return;
        try {
            const bs = win.BattleSkip;
            if (bs && bs.cfg) {
                if (!bs.cfg.autoSkip) {
                    bs.cfg.autoSkip = true;
                    try { win.localStorage.setItem('bs_cfg_v1', JSON.stringify(bs.cfg)); } catch { /* ignore */ }
                    addLog('авто-скип боя включён', 'ok');
                }
                state.skipSynced = true;
                return;
            }
            if (state.skipPersisted) return;
            const raw = win.localStorage && win.localStorage.getItem('bs_cfg_v1');
            const obj = raw ? JSON.parse(raw) : {};
            if (!obj.autoSkip) {
                obj.autoSkip = true;
                win.localStorage.setItem('bs_cfg_v1', JSON.stringify(obj));
            }
            state.skipPersisted = true;
        } catch { /* ignore */ }
    }

    function ensurePatched(g) {
        if (!g) return false;
        let changed = false;

        // Живой экземпляр TProcessorQuest: Mount вызывается при открытии лобби,
        // LogicsPerform — каждый кадр, поэтому патч быстро его поймает.
        try {
            const Q = g.TProcessorQuest;
            const p = Q && Q.prototype;
            if (p && !p.__aqQuestPatched) {
                wrapMethod(p, 'Mount', function () { onQuestProcessor(this); scheduleEvaluate(); });
                wrapMethod(p, 'LogicsPerform', function () { if (looksLikeQuestProcessor(this)) onQuestProcessor(this); });
                wrapMethod(p, 'ResourcesPerform_UIDispatch', function () { if (looksLikeQuestProcessor(this)) onQuestProcessor(this); });
                wrapMethod(p, 'HandleQuestAction', function () { onQuestProcessor(this); scheduleEvaluate(); });
                p.__aqQuestPatched = true;
                changed = true;
            }
        } catch (err) { log('patch quest', err); }

        // Главная сцена нужна как запасной путь для «Go!», если процессор ещё
        // не поймали: у неё есть AutoSearchWay(quest).
        try {
            const M = g.TProcessorMainScene;
            const p = M && M.prototype;
            if (p && !p.__aqScenePatched) {
                wrapMethod(p, 'Mount', function () { state.mainScene = this; });
                wrapMethod(p, 'LogicsPerform', function () { state.mainScene = this; });
                p.__aqScenePatched = true;
                changed = true;
            }
        } catch (err) { log('patch scene', err); }

        // Диспетчер всех пакетов процессора: `PacketProcess` → `PacketPerform`,
        // который берёт обработчик из `FPacketRoutines`. Прототипные патчи
        // `PacketPerform_SC_*` не срабатывают (в реестре лежит привязанный
        // метод экземпляра), поэтому слушаем общий вход базового класса.
        // Обёртка вызывается ДО штатного обработчика: так ответ на
        // `CS_Enter_Hurdle` читается, пока клиент не сдвинул поток данных.
        // `PacketPerform` определён только в `TProcessorGame`, а боевая сцена
        // наследует его через `TProcessorLobbyPlate → TProcessorLobbyModule`,
        // поэтому патча базового класса достаточно: пакет `SC_StarInfo`,
        // пришедший в сцену, тоже проходит через него (`this` — экземпляр
        // сцены). Отдельный патч `TProcessorBattleScene` не нужен и дал бы
        // двойной вызов `onAnyPacket` (схлопывается только по `claimNote`).
        try {
            for (const name of ['TProcessorGame', 'TProcessorBattleScene']) {
                const C = g[name];
                const p = C && C.prototype;
                if (!p || p.__aqHubPatched) continue;
                const orig = p.PacketPerform;
                if (typeof orig !== 'function') continue;
                const wrapped = function (packet) {
                    try { onAnyPacket(this, packet); } catch (err) { log('packet hub', err); }
                    return orig.apply(this, arguments);
                };
                wrapped.__aqWrapped = true;
                p.PacketPerform = wrapped;
                p.__aqHubPatched = true;
                changed = true;
                break;
            }
        } catch (err) { log('patch hub', err); }

        // Живой экземпляр боевой сцены: по нему видно, остались ли монстры в
        // слое (FGroupMonsterVect) и открылась ли дверь (FPassDoor). Пакет
        // SC_StarInfo помечает стадию пройденной — после него возвращаемся в город.
        try {
            const B = g.TProcessorBattleScene;
            const p = B && B.prototype;
            if (p && !p.__aqBattlePatched) {
                wrapMethod(p, 'Mount', function () {
                    if (looksLikeBattleScene(this)) state.battleScene = this;
                });
                wrapMethod(p, 'LogicsPerform', function () {
                    if (looksLikeBattleScene(this)) state.battleScene = this;
                });
                wrapMethod(p, 'PacketPerform_SC_StarInfo', function (packet) {
                    noteStarInfo(this, packet);
                });
                wrapMethod(p, 'PacketPerform_SC_FightOk', function (packet) {
                    noteFightOk(packet, 'прототип');
                });
                wrapMethod(p, 'PacketPerform_SC_MoveToNextLayerRet', function (packet) {
                    noteMoveNextLayer(packet, 'прототип');
                });
                p.__aqBattlePatched = true;
                changed = true;
            }
        } catch (err) { log('patch battle', err); }

        // Живой TBattleHandle (процессор анимации боя): по нему видно окно
        // итога боя. В кампании клиент ждёт Confirm и только потом снимает
        // убитую группу монстров — закрываем окно сами в автоматике/серии
        // стамины, иначе «Monsters Left» стоит на месте.
        try {
            const H = g.TBattleHandle;
            const p = H && H.prototype;
            if (p && !p.__aqHandlePatched) {
                wrapMethod(p, 'OnEndBattle', function () { onBattleEnded(this); });
                // Результат боя: поражение останавливает автоматику сразу, а не
                // после FIGHT_GUARD_MS и повторного BattleStart.
                wrapMethod(p, 'PacketPerform_SC_SingleBattleResult', function () {
                    stopOnDefeat(this);
                });
                p.__aqHandlePatched = true;
                changed = true;
            }
        } catch (err) { log('patch battle handle', err); }

        if (changed) addLog('патчи клиента наложены', 'ok');
        return changed;
    }

    // ------------------------------------------------------------------ задания
    function listCount(list) {
        if (!list) return 0;
        try {
            const c = list.Count;
            if (typeof c === 'number') return c;
        } catch { /* ignore */ }
        try {
            if (typeof list.length === 'number') return list.length;
        } catch { /* ignore */ }
        return 0;
    }

    function listAt(list, index) {
        if (!list) return null;
        const getters = ['GetQuestByIndex', 'GetInventoryByIndex', 'GetAttributeByIndex',
            'GetEntityByIndex', 'GetHeroByIndex'];
        for (const name of getters) {
            try {
                if (typeof list[name] === 'function') return list[name](index);
            } catch { /* ignore */ }
        }
        try { return list[index]; } catch { return null; }
    }

    function questId(q) {
        if (!q) return 0;
        try {
            const v = q.Identifier;
            if (v != null) return num(v);
        } catch { /* ignore */ }
        try { return num(q.CurQuestId); } catch { return 0; }
    }

    const QUEST_TYPE_NAMES = ['', '[Main]', '[Side]', '[Challenge]'];

    // Имя задания как в клиенте: GetTaskNameString() = FQuestTypeName[Category] + Name.
    function questLabel(s) {
        const q = s && s.q;
        const name = plain(q && q.Name);
        const id = s ? s.id : 0;
        const prefix = QUEST_TYPE_NAMES[num(s && s.category, 0)] || '';
        const full = prefix && name ? prefix + ' ' + name : name;
        return full ? full + ' (#' + id + ')' : '#' + id;
    }

    function questTarget(q) {
        const raw = q && (q.Guiding || q.Description || q.GuideEnd || q.GuideBefor);
        const text = plain(String(raw == null ? '' : raw).split('#').join(' '))
            .replace(/\s+/g, ' ').trim();
        return text.length > 120 ? text.slice(0, 117) + '...' : text;
    }

    function snapshot(q) {
        if (!q) return null;
        const id = questId(q);
        if (!id) return null;
        let stateValue = STATE_ACCEPT;
        let eventType = 0;
        let level = 0;
        let killTime = 0;
        let killDone = 0;
        let canInstant = false;
        let cityId = 0;
        let campId = 0;
        let hasKill = false;
        try { hasKill = ('KillTime' in q) || ('CurrentfKillTime' in q); } catch { /* ignore */ }
        try { stateValue = num(q.TaskState, STATE_ACCEPT); } catch { /* ignore */ }
        try { eventType = num(q.EventType); } catch { /* ignore */ }
        try { level = num(q.RequirementLevelMin); } catch { /* ignore */ }
        try { killTime = num(q.KillTime); } catch { /* ignore */ }
        try { killDone = num(q.CurrentfKillTime); } catch { /* ignore */ }
        try { canInstant = !!q.CanInstant; } catch { /* ignore */ }
        try { cityId = num(q.CityID); } catch { /* ignore */ }
        try { campId = num(q.CampId); } catch { /* ignore */ }
        let category = 0;
        try { category = num(q.Category); } catch { /* ignore */ }
        return {
            q, id, name: plain(q.Name), category, state: stateValue, eventType, level,
            target: questTarget(q), killTime, killDone, hasKill, canInstant, cityId, campId,
        };
    }

    // Что делать с текущим заданием прямо сейчас.
    //   complete — можно/нужно сдавать пакетом ACTION_COMPLETE;
    //   fight    — kill-задание ещё не добито: сначала бой, сдача запрещена;
    //   navigate — пакетом не сдать, ведём персонажа клиентским «Go!»;
    //   skip     — не наше состояние.
    function decideQuest(snap) {
        if (!snap) return 'skip';
        if (snap.state === STATE_TASKBACK) return 'complete';
        if (snap.state !== STATE_TASKING) return 'skip';
        if (snap.eventType === QUEST_EVENT_KILL_MONSTER) {
            // Ровно как CheckAndDoCompleteObject в клиенте: сдавать можно только
            // когда прогресс добит (CurrentfKillTime >= KillTime). Если полей
            // прогресса в объекте нет — не сдаём вслепую, а отправляем в бой.
            if (!snap.hasKill) return 'fight';
            if (snap.killTime > 0 && snap.killDone < snap.killTime) return 'fight';
            return 'complete';
        }
        if (snap.eventType === QUEST_EVENT_JUST_RUN) return 'complete';
        return snap.canInstant ? 'complete' : 'navigate';
    }

    function questProgress(snap) {
        // KillTime — сколько раз задание нужно выполнить, CurrentfKillTime — сделано.
        if (!snap || !(snap.killTime > 0)) return '';
        return snap.killDone + '/' + snap.killTime;
    }

    // Открытая миссия кампании — по ней клиент подрезает цель «Go!».
    function curMissionId(g) {
        try { return num(g.SLogicsCore.Nodal.CurMissionID); } catch { return 0; }
    }

    // Одна строка на задание для подробной диагностики: состояние, тип,
    // прогресс kill-цели, город/стадия. По ней видно, какое именно задание
    // модуль считает текущим и почему он его ещё не закрыл.
    function snapDigest(s) {
        if (!s) return '—';
        const bits = ['#' + s.id, s.name || 'без имени',
            'state ' + s.state + ' (' + questStateLabel(s.state) + ')',
            'event ' + s.eventType, 'lvl ' + s.level];
        if (s.hasKill || s.eventType === QUEST_EVENT_KILL_MONSTER) {
            bits.push('kill ' + s.killDone + '/' + s.killTime);
        }
        if (s.cityId) bits.push('city ' + s.cityId);
        if (s.campId) bits.push('camp ' + s.campId);
        if (s.canInstant) bits.push('instant');
        return bits.join(', ');
    }

    function pushList(out, list) {
        const n = listCount(list);
        for (let i = 0; i < n; i++) {
            const snap = snapshot(listAt(list, i));
            if (snap) out.push(snap);
        }
    }

    function collectQuests(ch) {
        const available = [];
        const current = [];
        try { pushList(available, ch.MainQuestsCanAccept); } catch { /* ignore */ }
        try { pushList(available, ch.SubQuestsCanAccept); } catch { /* ignore */ }
        try { pushList(current, ch.MainQuestsAlreadyAccept); } catch { /* ignore */ }
        try { pushList(current, ch.SubQuestsAlreadyAccept); } catch { /* ignore */ }
        return { available, current };
    }

    // ------------------------------------------------------------------ действия
    function sendPacket(g, action, id) {
        try {
            const net = g && g.SNetworkCore;
            const C = g && g.CONST_NETWORK;
            if (!net || !C) return false;
            const packetId = C.PACKETID_CS_Task_QuestActionReq;
            if (packetId == null) return false;
            const packet = net.PacketAcquire(packetId);
            if (!packet) return false;
            packet.Data.writeInt(id);
            packet.Data.writeByte(action);
            net.Transceiver.PacketTransmit(packet);
            return true;
        } catch (err) { log('packet', err); return false; }
    }

    // Используем собственный метод процессора, затем — прямой пакет.
    function sendQuestAction(g, action, id) {
        const proc = state.proc;
        try {
            if (proc && typeof proc.PerformPacket_CS_UserTaskReq === 'function') {
                proc.PerformPacket_CS_UserTaskReq(action, id);
                return true;
            }
        } catch (err) { log('send proc', err); }
        return sendPacket(g, action, id);
    }

    function goQuest(g, q) {
        const proc = state.proc;
        try {
            if (proc && typeof proc.HandleSearchWay === 'function') {
                proc.HandleSearchWay(q);
                return true;
            }
        } catch (err) { log('go proc', err); }
        const scene = state.mainScene;
        try {
            if (scene && typeof scene.AutoSearchWay === 'function') {
                scene.AutoSearchWay(q);
                return true;
            }
        } catch (err) { log('go scene', err); }
        try {
            if (g.SLogicsCore) {
                g.SLogicsCore.AutoSearching = true;
                g.SLogicsCore.AutoSearchQuest = q;
                return true;
            }
        } catch (err) { log('go flags', err); }
        return false;
    }

    // Где сейчас персонаж: 'town' | 'world' | 'battle' ('' — неизвестно).
    function sceneOf(g) {
        let pos = -1;
        try { pos = num(g.SLogicsCore.Character.RoleSencePosition, -1); } catch { /* ignore */ }
        let C = null;
        try { C = g.CONST_COMMON; } catch { /* ignore */ }
        if (C) {
            if (C.SCENEPOSITION_BATTLESENCE != null && pos === num(C.SCENEPOSITION_BATTLESENCE)) return 'battle';
            if (C.SCENEPOSITION_WORLDMAP != null && pos === num(C.SCENEPOSITION_WORLDMAP)) return 'world';
            if (C.SCENEPOSITION_MAINCITY != null && pos === num(C.SCENEPOSITION_MAINCITY)) return 'town';
        }
        return '';
    }

    // Пакет без полезной нагрузки: так клиент сам просит сервер перейти на
    // карту мира (ProcessorEnterWorldMapReq), без ходьбы по городу.
    function sendPacketNoPayload(g, packetName) {
        try {
            const net = g && g.SNetworkCore;
            const C = g && g.CONST_NETWORK;
            const packetId = C && C[packetName];
            if (!net || packetId == null) return false;
            const packet = net.PacketAcquire(packetId);
            if (!packet) return false;
            net.Transceiver.PacketTransmit(packet);
            return true;
        } catch (err) { log('packet ' + packetName, err); return false; }
    }

    // Вход на карту мира пакетом — главный герой остаётся на месте.
    function sendEnterWorldMap(g) {
        return sendPacketNoPayload(g, 'PACKETID_CS_Enter_WorldMap');
    }

    // Начало боя пакетом: как TProcessorBattleScene.FightMonster(0) при
    // столкновении с первой группой монстров, только без анимации ходьбы.
    function sendBattleStart(g, index) {
        try {
            const net = g && g.SNetworkCore;
            const C = g && g.CONST_NETWORK;
            const packetId = C && C.PACKETID_CS_BattleStart;
            if (!net || packetId == null) return false;
            const packet = net.PacketAcquire(packetId);
            if (!packet || !packet.Data) return false;
            packet.Data.writeShort(num(index, 0));
            net.Transceiver.PacketTransmit(packet);
            // Бой запущен авто-квестами: самый первый такой бой за сессию
            // подождёт загрузку боевой сцены. Все прочие бои (и все следующие)
            // авто-скип пропускает сразу, как раньше.
            state.bsQuestGate = Date.now();
            return true;
        } catch (err) { log('battle start', err); return false; }
    }

    // Миссия кампании из локальной базы клиента: `Campaign` — город, в котором
    // она находится (так же поступает TProcessorWorldMap.SetGoto при подрезке).
    function blockPointOf(g, missionId) {
        try {
            const R = g.SResourcesCore && g.SResourcesCore.ResourceBin;
            const D = g.CONST_DATEBASEVO;
            if (!R || !D || D.RESOURCEID_BlockPoint == null || typeof R.GetDatebase !== 'function') return null;
            return R.GetDatebase(D.RESOURCEID_BlockPoint, missionId) || null;
        } catch { return null; }
    }

    // Подпись стадии как в заданиях клиента: BlockPoint.FName уже содержит
    // название и номер в скобках («Clear stage Gloomy Forest (3)»). В записи
    // базы префикс F отброшен, поэтому читаем Name (и FName — на всякий случай).
    // Если записи нет, показываем хотя бы номер.
    function stageLabel(g, missionId) {
        const id = num(missionId);
        const bp = id > 0 ? blockPointOf(g, id) : null;
        const name = bp ? plain(bp.Name || bp.FName) : '';
        return name || (id > 0 ? '#' + id : '');
    }

    // Цель входа в стадию. Сервер не пускает в миссию выше текущей открытой
    // (`SC_Enter_Hurdle` → «Prerequisite stage not cleared»); клиент сам
    // подрезает цель «Go!» до `SLogicsCore.Nodal.CurMissionID` в
    // TProcessorWorldMap.SetGoto. Повторяем это: сначала проходим недостающую
    // предстадию, затем — стадию задания.
    function stageTargetOf(g, snap) {
        let city = num(snap && snap.cityId);
        let mission = num(snap && snap.campId);
        let clamped = false;
        let cur = 0;
        try { cur = num(g.SLogicsCore.Nodal.CurMissionID); } catch { cur = 0; }
        if (cur > 0 && mission > cur) {
            mission = cur;
            clamped = true;
            const bp = blockPointOf(g, mission);
            const camp = num(bp && bp.Campaign);
            if (camp > 0) city = camp;
        }
        return { city, mission, clamped, cur };
    }

    // Миссия, которую клиент реально открыл в боевой сцене.
    function sceneMissionOf(battle) {
        try { return num(battle && battle.FSceneModel && battle.FSceneModel.MissionId); } catch { return 0; }
    }

    // Сверка стадии с текущим заданием. Вошли в `state.enterTry.mission`,
    // клиент открыл `FSceneModel.MissionId`, задание требует `snap.campId`.
    // Предстадия кампании (вход подрезан до CurMissionID) — норма, но всё
    // равно возвращаем текст расхождения для журнала.
    function missionMismatch(snap, battle) {
        const actual = sceneMissionOf(battle);
        if (!actual) return '';
        const entered = num(state.enterTry && state.enterTry.mission);
        const want = num(snap && snap.campId);
        if (entered > 0) {
            if (actual === entered || actual === want) return '';
            return 'открыта миссия ' + actual + ', входили в ' + entered +
                (want ? ', задание требует ' + want : '');
        }
        // Стадию открыл сам клиент («Go!»): цепочка кампании идёт по
        // возрастанию, поэтому младшая миссия — нормальная предстадия,
        // а старшая уже не наша (kill-цель не сдвинется).
        if (want > 0 && actual > want) {
            return 'открыта миссия ' + actual + ', задание требует ' + want;
        }
        return '';
    }

    // Вход в стадию задания тем же запросом, что шлёт клиент из окна выбора
    // миссии (TNodalMission.OnEnterBattle): cityID, missionID — два int.
    function sendEnterHurdle(g, snap, target) {
        try {
            const net = g && g.SNetworkCore;
            const C = g && g.CONST_NETWORK;
            const packetId = C && C.PACKETID_CS_Enter_Hurdle;
            const city = num(target && target.city) || num(snap && snap.cityId);
            const mission = num(target && target.mission) || num(snap && snap.campId);
            if (!net || packetId == null || !city || !mission) return false;
            // Новый вход — новый заход: сцена прошлой засчитанной стадии больше
            // не защищает, а прогресс волн начинаем считать заново.
            state.clearedMission = null;
            state.lastWaveAt = 0;
            // Звезда до входа: если сервер пришлёт ту же звезду, стадия была
            // уже пройдена (честная зачистка всегда поднимает звезду).
            try {
                const starBefore = missionStarOf(g, mission);
                if (state.enterTry && num(state.enterTry.mission) === mission) {
                    state.enterTry.starBefore = starBefore;
                }
            } catch { /* ignore */ }
            const packet = net.PacketAcquire(packetId);
            if (!packet || !packet.Data) return false;
            packet.Data.writeInt(city);
            packet.Data.writeInt(mission);
            net.Transceiver.PacketTransmit(packet);
            return true;
        } catch (err) { log('enter hurdle', err); return false; }
    }

    // Переход на следующий слой стадии: ровно то, что шлёт клиент, когда
    // монстры слоя добиты и открылась дверь (`EnterNextLayer`).
    function sendEnterNextLayer(g) {
        return sendPacketNoPayload(g, 'PACKETID_CS_LOBBY_Hurdle_EnterNextLayer');
    }

    function townIdOf(g) {
        const override = num(cfg.homeTownId);
        if (override > 0) return override;
        try { return num(g.SLogicsCore.Character.TownID); } catch { return 0; }
    }

    // Возврат в город: `CS_LOBBY_Enter_Town` с текущим TownID (NoviceVillage).
    function sendEnterTown(g) {
        try {
            const net = g && g.SNetworkCore;
            const C = g && g.CONST_NETWORK;
            const packetId = C && C.PACKETID_CS_LOBBY_Enter_Town;
            const townId = townIdOf(g);
            if (!net || packetId == null || !townId) return false;
            const packet = net.PacketAcquire(packetId);
            if (!packet || !packet.Data) return false;
            packet.Data.writeUnsignedInt(townId);
            net.Transceiver.PacketTransmit(packet);
            return true;
        } catch (err) { log('enter town', err); return false; }
    }

    // Аварийный выход из боя: ровно то, что делает кнопка «Back → Back to City»
    // (`ProcessorsOnEnterTown` → `CS_LOBBY_Enter_Town`). Нужен, когда стадия
    // уже зачищена, но экран результата/платформа не отпускает персонажа, а
    // пакет о следующем слое больше ничего не меняет.
    function forceReturnToTown(g, reason) {
        const now = Date.now();
        if (rewardBusy(now)) return false;   // сначала выбираем карточку награды
        if (now - state.escapeAt < ESCAPE_GRACE_MS) return false;
        if (!sendEnterTown(g)) return false;
        state.escapeAt = now;
        state.returnAt = now;
        state.battleIdleSince = 0;
        state.stats.escapes++;
        resetPassFlag();
        addLog('выход в город (' + reason + ')', 'action');
        return true;
    }

    // Возврат в город после пройденной стадии. Признак ставится в
    // `PacketPerform_SC_StarInfo`; пакет шлём, пока персонаж не в городе.
    // Страховка: если StarInfo не перехватили, но kill-задание уже засчитано
    // («к сдаче»/прогресс добит), из боевой сцены всё равно уходим.
    function driveReturnHome(g, scene, quests, force) {
        const now = Date.now();
        // В городе всегда снимаем флаги, даже если «в город» выключено:
        // иначе после аварийного выхода бой навсегда остался бы «пройденным».
        if (scene === 'town') {
            if (state.returnAt) {
                state.stats.returns++;
                addLog('в городе', 'ok');
            }
            state.clearedAt = 0;
            state.returnAt = 0;
            state.escapeAt = 0;
            state.battleIdleSince = 0;
            state.enterErr = null;
            state.enterTry = null;
            state.pendingBattle = null;
            state.fightAt = 0;
            detail('home-town', 'город: флаги стадии сброшены (cleared/return/escape)');
            return false;
        }
        // Фаза «сначала задания» возвращает в город даже при выключенном
        // тумблере «в город»: без выхода kill-задание не сдать.
        if (!force && (!(cfg.master || state.spendPre.active) ||
            !(cfg.returnHome || state.spendPre.active))) return false;
        if (!state.clearedAt) {
            const doneInBattle = !!(quests && scene === 'battle' && quests.current.some((snap) =>
                snap.eventType === QUEST_EVENT_KILL_MONSTER &&
                (snap.state === STATE_TASKBACK ||
                    (snap.killTime > 0 && snap.killDone >= snap.killTime))));
            if (!doneInBattle) return false;
            if (!markStageCleared('по прогрессу')) return false;
        }
        if (now - state.returnAt < COMBAT_RETRY_MS) {
            detail('home-wait', 'возврат в город: жду смены сцены, повтор через ' +
                Math.ceil((COMBAT_RETRY_MS - (now - state.returnAt)) / 1000) + ' с', 'info', 4000);
            return true;
        }
        // Награда стадии забирается до выхода: окно выбора карточки открыто.
        if (rewardBusy(now)) {
            detail('home-reward', 'возврат в город: сначала карточка награды', 'info', 4000);
            return true;
        }
        if (sendEnterTown(g)) {
            state.returnAt = now;
            resetPassFlag();
            addLog('в город (пакет)', 'action');
        }
        return true;
    }

    // Kill-задание: сначала добить цель, потом сдавать. Всё делается пакетами,
    // без ходьбы главного героя:
    //   город/неизвестно → CS_Enter_WorldMap;
    //   карта мира        → CS_Enter_Hurdle (cityID, missionID);
    //   бой, есть мобы    → CS_BattleStart(0), как при столкновении с монстром;
    //   бой, дверь открыта → CS_LOBBY_Hurdle_EnterNextLayer (следующий слой).
    // ACTION_COMPLETE не отправляется, пока CurrentfKillTime < KillTime.
    function driveCombat(g, snap) {
        if (!snap || !snap.q) return;
        const now = Date.now();
        const rec = state.combat.get(snap.id) || { at: 0, tries: 0, battleAt: 0, layerAt: 0,
            groups: -1, groupsAt: 0, blindSince: 0, startedAt: 0, enterProgress: '',
            enterAt: 0, stuckAt: 0 };
        const progress = questProgress(snap);
        const scene = sceneOf(g);
        const suffix = progress ? ' (' + progress + ')' : '';
        // Смена сцены — новый шаг цепочки: не ждём старый таймер, шлём сразу.
        if (rec.scene !== scene) {
            rec.scene = scene;
            rec.at = 0;
            rec.battleAt = 0;
            rec.layerAt = 0;
            rec.groups = -1;
            rec.groupsAt = now;
            rec.logged = false;
            rec.layerLogged = false;
            rec.blind = 0;
            rec.sentGroups = -1;
            rec.emptySince = 0;
            rec.blindSince = 0;
            rec.enterAt = 0;
            rec.stuckAt = 0;
            addLog('шаг боя ' + questLabel(snap) + suffix + ': сцена ' +
                (scene || 'неизвестна') + ', CurMissionID ' + curMissionId(g), 'info');
        }
        state.combat.set(snap.id, rec);

        // Карта мира — это уже новая попытка стадии: снимаем защиту от
        // повторного «стадия пройдена», чтобы следующая зачистка считалась.
        if (scene === 'world') state.clearedCooldownUntil = 0;

        // Выносливость: при 0 клиент даже не пускает в стадию («Not enough
        // Power»), а сервер отвечает на CS_BattleStart кодом 86 «Not enough
        // Orders». Без этой проверки модуль бесконечно входил в стадию, не
        // мог начать бой и выходил обратно — kill-задание не двигалось.
        // Ждём восстановления (1 за 30 минут) и не трогаем стадию.
        const vit = vitalityOf(g);
        const novitalLocal = !!(vit && vit.total <= 0);
        const novitalRecent = !!(state.noVitality &&
            now - num(state.noVitality.at) < NOVITAL_BACKOFF_MS);
        if (novitalLocal || novitalRecent) {
            if (novitalLocal) state.noVitality = { at: now, code: 86, total: vit.total };
            if (scene === 'battle') forceReturnToTown(g, 'нет выносливости');
            detail('novital', 'выносливость ' + vitalityText(vit) +
                ': бой не начать (сервер ответит кодом 86 «Not enough Orders»). ' +
                'Она восстанавливается 1 за 30 минут — стадию не открываю, жду.', 'warn', 60000);
            return;
        }
        if (state.noVitality) {
            state.noVitality = null;
            detail('novital-ok', 'выносливость снова есть: ' + vitalityText(vit), 'ok');
        }

        // В бою не идём к монстру: смотрим на живой экземпляр боевой сцены.
        //   есть группы   → BattleStart(0);
        //   групп нет     → ждём открытую дверь (FPassDoor.Visible) и просим
        //                   следующий слой; именно так делает клиент.
        if (scene === 'battle') {
            const battle = state.battleScene;
            let groups = -1;
            let rawPass = false;
            let pass = false;
            let door = false;
            let sceneInfo = '';
            // В клиенте у кастомных объектов свойство `Visible`, а у обычных
            // DisplayObject — `visible`; проверяем оба варианта.
            const shown = (o) => !!(o && (o.Visible || o.visible));
            try {
                if (battle) {
                    if (battle.FGroupMonsterVect != null) groups = num(battle.FGroupMonsterVect.length, -1);
                    rawPass = !!battle.FIsPass;
                    pass = rawPass || shown(battle.FPassNodalWindow);
                    door = shown(battle.FPassDoor);
                    try {
                        const model = battle.FSceneModel;
                        if (model) {
                            sceneInfo = ', миссия ' + num(model.MissionId) +
                                ', город ' + num(model.CityId) +
                                ', мобов в модели ' + listCount(model.Monsters);
                        }
                    } catch { /* ignore */ }
                }
            } catch { /* ignore */ }

            // Живой экземпляр нашли — «слепой» сценарий с возвратом в город
            // больше не нужен.
            if (battle) state.noScene = null;

            // FIsPass поднимается в SC_StarInfo и сбрасывается только когда
            // клиент показывает окно наград (ShowPassWindow). Мы возвращаемся
            // в город пакетом, окно не появляется — и флаг навсегда остаётся
            // «пройдено». Из-за этого каждая следующая стадия считалась
            // зачищенной ещё до боя (в слое при этом стоят монстры), kill-цель
            // не получала прогресса, и модуль бесконечно входил/выходил.
            // Пока в слое есть монстры, стадия точно не пройдена: снимаем
            // протухший флаг и гасим окно наград.
            if (groups > 0 && pass) {
                try {
                    if (battle.FIsPass) battle.FIsPass = false;
                    if (battle.FPassNodalWindow) battle.FPassNodalWindow.visible = false;
                } catch { /* ignore */ }
                detail('stale:' + snap.id, 'протухший FIsPass сброшен: в слое ' +
                    groups + ' групп монстров, стадия ещё не пройдена', 'warn');
                rawPass = false;
                pass = false;
            }

            // Живая картина боевой сцены — по изменению или раз в 8 с.
            detail('battle:' + snap.id,
                'боевая сцена ' + questLabel(snap) + suffix + ': групп ' + groups +
                ', FIsPass ' + (rawPass ? 'да' : 'нет') +
                (pass && !rawPass ? ' (окно наград)' : '') +
                ', дверь ' + (door ? 'открыта' : 'закрыта') +
                (battle ? '' : ', экземпляр не пойман') + sceneInfo, 'info', 8000);

            // FIsPass/окно наград — единственный признак полной зачистки миссии,
            // когда пакет SC_StarInfo перехватить не удалось. Стадию считаем
            // пройденной только когда в слое уже нет монстров (groups === 0;
            // -1 = экземпляр ещё не отдал список групп).
            if (pass && groups === 0) {
                if (!markStageCleared('сцена пройдена', sceneMissionOf(battle)) && !state.clearedAt) {
                    forceReturnToTown(g, 'стадия пройдена');
                }
                return;
            }
            if (state.clearedAt) return;
            // Сцена уже засчитанной стадии. После SC_StarInfo модуль уходит в
            // город, но живой экземпляр боя может ещё раз показаться на тике:
            // тогда раньше улетал BattleStart, сервер отвечал 87 «Stage cleared»,
            // и это повторялось по кругу. Новый вход (sendEnterHurdle) снимает
            // отметку, поэтому честный повторный заход в ту же стадию работает.
            if (state.clearedMission && !state.enterTry &&
                now - state.clearedMission.at < CLEARED_SCENE_MS) {
                detail('cleared-scene:' + snap.id, 'сцена миссии ' +
                    stageLabel(g, state.clearedMission.mission) +
                    ' уже засчитана: бой не начинаю, выхожу в город', 'info', 5000);
                forceReturnToTown(g, 'стадия уже засчитана');
                return;
            }
            // Сервер уже отказал по этой миссии (код 87 «Stage cleared»): повторный
            // BattleStart бессмыслен и даёт тот самый спам «Stage cleared».
            if (stageDoneRecord(sceneMissionOf(battle))) {
                detail('stage-done-battle:' + snap.id, '[stage] миссия ' +
                    sceneMissionOf(battle) + ' уже засчитана сервером: бой не начинаю, ' +
                    'выхожу в город', 'warn', 600000);
                forceReturnToTown(g, 'стадия засчитана');
                return;
            }
            // Уже попросили выход в город — не спамим пакетом каждый тик.
            if (now - state.escapeAt < ESCAPE_GRACE_MS) return;
            // Сверка с текущим заданием: клиент мог открыть другую миссию
            // (подрезка CurMissionID, чужой переход, устаревшая сцена).
            // Пока живой сцены нет, проверять нечего — тогда не гадаем.
            const mismatch = missionMismatch(snap, battle);
            if (mismatch) {
                detail('wrong-mission:' + snap.id, 'стадия не та: ' + mismatch +
                    ' — выхожу в город и перецеливаюсь на текущее задание', 'warn', 5000);
                forceReturnToTown(g, 'чужая миссия');
                return;
            }
            // CurMissionID здесь НЕ признак зачистки. Клиент открывает
            // следующую миссию кампании сразу после засчитанной, но задание
            // (особенно побочное «убей N») может требовать повторного прохода
            // уже пройденной стадии: тогда CurMissionID больше enteredMission
            // с самого входа. Если считать это зачисткой, модуль бьёт один раз,
            // пишет «стадия пройдена» и уходит в город — ровно та ошибка, из-за
            // которой многослойные kill-стадии не набирали прогресс.
            // Зачистку определяем только по SC_StarInfo / FIsPass без монстров.
            if (groups !== rec.groups) {
                // Волна добита: клиент снял группу с площадки
                // (TurnBackBattleScene → FGroupMonsterVect.shift), и панель
                // «Monsters Left» уменьшилась. Пишем каждую волну, чтобы в
                // журнале было видно 3 → 2 → 1, а не один бой.
                if (groups > 0 && rec.groups > 0) {
                    addLog('волна зачищена: осталось групп ' + groups +
                        ' · ' + questLabel(snap) + suffix, 'info');
                }
                // Реальный прогресс боя: волна ушла — значит, стадия игралась,
                // а не была уже пройдена. Нужно для оценки в noteStarInfo.
                if (rec.groups > 0 && groups >= 0 && groups < rec.groups) {
                    state.lastWaveAt = now;
                }
                rec.groups = groups;
                rec.groupsAt = now;
                rec.stuckAt = 0;
                if (groups > 0) rec.battleAt = 0;
                // Слой опустел: подтверждение прошлого боя больше не защищает
                // следующий слой (там снова нужно начинать бой).
                if (groups === 0) {
                    state.fightAt = 0;
                    state.pendingBattle = null;
                }
            }
            if (groups > 0) {
                rec.emptySince = 0;
                rec.blindSince = 0;
                // Группы не меняются очень долго: сцена фактически зависла
                // (чаще всего после залипшей загрузки ресурсов). Один раз
                // выходим в город и минуту не трогаем миссию — иначе бой
                // «крутится» вечно, а повторные BattleStart жгут выносливость.
                if (!rec.stuckAt && rec.groupsAt && now - rec.groupsAt >= FIGHT_STUCK_MS) {
                    const visible = (typeof document === 'undefined' || !document ||
                        document.visibilityState !== 'hidden');
                    if (visible) {
                        // Сначала пробуем выйти: выход может не пройти, пока
                        // открыто окно награды, — тогда повторим на следующем тике
                        // и не запишем «завис» раньше времени.
                        if (forceReturnToTown(g, 'бой завис')) {
                            rec.stuckAt = now;
                            state.fightStuck = {
                                at: now,
                                mission: num(state.enterTry && state.enterTry.mission),
                            };
                            addLog('бой завис: группы ' + groups + ' не меняются ' +
                                Math.round((now - rec.groupsAt) / 1000) + ' с — выхожу в город', 'warn');
                        }
                        return;
                    }
                }
                // BattleStart уже ушёл сразу после Enter_Hurdle (cfg.fast).
                // Не дублируем его, пока сцена только-только появилась: второй
                // пакет на тот же слой — лишний расход выносливости.
                const pb = state.pendingBattle;
                const enterMission = num(state.enterTry && state.enterTry.mission);
                if (pb && pb.groups < 0 && pb.mission === enterMission &&
                    now - pb.at < FAST_ENTRY_GUARD_MS) {
                    pb.groups = groups;
                    rec.battleAt = now;
                    detail('fast-dup:' + snap.id, '[battle] BattleStart уже отправлен при входе ' +
                        '(миссия ' + pb.mission + '): жду бой без дубля, групп ' + groups,
                        'info', 6000);
                    return;
                }
                // SC_FightOk с кодом 0 подтвердил старт боя. Пока сервер не
                // снял группу (бой идёт), новый BattleStart не нужен: иначе на
                // один kill уходило бы больше одной единицы выносливости.
                if (state.fightAt && now - state.fightAt < FIGHT_GUARD_MS &&
                    (state.fightGroups < 0 || state.fightGroups === groups)) {
                    // Текст без секунд: иначе он меняется каждый тик, дедуп не
                    // срабатывает и журнал забивается строкой раз в секунду.
                    // Пульс раз в FIGHT_LOG_MS достаточно, чтобы видеть, что бой идёт.
                    detail('fight-run:' + snap.id, '[battle] бой идёт (SC_FightOk подтверждён, ' +
                        'групп ' + groups + '): повторный BattleStart не шлю', 'info', FIGHT_LOG_MS);
                    return;
                }
                // Боевая сцена только что появилась: ждём, пока игра
                // дорисует монстров/дверь и завершит подгрузку ресурсов,
                // затем шлём BattleStart. Иначе сервер отвечает раньше, чем
                // сцена готова, и авто-скип схлопывает бой поверх загрузки.
                if (!sceneSettled(g, scene, now)) {
                    detail('battle-load-wait:' + snap.id,
                        '[battle] жду загрузку боевой сцены: групп ' + groups,
                        'info', 4000);
                    return;
                }
                if (now - rec.battleAt >= BATTLE_RESEND_MS) {
                    rec.battleAt = now;
                    if (sendBattleStart(g, 0)) {
                        state.stats.battles++;
                        state.pendingBattle = null;
                        const vit = vitalityOf(g);
                        // Первый бой и каждая новая волна — заметной строкой;
                        // повторный пакет по таймеру (бой ещё идёт) — только detail.
                        if (rec.sentGroups !== groups) {
                            rec.sentGroups = groups;
                            addLog('[battle] старт боя: ' + questLabel(snap) + suffix +
                                ' · групп в слое ' + groups +
                                ' · выносливость ' + vitalityText(vit), 'action');
                        } else {
                            detail('battle-resend:' + snap.id, '[battle] повтор BattleStart ' +
                                '(бой не подтверждён): групп ' + groups + ', выносливость ' +
                                vitalityText(vit), 'warn', 6000);
                        }
                    }
                } else {
                    detail('wait-battle:' + snap.id, '[battle] жду повтор BattleStart: ещё ' +
                        Math.ceil((BATTLE_RESEND_MS - (now - rec.battleAt)) / 1000) + ' с', 'info', 4000);
                }
                return;
            }
            if (!rec.emptySince) rec.emptySince = now;
            // Сцена поймана, монстров нет, но дверь ещё не создана — не спешим
            // просить слой: даём клиенту дорисовать сцену после перехода.
            if (battle && !door) {
                detail('wait-door:' + snap.id, 'слой без монстров, дверь ещё закрыта: жду ' +
                    Math.ceil(Math.max(0, BLIND_RECOVER_MS - (now - rec.groupsAt)) / 1000) + ' с', 'info', 5000);
                if (now - rec.groupsAt < BLIND_RECOVER_MS) return;
                // Монстров нет и дверь так и не появилась — стадия фактически
                // окончена (или экземпляр устарел). Выходим как «Back to City».
                if (now - rec.emptySince >= STALL_ESCAPE_MS) {
                    forceReturnToTown(g, 'дверь слоя не открылась');
                    return;
                }
            }
            // Экземпляр не поймали. Вслепую не воюем: без живой сцены не видно
            // ни монстров, ни волн, ни двери, ни FIsPass — такой BattleStart
            // только жжёт выносливость и не двигает kill-цель (именно так
            // стадия «крутилась» после одного боя). Даём сцене появиться и
            // выходим в город, а эту миссию минуту не трогаем.
            if (!battle) {
                if (!rec.blindSince) rec.blindSince = now;
                // Прогресс kill-цели двигается — бой реально идёт, просто
                // экземпляр сцены не поймали. Не выходим и не жжём вход.
                const moved = !!(progress && rec.enterProgress && progress !== rec.enterProgress);
                if (moved) {
                    rec.enterProgress = progress;
                    rec.blindSince = now;
                    detail('blind-progress:' + snap.id, 'сцена не поймана, но прогресс задания ' +
                        'растёт (' + progress + '): бой идёт, жду', 'info', 8000);
                    return;
                }
                // BattleStart уже уходил штатно — это не слепой вход, даём
                // сцене больше времени (иногда экземпляр создаётся позже).
                const started = !!rec.startedAt && now - rec.startedAt < BLIND_RECOVER_MS;
                const grace = started ? BLIND_RECOVER_MS : STAGE_SETTLE_MS;
                detail('blind:' + snap.id, 'сцена боя не поймана: ' + (started
                    ? 'BattleStart отправлен, жду экземпляр '
                    : 'вслепую не воюю, жду экземпляр ') +
                    Math.ceil(grace / 1000) + ' с, затем выход в город', 'warn', 8000);
                if (now - rec.blindSince < grace) return;
                if (started) {
                    // Не ставим noScene: вход был штатным, пауза не нужна.
                    addLog('сцена не поймана после BattleStart: выход в город без повторов', 'warn');
                } else {
                    state.noScene = { at: now, mission: num(state.enterTry && state.enterTry.mission) };
                    addLog('сцена боя не поймана: выход в город без боя (вслепую не воюю)', 'warn');
                }
                forceReturnToTown(g, started ? 'сцена не поймана после BattleStart' : 'боевая сцена не поймана');
                return;
            }
            if (now - rec.layerAt >= LAYER_RETRY_MS) {
                rec.layerAt = now;
                if (sendEnterNextLayer(g) && !rec.layerLogged) {
                    rec.layerLogged = true;
                    state.stats.layers++;
                    addLog('следующий слой (пакет): ' + questLabel(snap) + suffix, 'action');
                }
            }
            // Дверь отправляли, но новый слой с монстрами так и не пришёл:
            // это финальная стадия — уходим в город.
            if (now - rec.emptySince >= STALL_ESCAPE_MS) {
                forceReturnToTown(g, 'слой не открылся');
            }
            return;
        }

        if (now - rec.at < COMBAT_RETRY_MS) return;
        rec.at = now;
        rec.tries = (rec.tries || 0) + 1;

        // На карте мира входим в стадию штатным запросом — без навигации.
        // Цель подрезается до текущей открытой миссии: сервер не пускает вперёд
        // («Prerequisite stage not cleared»), поэтому сначала проходим недостающую
        // стадию. После отказа входа выдерживаем паузу, а не долбим пакетом.
        if (scene === 'world') {
            const target = stageTargetOf(g, snap);
            const done = stageDoneOf(g, snap);
            if (done) {
                detail('stage-done-wait:' + snap.id, '[stage] миссия ' + target.mission +
                    ' уже засчитана (Stage cleared): вход не повторяю до Reset или повтора',
                    'warn', 600000);
                return;
            }
            // Карта мира после CS_Enter_WorldMap ещё грузит данные (SC_WorldMapInfo)
            // и строит сцену. Вход в стадию до готовности карты — это рывок
            // «карта → бой» за доли секунды, из-за которого сцена не успевает
            // прогрузиться. Ждём, как игрок: карта открылась — тогда входим.
            if (!sceneSettled(g, scene, now)) {
                detail('map-wait:' + snap.id, '[stage] жду загрузку карты мира: миссия ' +
                    target.mission, 'info', 4000);
                return;
            }
            const err = state.enterErr;
            detail('enter:' + snap.id, 'вход в стадию ' + questLabel(snap) + suffix +
                ': город ' + target.city + ', миссия ' + target.mission +
                (target.clamped ? ' (подрезана с ' + num(snap.campId) + ' до CurMissionID ' + target.cur + ')' : ''),
                'info', 10000);
            if (err && num(err.mission) === target.mission && now - err.at < HURDLE_FAIL_MS) {
                detail('enter-wait:' + snap.id, 'вход в миссию ' + target.mission +
                    ' на паузе после кода ' + err.code + ': ещё ' +
                    Math.ceil((HURDLE_FAIL_MS - (now - err.at)) / 1000) + ' с', 'warn', 5000);
                return;
            }
            // Стадию входили, но живую боевую сцену так и не поймали — модуль
            // вышел в город без боя. Минуту не повторяем вход в ту же миссию,
            // чтобы не жечь выносливость циклом «вход → выход».
            const ns = state.noScene;
            if (ns && num(ns.mission) === target.mission && now - num(ns.at) < NO_SCENE_BACKOFF_MS) {
                detail('noscene-wait:' + snap.id, 'миссия ' + target.mission +
                    ' на паузе: боевая сцена не поймана, повтор через ' +
                    Math.ceil((NO_SCENE_BACKOFF_MS - (now - num(ns.at))) / 1000) + ' с',
                    'warn', 10000);
                return;
            }
            // Бой завис (группы не менялись минутами): миссию на паузу, чтобы
            // не возвращаться в ту же зависшую сцену сразу после выхода.
            const fs = state.fightStuck;
            if (fs && num(fs.mission) === target.mission && now - num(fs.at) < FIGHT_STUCK_BACKOFF_MS) {
                detail('fightstuck-wait:' + snap.id, 'миссия ' + target.mission +
                    ' на паузе: бой завис, повтор через ' +
                    Math.ceil((FIGHT_STUCK_BACKOFF_MS - (now - num(fs.at))) / 1000) + ' с',
                    'warn', 10000);
                return;
            }
            // Уже попросили вход, но сцена ещё не сменилась: не повторяем
            // Enter_Hurdle (а с ним и BattleStart) каждую секунду. Иначе один
            // и тот же слой получал несколько стартов боя — лишняя
            // выносливость. Ждём смену сцены, как клиент после нажатия входа.
            const enterGrace = Math.max(3000, STAGE_SETTLE_MS);
            if (rec.enterAt && now - rec.enterAt < enterGrace) {
                detail('enter-grace:' + snap.id, '[stage] вход уже отправлен ' +
                    Math.ceil((now - rec.enterAt) / 1000) + ' с назад (миссия ' +
                    target.mission + '): жду смену сцены без повторов', 'info', 4000);
                return;
            }
            state.enterTry = { city: target.city, mission: target.mission, clamped: target.clamped, at: now };
            if (sendEnterHurdle(g, snap, target)) {
                rec.enterAt = now;
                // Новая стадия — старый экземпляр боевой сцены больше не наш.
                state.battleScene = null;
                // BattleStart сразу после Enter_Hurdle не шлём: боевая сцена
                // должна сначала прогрузиться. Иначе сервер отвечает раньше,
                // чем сцена готова, и авто-скип схлопывает бой поверх экрана
                // загрузки. Старт отправит ветка scene === 'battle', когда
                // появятся группы монстров.
                state.pendingBattle = null;
                // Для проверки «бой идёт, хоть сцену и не поймали».
                rec.enterProgress = progress;
                rec.startedAt = 0;
                rec.blindSince = 0;
                addLog('[stage] вход в стадию (пакет): ' +
                    (target.clamped ? 'предстадия ' + target.mission + ' → ' : '') +
                    questLabel(snap) + suffix +
                    ' · город ' + target.city + ', миссия ' + target.mission +
                    ' · выносливость ' + vitalityText(vitalityOf(g)), 'action');
            } else {
                rec.enterAt = now;
                addLog('[stage] нужен бой (не удалось отправить Enter_Hurdle): ' +
                    questLabel(snap) + suffix, 'warn');
            }
            return;
        }

        // Город или неизвестная сцена: просим сервер перейти на карту мира,
        // вместо того чтобы вести героя к выходу из города.
        if (sendEnterWorldMap(g)) {
            addLog('на карту мира (пакет): ' + questLabel(snap) + suffix +
                ' · сцена ' + (scene || 'неизвестна'), 'action');
        } else {
            addLog('нужен бой (не удалось отправить Enter_WorldMap): ' + questLabel(snap) + suffix, 'warn');
        }
    }

    // ------------------------------------------------------------------ трата стамины
    // Ручной режим «Потратить стамину»: N раз пройти последнюю доступную
    // стадию кампании. Один проход = полная зачистка = 1 выносливость (так же
    // считает штатный авто-бой клиента: FMaxCount = CreditMilitaryOrders).
    // Стадия фиксируется в момент Go (`Nodal.CurMissionID`, а если кампания
    // уже пройдена — последняя засчитанная миссия), поэтому вся серия идёт
    // по одной миссии. Если сервер не пускает в неё повторно (лимит входов),
    // серия перецеливается на новую текущую стадию и продолжает трату.
    function lastClearedMissionOf(g) {
        try {
            const stars = g.SLogicsCore.Nodal.FMissionStars;
            const n = num(stars && stars.Count, 0);
            let best = 0;
            for (let i = 0; i < n; i++) {
                const st = stars.GetStarByIndex(i);
                const id = num(st && st.Identifier);
                if (id > best && num(st.StarCount) > 0) best = id;
            }
            return best;
        } catch { return 0; }
    }

    // Уровень стадии для гейта: клиент сравнивает GetMainLevel() с
    // TBlockPoint.LevelCopy (для перерождённых — TransLevel).
    function stageLevelOf(bp) {
        try {
            const v = num(bp && bp.LevelCopy);
            if (v > 0) return v;
        } catch { /* ignore */ }
        try { return num(bp && bp.Level); } catch { return 0; }
    }

    function missionStarOf(g, mission) {
        if (!(mission > 0)) return 0;
        try {
            const n = g.SLogicsCore.Nodal;
            if (n && typeof n.GetMissionStarByID === 'function') {
                return num(n.GetMissionStarByID(mission));
            }
        } catch { /* ignore */ }
        try {
            const st = g.SLogicsCore.Nodal.FMissionStars.GetStarById(mission);
            return num(st && st.StarCount);
        } catch { return 0; }
    }

    function blockPointBinOf(g) {
        try {
            const R = g.SResourcesCore && g.SResourcesCore.ResourceBin;
            const D = g.CONST_DATEBASEVO;
            if (!R || !D || D.RESOURCEID_BlockPoint == null) return null;
            return R.GetBinsByResourceID(D.RESOURCEID_BlockPoint) || null;
        } catch { return null; }
    }

    // Стадия цепочки, доступная по уровню. У BlockPoint есть только NextPoint,
    // поэтому идём назад: ищем запись, у которой NextPoint === cur.
    // Цепочка сквозная по городам (Gloomy Forest (5) → Tenchi Bridge (1)),
    // поэтому Campaign НЕ фильтруем: у первой стадии нового города родитель
    // лежит в прошлом городе. Иначе задание на стадию выше уровня героя
    // (например, Tenchi Bridge (1) при герое 60) не давало найти ничего.
    function reachableStageOf(g, campaign, mission, level) {
        const bin = blockPointBinOf(g);
        const seen = new Set();
        let cur = mission;
        for (let guard = 0; cur > 0 && guard < 500; guard++) {
            if (seen.has(cur)) break;
            seen.add(cur);
            const bp = blockPointOf(g, cur);
            if (!bp) return null;
            if (!(level > 0) || stageLevelOf(bp) <= level) {
                return { city: num(bp.Campaign) || campaign, mission: cur };
            }
            let prev = 0;
            try {
                const total = bin ? num(bin.Count, 0) : 0;
                for (let i = 0; i < total; i++) {
                    const p = bin.GetDatebaseByIndex(i);
                    if (p && num(p.NextPoint) === cur && num(p.Identifier) !== cur) {
                        prev = num(p.Identifier);
                        // При нескольких родителях предпочитаем уже доступного.
                        if (level > 0 && stageLevelOf(p) <= level) break;
                    }
                }
            } catch { /* ignore */ }
            if (!prev || prev === cur) return null;
            cur = prev;
        }
        return null;
    }

    // Цель из заданий: если карта ещё не синхронизирована (CurMissionID = 0 и
    // звёзд нет), берём стадию задания и отступаем по цепочке до доступной
    // по уровню. Пример: задание на 15106017 (нужен 59), герой 58 → 15106016.
    function questSpendTargetOf(g, level, diag) {
        let best = null;
        const list = (state.current || []).concat(state.available || []);
        if (diag && !list.length) {
            diag.push('заданий нет — примите задание или откройте карту мира');
        }
        for (const snap of list) {
            const mission = num(snap && snap.campId);
            if (!(mission > 0)) {
                if (diag) diag.push(questLabel(snap) + ' → нет campId');
                continue;
            }
            const bp = blockPointOf(g, mission);
            if (!bp) {
                if (diag) diag.push(questLabel(snap) + ' → ' + stageLabel(g, mission) +
                    ', записи BlockPoint нет');
                continue;
            }
            const campaign = num(bp.Campaign) || num(snap.cityId);
            const target = reachableStageOf(g, campaign, mission, level);
            if (!target) {
                if (diag) diag.push(questLabel(snap) + ' → ' + stageLabel(g, mission) +
                    ' (ур. ' + stageLevelOf(bp) + '), предыдущей доступной стадии нет');
                continue;
            }
            const tbp = blockPointOf(g, target.mission);
            if (spendStageUnavailable(g, target.mission)) {
                if (diag) diag.push(questLabel(snap) + ' → ' + stageLabel(g, target.mission) +
                    ' уже засчитана сервером');
                continue;
            }
            if (diag) diag.push(questLabel(snap) + ' → ' + stageLabel(g, target.mission) +
                ' (ур. ' + stageLevelOf(tbp) + ')');
            // Приоритет: задание в работе и kill-задание; при равенстве —
            // более дальняя стадия.
            const score = (snap.state === STATE_TASKING ? 2 : 0) +
                (snap.eventType === QUEST_EVENT_KILL_MONSTER ? 1 : 0);
            if (!best || score > best.score ||
                (score === best.score && target.mission > best.mission)) {
                best = { city: target.city, mission: target.mission, score, source: 'quest' };
            }
        }
        return best;
    }

    // Как клиент на карте мира: следующую стадию открываем только когда
    // текущая уже зачищена (есть звезда) и уровень позволяет.
    function advanceStageOf(g, mission, level) {
        let cur = mission;
        for (let guard = 0; cur > 0 && guard < 100; guard++) {
            if (!(missionStarOf(g, cur) > 0)) break;
            const bp = blockPointOf(g, cur);
            const next = num(bp && bp.NextPoint);
            if (!(next > 0) || next === cur) break;
            const nbp = blockPointOf(g, next);
            if (!nbp) break;
            if (level > 0 && stageLevelOf(nbp) > level) break;
            cur = next;
        }
        return cur;
    }

    function spendSourceText(source) {
        if (source === 'stars') return 'по звёздам';
        if (source === 'quest') return 'по заданию';
        if (source === 'lastStar') return 'по прошлому проходу';
        if (source === 'level') return 'по уровню героя';
        return 'CurMissionID';
    }

    // Миссию нельзя открыть повторно: сервер уже засчитал её (Stage cleared).
    // Серия «Потратить стамину» такую цель обходит, иначе каждый проход уходил
    // бы в пустой вход. По звёздам не судим — только по факту отказа сервера.
    function spendStageUnavailable(g, mission) {
        const id = num(mission);
        if (!(id > 0)) return true;
        return !!stageDoneRecord(id);
    }

    function spendTargetOf(g) {
        // Свежий список заданий: цель может запрашиваться между тиками
        // (кнопка Go, перецеливание серии), а при выключенном мастере это
        // единственный источник цели, когда карта мира ещё не синхронизирована.
        try {
            const ch = characterOf(g);
            if (ch) {
                const quests = collectQuests(ch);
                state.available = quests.available;
                state.current = quests.current;
                state.availableCount = quests.available.length;
                state.currentCount = quests.current.length;
                state.hasData = state.availableCount + state.currentCount > 0;
            }
        } catch { /* ignore */ }
        const level = charLevelOf(g, null);
        // Почему цель выбрана (или не выбрана) — для журнала.
        const diag = [];
        let mission = 0;
        let city = 0;
        let source = '';
        // 1. Текущая миссия клиента (после синка карты она уже сдвинута вперёд).
        const cur = curMissionId(g);
        if (cur > 0 && blockPointOf(g, cur) && !spendStageUnavailable(g, cur)) {
            mission = cur; source = 'cur';
        } else if (cur > 0 && blockPointOf(g, cur)) {
            diag.push('CurMissionID=' + cur + ' уже засчитан — беру другую стадию');
        } else if (cur > 0) diag.push('CurMissionID=' + cur + ' — нет записи BlockPoint');
        // 2. Последняя засчитанная миссия: Nodal ещё пуст, но звёзды уже есть.
        if (!mission) {
            const star = lastClearedMissionOf(g);
            if (star > 0 && blockPointOf(g, star) && !spendStageUnavailable(g, star)) {
                mission = star; source = 'stars';
            } else if (star > 0) diag.push('звезда #' + star + ' — нет записи BlockPoint');
        }
        // 3. Задания: надёжный путь, когда карта ещё ни разу не открывалась.
        if (!mission) {
            const q = questSpendTargetOf(g, level, diag);
            if (q) { mission = q.mission; city = q.city; source = q.source; }
        }
        // 4. Последняя засчитанная в этой сессии.
        if (!mission) {
            const last = num(state.lastStar && state.lastStar.mission);
            if (last > 0 && blockPointOf(g, last) && !spendStageUnavailable(g, last)) {
                mission = last; source = 'lastStar';
            }
        }
        if (!mission) return { city: 0, mission: 0, source: '', diag };
        // Текущая/последняя стадия может быть выше уровня героя (задание
        // выдано заранее): сервер такую не пустит. Отступаем по цепочке
        // кампании до ближайшей доступной по уровню стадии — как в клиенте,
        // где карта блокирует стадии выше GetMainLevel().
        const startBp = blockPointOf(g, mission);
        if (level > 0 && startBp && stageLevelOf(startBp) > level) {
            const lower = reachableStageOf(g, num(startBp.Campaign), mission, level);
            if (lower) {
                diag.push('#' + mission + ' выше уровня ' + level +
                    ' → ' + stageLabel(g, lower.mission));
                mission = lower.mission;
                city = lower.city;
                source = 'level';
            } else {
                diag.push('#' + mission + ' выше уровня ' + level + ' — предыдущей стадии нет');
            }
        }
        mission = advanceStageOf(g, mission, level);
        const bp = blockPointOf(g, mission);
        return {
            city: num(bp && bp.Campaign) || city,
            mission,
            source: spendSourceText(source),
            diag,
        };
    }

    // Свежий список заданий для кнопки Go!: панель может быть нажата между
    // тиками, а при выключенной автоматике это единственный источник данных.
    function refreshQuestLists(g) {
        try {
            const ch = characterOf(g);
            if (!ch) return false;
            const quests = collectQuests(ch);
            state.available = quests.available;
            state.current = quests.current;
            state.availableCount = quests.available.length;
            state.currentCount = quests.current.length;
            state.hasData = state.availableCount + state.currentCount > 0;
            return true;
        } catch { return false; }
    }

    // Что из заданий реально можно выполнить на текущем уровне.
    // current — уже принятые: сдача/бой/навигация без проверки уровня.
    // available — только те, что не выше уровня героя.
    // here — сцена и позиция персонажа: пока он идёт к цели, подпись меняется
    // и таймер «задания не продвигаются» не срабатывает раньше времени.
    // g — нужен, чтобы отличить kill-задание на уже зачищенную стадию:
    // такой бой не начнётся, поэтому задание не считается выполнимым и «Go!»
    // сразу переходит к трате выносливости.
    function preQuestScan(g, level, here) {
        let actionable = 0;
        const parts = [];
        for (const snap of state.current || []) {
            if (snap.state === STATE_TASKBACK) actionable++;
            else if (snap.state === STATE_TASKING) {
                // Задания на уже засчитанных стадиях не отбрасываем: сервер
                // мог снова открыть стадию (Reset/новая кампания). Решает
                // реальная попытка входа, а не догадка.
                const decision = decideQuest(snap);
                if (decision !== 'skip') actionable++;
            }
            parts.push('c' + snap.id + ':' + snap.state + ':' + num(snap.killDone) + '/' + num(snap.killTime));
        }
        for (const snap of state.available || []) {
            const lvl = levelBlocked(snap, level);
            if (!lvl) actionable++;
            parts.push('a' + snap.id + ':' + (lvl ? 'x' : snap.state));
        }
        if (here) parts.push('@' + here);
        parts.sort();
        return { actionable, sig: parts.join('|') };
    }

    function stopSpendPre(source) {
        if (!state.spendPre.active) return false;
        state.spendPre.active = false;
        addLog('[spend] предварительные задания отменены' + (source ? ' (' + source + ')' : ''), 'warn');
        notifyHub();
        updatePanel();
        return true;
    }

    // Кнопка Go!: если на текущем уровне есть выполнимые задания — сначала
    // выполняем их все, и только потом запускаем серию траты выносливости.
    // Возвращает 'pre' (фаза заданий) или 'spend' (серия сразу).
    function startSpendWithQuests(g, amount) {
        refreshQuestLists(g);
        const level = charLevelOf(g, null) || state.charLevel;
        const scan = preQuestScan(g, level);
        if (scan.actionable > 0) {
            const p = state.spendPre;
            p.active = true;
            p.amount = Math.max(1, Math.min(9999, Math.round(num(amount, 1))));
            p.startedAt = Date.now();
            p.sig = scan.sig;
            p.sigAt = Date.now();
            addLog('[spend] сначала задания (' + scan.actionable + ') — затем трата выносливости', 'action');
            notifyHub();
            updatePanel();
            scheduleEvaluate();
            return 'pre';
        }
        startSpend(g, amount);
        return 'spend';
    }

    function startSpend(g, amount) {
        const s = state.spend;
        if (s.active) return false;
        const vit = vitalityOf(g);
        let n = Math.max(1, Math.min(9999, Math.round(num(amount, 1))));
        if (vit && vit.total > 0 && n > vit.total) {
            addLog('[spend] запрошено ' + n + ', есть ' + vit.total +
                ': уменьшаю до ' + vit.total, 'warn');
            n = vit.total;
        }
        if (vit && vit.total <= 0) {
            s.resultKey = 'spend.noVitality';
            s.resultVars = { done: 0, total: 0 };
            addLog('[spend] выносливость 0 — тратить нечего', 'warn');
            updatePanel();
            return false;
        }
        const target = spendTargetOf(g);
        if (!target.mission || !target.city) {
            s.resultKey = 'spend.noStage';
            s.resultVars = null;
            addLog('[spend] нет доступной стадии: CurMissionID=' + curMissionId(g) +
                ' · уровень=' + charLevelOf(g, null) +
                ' · заданий ' + ((state.current || []).length + (state.available || []).length) +
                ' (в работе ' + (state.current || []).length +
                ', доступно ' + (state.available || []).length + ')', 'warn');
            for (const line of (target.diag || []).slice(0, 4)) {
                addLog('[spend]   ' + line, 'warn');
            }
            updatePanel();
            return false;
        }
        Object.assign(s, {
            active: true, total: n, done: 0, city: target.city, mission: target.mission,
            at: 0, enterAt: 0, battleAt: 0, groups: -1, groupsAt: 0,
            entryChecked: false, entrySeenAt: 0,
            fought: false, layerFails: 0, layerSince: 0,
            counted: false, endedAt: 0, startedAt: Date.now(), worldAt: 0,
            errCode: 0, errTries: 0, resultKey: '', resultVars: null,
        });
        // Чистый лист: старая ошибка входа/сцены и «стадия пройдена» не
        // должны блокировать или засчитать первую стадию новой серии.
        state.enterErr = null;
        state.enterTry = null;
        state.noScene = null;
        state.pendingBattle = null;
        state.clearedAt = 0;
        state.clearedCooldownUntil = 0;
        state.battleIdleSince = 0;
        state.returnAt = 0;
        state.escapeAt = 0;
        state.spendExitAt = 0;
        state.spendExitNext = 0;
        state.fightAt = 0;
        state.lastStar = null;
        // Прошлый серверный отказ «нет ордеров» не должен глушить новую серию:
        // если выносливость реально 0, выше уже вернулись, а новый отказ
        // сервер выставит заново.
        state.noVitality = null;
        addLog('[spend] старт: ' + stageLabel(g, target.mission) + ' · город ' + target.city +
            ' · ' + target.source + ' × ' + n + ' · выносливость ' + vitalityText(vit), 'action');
        for (const line of (target.diag || []).slice(0, 3)) {
            addLog('[spend]   цель: ' + line, 'info');
        }
        updatePanel();
        return true;
    }

    function finishSpend(g, kind, vars, returnReason) {
        const s = state.spend;
        if (!s.active) return;
        s.active = false;
        s.endedAt = Date.now();
        s.resultKey = kind || (s.done >= s.total ? 'spend.done' : 'spend.stopped');
        s.resultVars = Object.assign({ done: s.done, total: s.total }, vars || {});
        const ok = s.done >= s.total;
        addLog('[spend] ' + trKey(s.resultKey, s.resultVars, 'ru') +
            ' · выносливость ' + vitalityText(vitalityOf(g)), ok ? 'ok' : 'warn');
        // После серии не оставляем героя на карте мира/в бою.
        const scene = g ? sceneOf(g) : '';
        if (scene === 'battle') {
            forceReturnToTown(g, returnReason || 'трата стамины завершена');
        } else if (scene !== 'town') {
            if (sendEnterTown(g)) { state.returnAt = Date.now(); resetPassFlag(); }
        } else {
            state.clearedAt = 0;
            state.clearedCooldownUntil = 0;
            state.returnAt = 0;
            state.escapeAt = 0;
        }
        updatePanel();
    }

    // Обязательное условие ручной серии «Потратить стамину»: на входе в стадию
    // должно быть ровно 3 группы (Monsters Left: 3). Если сцена показывает
    // другое число или за отведённое время так и не отдала его, проход не
    // тратим: уведомляем в панели, выходим в город и выключаем автоматику.
    function abortSpendBadGroups(g, groups) {
        const s = state.spend;
        if (!s.active) return false;
        const got = groups >= 0 ? groups : '?';
        const why = 'Monsters Left ' + got + ' вместо ' + SPEND_REQUIRED_GROUPS;
        finishSpend(g, 'spend.groupsNotThree',
            { groups: got, mission: s.mission }, why);
        // Даже если аварийный Enter_Town не ушёл (окно награды/недавний
        // выход), доводим возврат в город сторожевым циклом, пока не выключим
        // автоматику окончательно.
        state.spendExitAt = Date.now();
        state.spendExitNext = Date.now() + COMBAT_RETRY_MS;
        applyMaster(false, why);
        setStatus('пауза', why, {
            statusKey: 'status.paused',
            reasonKey: 'reason.badGroups',
            reasonVars: { groups: got, expected: SPEND_REQUIRED_GROUPS },
        });
        updatePanel();
        return true;
    }

    function stopSpend() {
        const s = state.spend;
        if (!s.active) return false;
        addLog('[spend] остановлено вручную: ' + s.done + '/' + s.total, 'warn');
        finishSpend(getGame(), 'spend.stopped', { done: s.done, total: s.total });
        return true;
    }

    // Засчитать один проход. Возвращает false, если сервер засчитал чужую
    // миссию: серию прекращаем, чтобы не потратить остаток не туда.
    function countSpendClear(g) {
        const s = state.spend;
        if (!s.active || s.counted) return false;
        const last = state.lastStar;
        // Сверяем миссию только по «свежему» SC_StarInfo этого захода: запись,
        // оставшаяся от прошлого прохода (или до перецеливания), не должна
        // обрывать серию, если зачистку поймали по сцене (FIsPass).
        const at = num(last && last.at);
        const fresh = s.enterAt > 0 && at >= s.enterAt;
        if (fresh && num(last.mission) > 0 && num(last.mission) !== s.mission) {
            finishSpend(g, 'spend.wrongMission', { stage: stageLabel(g, num(last.mission)) });
            return false;
        }
        s.counted = true;
        s.done++;
        addLog('[spend] стадия ' + stageLabel(g, s.mission) + ' пройдена: ' + s.done + '/' + s.total +
            (s.done < s.total ? ' · осталось ' + (s.total - s.done) : '') +
            ' · выносливость ' + vitalityText(vitalityOf(g)), 'ok');
        return true;
    }

    function driveSpendReturnHome(g, scene, now) {
        if (scene === 'town') return;
        // Сначала забираем награду стадии: Enter_Town до ReceiveChest сервер
        // принял бы за «стадия оставлена», и карточка пропала бы.
        if (rewardBusy(now)) return;
        if (now - state.returnAt < combatPeriodMs()) return;
        if (sendEnterTown(g)) {
            state.returnAt = now;
            resetPassFlag();
            addLog('[spend] в город', 'action');
        }
    }

    // Сторожевой выход в город после принудительной остановки серии (например,
    // на входе не 3 группы). Работает даже с уже выключенной автоматикой, пока
    // сцена не станет городом; сдаётся через минуту, чтобы не крутить пакет.
    function driveSpendExit(g, scene, now) {
        const started = state.spendExitAt;
        if (!started) return;
        if (scene === 'town') {
            state.spendExitAt = 0;
            state.spendExitNext = 0;
            return;
        }
        if (now - started > 60000) {
            state.spendExitAt = 0;
            state.spendExitNext = 0;
            addLog('[spend] автоматический выход в город не удался', 'warn');
            return;
        }
        if (rewardBusy(now)) {
            state.spendExitNext = now + COMBAT_RETRY_MS;
            return;
        }
        if (now - state.escapeAt < ESCAPE_GRACE_MS) {
            state.spendExitNext = state.escapeAt + ESCAPE_GRACE_MS;
            return;
        }
        if (now < state.spendExitNext) return;
        state.spendExitNext = now + COMBAT_RETRY_MS;
        if (sendEnterTown(g)) {
            state.escapeAt = now;
            state.returnAt = now;
            resetPassFlag();
            addLog('[spend] выход в город после проверки Monsters Left', 'action');
        }
    }

    // Стадия больше не пришлёт SC_StarInfo (повторный заход в уже зачищенную
    // стадию/последний слой без следующего). Если в этом заходе реально был
    // бой, проход засчитывается и серия уходит в город; иначе серия не может
    // двигаться — завершаем её, чтобы не крутить вход в пустую сцену.
    function finishSpendPass(g, scene, now, why) {
        const s = state.spend;
        if (!s.active) return;
        if (!s.fought) {
            addLog('[spend] ' + why + ': боя не было — серия завершена', 'warn');
            finishSpend(g, 'spend.stopped', { done: s.done, total: s.total });
            return;
        }
        addLog('[spend] ' + why + ': засчитываю проход и выхожу в город', 'warn');
        markStageCleared(why);
        if (!s.counted) countSpendClear(g);
        if (!s.active) return;
        driveSpendReturnHome(g, scene, now);
    }

    // новая цель сразу проверялась с чистого листа.
    function applySpendTarget(s, target) {
        s.mission = target.mission;
        s.city = target.city;
        s.enterAt = 0;
        s.at = 0;
        s.errCode = 0;
        s.errTries = 0;
        s.entryChecked = false;
        s.entrySeenAt = 0;
        state.enterErr = null;
        state.noScene = null;
    }

    // Повторный вход в зафиксированную миссию закрыт (лимит входов/сброс):
    // берём следующую доступную стадию и продолжаем ту же серию. Цель считается
    // тем же способом, что и при старте, поэтому работает и когда карта мира
    // ещё не синхронизирована (CurMissionID = 0).
    function retargetSpend(g) {
        const s = state.spend;
        const target = spendTargetOf(g);
        if (!(target.mission > 0) || !(target.city > 0)) {
            detail('spend-retarget-fail', '[spend] некуда перецеливаться: ' +
                ((target.diag || []).join(' · ') || 'нет данных'), 'warn', 5000);
            return false;
        }
        if (target.mission === s.mission && target.city === s.city) {
            detail('spend-retarget-same', '[spend] перецеливание: та же стадия ' +
                stageLabel(g, s.mission) + ' — других доступных нет', 'warn', 5000);
            return false;
        }
        addLog('[spend] стадия ' + stageLabel(g, s.mission) + ' не пускает: перецеливаюсь на ' +
            stageLabel(g, target.mission) + ' · город ' + target.city + ' · ' + target.source, 'warn');
        applySpendTarget(s, target);
        return true;
    }

    function driveSpend(g, scene) {
        const s = state.spend;
        if (!s.active) return;
        const now = Date.now();

        // SC_StarInfo/сцена уже подтвердили зачистку. Считаем ровно один раз,
        // в какой бы сцене ни оказались, и уходим в город: между проходами
        // нужен чистый сброс флагов стадии.
        if (state.clearedAt && !s.counted) {
            if (!countSpendClear(g)) return;
            if (!s.active) return;
            if (scene !== 'town') {
                driveSpendReturnHome(g, scene, now);
                return;
            }
        }

        // Серия закончена: сначала выходим в город, потом снимаем флаг.
        if (s.done >= s.total) {
            if (scene === 'town' || !scene) { finishSpend(g, 'spend.done'); return; }
            driveSpendReturnHome(g, scene, now);
            return;
        }

        const vit = vitalityOf(g);
        if (vit && vit.total <= 0) { finishSpend(g, 'spend.noVitality'); return; }
        if (state.noVitality) { finishSpend(g, 'spend.noVitalityServer'); return; }

        // Нажали Go не в городе: сначала вернуться, чтобы серия началась
        // с чистого входа в нужную стадию (цикл ещё не запускался).
        if (scene !== 'town' && !s.worldAt) {
            driveSpendReturnHome(g, scene, now);
            return;
        }

        // В городе после каждого прохода: снимаем защиту от повторного
        // «стадия пройдена» и просим карту мира.
        if (scene === 'town') {
            s.counted = false;
            state.clearedAt = 0;
            state.clearedCooldownUntil = 0;
            state.enterErr = null;
            state.enterTry = null;
            state.pendingBattle = null;
            state.fightAt = 0;
            state.escapeAt = 0;
            state.returnAt = 0;
            if (now - s.at < combatPeriodMs()) return;
            s.at = now;
            s.worldAt = now;
            if (!sendEnterWorldMap(g)) {
                detail('spend-world-fail', '[spend] не удалось отправить Enter_WorldMap', 'warn', 8000);
            }
            return;
        }

        if (scene === 'world') {
            // Стадия уже засчитана сервером (Stage cleared): вход не начнёт бой
            // и только засорит журнал. Пробуем другую доступную стадию; если её
            // нет — завершаем серию понятной строкой, а не крутим пустую сцену.
            if (stageDoneRecord(s.mission)) {
                if (retargetSpend(g)) return;
                finishSpend(g, 'spend.stageCleared', { stage: stageLabel(g, s.mission) });
                return;
            }
            // Карта мира после входа ещё получает данные и строит сцену.
            // Вход в стадию до готовности карты даёт рывок «карта → бой»,
            // при котором сцена не успевает прогрузиться.
            if (!sceneSettled(g, scene, now)) {
                detail('spend-map-wait', '[spend] жду загрузку карты мира', 'info', 5000);
                return;
            }
            // Ошибки входа и «сцена не поймана» держат паузу, чтобы не
            // крутить вход/выход и не жечь выносливость.
            const err = state.enterErr;
            if (err && num(err.mission) === s.mission && now - num(err.at) < HURDLE_FAIL_MS) {
                detail('spend-enter-wait', '[spend] вход в стадию ' + stageLabel(g, s.mission) +
                    ' на паузе после кода ' + num(err.code) + ': ещё ' +
                    Math.ceil((HURDLE_FAIL_MS - (now - num(err.at))) / 1000) + ' с', 'warn', 5000);
                return;
            }
            if (err && num(err.mission) === s.mission) {
                const code = num(err.code);
                if (s.errCode === code) s.errTries++; else { s.errCode = code; s.errTries = 1; }
                // Повторный вход в эту миссию закрыт: перецеливаемся на
                // текущую и продолжаем, иначе один Go тратил бы 1 единицу.
                if (s.errTries >= 2 && retargetSpend(g)) return;
                if (s.errTries >= 3) {
                    finishSpend(g, 'spend.enterFailed', { stage: stageLabel(g, s.mission), code });
                    return;
                }
            }
            const ns = state.noScene;
            if (ns && num(ns.mission) === s.mission && now - num(ns.at) < NO_SCENE_BACKOFF_MS) return;
            if (s.enterAt && now - s.enterAt < Math.max(3000, STAGE_SETTLE_MS)) return;
            if (now - s.at < combatPeriodMs()) return;
            s.at = now;
            state.enterTry = { city: s.city, mission: s.mission, clamped: false, at: now };
            if (sendEnterHurdle(g, null, { city: s.city, mission: s.mission })) {
                s.enterAt = now;
                s.errCode = 0;
                s.errTries = 0;
                state.battleScene = null;
                s.groups = -1;
                s.groupsAt = now;
                s.entryChecked = false;
                s.entrySeenAt = 0;
                s.fought = false;
                s.layerFails = 0;
                s.layerSince = 0;
                addLog('[spend] вход в стадию ' + stageLabel(g, s.mission) + ' · город ' + s.city +
                    ' · проход ' + (s.done + 1) + '/' + s.total +
                    ' · выносливость ' + vitalityText(vit), 'action');
            } else {
                detail('spend-enter-fail', '[spend] не удалось отправить Enter_Hurdle', 'warn', 8000);
            }
            return;
        }

        if (scene === 'battle') {
            // Оценка уже пройденной стадии (SC_StarInfo сразу после входа, без
            // боя) пометила миссию: дальше вход бессмысленен. Завершаем серию
            // без проверки «Monsters Left ? вместо 3» и выходим в город.
            if (stageDoneRecord(s.mission)) {
                finishSpend(g, 'spend.stageCleared', { stage: stageLabel(g, s.mission) });
                return;
            }
            // Боевая сцена только что появилась: ждём загрузки ресурсов и
            // отрисовки монстров. Иначе «Monsters Left» читается раньше,
            // чем сцена готова, и серия ошибочно считает вход плохим.
            if (!sceneSettled(g, scene, now)) {
                detail('spend-battle-wait', '[spend] жду загрузку боевой сцены', 'info', 5000);
                return;
            }
            const battle = state.battleScene;
            let groups = -1, pass = false, rawPass = false, door = false, mission = 0;
            const shown = (o) => !!(o && (o.Visible || o.visible));
            try {
                if (battle) {
                    if (battle.FGroupMonsterVect != null) groups = num(battle.FGroupMonsterVect.length, -1);
                    rawPass = !!battle.FIsPass;
                    pass = rawPass || shown(battle.FPassNodalWindow);
                    door = shown(battle.FPassDoor);
                    mission = sceneMissionOf(battle);
                }
            } catch { /* ignore */ }

            // Сервер открыл другую стадию (устаревшая сцена/чужой переход):
            // не жжём проход не туда, а сразу выходим и перецеливаемся.
            if (mission > 0 && mission !== s.mission) {
                const bp = blockPointOf(g, mission);
                const city = num(bp && bp.Campaign);
                if (city > 0) {
                    addLog('[spend] открыта миссия ' + stageLabel(g, mission) + ', нужна ' +
                        stageLabel(g, s.mission) + ': перецеливаюсь на открытую ' +
                        stageLabel(g, mission) + ' · город ' + city, 'warn');
                    applySpendTarget(s, { mission, city });
                } else if (!retargetSpend(g)) {
                    finishSpend(g, 'spend.wrongMission', { stage: stageLabel(g, mission) });
                }
                forceReturnToTown(g, 'трата стамины: чужая миссия');
                return;
            }

            // Протухший FIsPass от прошлой стадии: пока в слое есть монстры,
            // стадия точно не пройдена.
            if (groups > 0 && pass) {
                try {
                    if (battle.FIsPass) battle.FIsPass = false;
                    if (battle.FPassNodalWindow) battle.FPassNodalWindow.visible = false;
                } catch { /* ignore */ }
                rawPass = false;
                pass = false;
            }

            // Обязательное условие серии «Потратить стамину»: на входе в
            // стадию должно быть ровно 3 группы (Monsters Left: 3). Проверяем
            // один раз за заход, чтобы волны 3 → 2 → 1 не считались ошибкой.
            if (battle && !s.entryChecked) {
                if (!s.entrySeenAt) s.entrySeenAt = now;
                const expectedGroups = SPEND_REQUIRED_GROUPS;
                if (groups === expectedGroups) {
                    s.entryChecked = true;
                    detail('spend-entry-groups', '[spend] вход подтверждён: Monsters Left ' +
                        groups + ' — условие выполнено', 'ok');
                } else if (groups > 0 || now - s.entrySeenAt >= Math.max(3000, STAGE_SETTLE_MS)) {
                    abortSpendBadGroups(g, groups);
                    return;
                } else {
                    detail('spend-entry-wait', '[spend] жду Monsters Left для проверки входа: ' +
                        (groups < 0 ? 'сцена ещё не отдала число' : 'текущее ' + groups), 'info', 5000);
                    return;
                }
            }

            // Зачистка уже посчитана/подтверждена: просто уходим в город.
            if (state.clearedAt) {
                driveSpendReturnHome(g, scene, now);
                return;
            }

            if (pass && groups === 0) {
                if (markStageCleared('трата стамины: сцена пройдена', sceneMissionOf(battle))) {
                    countSpendClear(g);
                }
                if (!s.active) return;
                driveSpendReturnHome(g, scene, now);
                return;
            }

            if (!battle) {
                // Сцену не поймали: вслепую не воюем. Даём время, затем
                // выходим в город и помечаем миссию, чтобы не крутиться.
                if (!s.groupsAt) s.groupsAt = now;
                if (now - s.groupsAt >= BLIND_RECOVER_MS) {
                    state.noScene = { at: now, mission: s.mission };
                    addLog('[spend] боевая сцена не поймана: выход в город без боя', 'warn');
                    s.groupsAt = now;
                    forceReturnToTown(g, 'трата стамины: сцена не поймана');
                }
                return;
            }
            if (!s.groupsAt) s.groupsAt = now;

            if (groups > 0) {
                // Волна сменилась: сервер снял группу с площадки после боя
                // (TurnBackBattleScene → FGroupMonsterVect.shift), значит
                // предыдущий бой закончился. Это новая волна той же стадии:
                // разрешаем BattleStart сразу, не дожидаясь FIGHT_GUARD_MS,
                // иначе оставшиеся волны (Monsters Left 2 → 1) так и стоят.
                if (groups !== s.groups) {
                    if (s.groups > 0) {
                        addLog('[spend] волна зачищена: осталось групп ' + groups +
                            ' · стадия ' + stageLabel(g, s.mission), 'info');
                    }
                    s.groups = groups;
                    s.groupsAt = now;
                    s.battleAt = 0;
                    s.layerFails = 0;
                    s.layerSince = 0;
                }
                // Сцена не меняется очень долго: бой фактически завис (чаще
                // всего после залипшей загрузки ресурсов). Не ждём вечно —
                // останавливаем серию с понятной строкой в журнале, чтобы
                // оставшаяся выносливость не сгорела на мёртвой стадии.
                if (s.groupsAt && now - s.groupsAt >= FIGHT_STUCK_MS) {
                    const visible = (typeof document === 'undefined' || !document ||
                        document.visibilityState !== 'hidden');
                    if (visible) {
                        addLog('бой завис: группы ' + groups + ' не меняются ' +
                            Math.round((now - s.groupsAt) / 1000) + ' с — выхожу в город',
                            'warn');
                        state.fightStuck = { at: now, mission: s.mission };
                        finishSpend(g, 'spend.stopped',
                            { done: s.done, total: s.total }, 'трата стамины: бой завис');
                        return;
                    }
                }
                // Бой уже подтверждён сервером и та же волна ещё стоит — новый
                // BattleStart не нужен: на один kill уходила бы лишняя единица.
                if (state.fightAt && now - state.fightAt < FIGHT_GUARD_MS &&
                    (state.fightGroups < 0 || state.fightGroups === groups)) {
                    return;
                }
                const pb = state.pendingBattle;
                if (pb && pb.mission === s.mission && now - pb.at < BATTLE_RESEND_MS) return;
                if (now - s.battleAt < BATTLE_RESEND_MS) return;
                s.battleAt = now;
                if (sendBattleStart(g, 0)) {
                    state.pendingBattle = null;
                    state.stats.battles++;
                    s.fought = true;
                    addLog('[spend] бой: стадия ' + stageLabel(g, s.mission) + ', групп ' + groups +
                        ' · выносливость ' + vitalityText(vitalityOf(g)), 'action');
                }
                return;
            }

            // Монстров нет: ждём дверь и просим следующий слой.
            if (groups !== s.groups) {
                s.groups = groups;
                s.groupsAt = now;
                s.battleAt = 0;
                s.layerSince = now;
                s.layerFails = 0;
                // Слой опустел: подтверждение прошлого боя больше не защищает
                // первый бой следующего слоя (там снова группы монстров).
                state.fightAt = 0;
                state.pendingBattle = null;
            }
            if (!door) {
                // Дверь не появилась. Даём клиенту дорисовать сцену после
                // последнего боя, затем считаем стадию пройденной и уходим,
                // а не висим на «Monsters Left:0».
                if (now - s.groupsAt < Math.max(STAGE_SETTLE_MS * 2, 6000)) return;
                finishSpendPass(g, scene, now, 'слой без монстров и без двери');
                return;
            }
            // Сервер уже отказал в следующем слое: слоёв больше нет (так
            // бывает при повторном заходе в уже зачищенную стадию — StarInfo
            // не приходит, а дверь ведёт в никуда). Засчитываем проход.
            if (num(s.layerFails) >= 2) {
                finishSpendPass(g, scene, now, 'следующего слоя нет');
                return;
            }
            if (now - s.at >= LAYER_RETRY_MS) {
                s.at = now;
                if (sendEnterNextLayer(g)) {
                    state.stats.layers++;
                    addLog('[spend] следующий слой: стадия ' + stageLabel(g, s.mission), 'action');
                }
            }
            // Страховка, если сервер вообще молчит на запрос слоя.
            if (s.layerSince && now - s.layerSince >= STALL_ESCAPE_MS) {
                finishSpendPass(g, scene, now, 'слой не открылся');
            }
            return;
        }

        // Неизвестная сцена — просим карту мира/город.
        if (now - s.at >= combatPeriodMs()) {
            s.at = now;
            if (!sendEnterWorldMap(g)) sendEnterTown(g);
        }
    }

    // Приём/сдача задания. Сначала отправляем штатный пакет (в игре кнопка
    // работает именно так, когда персонаж уже у NPC). В обычном режиме, если
    // задание не ушло из списка за ACTION_RETRY_MS, сервер, скорее всего,
    // требует близости NPC — переходим к навигации «Go!», как это делает клиент
    // в HandleCanAccpetTaskClick. В мгновенном (`cfg.instant`) — не ходим:
    // только повторяем пакет, а после отказа сервера выдерживаем паузу.
    // `force` — ручная кнопка «Принять/Сдать все».
    function driveQuest(g, snap, action, prefix, force) {
        const now = Date.now();
        const key = prefix + snap.id;
        const rec = state.pending.get(key);
        const verb = action === ACTION_COMPLETE ? 'сдать' : 'принять';
        const instant = !!cfg.instant;
        const searching = !!(g.SLogicsCore && g.SLogicsCore.AutoSearching);

        // Ни приём, ни ручная кнопка не берут задание выше уровня персонажа:
        // клиент в этом случае показывает «Cannot receive», а сервер всё
        // равно откажет. Проверка стоит здесь, чтобы её нельзя было обойти
        // вызовом driveQuest напрямую (API/тесты/будущие кнопки).
        if (action === ACTION_ACCEPT) {
            const charLevel = charLevelOf(g);
            if (levelBlocked(snap, charLevel)) {
                detail('lvl-gate:' + snap.id, '[gate] ' + questLabel(snap) +
                    ' не принято: нужен уровень ' + snap.level +
                    ', персонаж ' + charLevel, 'warn', 60000);
                return;
            }
        }

        // Нет отметки (или ручная кнопка) — сразу шлём штатный пакет.
        if (force || !rec) {
            if (sendQuestAction(g, action, snap.id)) {
                state.pending.set(key, { at: now, stage: 'packet', tries: 1 });
                addLog((instant ? 'мгновенно ' : '') + verb + ': ' + questLabel(snap), 'action');
            }
            return;
        }

        if (instant) {
            // Никакой ходьбы: только повтор запроса. После отказа сервера
            // (ResultCode != 0) — длинная пауза, чтобы не спамить.
            const wait = rec.fail ? INSTANT_FAIL_MS : INSTANT_RETRY_MS;
            if (now - rec.at < wait) return;
            if (sendQuestAction(g, action, snap.id)) {
                rec.fail = 0;
                rec.at = now;
                rec.tries = (rec.tries || 1) + 1;
                addLog('повтор ' + verb + ' (мгновенно): ' + questLabel(snap), 'action');
            }
            return;
        }

        if (rec.stage === 'packet') {
            // Пакет не убрал задание за TTL — сервер ждёт близости NPC, идём к нему.
            if (now - rec.at > ACTION_RETRY_MS) {
                if (goQuest(g, snap.q)) {
                    state.pending.set(key, { at: now, stage: 'nav' });
                    addLog(verb + ' → к NPC: ' + questLabel(snap), 'action');
                }
            }
            return;
        }

        // stage === 'nav': пока идём — только следим, чтобы навигация не встала.
        if (searching) {
            if (now - rec.at > GO_RETRY_MS) {
                if (goQuest(g, snap.q)) {
                    rec.at = now;
                    addLog('к NPC (повтор): ' + questLabel(snap));
                }
            }
            return;
        }

        // Дошли до NPC (навигация встала) — пробуем пакет ещё раз.
        if (now - rec.at > ACTION_RETRY_MS) {
            if (sendQuestAction(g, action, snap.id)) {
                state.pending.set(key, { at: now, stage: 'packet' });
                addLog('у NPC, ' + verb + ': ' + questLabel(snap));
            } else {
                rec.at = now;
            }
        }
    }

    function questStateLabel(value) {
        switch (num(value, -1)) {
        case STATE_ACCEPT: return 'доступно';
        case STATE_TASKING: return 'в работе';
        case STATE_TASKBACK: return 'к сдаче';
        case STATE_ALREADYBACK: return 'завершено';
        default: return '?';
        }
    }

    // Идёт загрузка первичных ресурсов игры (стартовая, вход в боевую сцену и
    // т.п.). Клиент считает их через SResourcesCore.PrimaryCount: пока он больше
    // нуля, на экране висит «Loading Game Resources» и сцена ещё не готова.
    // TProcessorLoading и TProcessorBattleLoading завершаются ровно тогда, когда
    // PrimaryCount обнулился. Если SResourcesCore ещё нет — тоже считаем, что
    // грузится.
    function resourcesLoading(g) {
        try {
            const rc = g && g.SResourcesCore;
            if (!rc) return true;
            if (rc.LoadingPrimary) return true;
        } catch { return true; }
        return false;
    }

    // Готовность к первому действию: первичные ресурсы догружены и база миссий
    // BlockPoint уже разобрана. До этого первые решения строились бы на пустых
    // данных (нет BlockPoint, CurMissionID 0, пустые звёзды).
    function resourcesLoaded(g) {
        if (!g) return false;
        if (resourcesLoading(g)) return false;
        try {
            const bin = blockPointBinOf(g);
            if (!bin || !(num(bin.Count, 0) > 0)) return false;
        } catch { return false; }
        return true;
    }

    // Сцена готова к действиям. После смены сцены клиент ещё дорисовывает её:
    // карта мира получает данные миссий отдельным пакетом (`FIsInit`), боевая
    // сцена — монстров и дверь. Пока это не произошло, пакеты входа/боя не шлём.
    function sceneSettled(g, scene, now) {
        if (!scene) return false;
        if (resourcesLoading(g)) return false;
        const age = state.sceneAt ? now - num(state.sceneAt) : Infinity;
        if (scene === 'world') {
            // `FIsInit` = TProcessorWorldMap разобрал SC_WorldMapInfo и построил
            // карту. Если процессор не поймали — не блокируем навсегда.
            let init = null;
            try { init = state.world ? !!state.world.FIsInit : null; } catch { init = null; }
            if (init === false && age < WORLD_READY_TIMEOUT_MS) return false;
            return age >= WORLD_SETTLE_MS;
        }
        if (scene === 'battle') {
            // Боевая сцена создаётся только после загрузки ресурсов боя.
            if (!state.battleScene) return false;
            return age >= BATTLE_SETTLE_MS;
        }
        return true;
    }

    // ------------------------------------------------------------------ цикл
    function evaluateTick(g, opts) {
        const now = Date.now();
        const manual = (opts && opts.manual) || '';
        if (!g) { setStatus('ожидание игры', '', { statusKey: 'status.waitingGame' }); return; }
        ensurePatched(g);
        syncBattleSkip();
        // Окно итога боя: в кампании клиент ждёт Confirm, без него не
        // снимается убитая группа и не начинается следующая волна.
        confirmBattleResult();
        // Окно награды (три карточки): выбираем и закрываем сами, иначе серия
        // стамины уходит в следующую стадию, не забрав награду.
        autoPickReward(g);

        const ch = characterOf(g);
        if (!ch) { setStatus('ожидание персонажа', '', { statusKey: 'status.waitingChar' }); return; }

        const quests = collectQuests(ch);
        state.available = quests.available;
        state.current = quests.current;
        state.availableCount = quests.available.length;
        state.currentCount = quests.current.length;
        state.hasData = state.availableCount + state.currentCount > 0;

        // Забываем отметки о заданиях, которых больше нет в списках (сервер их
        // принял/сдал). Записи по актуальным заданиям живут, пока задание не
        // уйдёт из списка — так работает переход «пакет → навигация к NPC».
        try {
            const active = new Set();
            for (const snap of state.available) active.add('a:' + snap.id);
            for (const snap of state.current) active.add('c:' + snap.id);
            for (const key of state.pending.keys()) {
                if (!active.has(key)) state.pending.delete(key);
            }
            for (const id of state.combat.keys()) {
                if (!active.has('c:' + id)) state.combat.delete(id);
            }
        } catch { /* ignore */ }

        const prePhase = !!state.spendPre.active;
        const autoOn = !!cfg.master || prePhase;
        const verbose = autoOn || !!manual;
        const charLevel = charLevelOf(g, ch);
        if (charLevel > 0) state.charLevel = charLevel;
        const scene = sceneOf(g);
        if (scene !== state.sceneSeen) {
            state.sceneSeen = scene;
            state.sceneAt = now;
        }
        const vitNow = vitalityOf(g);
        trackVitality(vitNow);
        // Первичная прогрузка ресурсов: не трогаем сцену и задания, пока игра
        // не отдала базу миссий и не завершила стартовые загрузки. Иначе первый
        // же квест-шаг уходит в пустую карту (CurMissionID 0, звёзды 0), и все
        // дальнейшие решения строятся на неверных данных. На старте ждём один раз
        // (BlockPoint + известная сцена), а дальше — каждую подгрузку первичных
        // ресурсов, в том числе вход в боевую сцену.
        if (!state.resourcesReady) {
            if (!state.bootSince) state.bootSince = now;
            const bootLong = now - num(state.bootSince) > 30000;
            const sceneKnown = !!scene && scene !== 'unknown';
            if ((!sceneKnown || !resourcesLoaded(g)) && !bootLong) {
                setStatus('ожидание загрузки ресурсов', '', { statusKey: 'status.waitingData' });
                return;
            }
            state.resourcesReady = true;
            addLog('ресурсы игры загружены — начинаю работу', 'ok');
        } else if (resourcesLoading(g)) {
            // Вход в боевую сцену и прочие подгрузки: на экране «Loading Game
            // Resources», сцена ещё не готова — не шлём пакеты поверх лоадера и
            // не начинаем бой, пока игра не догрузит ресурсы. Защита от залипшего
            // счётчика: если загрузка висит дольше минуты, продолжаем работу.
            if (!state.loadSince) state.loadSince = now;
            // Пока не прошла минута — честно ждём лоадер. После минуты счётчик
            // считаем залипшим и работаем дальше; отметку не сбрасываем, иначе
            // следующий тик снова завёл бы новый отсчёт и модуль замирал бы
            // навсегда в режиме «один тик в минуту». Сброс — только когда
            // загрузка реально завершилась (ветка else ниже).
            if (now - num(state.loadSince) <= 60000) {
                setStatus('ожидание загрузки ресурсов', '', { statusKey: 'status.waitingData' });
                return;
            }
        } else if (state.loadSince) {
            state.loadSince = 0;
        }
        // Принудительно остановленная серия стамины может оставить героя в
        // бою: доводим выход в город, даже когда автоматика уже выключена.
        if (state.spendExitAt) driveSpendExit(g, scene, now);
        // Подробная картина тика: сцена, открытая миссия, авто-поиск пути.
        // Ключи в формате key=value — по ним ИИ/диагностика находит проблему
        // без догадок: сцена, миссия, уровень персонажа и остаток выносливости.
        let pos = -1;
        try { pos = num(g.SLogicsCore.Character.RoleSencePosition, -1); } catch { /* ignore */ }
        detail('scene', '[scene] сцена=' + (scene || 'unknown') + ' pos=' + pos +
            ' mission=' + curMissionId(g) + ' autoSearch=' +
            (g.SLogicsCore && g.SLogicsCore.AutoSearching ? '1' : '0') +
            ' level=' + (charLevel || '?') +
            ' выносливость=' + vitalityText(vitNow));
        // Список заданий пишем при изменении состава/состояния/прогресса.
        detail('list-current', 'текущие (' + state.currentCount + '): ' +
            (state.current.map(snapDigest).join(' | ') || '—'));
        detail('list-available', 'доступные (' + state.availableCount + '): ' +
            (state.available.map(snapDigest).join(' | ') || '—'));
        if (state.enterErr) {
            detail('enter-err', 'последний отказ входа: миссия ' + num(state.enterErr.mission) +
                ', код ' + num(state.enterErr.code) +
                ', ' + Math.ceil((now - num(state.enterErr.at)) / 1000) + ' с назад', 'warn', 8000);
        }
        // Ручная «трата стамины» полностью перехватывает управление: пока
        // серия активна, авто-квесты не трогают сцену, иначе два драйвера
        // начнут спорить за один бой и жечь выносливость дважды.
        if (state.spend.active) {
            driveSpend(g, scene);
            const s = state.spend;
            if (s.active) {
                setStatus('трата стамины', stageLabel(g, s.mission) + ': ' + s.done + '/' + s.total, {
                    statusKey: 'status.spending',
                    reasonKey: 'reason.spend',
                    reasonVars: { stage: stageLabel(g, s.mission), done: s.done, total: s.total },
                });
            }
            if (manual) addLog('ручная команда: ' + manual, 'action');
            return;
        }
        // Кнопка Go! сначала выполняет задания. Пока фаза активна, квестовый
        // драйвер работает как при включённой автоматике; как только
        // выполнимых заданий не осталось (или прогресс встал), запускаем
        // обычную серию траты выносливости.
        if (state.spendPre.active) {
            const pre = state.spendPre;
            const scan = preQuestScan(g, charLevel, scene + ':' + pos);
            if (scan.sig !== pre.sig) {
                pre.sig = scan.sig;
                pre.sigAt = now;
            }
            if (!scan.actionable) {
                pre.active = false;
                addLog('[spend] задания выполнены — запускаю трату выносливости', 'action');
                startSpend(g, pre.amount);
                notifyHub();
                updatePanel();
                return;
            }
            if (pre.sigAt && now - pre.sigAt >= PRE_QUEST_STALL_MS) {
                pre.active = false;
                addLog('[spend] задания не продвигаются — перехожу к трате выносливости', 'warn');
                startSpend(g, pre.amount);
                notifyHub();
                updatePanel();
                return;
            }
            // Задания принимаются и сдаются в городе. Если персонаж стоит на
            // карте мира без авто-поиска и без свежей попытки входа в стадию —
            // возвращаем его в город, иначе фаза простоит до таймаута.
            const searching = !!(g.SLogicsCore && g.SLogicsCore.AutoSearching);
            const entering = state.enterTry && now - num(state.enterTry.at) < HURDLE_FAIL_MS;
            if (scene === 'world' && !searching && !entering) {
                forceReturnToTown(g, 'сначала задания');
            }
        }
        // Хвост серии стамины: выход в город мог быть отложен ради карточки
        // награды. Докручиваем его и при выключенной автоматике, иначе герой
        // остался бы на экране пройденной стадии.
        if (num(state.spend.endedAt) > 0 && now - num(state.spend.endedAt) < 15000 &&
            scene === 'battle' && !rewardBusy(now)) {
            driveSpendReturnHome(g, scene, now);
        }
        // Если стадия пройдена — сначала возвращаемся в город, и только потом
        // трогаем задания. Приём/сдача вне города (бой/карта мира) блокируются,
        // чтобы не спорить с боевой сценой; ручные кнопки работают всегда.
        const returning = driveReturnHome(g, scene, quests);
        const inTown = !scene || scene === 'town';
        const allowQuests = !!manual || (inTown && !returning);
        const canAccept = allowQuests && (manual === 'accept' || ((autoOn && cfg.autoAccept) || prePhase));
        const canComplete = allowQuests && (manual === 'complete' || ((autoOn && cfg.autoComplete) || prePhase));
        const canGo = allowQuests && (manual === 'go' || ((autoOn && cfg.autoGo) || prePhase));

        // 1. Разбираем текущие задания по типу и прогрессу.
        //    Готовые к сдаче (STATE_TASKBACK) — сдаём.
        //    Kill-задания с недобитым прогрессом — сначала бой, без сдачи.
        //    Остальные активные — только «мгновенная» сдача, если сервер это
        //    разрешает; иначе их ведёт шаг 3.
        const fightTargets = [];
        let blockedStageCount = 0;
        const blockedStageLabels = [];
        for (const snap of state.current) {
            if (snap.state === STATE_TASKBACK) {
                if (verbose) {
                    detail('dec:' + snap.id, '[quest] ' + questLabel(snap) +
                        ': state=' + snap.state + ' (к сдаче) → complete', 'info', 20000);
                }
                if (canComplete) driveQuest(g, snap, ACTION_COMPLETE, 'c:', manual === 'complete');
                continue;
            }
            if (snap.state !== STATE_TASKING) continue;
            const decision = decideQuest(snap);
            if (decision === 'fight') {
                const target = stageTargetOf(g, snap);
                const need = killRemaining(snap);
                // Сервер уже засчитал стадию (Stage cleared): вход
                // не начнёт бой и не сдвинет kill-цель. Ведём следующее боевое
                // задание, а в журнал пишем одну сводку на все такие задания.
                // Это не «выбрасывание» заданий: они остаются в списке и
                // повторяются после Reset или истечения паузы.
                if (stageDoneOf(g, snap)) {
                    blockedStageCount++;
                    if (blockedStageLabels.length < 3) {
                        blockedStageLabels.push(stageLabel(g, target.mission));
                    }
                    continue;
                }
                if (verbose) {
                    detail('dec:' + snap.id, '[quest] ' + questLabel(snap) +
                        ': state=' + snap.state + ' event=' + snap.eventType +
                        ' kill=' + (questProgress(snap) || '?') +
                        ' lvl=' + snap.level + ' → fight' +
                        '; stage city=' + target.city + ' mission=' + target.mission +
                        (target.clamped ? ' (clamped ' + num(snap.campId) +
                            '→' + target.cur + ')' : '') +
                        '; energy_need=' + (need > 0 ? need : '?') +
                        ' (1 бой = 1 выносливость)', 'info', 20000);
                }
                fightTargets.push(snap);
                continue;
            }
            if (verbose) {
                detail('dec:' + snap.id, '[quest] ' + questLabel(snap) +
                    ': state=' + snap.state + ' event=' + snap.eventType +
                    ' lvl=' + snap.level + ' → ' + decision, 'info', 20000);
            }
            // В мгновенном режиме неизвестный тип тоже пробуем закрыть пакетом:
            // сервер сам ответит ResultCode, а backoff не даст спамить.
            // Kill-задания сюда не попадают — их ведёт бой.
            const tryPacket = decision === 'complete' || (decision === 'navigate' && cfg.instant);
            if (tryPacket && canComplete && (cfg.instant || manual === 'complete')) {
                driveQuest(g, snap, ACTION_COMPLETE, 'c:', manual === 'complete');
            } else if (tryPacket && verbose) {
                detail('skip:' + snap.id, '[quest] пропуск сдачи ' + questLabel(snap) +
                    ': сцена=' + (scene || '?') + ' town=' + (inTown ? '1' : '0') +
                    ' returning=' + (returning ? '1' : '0') +
                    ' complete=' + (canComplete ? '1' : '0') +
                    ' mode=' + (cfg.instant ? 'instant' : 'walk'), 'warn', 20000);
            }
        }

        // Сводка по недоступным боевым заданиям: одна строка вместо сотни
        // одинаковых «Stage cleared» в журнале. Задания не выбрасываются —
        // вернёмся к ним после Reset или повторной попытки.
        if (blockedStageCount > 0) {
            detail('stage-done-all', '[quest] стадий недоступно (Stage cleared): ' +
                blockedStageCount +
                (blockedStageLabels.length ? ' (' + blockedStageLabels.join(', ') + ')' : '') +
                ' — обхожу до повторной попытки', 'warn', 3600000);
        }

        // 1a. Бой по kill-заданию. Ведём только его, чтобы не перебивать
        //     AutoSearchQuest другой целью. Сдача произойдёт на следующем
        //     тике, когда сервер обновит CurrentfKillTime до KillTime.
        let activity = '';
        let activityKey = '';
        let activityVars = null;
        const fightTarget = fightTargets[0];
        if (fightTargets.length > 1 && verbose) {
            detail('fight-order', '[queue] kill-заданий=' + fightTargets.length +
                ', веду=' + questLabel(fightTargets[0]) + '; ждут: ' +
                fightTargets.slice(1).map(questLabel).join(', '), 'warn', 20000);
        }
        // Бой не зависит от того, можно ли сейчас принима/сдавать: он идёт и
        // на карте мира, и в боевой сцене.
        const fighting = !!(fightTarget && cfg.autoFight && (autoOn || !!manual));
        if (fighting && !returning) {
            driveCombat(g, fightTarget);
            const progress = questProgress(fightTarget);
            if (state.noVitality) {
                activity = 'нет выносливости (' + vitalityText(vitalityOf(g)) + '), жду восстановления';
                activityKey = 'reason.noVitality';
                activityVars = { value: vitalityText(vitalityOf(g)) };
            } else {
                activity = 'нужен бой: ' + questLabel(fightTarget) + (progress ? ' (' + progress + ')' : '');
                activityKey = 'reason.fight';
                activityVars = { quest: questLabel(fightTarget), progress: progress ? ' (' + progress + ')' : '' };
            }
        } else if (returning) {
            activity = 'возврат в город';
            activityKey = 'reason.returning';
        } else if (fightTarget) {
            const progress = questProgress(fightTarget);
            activity = 'бой выключен: ' + questLabel(fightTarget) + (progress ? ' (' + progress + ')' : '');
            activityKey = 'reason.fightOff';
            activityVars = { quest: questLabel(fightTarget), progress: progress ? ' (' + progress + ')' : '' };
        }

        // Стоим на боевой платформе, но вести бой нечем/незачем: клиент в
        // такой ситуации выходит только по «Back → Back to City». Без этого
        // шага персонаж залипает на экране результата, и автоматика молчит.
        if (autoOn && scene === 'battle' && !fighting && !returning) {
            if (state.clearedAt) {
                forceReturnToTown(g, 'стадия пройдена');
            } else {
                if (!state.battleIdleSince) state.battleIdleSince = now;
                if (now - state.battleIdleSince >= STALL_ESCAPE_MS) {
                    forceReturnToTown(g, 'нет активного боя');
                }
            }
        } else if (scene !== 'battle') {
            state.battleIdleSince = 0;
        }

        // 2. Принимаем доступные задания (STATE_ACCEPT).
        if (canAccept) {
            for (const snap of state.available) {
                if (levelBlocked(snap, charLevel)) {
                    detail('lvl-gate:' + snap.id, '[gate] ' + questLabel(snap) +
                        ' не принято: нужен уровень ' + snap.level +
                        ', персонаж ' + charLevel, 'warn', 60000);
                    continue;
                }
                driveQuest(g, snap, ACTION_ACCEPT, 'a:', manual === 'accept');
            }
        }

        // 3. В обычном режиме ведём персонажа к цели текущего задания. В
        // мгновенном — не ходим вообще: задания закрываются только запросами
        // (ручная кнопка «Go!» работает всегда). Kill-задания сюда не попадают:
        // их ведёт driveCombat выше.
        if (!fighting && canGo && (!cfg.instant || manual === 'go')) {
            const target = state.current.find((snap) =>
                snap.state === STATE_TASKING && decideQuest(snap) !== 'fight');
            if (target) {
                const idle = !(g.SLogicsCore && g.SLogicsCore.AutoSearching);
                const due = manual === 'go' || idle || (now - state.goAt > GO_RETRY_MS);
                if (due && goQuest(g, target.q)) {
                    state.goId = target.id;
                    state.goAt = now;
                    addLog('вести: ' + questLabel(target), 'action');
                }
            }
        }

        if (manual) addLog('ручная команда: ' + manual, 'action');

        if (state.spendPre.active) {
            setStatus('сначала квесты', state.availableCount + ' доступно · ' +
                state.currentCount + ' текущих · затем стамина', {
                statusKey: 'status.spendPre',
                reasonKey: 'reason.spendPre',
                reasonVars: { available: state.availableCount, current: state.currentCount },
            });
        } else if (!autoOn && !manual) {
            setStatus('пауза', 'авто выключено', {
                statusKey: 'status.paused', reasonKey: 'reason.autoOff',
            });
        } else if (!state.proc) {
            setStatus('работает', 'процессор заданий ещё не найден', {
                statusKey: 'status.running', reasonKey: 'reason.noProc',
            });
        } else {
            const fallback = (cfg.instant ? 'мгновенно' : 'с переходом') + ' · ' +
                state.availableCount + ' доступно · ' + state.currentCount + ' текущих';
            let reasonKey = activityKey;
            let reasonVars = activityVars;
            if (!reasonKey) {
                reasonKey = cfg.instant ? 'reason.modeInstant' : 'reason.modeWalk';
                reasonVars = { available: state.availableCount, current: state.currentCount, extra: '' };
            }
            setStatus('работает', activity || fallback, {
                statusKey: 'status.running', reasonKey, reasonVars,
            });
        }
    }

    // ------------------------------------------------------------------ панель
    let panel = null;
    let panelLang = '';
    let panelHostCache = null;
    const el = {};

    function panelHost() {
        if (panelHostCache) {
            try {
                if (panelHostCache.doc && panelHostCache.doc.documentElement) return panelHostCache;
            } catch { /* ignore */ }
            panelHostCache = null;
        }
        let doc = document;
        let view = win;
        try {
            if (win.top && win.top !== win && win.top.document) {
                doc = win.top.document;
                view = win.top;
            }
        } catch { /* cross-origin */ }
        panelHostCache = { doc, view };
        return panelHostCache;
    }

    // Заставка «Learning new ninjutsu......»: DOM-лоадер игры #nwl (чёрный
    // экран с полосой прогресса) и обложка сайта #gload вокруг iframe.
    // После старта игры лоадер иногда не получает команду «done» и остаётся
    // поверх карты/боя. Прячем оба элемента классом `aq-game-live` на <html>:
    // класс ставится, когда игра действительно захвачена, и переживает
    // пересоздание лоадера (переподключение, повторная загрузка сцены).
    // Ошибки загрузки остаются видимыми: .nwl-problem у лоадера, #glmsg
    // (с кнопкой Reload) у обложки. :has в древних браузерах не работает —
    // там ошибка просто останется скрытой вместе с лоадером.
    const OVERLAY_CSS =
        'html.aq-game-live #nwl{display:none!important;visibility:hidden!important;}' +
        'html.aq-game-live #nwl:has(.nwl-problem:not([hidden])){display:block!important;visibility:visible!important;}' +
        'html.aq-game-live #gload{display:none!important;visibility:hidden!important;}' +
        'html.aq-game-live #gload:has(.gl-msg:not([hidden])){display:block!important;visibility:visible!important;}';

    // Стиль ставим сразу, ещё до появления namespace игры: у залипшего лоадера
    // namespace уже есть, а раньше CSS инжектился только из tick() после
    // localGame(), поэтому при «свежей» загрузке его не было вовсе. Страница
    // может пересоздать <head> — поэтому проверяем сам элемент, а не флаг.
    function ensureOverlayStyle() {
        try {
            const doc = typeof document !== 'undefined' ? document : null;
            if (!doc || !doc.documentElement) return false;
            if (doc.getElementById('aq-overlay-hide')) return true;
            const style = doc.createElement('style');
            style.id = 'aq-overlay-hide';
            style.textContent = OVERLAY_CSS;
            (doc.head || doc.documentElement).appendChild(style);
            return true;
        } catch { return false; }
    }

    // Игра запущена — заставку можно убирать. Класс на <html> надёжнее
    // inline-стиля: лоадер сам выставляет свои стили, а класс никто не трогает.
    function markGameLive(label) {
        try {
            const root = typeof document !== 'undefined' && document && document.documentElement;
            if (!root || root.classList.contains('aq-game-live')) return false;
            root.classList.add('aq-game-live');
            if (label) addLog(label, 'info');
            return true;
        } catch { return false; }
    }

    let overlayProbeAt = 0;
    // Вызывается из tick() в каждом окне, ДО проверки localGame(): в игровом
    // iframe ставит класс по живому namespace, в родителе — когда игра уже
    // работает в дочернем (same-origin) iframe, чтобы обложка #gload не висела
    // поверх боя. В родителе обход frames не бесплатный — не чаще раза в 1.5 с.
    function maintainOverlays(own) {
        ensureOverlayStyle();
        if (own) {
            markGameLive('игра запущена: заставка загрузки скрыта');
            return;
        }
        const doc = (typeof document !== 'undefined' && document) ? document : null;
        const root = doc && doc.documentElement;
        if (!root || root.classList.contains('aq-game-live')) return;
        const now = Date.now();
        if (now - overlayProbeAt < 1500) return;
        overlayProbeAt = now;
        try {
            if (!doc.getElementById('gload')) return;
            if (getGameDeep()) markGameLive('');
        } catch { /* ignore */ }
    }

    // Совместимое имя для API/тестов: поставить стиль и, если игра уже есть,
    // сразу убрать заставку.
    function installOverlayHider(own) {
        ensureOverlayStyle();
        let game = own;
        if (game === undefined) {
            try { game = localGame(); } catch { game = null; }
        }
        if (game) markGameLive('игра запущена: заставка загрузки скрыта');
    }

    function isGameFrame() {
        try { return !!looksLikeGame(getGame()); } catch { return false; }
    }

    function staminaValue(v, lang) {
        if (!v) return trKey('stamina.unknown', null, lang);
        const buff = v.buff > 0 ? trKey('stamina.buff', { buff: v.buff }, lang) : '';
        return trKey('stamina.value', { total: v.total, max: v.max || '?', buff }, lang);
    }

    function staminaText(v, lang) {
        return trKey('stamina.label', { value: staminaValue(v, lang) }, lang) +
            (state.noVitality ? trKey('stamina.low', null, lang) : '');
    }

    function questStateText(value, lang) {
        switch (num(value, -1)) {
        case STATE_ACCEPT: return trKey('qstate.accept', null, lang);
        case STATE_TASKING: return trKey('qstate.task', null, lang);
        case STATE_TASKBACK: return trKey('qstate.back', null, lang);
        case STATE_ALREADYBACK: return trKey('qstate.done', null, lang);
        default: return trKey('qstate.unknown', null, lang);
        }
    }

    function questStateClass(value) {
        switch (num(value, -1)) {
        case STATE_ACCEPT: return 'accept';
        case STATE_TASKING: return 'task';
        case STATE_TASKBACK: return 'back';
        case STATE_ALREADYBACK: return 'done';
        default: return '';
        }
    }

    // Подпись статуса: приоритет у ключей, а сырой русский текст остаётся
    // запасным вариантом для диагностических веток без ключа.
    function statusText(lang) {
        const code = lang || currentUiLang();
        const st = state.statusKey
            ? trKey(state.statusKey, state.statusVars, code)
            : (code === 'ru' ? state.status : trKey('status.idle', null, code));
        const rs = state.reasonKey
            ? trKey(state.reasonKey, state.reasonVars, code)
            : (code === 'ru' ? state.reason : '');
        return st + (rs ? ' · ' + rs : '');
    }

    function infoText() {
        const lang = currentUiLang();
        const lines = [];
        lines.push(trKey('info.automation', {
            state: trKey(cfg.master ? 'info.on' : 'info.off', null, lang),
            mode: trKey(cfg.instant ? 'info.modeInstant' : 'info.modeWalk', null, lang),
        }, lang));
        lines.push(trKey('info.return', {
            yes: trKey(cfg.returnHome ? 'info.yes' : 'info.no', null, lang),
        }, lang));
        lines.push(trKey('info.counts', {
            available: state.availableCount,
            current: state.currentCount,
            tracker: trKey(state.proc ? 'info.trackerYes' : 'info.trackerNo', null, lang),
        }, lang));
        lines.push(trKey('info.stamina', {
            value: staminaValue(vitalityOf(getGame()), lang),
            low: state.noVitality ? trKey('info.low', null, lang) : '',
        }, lang));
        const s = state.stats || {};
        lines.push(trKey('info.stats', {
            accepted: num(s.accepted), completed: num(s.completed), battles: num(s.battles),
            layers: num(s.layers), stages: num(s.stages), escapes: num(s.escapes),
            rejected: num(s.rejected),
        }, lang));
        lines.push(trKey('info.delays', {
            tick: fmtSeconds(TICK_MS, lang),
            combat: fmtSeconds(COMBAT_RETRY_MS, lang),
            accept: fmtSeconds(ACTION_RETRY_MS, lang),
        }, lang));
        if (state.lastResult) {
            const r = state.lastResult;
            lines.push(trKey('info.server', {
                id: r.id,
                state: r.code === 0 ? trKey('serverOk', null, lang) : trKey('serverCode', { code: r.code }, lang),
            }, lang));
        }
        // Порядок как в игровом меню: сначала Current, затем Available.
        if (state.current.length) {
            lines.push(trKey('info.currentHead', null, lang));
            for (const snap of state.current) {
                const progress = questProgress(snap);
                lines.push('• [' + questStateText(snap.state, lang) + '] ' + questLabel(snap) +
                    (progress ? ' (' + progress + ')' : '') +
                    (snap.target ? ' — ' + snap.target : ''));
            }
        }
        if (state.available.length) {
            lines.push(trKey('info.availableHead', null, lang));
            for (const snap of state.available) {
                const need = snap.killTime > 0 ? ' (×' + snap.killTime + ')' : '';
                lines.push('• ' + questLabel(snap) + need + (snap.target ? ' — ' + snap.target : ''));
            }
        }
        if (!state.available.length && !state.current.length) {
            lines.push(trKey('info.noData', null, lang));
        }
        return lines.join('\n');
    }

    // Короткая сводка под списками заданий: итоги, текущие задержки и ответ
    // сервера. Полный infoText() остаётся для API scan()/диагностики.
    function summaryText() {
        const lang = currentUiLang();
        const s = state.stats || {};
        const lines = [trKey('stats', {
            accepted: num(s.accepted), completed: num(s.completed), battles: num(s.battles),
            layers: num(s.layers), stages: num(s.stages), escapes: num(s.escapes),
            rejected: num(s.rejected),
        }, lang)];
        lines.push(trKey('info.delays', {
            tick: fmtSeconds(TICK_MS, lang),
            combat: fmtSeconds(COMBAT_RETRY_MS, lang),
            accept: fmtSeconds(ACTION_RETRY_MS, lang),
        }, lang));
        if (state.lastResult) {
            const r = state.lastResult;
            lines.push(trKey('server', {
                id: r.id,
                state: r.code === 0 ? trKey('serverOk', null, lang) : trKey('serverCode', { code: r.code }, lang),
            }, lang));
        }
        return lines.join('\n');
    }

    function renderQuestList(listEl, list, withState, charLevel) {
        if (!listEl) return;
        const lang = currentUiLang();
        const items = list || [];
        const lvl = num(charLevel, 0) || num(state.charLevel, 0);
        const html = items.length ? items.map((snap) => {
            const stateCls = withState ? questStateClass(snap.state) : '';
            // Текущие: сделано/нужно. Доступные: сколько раз нужно выполнить.
            const progress = withState ? questProgress(snap) : (snap.killTime > 0 ? '×' + snap.killTime : '');
            // Доступное задание выше уровня персонажа клиент принять не даст:
            // помечаем строку красным, чтобы это было видно сразу.
            const locked = !withState && levelBlocked(snap, lvl);
            const need = locked
                ? trKey('locked.title', { need: snap.level, you: lvl }, lang)
                : '';
            const title = [questLabel(snap), snap.target, need].filter(Boolean).join(' — ');
            return '<li class="aq-quest' + (locked ? ' aq-locked' : '') + '" title="' + escHtml(title) + '">' +
                (withState ? '<span class="aq-badge ' + stateCls + '">' + escHtml(questStateText(snap.state, lang)) + '</span>' : '') +
                '<span class="aq-q-name">' + escHtml(questLabel(snap)) + '</span>' +
                (locked ? '<span class="aq-q-lvl">' + escHtml(trKey('locked.badge', { need: snap.level }, lang)) + '</span>' : '') +
                (progress ? '<span class="aq-q-prog">' + escHtml(progress) + '</span>' : '') +
                (snap.target ? '<span class="aq-q-target">' + escHtml(snap.target) + '</span>' : '') +
                '</li>';
        }).join('') : '<li class="aq-muted">' + escHtml(trKey('noQuests', null, lang)) + '</li>';
        if (listEl.__aqHtml === html) return;
        listEl.__aqHtml = html;
        listEl.innerHTML = html;
    }

    function renderLogHtml() {
        if (!el.log) return;
        const lang = currentUiLang();
        const html = state.log.map((e) => {
            const cls = e.level && e.level !== 'info' ? ' aq-' + e.level : '';
            return '<div class="aq-log-line' + cls + '"><span class="aq-log-time">' + escHtml(e.time) +
                '</span>' + escHtml(translateLog(e.text, lang)) + (e.count > 1 ? '<span class="aq-log-count">×' + e.count + '</span>' : '') +
                '</div>';
        }).join('');
        if (el.log.__aqHtml === html) return;
        let nearBottom = true;
        try { nearBottom = el.log.scrollHeight - el.log.scrollTop - el.log.clientHeight < 60; } catch { /* ignore */ }
        el.log.__aqHtml = html;
        el.log.innerHTML = html || '<div class="aq-log-line">' + escHtml(trKey('log.empty', null, lang)) + '</div>';
        if (nearBottom) {
            try { el.log.scrollTop = el.log.scrollHeight; } catch { /* ignore */ }
        }
    }

    // Подпись и кнопка ручной «траты стамины». Кнопка динамическая (Go/Stop),
    // поэтому обновляется и при смене языка, и каждые полсекунды из updatePanel.
    function spendNoteText(lang) {
        const s = state.spend;
        if (s.active) {
            return trKey('spend.progress', {
                done: s.done, total: s.total, stage: stageLabel(getGame(), s.mission),
            }, lang);
        }
        if (state.spendPre.active) {
            return trKey('spend.preHint', {
                available: state.availableCount, current: state.currentCount,
            }, lang);
        }
        if (s.resultKey) return trKey(s.resultKey, s.resultVars, lang);
        // Пояснение к разделу теперь стоит под заголовком (data-aq-text),
        // поэтому внизу карточки его не дублируем.
        return '';
    }

    function refreshSpendUi(lang) {
        if (!panel) return;
        const s = state.spend;
        const busy = !!s.active || !!state.spendPre.active;
        if (el.spendGo) {
            el.spendGo.textContent = trKey(busy ? 'btn.spendStop' : 'btn.spendGo', null, lang);
            el.spendGo.title = trKey(busy ? 'btn.spendStopHint' : 'btn.spendGoHint', null, lang);
            el.spendGo.classList.toggle('aq-stop', busy);
        }
        if (el.spendNote) {
            const text = spendNoteText(lang);
            if (el.spendNote.textContent !== text) el.spendNote.textContent = text;
        }
    }

    // data-aq-text/data-aq-title перерисовываются при смене языка (хаб меняет
    // prefs.lang, модуль замечает это в updatePanel).
    function applyLabels() {
        if (!panel) return;
        const lang = currentUiLang();
        panelLang = lang;
        try { panel.setAttribute('data-aq-lang', lang); } catch { /* ignore */ }
        for (const node of panel.querySelectorAll('[data-aq-text]')) {
            node.textContent = trKey(node.getAttribute('data-aq-text'), null, lang);
        }
        for (const node of panel.querySelectorAll('[data-aq-title]')) {
            node.title = trKey(node.getAttribute('data-aq-title'), null, lang);
        }
        for (const btn of panel.querySelectorAll('[data-aq-lang-btn]')) {
            const on = btn.getAttribute('data-aq-lang-btn') === lang;
            btn.classList.toggle('on', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        refreshSpendUi(lang);
    }

    function updatePanel() {
        if (!panel) return;
        try {
            const lang = currentUiLang();
            if (lang !== panelLang) applyLabels();
            const on = !!cfg.master;
            if (el.master) {
                el.master.classList.toggle('on', on);
                el.master.classList.toggle('off', !on);
                el.master.setAttribute('aria-checked', on ? 'true' : 'false');
                el.master.setAttribute('aria-pressed', on ? 'true' : 'false');
                el.master.title = trKey(on ? 'master.titleOn' : 'master.titleOff', null, lang);
            }
            if (el.masterText) el.masterText.textContent = trKey(on ? 'master.on' : 'master.off', null, lang);
            if (el.status && el.statusText) {
                el.status.classList.toggle('on', state.statusKey === 'status.running');
                el.status.classList.toggle('off', state.statusKey === 'status.paused');
                el.statusText.textContent = statusText(lang);
            }
            if (el.vitals) el.vitals.textContent = staminaText(vitalityOf(getGame()), lang);
            if (el.availCount) el.availCount.textContent = String(state.availableCount);
            if (el.curCount) el.curCount.textContent = String(state.currentCount);
            renderQuestList(el.availList, state.available, false, state.charLevel);
            renderQuestList(el.curList, state.current, true);
            if (el.info) {
                const info = summaryText();
                if (el.info.textContent !== info) el.info.textContent = info;
            }
            renderLogHtml();
            refreshSpendUi(lang);
        } catch { /* ignore */ }
    }

    function panelHtml() {
        return [
            '<div class="aq-head">',
            '  <div class="aq-title"><span class="aq-title-icon" aria-hidden="true">📜</span>',
            '    <span data-aq-text="panel.title"></span>',
            '    <span class="aq-sub" data-aq-text="panel.subtitle"></span></div>',
            '  <div class="aq-langs" role="group" data-aq-title="panel.langTitle">',
            '    <button type="button" class="aq-lang" data-aq-lang-btn="en" aria-pressed="false">EN</button>',
            '    <button type="button" class="aq-lang" data-aq-lang-btn="ru" aria-pressed="false">RU</button>',
            '  </div>',
            '</div>',
            '<div class="aq-body">',
            '  <div class="aq-card">',
            '    <button type="button" id="aq-master" class="aq-master on" role="switch" aria-checked="true">',
            '      <span class="aq-master-dot" aria-hidden="true"></span>',
            '      <span id="aq-master-text" data-aq-text="master.on"></span></button>',
            '  </div>',
            '  <div class="aq-card aq-quests">',
            '    <div class="aq-sec-h"><span data-aq-text="current"></span><span id="aq-cur-count" class="aq-count">0</span></div>',
            '    <ul id="aq-cur" class="aq-list"></ul>',
            '    <div class="aq-sec-h"><span data-aq-text="available"></span><span id="aq-avail-count" class="aq-count">0</span></div>',
            '    <ul id="aq-avail" class="aq-list"></ul>',
            '  </div>',
            '  <div class="aq-sec-h" data-aq-text="sec.spend"></div>',
            '  <div class="aq-sec-hint" data-aq-text="spend.hint"></div>',
            '  <div class="aq-card aq-spend">',
            '    <div class="aq-spend-row">',
            '      <input type="number" id="aq-spend-count" class="aq-spend-input" min="1" max="9999" step="1" inputmode="numeric" data-aq-title="spend.hint">',
            '      <button type="button" id="aq-spend-go" class="aq-act primary"></button>',
            '    </div>',
            '    <div id="aq-spend-note" class="aq-muted"></div>',
            '  </div>',
            '  <div class="aq-card">',
            '    <div id="aq-status" class="aq-status" role="status" aria-live="polite">',
            '      <span class="aq-status-dot" aria-hidden="true"></span><span id="aq-status-text"></span></div>',
            '    <div id="aq-vitals" class="aq-muted aq-vitals"></div>',
            '  </div>',
            '  <div id="aq-info" class="aq-info"></div>',
            '  <details class="aq-card" id="aq-log-wrap" open>',
            '    <summary><span data-aq-text="log.title"></span><span class="aq-log-tools">',
            '      <button type="button" id="aq-log-copy" data-aq-text="btn.copy" data-aq-title="btn.copyTitle"></button>',
            '      <button type="button" id="aq-log-clear" data-aq-text="btn.clear" data-aq-title="btn.clearTitle"></button>',
            '    </span></summary>',
            '    <div id="aq-log" class="aq-lines" role="log"></div>',
            '  </details>',
            '</div>',
        ].join('\n');
    }

    const AQ_CSS = [
        '#aq-panel{',
        '--s777-bg:#070910;--s777-bg-2:#0b0e18;--s777-surface:rgba(255,255,255,.055);',
        '--s777-surface-hi:rgba(255,255,255,.1);--s777-line:rgba(148,163,184,.18);--s777-line-hi:rgba(139,92,246,.5);',
        '--s777-violet:#8b5cf6;--s777-violet-2:#a78bfa;--s777-violet-soft:rgba(139,92,246,.16);',
        '--s777-teal:#2dd4bf;--s777-teal-soft:rgba(45,212,191,.14);--s777-amber:#fbbf24;',
        '--s777-red:#f87171;--s777-green:#34d399;--s777-text:#e9edf6;--s777-muted:#8f9bb3;',
        'position:fixed;left:10px;top:10px;z-index:2147483646;width:min(420px,calc(100vw - 20px));',
        'max-height:calc(100vh - 20px);overflow:auto;overscroll-behavior:contain;',
        'background:linear-gradient(180deg,#0d101a 0%,#0a0c14 58%,#0b0e17 100%);color:var(--s777-text);',
        'border:1px solid rgba(139,92,246,.46);border-radius:16px;',
        'box-shadow:0 24px 70px rgba(0,0,0,.72),inset 0 1px 0 rgba(255,255,255,.06);',
        'backdrop-filter:blur(18px);font-family:"Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif;',
        'font-size:12px;line-height:1.35;}',
        '#aq-panel *,#aq-panel *::before,#aq-panel *::after{box-sizing:border-box;}',
        '#aq-panel .aq-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px;',
        'border-bottom:1px solid rgba(148,163,184,.14);border-radius:15px 15px 0 0;',
        'background:linear-gradient(135deg,rgba(139,92,246,.16),rgba(45,212,191,.05));user-select:none;}',
        '#aq-panel .aq-title{display:flex;align-items:center;gap:7px;min-width:0;font-weight:800;font-size:12.5px;color:#f5f3ff;}',
        '#aq-panel .aq-title-icon{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:22px;height:22px;',
        'border-radius:7px;background:linear-gradient(135deg,var(--s777-violet),#6d28d9);font-size:12px;',
        'box-shadow:0 0 16px rgba(139,92,246,.45);}',
        '#aq-panel .aq-sub{font-weight:600;font-size:10px;color:var(--s777-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
        '#aq-panel .aq-langs{display:flex;gap:3px;flex:0 0 auto;padding:2px;border-radius:9px;',
        'border:1px solid rgba(148,163,184,.2);background:rgba(0,0,0,.25);}',
        '#aq-panel .aq-lang{min-height:22px;padding:3px 7px;border:0;border-radius:6px;background:transparent;',
        'color:var(--s777-muted);font:inherit;font-size:10px;font-weight:800;letter-spacing:.4px;cursor:pointer;}',
        '#aq-panel .aq-lang:hover{color:#fff;background:rgba(255,255,255,.08);}',
        '#aq-panel .aq-lang.on{background:linear-gradient(135deg,rgba(139,92,246,.9),rgba(109,40,217,.9));color:#fff;}',
        '#aq-panel .aq-body{display:flex;flex-direction:column;gap:8px;padding:10px;}',
        '#aq-panel .aq-card{display:flex;flex-direction:column;gap:7px;padding:9px 10px;border-radius:12px;',
        'border:1px solid rgba(148,163,184,.16);background:linear-gradient(135deg,rgba(255,255,255,.055),rgba(139,92,246,.05));}',
        '#aq-panel .aq-sec-h{display:flex;align-items:center;gap:7px;margin:1px 0 0;font-size:9.5px;font-weight:800;',
        'text-transform:uppercase;letter-spacing:1.3px;color:#a5b4fc;}',
        '#aq-panel .aq-sec-h::before{content:"";flex:0 0 auto;width:3px;height:12px;border-radius:999px;',
        'background:linear-gradient(180deg,var(--s777-violet),var(--s777-teal));}',
        '#aq-panel .aq-sec-hint{color:var(--s777-muted);font-size:10.5px;line-height:1.4;margin:-1px 0 1px;}',
        '#aq-panel .aq-master{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:40px;',
        'padding:8px 12px;border-radius:11px;border:1px solid rgba(148,163,184,.25);background:rgba(255,255,255,.06);',
        'color:var(--s777-text);font:inherit;font-size:12px;font-weight:800;letter-spacing:.25px;cursor:pointer;',
        'transition:background .15s,border-color .15s;}',
        '#aq-panel .aq-master:hover{background:rgba(255,255,255,.11);}',
        '#aq-panel .aq-master.on{background:linear-gradient(135deg,rgba(45,212,191,.24),rgba(45,212,191,.1));',
        'border-color:rgba(45,212,191,.62);color:#99f6e4;box-shadow:0 0 18px rgba(45,212,191,.14);}',
        '#aq-panel .aq-master.off{background:linear-gradient(135deg,rgba(248,113,113,.22),rgba(248,113,113,.08));',
        'border-color:rgba(248,113,113,.55);color:#fecaca;}',
        '#aq-panel .aq-master-dot{flex:0 0 auto;width:8px;height:8px;border-radius:999px;background:currentColor;',
        'box-shadow:0 0 10px currentColor;}',
        '#aq-panel .aq-checks{display:grid;grid-template-columns:1fr 1fr;gap:5px 8px;}',
        '#aq-panel .aq-check{display:flex;align-items:center;gap:7px;min-width:0;min-height:32px;padding:2px 4px;',
        'border-radius:8px;color:#d7dcea;font-size:11.5px;font-weight:600;white-space:nowrap;cursor:pointer;}',
        '#aq-panel .aq-check:hover{background:rgba(255,255,255,.05);}',
        '#aq-panel .aq-check input{position:absolute;width:1px;height:1px;margin:0;opacity:0;pointer-events:none;}',
        '#aq-panel .aq-track{position:relative;flex:0 0 auto;width:30px;height:18px;border-radius:999px;',
        'border:1px solid rgba(148,163,184,.28);background:rgba(148,163,184,.28);transition:background .15s,border-color .15s;}',
        '#aq-panel .aq-knob{position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:999px;',
        'background:#cbd5e1;transition:transform .15s,background .15s;}',
        '#aq-panel .aq-check input:checked + .aq-track{background:rgba(45,212,191,.28);border-color:rgba(45,212,191,.66);}',
        '#aq-panel .aq-check input:checked + .aq-track .aq-knob{transform:translateX(12px);background:#5eead4;}',
        '#aq-panel .aq-check input:focus-visible + .aq-track{outline:2px solid var(--s777-violet-2);outline-offset:2px;}',
        '#aq-panel .aq-check-label{overflow:hidden;text-overflow:ellipsis;}',
        '#aq-panel .aq-act{min-height:32px;padding:5px 10px;border-radius:9px;border:1px solid rgba(148,163,184,.24);',
        'background:rgba(255,255,255,.06);color:var(--s777-text);font:inherit;font-size:11px;font-weight:700;',
        'cursor:pointer;transition:background .14s,border-color .14s;}',
        '#aq-panel .aq-act:hover{background:rgba(255,255,255,.12);border-color:rgba(139,92,246,.45);}',
        '#aq-panel .aq-act.primary{background:linear-gradient(135deg,var(--s777-violet),#6d28d9);',
        'border-color:rgba(167,139,250,.7);color:#fff;}',
        '#aq-panel .aq-act.primary:hover{background:linear-gradient(135deg,#a78bfa,#7c3aed);}',
        '#aq-panel .aq-spend{display:flex;flex-direction:column;gap:7px;}',
        '#aq-panel .aq-spend-row{display:flex;gap:6px;align-items:stretch;}',
        '#aq-panel .aq-spend-input{flex:0 0 84px;min-width:0;min-height:32px;padding:5px 8px;border-radius:9px;',
        'border:1px solid rgba(148,163,184,.24);background:rgba(255,255,255,.06);color:#e2e8f0;',
        'font:inherit;font-weight:800;font-size:12px;text-align:center;}',
        '#aq-panel .aq-spend-input:focus-visible{outline:2px solid var(--s777-violet-2);outline-offset:2px;}',
        '#aq-panel .aq-spend-row .aq-act{flex:1 1 auto;}',
        '#aq-panel .aq-act.aq-stop{background:linear-gradient(135deg,rgba(248,113,113,.9),rgba(185,28,28,.9));',
        'border-color:rgba(248,113,113,.55);}',
        '#aq-panel .aq-status{display:flex;align-items:center;gap:7px;font-size:11.5px;font-weight:800;color:#fde68a;}',
        '#aq-panel .aq-status-dot{flex:0 0 auto;width:7px;height:7px;border-radius:999px;background:var(--s777-amber);',
        'box-shadow:0 0 9px rgba(251,191,36,.8);}',
        '#aq-panel .aq-status.on .aq-status-dot{background:var(--s777-teal);box-shadow:0 0 9px rgba(45,212,191,.8);}',
        '#aq-panel .aq-status.off .aq-status-dot{background:var(--s777-red);box-shadow:0 0 9px rgba(248,113,113,.8);}',
        '#aq-panel .aq-muted{color:var(--s777-muted);font-size:10.5px;line-height:1.4;}',
        '#aq-panel .aq-vitals{margin-top:2px;}',
        '#aq-panel .aq-count{font-size:10px;font-weight:800;line-height:16px;padding:0 6px;border-radius:999px;',
        'color:#c4b5fd;background:rgba(139,92,246,.16);border:1px solid rgba(139,92,246,.3);}',
        '#aq-panel .aq-list{display:flex;flex-direction:column;gap:3px;margin:0;padding:0;list-style:none;',
        'max-height:168px;overflow:auto;}',
        '#aq-panel .aq-quest{display:flex;align-items:baseline;gap:6px;min-width:0;padding:3px 5px;border-radius:7px;',
        'background:rgba(255,255,255,.035);font-size:10.5px;line-height:1.35;}',
        '#aq-panel .aq-quest:hover{background:rgba(255,255,255,.07);}',
        '#aq-panel .aq-badge{flex:0 0 auto;padding:1px 5px;border-radius:999px;border:1px solid transparent;',
        'font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;}',
        '#aq-panel .aq-badge.accept{color:#fde68a;background:rgba(251,191,36,.13);border-color:rgba(251,191,36,.35);}',
        '#aq-panel .aq-badge.task{color:#c4b5fd;background:rgba(139,92,246,.16);border-color:rgba(139,92,246,.38);}',
        '#aq-panel .aq-badge.back{color:#99f6e4;background:rgba(45,212,191,.14);border-color:rgba(45,212,191,.4);}',
        '#aq-panel .aq-badge.done{color:#bbf7d0;background:rgba(52,211,153,.12);border-color:rgba(52,211,153,.32);}',
        '#aq-panel .aq-q-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700;color:#e2e8f0;}',
        '#aq-panel .aq-q-prog{color:#fcd34d;font-family:ui-monospace,Consolas,monospace;}',
        '#aq-panel .aq-q-target{flex:1 1 40%;min-width:0;overflow:hidden;text-overflow:ellipsis;',
        'white-space:nowrap;color:var(--s777-muted);}',
        '#aq-panel .aq-info{white-space:pre-wrap;padding:2px 2px 0;color:#cbd5e1;font-size:10.5px;line-height:1.42;}',
        // Доступное задание выше уровня персонажа: клиент не даст его принять.
        '#aq-panel .aq-quest.aq-locked{background:rgba(248,113,113,.1);}',
        '#aq-panel .aq-quest.aq-locked .aq-q-name{color:#fca5a5;}',
        '#aq-panel .aq-quest.aq-locked .aq-q-target{color:#f0a3a3;}',
        '#aq-panel .aq-q-lvl{flex:0 0 auto;color:#fca5a5;font-family:ui-monospace,Consolas,monospace;font-weight:800;}',
        '#aq-panel details > summary{display:flex;align-items:center;gap:6px;list-style:none;cursor:pointer;',
        'color:#c4b5fd;font-size:11px;font-weight:800;}',
        '#aq-panel details > summary::-webkit-details-marker{display:none;}',
        '#aq-panel details > summary::before{content:"▸";color:var(--s777-muted);transition:transform .15s;}',
        '#aq-panel details[open] > summary::before{transform:rotate(90deg);}',
        '#aq-panel .aq-log-tools{display:flex;gap:4px;margin-left:auto;}',
        '#aq-panel .aq-log-tools button{min-height:24px;padding:2px 7px;border-radius:6px;',
        'border:1px solid rgba(148,163,184,.24);background:rgba(255,255,255,.06);color:#cbd5e1;',
        'font:inherit;font-size:9.5px;font-weight:700;cursor:pointer;}',
        '#aq-panel .aq-log-tools button:hover{background:rgba(255,255,255,.12);}',
        '#aq-panel .aq-lines{margin:6px 0 0;max-height:200px;overflow:auto;white-space:pre-wrap;color:#cbd5e1;',
        'font-family:ui-monospace,Consolas,monospace;font-size:10px;line-height:1.35;}',
        '#aq-panel .aq-log-line{padding:1px 0;border-bottom:1px solid rgba(255,255,255,.04);}',
        '#aq-panel .aq-log-time{margin-right:5px;color:#6b7280;}',
        '#aq-panel .aq-log-line.aq-ok{color:#5eead4;}',
        '#aq-panel .aq-log-line.aq-action{color:#c4b5fd;}',
        '#aq-panel .aq-log-line.aq-warn{color:#fcd34d;}',
        '#aq-panel .aq-log-line.aq-err{color:#fca5a5;}',
        '#aq-panel .aq-log-count{margin-left:5px;color:#94a3b8;}',
        '#aq-panel :is(button,input,summary):focus-visible{outline:2px solid var(--s777-violet-2);outline-offset:2px;}',
        '@media (forced-colors:active){#aq-panel{background:Canvas;color:CanvasText;border:1px solid CanvasText;}',
        '#aq-panel .aq-card,#aq-panel .aq-master,#aq-panel .aq-act{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder;}',
        '#aq-panel .aq-master.on{background:Highlight;color:HighlightText;}}',
    ].join('');

    // В хабе панель живёт внутри вкладки модуля: без fixed-позиции, фона и
    // собственной шапки (язык и заголовок даёт сам хаб).
    const AQ_EMBED_CSS = [
        '#aq-panel.aq-embedded{position:static;left:auto;top:auto;right:auto;bottom:auto;z-index:auto;',
        'width:auto;max-width:none;max-height:none;overflow:visible;margin:0;',
        'background:transparent;border:0;border-radius:0;box-shadow:none;backdrop-filter:none;}',
        '#aq-panel.aq-embedded .aq-head{display:none;}',
        '#aq-panel.aq-embedded .aq-body{padding:0;gap:7px;}',
        '#aq-panel.aq-embedded .aq-list{max-height:none;overflow:visible;}',
        '#aq-panel.aq-embedded .aq-quest{flex-wrap:wrap;align-items:flex-start;}',
        '#aq-panel.aq-embedded .aq-q-name{white-space:normal;overflow:visible;text-overflow:clip;}',
        '#aq-panel.aq-embedded .aq-q-prog{flex:0 0 auto;}',
        '#aq-panel.aq-embedded .aq-q-target{flex:1 1 100%;white-space:normal;overflow:visible;',
        'text-overflow:clip;}',
        '#aq-panel.aq-embedded .aq-lines{max-height:190px;}',
        // Светлая тема хаба: панель встроена в Shadow DOM хаба, поэтому
        // :host([data-theme="light"]) — единственный надёжный переключатель.
        // Перекрываем и переменные #aq-panel, и литеральные светлые цвета,
        // иначе текст остаётся почти белым на светлом фоне.
        ':host([data-theme="light"]) #aq-panel{--s777-text:#18181b;--s777-muted:#52525b;',
        '--s777-line:rgba(24,24,27,.14);--s777-line-hi:rgba(24,24,27,.28);',
        '--s777-surface:rgba(24,24,27,.045);--s777-surface-hi:rgba(24,24,27,.08);}',
        // Кнопки/карточки в тёмной теме светятся белой полупрозрачной заливкой;
        // на светлом фоне её не видно, поэтому даём им лёгкую тёмную подложку.
        ':host([data-theme="light"]) #aq-panel .aq-master{background:rgba(24,24,27,.05);',
        'border-color:rgba(24,24,27,.2);}',
        ':host([data-theme="light"]) #aq-panel .aq-act{background:rgba(24,24,27,.05);',
        'border-color:rgba(24,24,27,.18);}',
        ':host([data-theme="light"]) #aq-panel details > summary{color:#4338ca;}',
        ':host([data-theme="light"]) #aq-panel .aq-q-name{color:#18181b;}',
        ':host([data-theme="light"]) #aq-panel .aq-info,',
        ':host([data-theme="light"]) #aq-panel .aq-lines,',
        ':host([data-theme="light"]) #aq-panel .aq-check,',
        ':host([data-theme="light"]) #aq-panel .aq-act,',
        ':host([data-theme="light"]) #aq-panel .aq-log-tools button{color:#27272a;}',
        ':host([data-theme="light"]) #aq-panel .aq-q-target,',
        ':host([data-theme="light"]) #aq-panel .aq-muted,',
        ':host([data-theme="light"]) #aq-panel .aq-log-time{color:#52525b;}',
        ':host([data-theme="light"]) #aq-panel .aq-sec-h{color:#4338ca;}',
        ':host([data-theme="light"]) #aq-panel .aq-q-prog{color:#b45309;}',
        ':host([data-theme="light"]) #aq-panel .aq-quest{background:rgba(24,24,27,.04);}',
        ':host([data-theme="light"]) #aq-panel .aq-quest:hover{background:rgba(24,24,27,.08);}',
        ':host([data-theme="light"]) #aq-panel .aq-card{border-color:rgba(24,24,27,.12);',
        'background:rgba(24,24,27,.035);}',
        ':host([data-theme="light"]) #aq-panel .aq-count{color:#4338ca;',
        'background:rgba(37,99,235,.1);border-color:rgba(37,99,235,.32);}',
        ':host([data-theme="light"]) #aq-panel .aq-status{color:#b45309;}',
        ':host([data-theme="light"]) #aq-panel .aq-master.on{color:#0f766e;',
        'background:rgba(13,148,136,.12);border-color:rgba(13,148,136,.5);}',
        ':host([data-theme="light"]) #aq-panel .aq-master.off{color:#b91c1c;',
        'background:rgba(220,38,38,.09);border-color:rgba(220,38,38,.42);}',
        ':host([data-theme="light"]) #aq-panel .aq-badge.accept{color:#92400e;',
        'background:rgba(217,119,6,.12);border-color:rgba(217,119,6,.32);}',
        ':host([data-theme="light"]) #aq-panel .aq-badge.task{color:#5b21b6;',
        'background:rgba(109,40,217,.1);border-color:rgba(109,40,217,.3);}',
        ':host([data-theme="light"]) #aq-panel .aq-badge.back{color:#0f766e;',
        'background:rgba(13,148,136,.1);border-color:rgba(13,148,136,.32);}',
        ':host([data-theme="light"]) #aq-panel .aq-badge.done{color:#166534;',
        'background:rgba(22,101,52,.1);border-color:rgba(22,101,52,.3);}',
        ':host([data-theme="light"]) #aq-panel .aq-delay input{background:#fff;',
        'border-color:rgba(24,24,27,.24);color:#18181b;}',
        ':host([data-theme="light"]) #aq-panel .aq-spend-input{background:#fff;',
        'border-color:rgba(24,24,27,.24);color:#18181b;}',
        ':host([data-theme="light"]) #aq-panel .aq-log-line.aq-ok{color:#0f766e;}',
        ':host([data-theme="light"]) #aq-panel .aq-log-line.aq-action{color:#6d28d9;}',
        ':host([data-theme="light"]) #aq-panel .aq-log-line.aq-warn{color:#b45309;}',
        ':host([data-theme="light"]) #aq-panel .aq-log-line.aq-err{color:#b91c1c;}',
        ':host([data-theme="light"]) #aq-panel .aq-log-count{color:#52525b;}',
    ].join('');

    function makePanel() {
        if (panel) return;
        if (!isGameFrame()) return;
        const hostWin = panelHost();
        const doc = hostWin.doc;
        const host = doc.body || doc.documentElement;
        if (!host) return;

        try {
            const old = doc.getElementById('aq-panel');
            if (old) old.remove();
            const oldStyle = doc.getElementById('aq-style');
            if (oldStyle) oldStyle.remove();
        } catch { /* ignore */ }

        panel = doc.createElement('div');
        panel.id = 'aq-panel';
        panel.setAttribute('data-aq-module', 'autoquest');
        panel.innerHTML = panelHtml();

        const hub = hubApi();
        const canEmbed = !!(hub && typeof hub.mountPanel === 'function' && typeof hub.addStyle === 'function');
        let mountedInHub = false;
        if (canEmbed) {
            panel.classList.add('aq-embedded');
            try { hub.addStyle('autoquest', AQ_CSS + AQ_EMBED_CSS); } catch { /* ignore */ }
            try { mountedInHub = !!hub.mountPanel('autoquest', panel); } catch { mountedInHub = false; }
        }
        if (!mountedInHub) {
            host.appendChild(panel);
            const style = doc.createElement('style');
            style.id = 'aq-style';
            style.textContent = AQ_CSS;
            (doc.head || doc.documentElement).appendChild(style);
        }

        el.master = panel.querySelector('#aq-master');
        el.masterText = panel.querySelector('#aq-master-text');
        el.status = panel.querySelector('#aq-status');
        el.statusText = panel.querySelector('#aq-status-text');
        el.vitals = panel.querySelector('#aq-vitals');
        el.availList = panel.querySelector('#aq-avail');
        el.curList = panel.querySelector('#aq-cur');
        el.availCount = panel.querySelector('#aq-avail-count');
        el.curCount = panel.querySelector('#aq-cur-count');
        el.info = panel.querySelector('#aq-info');
        el.log = panel.querySelector('#aq-log');
        el.logClear = panel.querySelector('#aq-log-clear');
        el.logCopy = panel.querySelector('#aq-log-copy');
        el.spendCount = panel.querySelector('#aq-spend-count');
        el.spendGo = panel.querySelector('#aq-spend-go');
        el.spendNote = panel.querySelector('#aq-spend-note');

        // Крупный ON/OFF всей автоматики: состояние сразу уходит в хаб и в
        // меню Tampermonkey. Ручные кнопки ниже работают всегда.
        if (el.master) {
            el.master.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleMaster('панель');
            });
        }
        if (el.logClear) {
            el.logClear.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                clearLog();
                updatePanel();
            });
        }
        if (el.logCopy) {
            el.logCopy.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                copyLog();
            });
        }
        for (const btn of panel.querySelectorAll('[data-aq-lang-btn]')) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                setUiLang(btn.getAttribute('data-aq-lang-btn'));
            });
        }

        // «Потратить стамину»: число фиксируется при Go; пока серия идёт,
        // кнопка превращается в «Стоп». Если до серии есть выполнимые
        // задания, Go! сначала запускает их и только потом тратит стамину.
        if (el.spendCount) {
            el.spendCount.value = String(Math.max(1, Math.round(num(cfg.spendAmount, 1))));
            const saveAmount = () => {
                const v = Math.max(1, Math.min(9999, Math.round(num(el.spendCount.value, 1))));
                el.spendCount.value = String(v);
                cfg.spendAmount = v;
                saveJSON(CFG_KEY, cfg);
                updatePanel();
            };
            el.spendCount.addEventListener('change', saveAmount);
            el.spendCount.addEventListener('keydown', (e) => {
                if (e.key !== 'Enter') return;
                e.preventDefault();
                if (el.spendGo) el.spendGo.click();
            });
        }
        if (el.spendGo) {
            el.spendGo.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (state.spend.active) { stopSpend(); return; }
                if (state.spendPre.active) { stopSpendPre('кнопка'); return; }
                const g = getGame();
                if (!g) { addLog('нет игры', 'warn'); updatePanel(); return; }
                const amount = Math.max(1, Math.min(9999,
                    Math.round(num(el.spendCount && el.spendCount.value, cfg.spendAmount))));
                cfg.spendAmount = amount;
                saveJSON(CFG_KEY, cfg);
                startSpendWithQuests(g, amount);
                notifyHub();
                updatePanel();
            });
        }

        applyLabels();
        bindHubLang();
        updatePanel();
    }

    // ------------------------------------------------------------------ меню Tampermonkey
    // Дублирует ON/OFF в меню браузера: работает без перезагрузки страницы и
    // сразу меняет подпись. В all-in-one это дополнение к панели модулей.
    let aqMenuId = null;
    let aqMenuCaption = '';

    function syncMenuCaption() {
        try {
            if (typeof GM_registerMenuCommand !== 'function') return;
            if (win.top && win.top !== win) return; // только верхнее окно
            const cap = trKey(cfg.master ? 'menu.masterOn' : 'menu.masterOff');
            if (cap === aqMenuCaption && aqMenuId != null) return;
            if (aqMenuId != null && typeof GM_unregisterMenuCommand === 'function') {
                try { GM_unregisterMenuCommand(aqMenuId); } catch { /* ignore */ }
            }
            aqMenuCaption = cap;
            const onClick = () => { toggleMaster('меню Tampermonkey'); };
            try {
                aqMenuId = GM_registerMenuCommand(cap, onClick, { id: 's777_autoquest_master', title: trKey('menu.masterTitle') });
            } catch {
                aqMenuId = GM_registerMenuCommand(cap, onClick);
            }
        } catch { /* ignore */ }
    }

    // ------------------------------------------------------------------ запуск
    let lastTick = 0;
    let lastFrameCheck = 0;
    let lastPanelUpdate = 0;

    // Событийный «добег»: после пакета боя/входа не ждём полный период цикла,
    // а просим ближайший тик. Повторные запросы схлопываются в один.
    let fastTickWaiting = false;
    let fastTickTimer = 0;
    function requestFastTick() {
        if (fastTickWaiting) return;
        fastTickWaiting = true;
        if (fastTickTimer) return;
        try {
            fastTickTimer = setTimeout(function () {
                fastTickTimer = 0;
                tick();
            }, FAST_TICK_DELAY_MS);
        } catch { fastTickTimer = 0; }
    }

    function tick() {
        try {
            // Игра живёт в своём same-origin iframe. В родительском окне
            // getGame() тоже находит namespace через обход frames, но там
            // крутился бы второй экземпляр автоматики и слал пакеты дважды.
            // Поэтому работаем только в окне, которое само владеет игрой.
            const own = localGame();
            maintainOverlays(own);
            if (!own) return;
            const now = Date.now();
            const g = own;
            ensurePatched(g);
            if (!panel && typeof document !== 'undefined' && now - lastFrameCheck >= 500) {
                lastFrameCheck = now;
                if (isGameFrame()) makePanel();
            }
            // Событийный тик выполняется сразу, обычный — не чаще периода.
            const gap = fastTickWaiting ? 0 : tickPeriodMs();
            fastTickWaiting = false;
            if (!g || now - lastTick < gap) return;
            lastTick = now;
            evaluateTick(g);
            if (panel && now - lastPanelUpdate >= 500) {
                lastPanelUpdate = now;
                updatePanel();
            }
        } catch (err) { log('tick', err); }
    }

    // Период цикла настраивается, поэтому таймер при смене tickMs
    // пересоздаётся, а не остаётся на значении, взятом при запуске.
    // Таймер частый (слайс 150 мс), а период задаёт tickPeriodMs(): иначе
    // setInterval(TICK_MS) + проверка «прошло >= TICK_MS» иногда пропускает
    // тик и даёт паузу в два периода.
    let tickTimer = 0;
    function restartLoop() {
        try { if (tickTimer) clearInterval(tickTimer); } catch { /* ignore */ }
        tickTimer = 0;
        try {
            if (typeof document === 'undefined' || !document) return;
            tickTimer = setInterval(tick,
                Math.max(100, Math.min(LOOP_SLICE_MS, num(TICK_MS, 700))));
        } catch { /* ignore */ }
    }

    // Позволяет патчить прототипы сразу после захвата namespace.
    try {
        win.__AQ_ON_CAPTURE__ = function (g) {
            try { ensurePatched(g); } catch (err) { log('oncapture', err); }
        };
        // Сюда попадают живые экземпляры из вставки в play.js (см.
        // installGameCapture): трекер заданий, боевая сцена, лобби.
        win.__AQ_ON_PROC__ = function (kind, proc) {
            try { onProcInstance(kind, proc); } catch (err) { log('onproc', err); }
        };
    } catch { /* ignore */ }

    if (typeof document !== 'undefined' && document) {
        try {
            // Заставку загрузки прячем классом, но сам стиль нужен как можно
            // раньше: лоадер #nwl создаётся сразу после <head>, не дожидаясь
            // первого тика (в родителе так же прячется обложка #gload).
            ensureOverlayStyle();
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => { tick(); }, { once: true });
            } else {
                tick();
            }
            restartLoop();
        } catch { /* ignore */ }
    }

    // Хаб меняет язык у себя в Shadow DOM и оповещает модули: подписи панели
    // должны обновиться сразу, не дожидаясь следующего тика.
    try {
        if (win && typeof win.addEventListener === 'function') {
            win.addEventListener('s777:lang', () => updatePanel());
        }
    } catch { /* ignore */ }

    // ON/OFF в меню Tampermonkey доступен сразу, даже до появления панели.
    syncMenuCaption();
    bindHubLang();
    addLog('модуль ' + MODULE_VERSION + ' запущен, автоматика ' + (cfg.master ? 'ВКЛ' : 'ВЫКЛ'),
        cfg.master ? 'ok' : 'warn');

    // ------------------------------------------------------------------ API для тестов
    const internals = {
        MODULE_VERSION,
        cfg,
        defaultCfg,
        state,
        getGame,
        looksLikeGame,
        characterOf,
        charLevelOf,
        levelBlocked,
        killRemaining,
        trackVitality,
        installOverlayHider,
        ensurePatched,
        collectQuests,
        listCount,
        listAt,
        questId,
        snapshot,
        decideQuest,
        questProgress,
        sendQuestAction,
        goQuest,
        sceneOf,
        sendEnterWorldMap,
        sendEnterHurdle,
        stageTargetOf,
        stageDoneOf,
        clearStageDone,
        missionMismatch,
        sceneMissionOf,
        readStarInfo,
        blockPointOf,
        sendBattleStart,
        sendEnterNextLayer,
        sendEnterTown,
        driveReturnHome,
        driveCombat,
        driveSpend,
        driveSpendReturnHome,
        finishSpendPass,
        startSpend,
        stopSpend,
        countSpendClear,
        spendTargetOf,
        lastClearedMissionOf,
        driveQuest,
        onProcInstance,
        onBattleScene,
        onBattleEnded,
        confirmBattleResult,
        stopOnDefeat,
        autoPickReward,
        rewardBusy,
        randomRewardIndex,
        pickRewardCard,
        hideRewardWindow,
        rewardWindowOf,
        onAnyPacket,
        noteEnterHurdle,
        patchLobby,
        noteQuestResult,
        syncBattleSkip,
        evaluateTick,
        questStateLabel,
        makePanel,
        updatePanel,
        isGameFrame,
        infoText,
        addLog,
        logText,
        clearLog,
        applyMaster,
        toggleMaster,
        syncMenuCaption,
        DELAY_SPECS,
        applyDelay,
        syncDelayVars,
        fmtSeconds,
        restartLoop,
        tick,
        num,
        getLang: currentUiLang,
        setLang: setUiLang,
        notifyHub,
        statusText,
    };
    try { win.__AUTO_QUEST_INTERNALS__ = internals; } catch { /* ignore */ }
    try {
        win.AutoQuest = {
            cfg,
            state,
            isMasterOn: () => !!cfg.master,
            setMaster: (on) => applyMaster(on, 'API'),
            toggleMaster: () => toggleMaster('API'),
            getStats: () => Object.assign({}, state.stats),
            getLog: () => logText(),
            getDelays: () => {
                const out = {};
                for (const spec of DELAY_SPECS) out[spec.key] = cfg[spec.key];
                return out;
            },
            setDelay: (key, ms) => applyDelay(key, ms, 'API'),
            setFast: (on) => { cfg.fast = !!on; saveJSON(CFG_KEY, cfg); },
            setHome: (on) => { cfg.returnHome = !!on; saveJSON(CFG_KEY, cfg); updatePanel(); notifyHub(); },
            getLang: currentUiLang,
            setLang: setUiLang,
            scan: () => { const g = getGame(); if (g) evaluateTick(g, { manual: 'scan' }); return infoText(); },
            acceptAll: () => { const g = getGame(); if (g) evaluateTick(g, { manual: 'accept' }); },
            completeAll: () => { const g = getGame(); if (g) evaluateTick(g, { manual: 'complete' }); },
            go: () => { const g = getGame(); if (g) evaluateTick(g, { manual: 'go' }); },
            spend: (n) => { const g = getGame(); return g ? startSpend(g, n) : false; },
            stopSpend: () => stopSpend(),
            isSpending: () => !!state.spend.active,
            getSpend: () => Object.assign({}, state.spend),
            goHome: () => { const g = getGame(); if (g) { state.clearedAt = Date.now(); driveReturnHome(g, sceneOf(g), null, true); } },
        };
    } catch { /* ignore */ }
})();
}
