/**
 * @jest-environment jsdom
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { describe, test, expect, beforeEach } from 'vitest';
import { initNavbar, syncSettingsMenuUI, TERMINAL_DROPDOWN_COMMANDS } from './navbar.js';
import { Store } from './store.js';
import { toggleSetting, settingsOptions } from './settings-tui.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const indexHtml = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');

function mountIndexDOM() {
    const parser = new DOMParser();
    const parsed = parser.parseFromString(indexHtml, 'text/html');
    document.body.innerHTML = parsed.body.innerHTML;
    document.body.setAttribute('data-crt', 'subtle');
    document.body.classList.remove('disable-cursor-blink');
    document.documentElement.removeAttribute('data-theme');
}

describe('Navbar UI/UX Refresh', () => {
    beforeEach(() => {
        localStorage.clear();
        Store.reset();
        mountIndexDOM();
        initNavbar();
    });

    test('navbar contains strictly 4 top-right controls: Terminal, Sections, Theme Toggle, Settings', () => {
        const nav = document.querySelector('header.navbar nav');
        const children = Array.from(nav.children);
        expect(children.map(el => el.id)).toEqual([
            'terminal-dropdown',
            'sections-dropdown',
            'theme-dropdown',
            'settings-dropdown'
        ]);
    });

    test('top-left brand dropdown expands nullsequitur and provides vertical rail links (Blog, GitHub, INSPIRE-HEP, Email)', () => {
        const brandDropdown = document.getElementById('brand-dropdown');
        const brandTrigger = document.getElementById('brand-trigger');
        const brandMenu = document.getElementById('brand-menu');

        expect(brandDropdown).not.toBeNull();
        expect(brandTrigger.querySelector('.logo-mark')).not.toBeNull();
        expect(brandTrigger.querySelector('.brand-wordmark').textContent).toBe('nullsequitur');
        expect(brandTrigger.querySelector('.brand-wordmark-inner')).not.toBeNull();
        expect(document.querySelectorAll('.nav-chevron').length).toBe(0);

        const links = Array.from(brandMenu.querySelectorAll('a.brand-rail-item'));
        expect(links.map(a => a.querySelector('.rail-label').textContent)).toEqual([
            'Blog',
            'GitHub',
            'INSPIRE-HEP',
            'Email'
        ]);
        expect(links.map(a => a.getAttribute('href'))).toEqual([
            'https://blog.nullsequitur.com',
            'https://github.com/nullsequitur',
            'https://inspirehep.net/authors/1674064',
            'mailto:info@nullsequitur.com'
        ]);
        links.forEach(a => {
            expect(a.querySelector('svg.rail-icon')).not.toBeNull();
        });

        // First tap on touch / non-hover opens the brand rail
        brandTrigger.click();
        expect(brandDropdown.classList.contains('open')).toBe(true);
        expect(brandTrigger.getAttribute('aria-expanded')).toBe('true');

        // Outside click closes it
        document.body.click();
        expect(brandDropdown.classList.contains('open')).toBe(false);
        expect(brandTrigger.getAttribute('aria-expanded')).toBe('false');
    });

    test('Terminal dropdown lists the 8 zero-argument commands and excludes cd and cat', () => {
        const items = Array.from(document.querySelectorAll('#terminal-menu [data-terminal-cmd]'));
        const cmds = items.map(el => el.getAttribute('data-terminal-cmd'));
        expect(cmds).toEqual(TERMINAL_DROPDOWN_COMMANDS);
        expect(cmds).toEqual(['help', 'fetch', 'whoami', 'skills', 'contact', 'ls', 'pwd', 'clear']);
        expect(cmds).not.toContain('cd');
        expect(cmds).not.toContain('cat');
    });

    test('clicking a command in Terminal dropdown switches to #home and executes the command', () => {
        // Simulate being on another section
        const terminalBlock = document.getElementById('terminal-block');
        terminalBlock.classList.remove('active');

        const pwdBtn = document.querySelector('#terminal-menu [data-terminal-cmd="pwd"]');
        pwdBtn.click();

        expect(terminalBlock.classList.contains('active')).toBe(true);
        const termContent = document.getElementById('term-content');
        expect(termContent.textContent).toContain('pwd');
        expect(termContent.textContent).toContain('~');
    });

    test('Sections dropdown contains AI/ML, Sys & Infra, Academic and toggles via click, outside click, and Escape', () => {
        const dropdown = document.getElementById('sections-dropdown');
        const trigger = document.getElementById('sections-trigger');
        const links = Array.from(document.querySelectorAll('#sections-menu a')).map(a => a.getAttribute('href'));
        expect(links).toEqual(['#ai_ml', '#sys_infra', '#academic']);

        // Open via click
        trigger.click();
        expect(dropdown.classList.contains('open')).toBe(true);
        expect(trigger.getAttribute('aria-expanded')).toBe('true');

        // Close via outside click
        document.body.click();
        expect(dropdown.classList.contains('open')).toBe(false);
        expect(trigger.getAttribute('aria-expanded')).toBe('false');

        // Open again and close via Escape
        trigger.click();
        expect(dropdown.classList.contains('open')).toBe(true);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        expect(dropdown.classList.contains('open')).toBe(false);
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });

    test('Blog link opens Under Construction modal and closes via close button, backdrop, and Escape', () => {
        const blogLink = document.getElementById('blog-link');
        const modal = document.getElementById('blog-modal');
        const closeBtn = document.getElementById('blog-modal-close');

        expect(modal.hidden).toBe(true);

        // Open via Blog click
        blogLink.click();
        expect(modal.hidden).toBe(false);

        // Close via close button
        closeBtn.click();
        expect(modal.hidden).toBe(true);

        // Open and close via backdrop click
        blogLink.click();
        expect(modal.hidden).toBe(false);
        modal.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        expect(modal.hidden).toBe(true);

        // Open and close via Escape
        blogLink.click();
        expect(modal.hidden).toBe(false);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        expect(modal.hidden).toBe(true);
    });

    test('Settings dropdown toggles CRT Scanlines, Blinking Cursor, and Font Size and syncs with Store & TUI', () => {
        const crtBtn = document.querySelector('#settings-menu [data-setting="crt"]');
        const cursorBtn = document.querySelector('#settings-menu [data-setting="cursor"]');
        const fontBtn = document.querySelector('#settings-menu [data-setting="fontsize"]');

        expect(document.getElementById('nav-setting-crt').textContent).toBe('Subtle');
        expect(document.getElementById('nav-setting-cursor').textContent).toBe('On');
        expect(document.getElementById('nav-setting-fontsize').textContent).toBe('Medium');

        // Cycle CRT: subtle -> hard -> off -> subtle
        crtBtn.click();
        expect(Store.crtMode).toBe('hard');
        expect(document.body.getAttribute('data-crt')).toBe('hard');
        expect(localStorage.getItem('crtMode')).toBe('hard');
        expect(document.getElementById('nav-setting-crt').textContent).toBe('Hard');

        crtBtn.click();
        expect(Store.crtMode).toBe('off');
        expect(document.getElementById('nav-setting-crt').textContent).toBe('Off');

        // Toggle Cursor: on -> off
        cursorBtn.click();
        expect(Store.cursorBlinkEnabled).toBe(false);
        expect(document.body.classList.contains('disable-cursor-blink')).toBe(true);
        expect(localStorage.getItem('cursorBlink')).toBe('off');
        expect(document.getElementById('nav-setting-cursor').textContent).toBe('Off');

        // Cycle Font Size: 16px (Medium) -> 18px (Large) -> 14px (Small)
        fontBtn.click();
        expect(Store.currentFontSize).toBe('18px');
        expect(localStorage.getItem('fontSize')).toBe('18px');
        expect(document.getElementById('nav-setting-fontsize').textContent).toBe('Large');

        // Verify bidirectional sync when TUI calls toggleSetting directly
        toggleSetting(settingsOptions.indexOf('fontsize'));
        expect(Store.currentFontSize).toBe('14px');
        expect(document.getElementById('nav-setting-fontsize').textContent).toBe('Small');

        toggleSetting(settingsOptions.indexOf('cursor'));
        expect(Store.cursorBlinkEnabled).toBe(true);
        expect(document.getElementById('nav-setting-cursor').textContent).toBe('On');

        syncSettingsMenuUI();
        expect(document.getElementById('nav-setting-crt').textContent).toBe('Off');
    });

    test('desktop hover devices never pin .open on click and clear accidental .open on mouseleave', () => {
        const originalMatchMedia = window.matchMedia;
        window.matchMedia = (query) => ({
            matches: query === '(hover: hover) and (pointer: fine)',
            media: query,
            onchange: null,
            addListener: () => {},
            removeListener: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            dispatchEvent: () => false
        });

        try {
            const pairs = [
                ['brand-dropdown', 'brand-trigger'],
                ['terminal-dropdown', 'terminal-trigger'],
                ['sections-dropdown', 'sections-trigger'],
                ['settings-dropdown', 'settings-trigger']
            ];

            pairs.forEach(([dropdownId, triggerId]) => {
                const dropdown = document.getElementById(dropdownId);
                const trigger = document.getElementById(triggerId);

                // Clicking trigger on desktop must never stick .open
                trigger.click();
                expect(dropdown.classList.contains('open')).toBe(false);
                expect(trigger.getAttribute('aria-expanded')).toBe('false');

                // Any accidental .open or .force-closed is cleared on mouseleave
                dropdown.classList.add('open', 'force-closed');
                trigger.setAttribute('aria-expanded', 'true');
                dropdown.dispatchEvent(new MouseEvent('mouseleave'));
                expect(dropdown.classList.contains('open')).toBe(false);
                expect(dropdown.classList.contains('force-closed')).toBe(false);
                expect(trigger.getAttribute('aria-expanded')).toBe('false');
            });
        } finally {
            window.matchMedia = originalMatchMedia;
        }
    });
});
