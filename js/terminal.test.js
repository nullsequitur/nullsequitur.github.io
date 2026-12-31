/**
 * @jest-environment jsdom
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { initTerminal, resetTerminal, runTerminalCommand } from './terminal.js';
import { initSettings } from './settings-tui.js';
import { Store } from './store.js';

describe('Terminal Module', () => {
    beforeEach(() => {
        Store.reset();
        document.body.innerHTML = `
            <div id="terminal-block" class="terminal-block active">
                <div id="terminal-header"></div>
                <div id="term-body">
                    <input type="text" id="terminal-input">
                    <div id="term-content"></div>
                    <div id="term-active">
                        <span id="prompt-path"></span>
                        <span class="prompt"></span>
                        <span id="active-cmd"></span>
                        <span id="active-cursor">█</span>
                    </div>
                </div>
            </div>
        `;
    });

    test('initTerminal sets prompt path without double tilde', () => {
        initTerminal();
        const promptPath = document.getElementById('prompt-path');
        expect(promptPath.textContent).toBe('~');
    });

    test('resetTerminal restores prompt path to ~ and exits TUI mode', () => {
        const promptPath = document.getElementById('prompt-path');
        const termActive = document.getElementById('term-active');
        promptPath.textContent = '~/ai_ml';
        Store.terminalMode = 'tui';
        termActive.style.display = 'none';

        resetTerminal();

        expect(promptPath.textContent).toBe('~');
        expect(Store.terminalMode).toBe('command');
        expect(termActive.style.display).toBe('block');
    });

    test('document keydown routes directly to Settings TUI even when terminal-input is blurred', () => {
        initTerminal();
        const termContent = document.getElementById('term-content');
        const terminalInput = document.getElementById('terminal-input');
        terminalInput.blur();

        Store.terminalMode = 'tui';
        initSettings(termContent, '<div>Saved</div>');
        expect(termContent.querySelector('.tui-row.active').textContent).toContain('Theme');

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'j', bubbles: true }));
        expect(termContent.querySelector('.tui-row.active').textContent).toContain('CRT Scanlines');

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'q', bubbles: true }));
        expect(Store.terminalMode).toBe('command');
        expect(termContent.innerHTML).toBe('<div>Saved</div>');
    });

    test('focus and blur on terminalInput update activeCursor and toggle .is-focused on terminal-block', () => {
        initTerminal();
        const terminalBlock = document.getElementById('terminal-block');
        const terminalInput = document.getElementById('terminal-input');
        const activeCursor = document.getElementById('active-cursor');

        expect(() => {
            terminalInput.dispatchEvent(new Event('focus'));
        }).not.toThrow();
        expect(activeCursor.textContent).toBe('█');
        expect(terminalBlock.classList.contains('is-focused')).toBe(true);

        expect(() => {
            terminalInput.dispatchEvent(new Event('blur'));
        }).not.toThrow();
        expect(activeCursor.textContent).toBe('▯');
        expect(activeCursor.classList.contains('cursor-empty')).toBe(true);
        expect(terminalBlock.classList.contains('is-focused')).toBe(false);
    });

    test('runTerminalCommand does not auto-focus hidden input on touch devices', () => {
        vi.useFakeTimers();
        const originalMatchMedia = window.matchMedia;
        window.matchMedia = () => ({ matches: false });
        try {
            const terminalInput = document.getElementById('terminal-input');
            const focusSpy = vi.spyOn(terminalInput, 'focus');

            runTerminalCommand('pwd');
            vi.advanceTimersByTime(50);

            expect(focusSpy).not.toHaveBeenCalled();
        } finally {
            window.matchMedia = originalMatchMedia;
            vi.useRealTimers();
        }
    });

    test('clicking a .clickable-cmd inside terminal body runs command without focusing input', () => {
        vi.useFakeTimers();
        try {
            initTerminal();
            const terminalInput = document.getElementById('terminal-input');
            const termContent = document.getElementById('term-content');
            const focusSpy = vi.spyOn(terminalInput, 'focus');

            const hint = document.createElement('span');
            hint.className = 'clickable-cmd';
            hint.setAttribute('data-cmd', 'pwd');
            hint.textContent = 'pwd';
            termContent.appendChild(hint);

            hint.dispatchEvent(new MouseEvent('click', { bubbles: true }));
            vi.advanceTimersByTime(50);

            expect(termContent.textContent).toContain('~');
            expect(focusSpy).not.toHaveBeenCalled();
        } finally {
            vi.useRealTimers();
        }
    });
});
