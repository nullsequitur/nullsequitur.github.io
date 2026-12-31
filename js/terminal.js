import { availableCommands, executeCommand, printMessageAndPrompt } from './commands.js';
import * as fs from './filesystem.js';
import { handleSettingsKeydown } from './settings-tui.js';
import { Store } from './store.js';

function isDesktopHover() {
    return typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        !window.matchMedia('(max-width: 768px)').matches;
}

export function focusTerminalInput(input, { onlyDesktop = false } = {}) {
    if (!input) return;
    if (onlyDesktop && !isDesktopHover()) return;
    try {
        input.focus({ preventScroll: true });
    } catch {
        input.focus();
    }
}

export function setTerminalMode(mode) {
    Store.terminalMode = mode;
}

export function resetTerminal() {
    const termContent = document.getElementById('term-content');
    const terminalInput = document.getElementById('terminal-input');
    const terminalBody = document.getElementById('term-body');
    const termActive = document.getElementById('term-active');
    const promptPath = document.getElementById('prompt-path');
    if (!termContent || !terminalInput) return;

    if (Store.terminalMode === 'tui') {
        Store.terminalMode = 'command';
        if (termActive) termActive.style.display = 'block';
    }

    if (promptPath) {
        promptPath.textContent = '~';
    }

    termContent.innerHTML = '';
    executeCommand('fetch', termContent);
    setTimeout(() => focusTerminalInput(terminalInput, { onlyDesktop: true }), 10);
    if (terminalBody) terminalBody.scrollTop = terminalBody.scrollHeight;
}

export function runTerminalCommand(cmd) {
    const termContent = document.getElementById('term-content');
    const terminalInput = document.getElementById('terminal-input');
    const terminalBody = document.getElementById('term-body');
    const termActive = document.getElementById('term-active');
    const promptPath = document.getElementById('prompt-path');
    if (!termContent || !cmd) return;

    if (Store.terminalMode === 'tui') {
        Store.terminalMode = 'command';
        if (termActive) termActive.style.display = 'block';
        termContent.innerHTML = '';
    }

    const trimmed = cmd.trim();
    if (trimmed) {
        Store.commandHistory.push(trimmed);
    }
    executeCommand(trimmed, termContent);

    if (promptPath) {
        const currentPath = fs.getCurrentDirectory();
        promptPath.textContent = (!currentPath || currentPath === '/') ? '~' : currentPath;
    }
    if (terminalBody) {
        terminalBody.scrollTop = terminalBody.scrollHeight;
    }
    if (terminalInput) {
        setTimeout(() => focusTerminalInput(terminalInput, { onlyDesktop: true }), 10);
    }
}

let activeDocKeydownHandler = null;
let activeBodyClickHandler = null;

