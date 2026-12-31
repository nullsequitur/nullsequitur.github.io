import { describe, test, expect, beforeEach, vi } from 'vitest';
import { navigateTo } from './sections.js';
import { renderContent } from './render.js';

vi.mock('./filesystem.js', () => ({
  setCurrentDirectory: vi.fn(),
}));

describe('Sections Navigation', () => {
    beforeEach(() => {
        document.body.innerHTML = `
            <main class="container main-viewport">
                <section id="terminal-block" class="terminal-block active"></section>
            </main>
        `;
        renderContent();
        vi.clearAllMocks();
    });

    test('renderContent renders dynamic sections without any home hub cards', () => {
        expect(document.querySelectorAll('.card').length).toBe(0);
        expect(document.getElementById('ai_ml-section')).not.toBeNull();
        expect(document.getElementById('sys_infra-section')).not.toBeNull();
        expect(document.getElementById('academic-section')).not.toBeNull();
    });

    test('navigateTo home path shows pure terminal centerpiece and hides sections', () => {
        navigateTo('/ai_ml');
        navigateTo('/');
        expect(document.getElementById('terminal-block').classList.contains('active')).toBe(true);
        expect(document.getElementById('ai_ml-section').classList.contains('active')).toBe(false);
        expect(document.getElementById('sys_infra-section').classList.contains('active')).toBe(false);
        expect(document.getElementById('academic-section').classList.contains('active')).toBe(false);
    });

    test('navigateTo skip link target terminal-block activates terminal', () => {
        navigateTo('/academic');
        navigateTo('#terminal-block');
        expect(document.getElementById('terminal-block').classList.contains('active')).toBe(true);
        expect(document.getElementById('academic-section').classList.contains('active')).toBe(false);
    });

    test('navigateTo specific path shows content section and hides terminal', () => {
        navigateTo('/ai_ml');
        expect(document.getElementById('terminal-block').classList.contains('active')).toBe(false);
        expect(document.getElementById('ai_ml-section').classList.contains('active')).toBe(true);
    });

    test('navigateTo strips trailing slash from tab-completed directory path', () => {
        navigateTo('ai_ml/');
        expect(document.getElementById('terminal-block').classList.contains('active')).toBe(false);
        expect(document.getElementById('ai_ml-section').classList.contains('active')).toBe(true);
    });
});
