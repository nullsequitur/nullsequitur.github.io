import { Store } from './store.js';
import {
    THEME_CONFIG,
    THEME_CATALOG,
    LEGACY_THEME_ALIASES,
    resolveEnabledThemes
} from './theme-config.js';

export function getEnabledThemes(config = THEME_CONFIG) {
    return resolveEnabledThemes(config);
}

export function normalizeThemeId(themeId, enabled = getEnabledThemes()) {
    if (!themeId || typeof themeId !== 'string') return null;
    const direct = enabled.find((t) => t.id === themeId);
    if (direct) return direct.id;
    const aliased = LEGACY_THEME_ALIASES[themeId];
    if (aliased) {
        const match = enabled.find((t) => t.id === aliased);
        if (match) return match.id;
    }
    return null;
}

export function getThemeMeta(themeId, enabled = getEnabledThemes()) {
    const id = normalizeThemeId(themeId, enabled);
    if (id) {
        return enabled.find((t) => t.id === id) || enabled[0];
    }
    // Check full catalog even if not in enabled list (for backwards compatibility)
    for (const list of Object.values(THEME_CATALOG)) {
        const found = list.find((t) => t.id === themeId || t.id === LEGACY_THEME_ALIASES[themeId]);
        if (found) return { ...found, displayName: found.label };
    }
    return enabled[0];
}

export function getDefaultTheme(enabled = getEnabledThemes()) {
    const prefersLight =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: light)').matches;
    if (prefersLight) {
        return (enabled.find((t) => t.mode === 'light') || enabled[0]).id;
    }
    return (enabled.find((t) => t.mode === 'dark') || enabled[0]).id;
}

export function getSavedTheme() {
    return localStorage.getItem('theme');
}

export function getCurrentTheme(config = THEME_CONFIG) {
    const enabled = getEnabledThemes(config);
    const saved = normalizeThemeId(localStorage.getItem('theme'), enabled);
    if (saved) return saved;
    if (typeof document !== 'undefined') {
        const docTheme = normalizeThemeId(document.documentElement.getAttribute('data-theme'), enabled);
        if (docTheme) return docTheme;
    }
    return getDefaultTheme(enabled);
}

export function syncThemeDropdownUI(themeId = getCurrentTheme()) {
    if (typeof document === 'undefined') return;
    const enabled = getEnabledThemes();
    const active = getThemeMeta(themeId, enabled);

    const labelEl = document.getElementById('theme-active-label');
    if (labelEl && active) {
        labelEl.textContent = active.displayName;
    }

    const menu = document.getElementById('theme-menu');
    if (!menu) return;

    menu.innerHTML = enabled
        .map((t) => {
            const isActive = t.id === active.id;
            return `<button type="button" class="nav-dropdown-item theme-option-item${isActive ? ' is-active' : ''}" role="menuitemradio" aria-checked="${isActive}" data-theme-id="${t.id}">` +
                `<span class="theme-option-left">` +
                `<span class="theme-swatch-dot" style="background:${t.base}; box-shadow:inset 0 0 0 2px ${t.accent};"></span>` +
                `<span>${t.displayName}</span>` +
                `</span>` +
                `<span class="theme-option-check" aria-hidden="true">✓</span>` +
                `</button>`;
        })
        .join('');
}

export function setTheme(theme, config = THEME_CONFIG) {
    const enabled = getEnabledThemes(config);
    const normalized = normalizeThemeId(theme, enabled);
    if (!normalized) return;

    const meta = getThemeMeta(normalized, enabled);
    document.documentElement.setAttribute('data-theme', normalized);
    document.documentElement.setAttribute('data-theme-mode', meta.mode);
    localStorage.setItem('theme', normalized);
    Store.currentTheme = normalized;
    syncThemeDropdownUI(normalized);

    if (typeof document !== 'undefined') {
        document.dispatchEvent(new CustomEvent('settings-changed'));
    }
}

