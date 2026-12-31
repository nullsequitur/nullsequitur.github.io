import { Store } from './store.js';
import { navigateTo } from './sections.js';
import { runTerminalCommand } from './terminal.js';
import { settingsOptions, toggleSetting, renderMenu } from './settings-tui.js';

// Flip to false when https://blog.nullsequitur.com is live
export const BLOG_UNDER_CONSTRUCTION = true;

export const TERMINAL_DROPDOWN_COMMANDS = [
    'help',
    'fetch',
    'whoami',
    'skills',
    'contact',
    'ls',
    'pwd',
    'clear'
];

const CRT_LABELS = { off: 'Off', subtle: 'Subtle', hard: 'Hard' };
const FONT_LABELS = { '14px': 'Small', '16px': 'Medium', '18px': 'Large' };

function isDesktopHover() {
    return typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        !window.matchMedia('(max-width: 768px)').matches;
}

export function syncSettingsMenuUI() {
    const crtEl = document.getElementById('nav-setting-crt');
    const cursorEl = document.getElementById('nav-setting-cursor');
    const fontEl = document.getElementById('nav-setting-fontsize');

    if (crtEl) {
        crtEl.textContent = CRT_LABELS[Store.crtMode] || 'Subtle';
    }
    if (cursorEl) {
        cursorEl.textContent = Store.cursorBlinkEnabled ? 'On' : 'Off';
    }
    if (fontEl) {
        fontEl.textContent = FONT_LABELS[Store.currentFontSize] || 'Medium';
    }
}

export function closeAllDropdowns({ forceClose = false } = {}) {
    document.querySelectorAll('.nav-dropdown').forEach((dropdown) => {
        dropdown.classList.remove('open');
        if (forceClose) {
            dropdown.classList.add('force-closed');
        }
        const trigger = dropdown.querySelector('[aria-expanded]');
        if (trigger) {
            trigger.setAttribute('aria-expanded', 'false');
        }
    });
}

export function openDropdown(dropdown) {
    if (!dropdown) return;
    closeAllDropdowns();
    dropdown.classList.remove('force-closed');
    dropdown.classList.add('open');
    const trigger = dropdown.querySelector('[aria-expanded]');
    if (trigger) {
        trigger.setAttribute('aria-expanded', 'true');
    }
}