export function initTerminal() {
    const terminalBlock = document.getElementById('terminal-block');
    const terminalBody = document.getElementById('term-body');
    const termContent = document.getElementById('term-content');
    const terminalInput = document.getElementById('terminal-input');
    const activeCmd = document.getElementById('active-cmd');
    const activeCursor = document.getElementById('active-cursor');
    const promptPath = document.getElementById('prompt-path');
    const termActive = document.getElementById('term-active');

    let historyIndex = -1;

    function updatePromptPath() {
        const currentPath = fs.getCurrentDirectory();
        promptPath.textContent = (!currentPath || currentPath === '/') ? '~' : currentPath;
    }

    terminalBody.addEventListener('click', (e) => {
        if (Store.terminalMode === 'tui') return;
        if (e.target && e.target.closest('a, button, .clickable-cmd')) return;
        setTimeout(() => focusTerminalInput(terminalInput), 10);
    });

    terminalInput.addEventListener('focus', () => {
        if (terminalBlock) {
            terminalBlock.classList.add('is-focused');
        }
        if (activeCursor) {
            activeCursor.textContent = '█';
            activeCursor.classList.remove('cursor-empty');
            activeCursor.style.animation = 'cursor-blink 1s step-end infinite';
        }
    });

    terminalInput.addEventListener('blur', () => {
        if (terminalBlock) {
            terminalBlock.classList.remove('is-focused');
        }
        if (activeCursor) {
            activeCursor.textContent = '▯';
            activeCursor.classList.add('cursor-empty');
            activeCursor.style.animation = 'none';
        }
    });

    if (terminalBlock && document.activeElement === terminalInput) {
        terminalBlock.classList.add('is-focused');
    }

    if (activeDocKeydownHandler) {
        document.removeEventListener('keydown', activeDocKeydownHandler);
    }
    activeDocKeydownHandler = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const blogModal = document.getElementById('blog-modal');
        if (blogModal && !blogModal.hidden) return;
        if (terminalBlock && !terminalBlock.classList.contains('active')) return;

        if (Store.terminalMode === 'tui') {
            if (e.key === 'Escape' && document.querySelector('.nav-dropdown.open')) return;
            handleSettingsKeydown(e, (savedHTML) => {
                termContent.innerHTML = savedHTML;
                if (termActive) termActive.style.display = 'block';
                terminalBody.scrollTop = terminalBody.scrollHeight;
                setTerminalMode('command');
                setTimeout(() => focusTerminalInput(terminalInput, { onlyDesktop: true }), 10);
            });
            return;
        }

        if (e.key === 'Escape' || e.key === 'Tab') return;
        if (document.activeElement && document.activeElement.closest('.navbar, .modal-backdrop')) return;
        const activeEl = document.activeElement;
        if (activeEl && (activeEl.tagName === 'A' || activeEl.tagName === 'BUTTON' || (activeEl.tagName === 'INPUT' && activeEl !== terminalInput))) {
            return;
        }
        if (activeEl !== terminalInput) {
            setTimeout(() => focusTerminalInput(terminalInput), 10);
        }
    };
    document.addEventListener('keydown', activeDocKeydownHandler);

    terminalInput.addEventListener('input', () => {
        activeCmd.textContent = terminalInput.value;
    });

    terminalInput.addEventListener('keydown', (e) => {
        if (Store.terminalMode === 'tui') {
            return;
        }

        if (e.key === 'Enter') {
            const currentInput = terminalInput.value;
            if (currentInput.trim() !== '') {
                Store.commandHistory.push(currentInput.trim());
                historyIndex = Store.commandHistory.length;
                executeCommand(currentInput.trim(), termContent);
                updatePromptPath();
            } else {
                executeCommand('', termContent);
            }
            terminalInput.value = '';
            activeCmd.textContent = '';
            terminalBody.scrollTop = terminalBody.scrollHeight;
            return;
        }

        if (e.key === 'Tab') {
            e.preventDefault();
            const currentInput = terminalInput.value;

            if (currentInput === '') {
                const availableCommandsStr = availableCommands.sort().join('  ');
                printMessageAndPrompt(availableCommandsStr, currentInput, termContent);
                terminalBody.scrollTop = terminalBody.scrollHeight;
                return;
            }

            const parts = currentInput.split(' ');

            if (parts.length === 1) {
                const matches = availableCommands.filter(c => c.startsWith(parts[0].toLowerCase()));
                if (matches.length === 1) {
                    terminalInput.value = matches[0] + ' ';
                    activeCmd.textContent = terminalInput.value;
                } else if (matches.length > 1) {
                    printMessageAndPrompt(matches.sort().join('  '), currentInput, termContent);
                    terminalBody.scrollTop = terminalBody.scrollHeight;
                }
            } else {
                const partialPath = parts[parts.length - 1];
                const matches = fs.getCompletions(fs.getCurrentDirectory(), partialPath);
                if (matches.length === 1) {
                    const match = matches[0];
                    if (fs.isDirectory(match)) {
                        parts[parts.length - 1] = match + '/';
                    } else {
                        parts[parts.length - 1] = match + ' ';
                    }
                    terminalInput.value = parts.join(' ');
                    activeCmd.textContent = terminalInput.value;
                } else if (matches.length > 1) {
                    printMessageAndPrompt(matches.sort().join('  '), currentInput, termContent);
                    terminalBody.scrollTop = terminalBody.scrollHeight;
                }
            }
            return;
        }

        if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (historyIndex > 0) {
                historyIndex--;
                terminalInput.value = Store.commandHistory[historyIndex];
                activeCmd.textContent = terminalInput.value;
            }
            return;
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex < Store.commandHistory.length - 1) {
                historyIndex++;
                terminalInput.value = Store.commandHistory[historyIndex];
                activeCmd.textContent = terminalInput.value;
            } else {
                historyIndex = Store.commandHistory.length;
                terminalInput.value = '';
                activeCmd.textContent = '';
            }
            return;
        }
    });

    if (activeBodyClickHandler) {
        document.body.removeEventListener('click', activeBodyClickHandler);
    }
    activeBodyClickHandler = (e) => {
        if (e.target.classList.contains('clickable-cmd')) {
            const cmd = e.target.getAttribute('data-cmd');
            executeCommand(cmd, termContent);
            updatePromptPath();
            if (terminalBody) terminalBody.scrollTop = terminalBody.scrollHeight;
        }
    };
    document.body.addEventListener('click', activeBodyClickHandler);

    updatePromptPath();

    // Boot Sequence
    terminalInput.disabled = true;
    const bootCmd = 'fetch';
    let bootCharIdx = 0;

    function typeBootChar() {
        if (bootCharIdx < bootCmd.length) {
            terminalInput.value += bootCmd.charAt(bootCharIdx);
            activeCmd.textContent = terminalInput.value;
            bootCharIdx++;
            setTimeout(typeBootChar, 50 + Math.random() * 100);
        } else {
            setTimeout(() => {
                executeCommand(terminalInput.value, termContent);
                terminalInput.value = '';
                activeCmd.textContent = '';
                updatePromptPath();
                terminalInput.disabled = false;
                terminalBody.scrollTop = terminalBody.scrollHeight;
                if (!document.activeElement || document.activeElement === document.body) {
                    focusTerminalInput(terminalInput, { onlyDesktop: true });
                }
            }, 500);
        }
    }

    // Start boot sequence slightly after load or immediately
    setTimeout(typeBootChar, 1000);
}