export function cycleTheme(config = THEME_CONFIG) {
    const enabled = getEnabledThemes(config);
    const current = getCurrentTheme(config);
    const idx = enabled.findIndex((t) => t.id === current);
    const next = enabled[(idx + 1) % enabled.length];
    setTheme(next.id, config);
    return next.id;
}

export function initTheme() {
    const enabled = getEnabledThemes();
    const initial = getCurrentTheme();
    const meta = getThemeMeta(initial, enabled);

    document.documentElement.setAttribute('data-theme', initial);
    document.documentElement.setAttribute('data-theme-mode', meta.mode);
    Store.currentTheme = initial;
    syncThemeDropdownUI(initial);

    const crtMode = localStorage.getItem('crtMode') || 'subtle';
    document.body.setAttribute('data-crt', crtMode);
    Store.crtMode = crtMode;

    const cursorState = localStorage.getItem('cursorBlink') || 'on';
    if (cursorState === 'off') {
        document.body.classList.add('disable-cursor-blink');
        Store.cursorBlinkEnabled = false;
    } else {
        document.body.classList.remove('disable-cursor-blink');
        Store.cursorBlinkEnabled = true;
    }

    const fontSize = localStorage.getItem('fontSize') || '16px';
    document.body.style.setProperty('--term-font-size', fontSize);
    Store.currentFontSize = fontSize;
}

function isDesktopHover() {
    return typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        !window.matchMedia('(max-width: 768px)').matches;
}

function focusTerminalIfDesktop() {
    if (!isDesktopHover()) return;
    const terminalBlock = document.getElementById('terminal-block');
    if (terminalBlock && terminalBlock.classList.contains('active') && Store.terminalMode !== 'tui') {
        const input = document.getElementById('terminal-input');
        if (!input) return;
        try {
            input.focus({ preventScroll: true });
        } catch {
            input.focus();
        }
    }
}

function attachThemeListeners() {
    syncThemeDropdownUI();

    const themeDropdown = document.getElementById('theme-dropdown');
    const toggleBtn = document.getElementById('theme-toggle');
    const themeMenu = document.getElementById('theme-menu');

    if (toggleBtn && !toggleBtn.dataset.themeBound) {
        toggleBtn.dataset.themeBound = 'true';
        toggleBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();

            // Touch devices: tap opens flavor dropdown; Desktop hover: click cycles flavors directly
            if (!isDesktopHover() && themeDropdown) {
                const isOpen = themeDropdown.classList.contains('open');
                document.querySelectorAll('.nav-dropdown').forEach((d) => {
                    d.classList.remove('open');
                    const t = d.querySelector('[aria-expanded]');
                    if (t) t.setAttribute('aria-expanded', 'false');
                });
                if (!isOpen) {
                    themeDropdown.classList.remove('force-closed');
                    themeDropdown.classList.add('open');
                    toggleBtn.setAttribute('aria-expanded', 'true');
                }
                return;
            }

            cycleTheme();
            focusTerminalIfDesktop();
        });
    }

    if (themeMenu && !themeMenu.dataset.themeBound) {
        themeMenu.dataset.themeBound = 'true';
        themeMenu.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-theme-id]');
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();
            const chosen = btn.getAttribute('data-theme-id');
            if (chosen) {
                setTheme(chosen);
            }
            if (themeDropdown) {
                themeDropdown.classList.remove('open');
                themeDropdown.classList.add('force-closed');
                if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
            }
            focusTerminalIfDesktop();
        });
    }
}

// Automatically apply theme on load and register listeners (works even if DOMContentLoaded already fired)
if (typeof document !== 'undefined') {
    const initial = getCurrentTheme();
    const meta = getThemeMeta(initial);
    document.documentElement.setAttribute('data-theme', initial);
    document.documentElement.setAttribute('data-theme-mode', meta.mode);

    const bootstrap = () => {
        initTheme();
        attachThemeListeners();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
        bootstrap();
    }
}
