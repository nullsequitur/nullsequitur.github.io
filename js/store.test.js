/**
 * @jest-environment jsdom
 */

import { describe, test, expect, beforeEach } from 'vitest';
import { Store } from './store.js';

describe('Store Module', () => {
    beforeEach(() => {
        localStorage.clear();
        document.documentElement.removeAttribute('data-theme');
        document.body.removeAttribute('data-crt');
        Store.reset();
    });

    test('reset restores default Albedo state', () => {
        Store.currentDirectory = '~/ai_ml';
        Store.terminalMode = 'tui';
        Store.commandHistory = ['ls'];
        Store.currentTheme = 'albedo-corona';
        Store.crtMode = 'hard';
        Store.cursorBlinkEnabled = false;
        Store.currentFontSize = '18px';

        Store.reset();

        expect(Store.currentDirectory).toBe('~');
        expect(Store.terminalMode).toBe('command');
        expect(Store.commandHistory).toEqual([]);
        expect(Store.currentTheme).toBe('albedo-umbra');
        expect(Store.crtMode).toBe('subtle');
        expect(Store.cursorBlinkEnabled).toBe(true);
        expect(Store.currentFontSize).toBe('16px');
    });

    test('initSettings reads persisted theme, CRT, cursor blink, and font size', () => {
        document.documentElement.setAttribute('data-theme', 'albedo-antumbra');
        document.body.setAttribute('data-crt', 'off');
        localStorage.setItem('cursorBlink', 'off');
        localStorage.setItem('fontSize', '18px');

        Store.initSettings();

        expect(Store.currentTheme).toBe('albedo-antumbra');
        expect(Store.crtMode).toBe('off');
        expect(Store.cursorBlinkEnabled).toBe(false);
        expect(Store.currentFontSize).toBe('18px');
    });
});
