import { initTerminal } from './terminal.js';
import { renderContent } from './render.js';
import { initSections } from './sections.js';
import { initNavbar } from './navbar.js';

document.addEventListener('DOMContentLoaded', () => {
    renderContent();
    initSections();
    initTerminal();
    initNavbar();
});