export function initNavbar() {
    Store.initSettings();
    syncSettingsMenuUI();

    document.addEventListener('settings-changed', () => {
        syncSettingsMenuUI();
        if (Store.terminalMode === 'tui') {
            renderMenu();
        }
    });

    const dropdowns = document.querySelectorAll('.nav-dropdown');
    dropdowns.forEach((dropdown) => {
        dropdown.addEventListener('mouseleave', () => {
            dropdown.classList.remove('force-closed');
            if (isDesktopHover()) {
                dropdown.classList.remove('open');
                const trigger = dropdown.querySelector('[aria-expanded]');
                if (trigger) {
                    trigger.setAttribute('aria-expanded', 'false');
                }
                if (document.activeElement && dropdown.contains(document.activeElement) && typeof document.activeElement.blur === 'function') {
                    document.activeElement.blur();
                }
            }
        });
    });

    // Brand trigger & vertical rail: desktop hover expands & opens rail; touch first-tap opens rail, second-tap returns home
    const brandDropdown = document.getElementById('brand-dropdown');
    const brandTrigger = document.getElementById('brand-trigger');
    const brandMenu = document.getElementById('brand-menu');
    if (brandDropdown && brandTrigger) {
        brandTrigger.addEventListener('click', (e) => {
            if (isDesktopHover()) {
                closeAllDropdowns({ forceClose: true });
                return;
            }
            if (!brandDropdown.classList.contains('open')) {
                e.preventDefault();
                e.stopPropagation();
                openDropdown(brandDropdown);
                return;
            }
            closeAllDropdowns({ forceClose: true });
        });
    }
    if (brandMenu) {
        brandMenu.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            if (link) {
                closeAllDropdowns({ forceClose: true });
            }
        });
    }

    // Terminal trigger: pure hover dropdown on desktop; click toggles menu on touch
    const terminalDropdown = document.getElementById('terminal-dropdown');
    const terminalTrigger = document.getElementById('terminal-trigger');
    if (terminalDropdown && terminalTrigger) {
        terminalTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (isDesktopHover()) return;
            if (terminalDropdown.classList.contains('open')) {
                closeAllDropdowns();
            } else {
                openDropdown(terminalDropdown);
            }
        });
    }

    // Terminal dropdown command items
    const terminalMenu = document.getElementById('terminal-menu');
    if (terminalMenu) {
        terminalMenu.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-terminal-cmd]');
            if (!btn) return;
            const cmd = btn.getAttribute('data-terminal-cmd');
            if (!cmd) return;
            e.preventDefault();
            closeAllDropdowns({ forceClose: true });
            navigateTo('home');
            runTerminalCommand(cmd);
        });
    }

    // Sections trigger & menu
    const sectionsDropdown = document.getElementById('sections-dropdown');
    const sectionsTrigger = document.getElementById('sections-trigger');
    const sectionsMenu = document.getElementById('sections-menu');
    if (sectionsDropdown && sectionsTrigger) {
        sectionsTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (isDesktopHover()) {
                sectionsDropdown.classList.remove('open');
                sectionsTrigger.setAttribute('aria-expanded', 'false');
                return;
            }
            if (sectionsDropdown.classList.contains('open')) {
                closeAllDropdowns({ forceClose: true });
            } else {
                openDropdown(sectionsDropdown);
            }
        });
    }
    if (sectionsMenu) {
        sectionsMenu.addEventListener('click', (e) => {
            const link = e.target.closest('a[href^="#"]');
            if (link) {
                closeAllDropdowns({ forceClose: true });
            }
        });
    }

    // Settings trigger & menu
    const settingsDropdown = document.getElementById('settings-dropdown');
    const settingsTrigger = document.getElementById('settings-trigger');
    const settingsMenu = document.getElementById('settings-menu');
    if (settingsDropdown && settingsTrigger) {
        settingsTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (isDesktopHover()) {
                settingsDropdown.classList.remove('open');
                settingsTrigger.setAttribute('aria-expanded', 'false');
                return;
            }
            if (settingsDropdown.classList.contains('open')) {
                closeAllDropdowns({ forceClose: true });
            } else {
                openDropdown(settingsDropdown);
            }
        });
    }
    if (settingsMenu) {
        settingsMenu.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-setting]');
            if (!btn) return;
            const settingKey = btn.getAttribute('data-setting');
            const idx = settingsOptions.indexOf(settingKey);
            if (idx !== -1) {
                e.preventDefault();
                e.stopPropagation();
                toggleSetting(idx);
                if (Store.terminalMode === 'tui') {
                    renderMenu();
                }
            }
        });
    }

    // Blog Under Construction modal
    const blogModal = document.getElementById('blog-modal');
    const blogModalClose = document.getElementById('blog-modal-close');
    let lastBlogTrigger = null;

    function openBlogModal(triggerEl) {
        if (!blogModal) return;
        lastBlogTrigger = triggerEl || null;
        closeAllDropdowns({ forceClose: true });
        blogModal.hidden = false;
        if (blogModalClose) {
            blogModalClose.focus();
        }
    }

    function closeBlogModal() {
        if (!blogModal || blogModal.hidden) return;
        blogModal.hidden = true;
        if (lastBlogTrigger && typeof lastBlogTrigger.focus === 'function') {
            lastBlogTrigger.focus();
        }
        lastBlogTrigger = null;
    }

    if (BLOG_UNDER_CONSTRUCTION && blogModal) {
        document.querySelectorAll('a[href="https://blog.nullsequitur.com"]').forEach((link) => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                openBlogModal(link);
            });
        });

        if (blogModalClose) {
            blogModalClose.addEventListener('click', () => {
                closeBlogModal();
            });
        }

        blogModal.addEventListener('click', (e) => {
            if (e.target === blogModal) {
                closeBlogModal();
            }
        });
    }

    // Outside click closes dropdowns
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-dropdown')) {
            closeAllDropdowns();
        }
    });

    // Escape closes modal or open dropdowns
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (blogModal && !blogModal.hidden) {
            e.preventDefault();
            closeBlogModal();
            return;
        }
        const activeDropdown = document.activeElement?.closest('.nav-dropdown');
        const hasOpenDropdown = document.querySelector('.nav-dropdown.open') !== null;
        if (hasOpenDropdown || activeDropdown) {
            closeAllDropdowns({ forceClose: true });
            const trigger = activeDropdown?.querySelector('[aria-expanded]');
            if (trigger) {
                trigger.focus();
            }
        }
    });
}
