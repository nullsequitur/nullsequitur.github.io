/**
 * @jest-environment jsdom
 */

import { initTheme, setTheme, getCurrentTheme } from './theme.js';

describe('Theme module', () => {
    beforeEach(() => {
        // Reset DOM and localStorage
        localStorage.clear();
        document.documentElement.removeAttribute('data-theme');
        document.body.removeAttribute('data-crt');
        document.body.innerHTML = `
            <header class="navbar">
                <button type="button" id="theme-toggle" class="nav-icon-btn" aria-label="Light / Dark" title="Light / Dark">
                    <svg class="icon-sun" aria-hidden="true"></svg>
                    <svg class="icon-moon" aria-hidden="true"></svg>
                </button>
            </header>
        `;
    });

    test('initializes with theme from localStorage if present', () => {
        localStorage.setItem('theme', 'latte');
        initTheme();
        expect(document.documentElement.getAttribute('data-theme')).toBe('latte');
    });

    test('initializes with crtMode from localStorage if present', () => {
        localStorage.setItem('crtMode', 'subtle');
        initTheme();
        expect(document.body.getAttribute('data-crt')).toBe('subtle');
    });

    test('setTheme correctly updates attribute and localStorage for valid themes', () => {
        setTheme('latte');
        expect(document.documentElement.getAttribute('data-theme')).toBe('latte');
        expect(localStorage.getItem('theme')).toBe('latte');


        setTheme('mocha');
        expect(document.documentElement.getAttribute('data-theme')).toBe('mocha');
        expect(localStorage.getItem('theme')).toBe('mocha');
    });

    test('setTheme ignores invalid themes', () => {
        setTheme('invalid-theme');
        expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
        expect(localStorage.getItem('theme')).toBeNull();
    });

    test('getCurrentTheme returns mocha by default', () => {
        expect(getCurrentTheme()).toBe('mocha');
    });

    test('getCurrentTheme returns saved valid theme from localStorage or document', () => {
        localStorage.setItem('theme', 'latte');
        expect(getCurrentTheme()).toBe('latte');

        localStorage.clear();
        document.documentElement.setAttribute('data-theme', 'latte');
        expect(getCurrentTheme()).toBe('latte');
    });
});
