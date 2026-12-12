import { Store } from './store.js';

export function getSavedTheme() {
    return localStorage.getItem('theme');
}

export function getCurrentTheme() {
    const saved = localStorage.getItem('theme');
    if (saved && (saved === 'mocha' || saved === 'latte')) {
        return saved;
    }
    if (typeof document !== 'undefined') {
        const docTheme = document.documentElement.getAttribute('data-theme');
        if (docTheme && (docTheme === 'mocha' || docTheme === 'latte')) {
            return docTheme;
        }
    }
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'latte';
    }
    return 'mocha';
}

export function setTheme(theme) {
    const validThemes = ['mocha', 'latte'];
    if (validThemes.includes(theme)) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        Store.currentTheme = theme;
        if (typeof document !== 'undefined') {
            document.dispatchEvent(new CustomEvent('settings-changed'));
        }
    }
}

export function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
        Store.currentTheme = savedTheme;
    }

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

// Automatically apply theme on load and register listener
if (typeof document !== 'undefined') {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    if (document.body) {
        const crtMode = localStorage.getItem('crtMode') || 'subtle';
        document.body.setAttribute('data-crt', crtMode);

        const cursorState = localStorage.getItem('cursorBlink') || 'on';
        if (cursorState === 'off') {
            document.body.classList.add('disable-cursor-blink');
        }

        const fontSize = localStorage.getItem('fontSize') || '16px';
        document.body.style.setProperty('--term-font-size', fontSize);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTheme);
    } else {
        initTheme();
    }

    document.addEventListener('DOMContentLoaded', () => {
        const toggleBtn = document.getElementById('theme-toggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const current = getCurrentTheme();
                const nextTheme = current === 'mocha' ? 'latte' : 'mocha';
                setTheme(nextTheme);
                const terminalBlock = document.getElementById('terminal-block');
                if (terminalBlock && terminalBlock.classList.contains('active') && Store.terminalMode !== 'tui') {
                    document.getElementById('terminal-input')?.focus();
                }
            });
        }
    });
}

