/**
 * @jest-environment jsdom
 */

import { describe, test, expect, beforeEach } from 'vitest';
import { renderContent, safeUrl } from './render.js';
import { siteData } from './content.js';

describe('Render Module', () => {
    beforeEach(() => {
        document.body.innerHTML = `
            <main class="container main-viewport">
                <section id="terminal-block" class="terminal-block active"></section>
            </main>
        `;
    });

    test('safeUrl sanitizes unsafe protocol URLs and allows safe ones', () => {
        expect(safeUrl('https://nullsequitur.com')).toBe('https://nullsequitur.com');
        expect(safeUrl('http://example.com')).toBe('http://example.com');
        expect(safeUrl('mailto:info@nullsequitur.com')).toBe('mailto:info@nullsequitur.com');
        expect(safeUrl('#home')).toBe('#home');
        expect(safeUrl('#')).toBeNull();
        expect(safeUrl('')).toBeNull();
        expect(safeUrl(null)).toBeNull();
        expect(safeUrl('javascript:alert(1)')).toBeNull();
        expect(safeUrl('data:text/html,test')).toBeNull();
    });

    test('renderContent generates dynamic sections with cd-home-btn and no home hub cards', () => {
        renderContent();

        expect(document.querySelectorAll('.card').length).toBe(0);

        const dirs = Object.keys(siteData.filesystem);
        dirs.forEach(dirName => {
            const section = document.getElementById(`${dirName}-section`);
            expect(section).not.toBeNull();
            expect(section.classList.contains('dynamic-section')).toBe(true);

            const backBtn = section.querySelector('.cd-home-btn');
            expect(backBtn).not.toBeNull();
            expect(backBtn.getAttribute('href')).toBe('#home');
        });
    });

    test('renderContent sets rel="noopener noreferrer" and target="_blank" on external file links', () => {
        renderContent();

        const externalLinks = document.querySelectorAll('.dynamic-section .file-link[target="_blank"]');
        expect(externalLinks.length).toBeGreaterThan(0);
        externalLinks.forEach(link => {
            expect(link.getAttribute('rel')).toBe('noopener noreferrer');
        });
    });

    test('renderContent displays tag pills for files with stack metadata including Albedo', () => {
        renderContent();

        const tags = document.querySelectorAll('.tag');
        expect(tags.length).toBeGreaterThan(0);
        const tagText = Array.from(tags).map(t => t.textContent);
        expect(tagText).toContain('Python');
        expect(tagText).toContain('OKLCH');
    });
});
