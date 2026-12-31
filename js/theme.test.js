/**
 * @jest-environment jsdom
 */

import { initTheme, setTheme, getCurrentTheme, cycleTheme, getEnabledThemes } from './theme.js';
import { resolveEnabledThemes } from './theme-config.js';

describe('Theme module', () => {
    beforeEach(() => {
        localStorage.clear();
        document.documentElement.removeAttribute('data-theme');
        document.documentElement.removeAttribute('data-theme-mode');
        document.body.removeAttribute('data-crt');
        document.body.innerHTML = `
            <header class="navbar">
                <div class="nav-dropdown" id="theme-dropdown">
                    <button type="button" id="theme-toggle" class="nav-icon-btn nav-pill" aria-label="Color theme">
                        <svg class="icon-sun" aria-hidden="true"></svg>
                        <svg class="icon-moon" aria-hidden="true"></svg>
                        <span class="nav-label" id="theme-active-label">Umbra</span>
                    </button>
                    <div class="nav-dropdown-menu" id="theme-menu"></div>
                </div>
            </header>
        `;
    });

    test('initializes with theme from localStorage if present', () => {
        localStorage.setItem('theme', 'albedo-antumbra');
        initTheme();
        expect(document.documentElement.getAttribute('data-theme')).toBe('albedo-antumbra');
        expect(document.documentElement.getAttribute('data-theme-mode')).toBe('light');
    });

    test('initializes with crtMode from localStorage if present', () => {
        localStorage.setItem('crtMode', 'subtle');
        initTheme();
        expect(document.body.getAttribute('data-crt')).toBe('subtle');
    });

    test('setTheme correctly updates attribute, mode, dropdown, and localStorage for valid themes', () => {
        setTheme('albedo-antumbra');
        expect(document.documentElement.getAttribute('data-theme')).toBe('albedo-antumbra');
        expect(document.documentElement.getAttribute('data-theme-mode')).toBe('light');
        expect(localStorage.getItem('theme')).toBe('albedo-antumbra');
        expect(document.getElementById('theme-active-label').textContent).toBe('Antumbra');

        setTheme('albedo-umbra');
        expect(document.documentElement.getAttribute('data-theme')).toBe('albedo-umbra');
        expect(document.documentElement.getAttribute('data-theme-mode')).toBe('dark');
        expect(localStorage.getItem('theme')).toBe('albedo-umbra');
    });

    test('setTheme ignores invalid themes', () => {
        setTheme('invalid-theme');
        expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
        expect(localStorage.getItem('theme')).toBeNull();
    });

    test('getCurrentTheme returns albedo-umbra by default', () => {
        expect(getCurrentTheme()).toBe('albedo-umbra');
    });

    test('getCurrentTheme returns saved valid theme from localStorage or document', () => {
        localStorage.setItem('theme', 'albedo-corona');
        expect(getCurrentTheme()).toBe('albedo-corona');

        localStorage.clear();
        document.documentElement.setAttribute('data-theme', 'albedo-penumbra');
        expect(getCurrentTheme()).toBe('albedo-penumbra');
    });

    test('cycleTheme rotates smoothly through all enabled Albedo flavors', () => {
        setTheme('albedo-umbra');
        expect(cycleTheme()).toBe('albedo-penumbra');
        expect(cycleTheme()).toBe('albedo-antumbra');
        expect(cycleTheme()).toBe('albedo-corona');
        expect(cycleTheme()).toBe('albedo-umbra');
    });

    test('resolveEnabledThemes supports selective and mixed-family configurations', () => {
        expect(getEnabledThemes().map((t) => t.id)).toEqual([
            'albedo-umbra',
            'albedo-penumbra',
            'albedo-antumbra',
            'albedo-corona'
        ]);

        const selective = resolveEnabledThemes({ themes: [{ albedo: ['penumbra', 'corona'] }] });
        expect(selective.map((t) => t.displayName)).toEqual(['Penumbra', 'Corona']);

        const mixed = resolveEnabledThemes({
            themes: [{ albedo: ['umbra'] }, { catppuccin: ['latte'] }]
        });
        expect(mixed.map((t) => t.displayName)).toEqual(['Albedo · Umbra', 'Catppuccin · Latte']);
    });
});
