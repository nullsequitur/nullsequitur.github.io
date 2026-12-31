/**
 * @jest-environment jsdom
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe('Accessibility & Meta Tags (Task 3.2)', () => {
    let htmlContent;
    let cssContent;
    let doc;

    beforeAll(() => {
        const htmlPath = path.resolve(__dirname, '../index.html');
        htmlContent = fs.readFileSync(htmlPath, 'utf8');

        const cssPath = path.resolve(__dirname, '../css/style.css');
        cssContent = fs.readFileSync(cssPath, 'utf8');

        const parser = new DOMParser();
        doc = parser.parseFromString(htmlContent, 'text/html');
    });

    describe('HTML Meta and Head Elements', () => {
        test('has meta description tag with correct content', () => {
            const metaDesc = doc.querySelector('meta[name="description"]');
            expect(metaDesc).not.toBeNull();
            expect(metaDesc.getAttribute('content')).toBe(
                'Personal portfolio and interactive terminal of Lampros Trifyllis, AI Engineer | Agentic Systems Developer.'
            );
        });

        test('has meta author tag', () => {
            const metaAuthor = doc.querySelector('meta[name="author"]');
            expect(metaAuthor).not.toBeNull();
            expect(metaAuthor.getAttribute('content')).toBe('Lampros Trifyllis');
        });

        test('has Open Graph tags', () => {
            const ogTitle = doc.querySelector('meta[property="og:title"]');
            const ogDesc = doc.querySelector('meta[property="og:description"]');
            const ogType = doc.querySelector('meta[property="og:type"]');
            const ogUrl = doc.querySelector('meta[property="og:url"]');

            expect(ogTitle).not.toBeNull();
            expect(ogTitle.getAttribute('content')).toBe('nullsequitur | Lampros Trifyllis');

            expect(ogDesc).not.toBeNull();
            expect(ogDesc.getAttribute('content')).toBe(
                'Personal portfolio and interactive terminal of Lampros Trifyllis, AI Engineer | Agentic Systems Developer.'
            );

            expect(ogType).not.toBeNull();
            expect(ogType.getAttribute('content')).toBe('website');

            expect(ogUrl).not.toBeNull();
            expect(ogUrl.getAttribute('content')).toBe('https://nullsequitur.com');
        });

        test('has dedicated full-bleed adaptive SVG favicon and Apple touch icon', () => {
            const favicon = doc.querySelector('link[rel="icon"]');
            expect(favicon).not.toBeNull();
            expect(favicon.getAttribute('type')).toBe('image/svg+xml');
            expect(favicon.getAttribute('href')).toMatch(/^favicon\.svg(\?v=[\w.-]+)?$/);

            const touchIcon = doc.querySelector('link[rel="apple-touch-icon"]');
            expect(touchIcon).not.toBeNull();
            expect(touchIcon.getAttribute('href')).toBe('apple-touch-icon.png');

            const faviconPath = path.resolve(__dirname, '../favicon.svg');
            expect(fs.existsSync(faviconPath)).toBe(true);
            const faviconSvg = fs.readFileSync(faviconPath, 'utf8');
            expect(faviconSvg).toContain('#59318F');
            expect(faviconSvg).toContain('#696B7E');
            expect(faviconSvg).toContain('#AF92E5');
            expect(faviconSvg).toContain('#9597B6');
            expect(faviconSvg).toContain('prefers-color-scheme: dark');
            expect(faviconSvg).not.toContain('<circle');
        });

        test('has security meta headers (CSP, X-Content-Type-Options, referrer)', () => {
            const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]');
            expect(csp).not.toBeNull();
            expect(csp.getAttribute('content')).toContain("default-src 'self'");
            expect(csp.getAttribute('content')).toContain("object-src 'none'");

            const nosniff = doc.querySelector('meta[http-equiv="X-Content-Type-Options"]');
            expect(nosniff).not.toBeNull();
            expect(nosniff.getAttribute('content')).toBe('nosniff');

            const referrer = doc.querySelector('meta[name="referrer"]');
            expect(referrer).not.toBeNull();
            expect(referrer.getAttribute('content')).toBe('strict-origin-when-cross-origin');
        });

        test('theme.css bridges Albedo v1.0.0 --albedo-* tokens to site semantic tokens', () => {
            const themeCssPath = path.resolve(__dirname, '../css/theme.css');
            const themeCss = fs.readFileSync(themeCssPath, 'utf8');
            expect(themeCss).toContain('[data-theme="albedo-umbra"]');
            expect(themeCss).toContain('--color-bg: var(--albedo-base);');
            expect(themeCss).toContain('--color-primary: var(--albedo-amethyst);');
            expect(themeCss).toContain('--brand-null: var(--albedo-amethyst);');
        });
    });

    describe('Accessibility Attributes & Markup', () => {
        test('has skip-to-content link right after body pointing to terminal-block', () => {
            const firstChild = doc.body.firstElementChild;
            expect(firstChild.classList.contains('skip-link')).toBe(true);
            expect(firstChild.getAttribute('href')).toBe('#terminal-block');
            expect(firstChild.textContent.trim()).toBe('Skip to main content');
        });

        test('terminal-block has role="application" and aria-label="Terminal"', () => {
            const terminalBlock = doc.querySelector('.terminal-block');
            expect(terminalBlock).not.toBeNull();
            expect(terminalBlock.getAttribute('role')).toBe('application');
            expect(terminalBlock.getAttribute('aria-label')).toBe('Terminal');
        });

        test('#term-content has aria-live="polite"', () => {
            const termContent = doc.querySelector('#term-content');
            expect(termContent).not.toBeNull();
            expect(termContent.getAttribute('aria-live')).toBe('polite');
        });

        test('all anchor and button elements have discernible text', () => {
            const linksAndButtons = doc.querySelectorAll('a, button');
            expect(linksAndButtons.length).toBeGreaterThan(0);
            linksAndButtons.forEach(el => {
                const text = el.textContent.trim() || el.getAttribute('aria-label');
                expect(text).toBeTruthy();
            });
        });

        test('theme toggle uses inline Sun/Moon SVGs with flavor dropdown instead of emoji', () => {
            const toggle = doc.querySelector('#theme-toggle');
            expect(toggle).not.toBeNull();
            expect(toggle.getAttribute('aria-label')).toBe('Color theme');
            expect(toggle.getAttribute('aria-haspopup')).toBe('true');
            expect(toggle.textContent).not.toContain('🌓');
            expect(toggle.querySelector('svg.icon-sun')).not.toBeNull();
            expect(toggle.querySelector('svg.icon-moon')).not.toBeNull();
            expect(doc.querySelector('#theme-menu')).not.toBeNull();
        });

        test('navbar dropdown triggers have aria-haspopup and aria-expanded', () => {
            const triggers = doc.querySelectorAll('#brand-trigger, #terminal-trigger, #sections-trigger, #settings-trigger');
            expect(triggers.length).toBe(4);
            triggers.forEach(trigger => {
                expect(trigger.getAttribute('aria-haspopup')).toBe('true');
                expect(trigger.getAttribute('aria-expanded')).toBe('false');
            });
        });

        test('home view has no hub cards grid below the terminal', () => {
            expect(doc.querySelector('#home-section')).toBeNull();
            expect(doc.querySelector('.grid')).toBeNull();
            expect(doc.querySelector('.card')).toBeNull();
        });

        test('blog under-construction modal has proper dialog ARIA attributes', () => {
            const modal = doc.querySelector('#blog-modal');
            expect(modal).not.toBeNull();
            expect(modal.getAttribute('role')).toBe('dialog');
            expect(modal.getAttribute('aria-modal')).toBe('true');
            expect(modal.getAttribute('aria-labelledby')).toBe('blog-modal-title');
            expect(modal.hasAttribute('hidden')).toBe(true);
            expect(modal.textContent).toContain('blog.nullsequitur.com');
        });

        test('footer displays minimal muted plain text with no colored links', () => {
            const footer = doc.querySelector('footer');
            expect(footer).not.toBeNull();
            expect(footer.textContent.trim()).toBe('© 2026 · Lampros Trifyllis · nullsequitur');
            expect(footer.querySelectorAll('a').length).toBe(0);
        });
    });

    describe('CSS Styles', () => {
        test('css includes .skip-link styles for hidden/focus states', () => {
            expect(cssContent).toMatch(/\.skip-link\s*\{/);
            expect(cssContent).toMatch(/\.skip-link:(?:focus|focus-visible)/);
        });

        test('css includes :focus-visible rules for keyboard navigation', () => {
            expect(cssContent).toMatch(/:focus-visible\s*\{[^}]*outline:/);
        });

        test('css lights up terminal glow only on keyboard focus, not hover', () => {
            expect(cssContent).not.toMatch(/\.terminal-block:hover\s*\{/);
            expect(cssContent).toMatch(/#terminal-block\.is-focused/);
            expect(cssContent).toMatch(/#terminal-block:focus-within/);
        });

        test('css includes @media (hover: hover) and (pointer: fine) for desktop hover dropdowns', () => {
            expect(cssContent).toMatch(/@media\s*\(\s*hover\s*:\s*hover\s*\)\s*and\s*\(\s*pointer\s*:\s*fine\s*\)/);
        });

        test('css prevents iOS/mobile auto-zoom, text inflation, and horizontal overflow', () => {
            expect(cssContent).toMatch(/#terminal-input\s*\{[^}]*font-size:\s*16px/);
            expect(cssContent).toMatch(/touch-action:\s*manipulation/);
            expect(cssContent).toMatch(/-webkit-text-size-adjust:\s*100%/);
            expect(cssContent).toMatch(/overflow-x:\s*clip/);
            expect(cssContent).toMatch(/\.fetch-container\s*\{[^}]*flex-direction:\s*column/);
        });

        test('css includes @media (prefers-reduced-motion: reduce) disabling animations and scanlines', () => {
            expect(cssContent).toMatch(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/);
            expect(cssContent).toMatch(/animation:\s*none\s*!important/);
            expect(cssContent).toMatch(/transition:\s*none\s*!important/);
            expect(cssContent).toMatch(/body::after\s*\{[^}]*display:\s*none\s*!important/);
        });
    });
});
