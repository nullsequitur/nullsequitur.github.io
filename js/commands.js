import { siteData } from './content.js';
import * as fs from './filesystem.js';
import { initSettings } from './settings-tui.js';
import { Store } from './store.js';
import { safeUrl } from './render.js';
import { getEnabledThemes, getThemeMeta, normalizeThemeId, setTheme } from './theme.js';

export { safeUrl };

function escapeHTML(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/[&<>"']/g, function(m) {
        switch (m) {
            case '&': return '&amp;';
            case '<': return '&lt;';
            case '>': return '&gt;';
            case '"': return '&quot;';
            case "'": return '&#39;';
            default: return m;
        }
    });
}

export const commandRegistry = {
    fetch: {
        description: "Fetch system information",
        execute: (args, termContent, outputBlock) => {
            const fetchDiv = document.createElement('div');
            fetchDiv.className = 'fetch-container';

            const leftCol = document.createElement('pre');
            leftCol.className = 'fetch-ascii';
            
            const rightCol = document.createElement('div');
            const user = siteData?.user || {};
            
            fetchDiv.appendChild(leftCol);
            fetchDiv.appendChild(rightCol);
            outputBlock.appendChild(fetchDiv);

            const asciiLines = [
                "       /\\       ",
                "      /  \\      ",
                "     /\\   \\     ",
                "    /      \\    ",
                "   /   ,,   \\   ",
                "  /   |  |   \\  ",
                " /_-''    ''-_\\ "
            ];

            const infoLines = [
                `<p><span class="key">User:</span> ${escapeHTML(user.name || 'Unknown')}</p>`,
                `<p><span class="key">Role:</span> ${escapeHTML(user.role || 'Unknown')}</p>`,
                `<p><span class="key">Focus:</span> ${escapeHTML(user.focus || 'Unknown')}</p>`,
                `<p><span class="key">OS:</span> Arch Linux</p>`,
                `<p><span class="key">Kernel:</span> AI/Systems</p>`,
                `<p><span class="key">Shell:</span> zsh</p>`
            ];

            const maxLines = Math.max(asciiLines.length, infoLines.length);
            let currentLine = 0;

            const intervalId = setInterval(() => {
                if (currentLine < maxLines) {
                    if (currentLine < asciiLines.length) {
                        leftCol.textContent += (currentLine === 0 ? "" : "\n") + asciiLines[currentLine];
                    } else {
                        leftCol.textContent += "\n";
                    }
                    
                    if (currentLine < infoLines.length) {
                        rightCol.innerHTML += infoLines[currentLine];
                    }
                    
                    if (termContent.parentElement) {
                        termContent.parentElement.scrollTop = termContent.parentElement.scrollHeight;
                    }
                    currentLine++;
                } else {
                    clearInterval(intervalId);
                    const hint = document.createElement('p');
                    hint.className = 'cmd-hint';
                    hint.textContent = "Type 'help' to see available commands.";
                    outputBlock.appendChild(hint);
                    if (termContent.parentElement) {
                        termContent.parentElement.scrollTop = termContent.parentElement.scrollHeight;
                    }
                }
            }, 50);
        }
    },
    settings: {
        description: "Open interactive settings menu",
        execute: (args, termContent, outputBlock) => {
            const savedHTML = termContent.innerHTML;
            Store.terminalMode = 'tui';
            const termActive = document.getElementById('term-active');
            if (termActive) termActive.style.display = 'none';
            initSettings(termContent, savedHTML, (saved) => {
                termContent.innerHTML = saved;
                if (termActive) termActive.style.display = 'block';
                const terminalBody = document.getElementById('term-body');
                if (terminalBody) terminalBody.scrollTop = terminalBody.scrollHeight;
                Store.terminalMode = 'command';
                const terminalInput = document.getElementById('terminal-input');
                const isDesktop = typeof window !== 'undefined' &&
                    typeof window.matchMedia === 'function' &&
                    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
                    !window.matchMedia('(max-width: 768px)').matches;
                if (terminalInput && isDesktop) {
                    setTimeout(() => {
                        try {
                            terminalInput.focus({ preventScroll: true });
                        } catch {
                            terminalInput.focus();
                        }
                    }, 10);
                }
            });
        }
    },
    whoami: {
        description: "Display user info",
        execute: (args, termContent, outputBlock) => {
            if (!siteData?.user) return;
            const nameDiv = document.createElement('p');
            nameDiv.innerHTML = `<span class="key">name:</span> <span class="glow-text">${escapeHTML(siteData.user.name)}</span>`;
            const roleDiv = document.createElement('p');
            roleDiv.innerHTML = `<span class="key">role:</span> ${escapeHTML(siteData.user.role)}`;
            const focusDiv = document.createElement('p');
            focusDiv.innerHTML = `<span class="key">focus:</span> ${escapeHTML(siteData.user.focus)}`;
            
            outputBlock.appendChild(nameDiv);
            outputBlock.appendChild(roleDiv);
            outputBlock.appendChild(focusDiv);
        }
    },
    skills: {
        description: "List technical skills (flags: --ai, --sys, --academic)",
        execute: (args, termContent, outputBlock) => {
            if (!siteData?.skills) return;
            const flag = args[0];
            const categories = [];

            if (flag === '--ai') {
                categories.push({ key: 'ai', val: siteData.skills.ai });
            } else if (flag === '--sys') {
                categories.push({ key: 'sys', val: siteData.skills.sys });
            } else if (flag === '--academic') {
                categories.push({ key: 'academic', val: siteData.skills.academic });
            } else {
                categories.push({ key: 'languages', val: siteData.skills.languages });
                categories.push({ key: 'ai', val: siteData.skills.ai });
                categories.push({ key: 'sys', val: siteData.skills.sys });
                categories.push({ key: 'academic', val: siteData.skills.academic });
            }

            categories.forEach(cat => {
                if (cat.val && cat.val.length > 0) {
                    const p = document.createElement('p');
                    p.innerHTML = `<span class="key">${escapeHTML(cat.key)}:</span> ${escapeHTML(cat.val.join(', '))}`;
                    outputBlock.appendChild(p);
                }
            });
        }
    },
    clear: {
        description: "Clear terminal",
        execute: (args, termContent) => {
            termContent.innerHTML = '';
        }
    },
    help: {
        description: "Show available commands",
        execute: (args, termContent, outputBlock) => {
            const helpContent = document.createElement('div');
            let content = '<p>Available commands:</p><ul>';
            availableCommands.forEach(cmd => {
                const desc = commandRegistry[cmd]?.description || '';
                content += `<li><span class="glow-text">${escapeHTML(cmd)}</span> - ${escapeHTML(desc)}</li>`;
            });
            content += '</ul>';
            helpContent.innerHTML = content;
            outputBlock.appendChild(helpContent);
        }
    },
    ls: {
        description: "List directory contents",
        execute: (args, termContent, outputBlock) => {
            const path = args[0] || fs.getCurrentDirectory();
            try {
                const items = fs.listDirectory(path);
                const p = document.createElement('p');
                items.forEach(item => {
                    const fullPath = (path.endsWith('/') ? path : path + '/') + item;
                    const isDir = fs.isDirectory(fullPath);
                    const span = document.createElement('span');
                    span.textContent = item + (isDir ? '/' : '') + ' ';
                    span.className = isDir ? 'dir-name' : 'file-name';
                    p.appendChild(span);
                });
                outputBlock.appendChild(p);
            } catch (e) {
                const p = document.createElement('p');
                p.textContent = e.message || `ls: cannot access '${args[0]}': No such file or directory`;
                outputBlock.appendChild(p);
            }
        }
    },
    cd: {
        description: "Change directory",
        execute: (args, termContent, outputBlock) => {
            const path = args[0] || '~';
            try {
                fs.setCurrentDirectory(path);
                document.dispatchEvent(new CustomEvent('cd', { detail: path }));
            } catch (e) {
                const p = document.createElement('p');
                if (fs.isFile(path)) {
                    p.innerHTML = `cd: ${escapeHTML(path)}: Not a directory<br><span class="cmd-hint">Hint: did you mean '<span class="clickable-cmd" data-cmd="cat ${escapeHTML(path)}">cat ${escapeHTML(path)}</span>'?</span>`;
                } else {
                    p.textContent = e.message || `cd: ${path}: No such file or directory`;
                }
                outputBlock.appendChild(p);
            }
        }
    },
    cat: {
        description: "View file contents",
        execute: (args, termContent, outputBlock) => {
            if (!args[0]) {
                const p = document.createElement('p');
                p.textContent = `cat: missing operand`;
                outputBlock.appendChild(p);
                return;
            }
            const path = args[0];
            if (fs.isDirectory(path)) {
                const p = document.createElement('p');
                const safePath = escapeHTML(path);
                p.innerHTML = `cat: ${safePath}: Is a directory<br><span class="cmd-hint">Hint: try '<span class="clickable-cmd" data-cmd="ls ${safePath}">ls ${safePath}</span>' or '<span class="clickable-cmd" data-cmd="cd ${safePath}">cd ${safePath}</span>'</span>`;
                outputBlock.appendChild(p);
                return;
            }
            if (!fs.isFile(path)) {
                const p = document.createElement('p');
                p.textContent = `cat: ${path}: No such file or directory`;
                outputBlock.appendChild(p);
                return;
            }
            const node = fs.getNode(path);
            if (node) {
                const p = document.createElement('p');
                let html = escapeHTML(node.synopsis || '');
                const validUrl = safeUrl(node.url);
                if (validUrl) {
                    html += `<br><a href="${escapeHTML(validUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(validUrl)}</a>`;
                }
                p.innerHTML = html;
                outputBlock.appendChild(p);
            }
        }
    },
    pwd: {
        description: "Print working directory",
        execute: (args, termContent, outputBlock) => {
            const p = document.createElement('p');
            p.textContent = fs.getCurrentDirectory();
            outputBlock.appendChild(p);
        }
    },
    contact: {
        description: "Show contact information",
        execute: (args, termContent, outputBlock) => {
            if (!siteData?.user) return;
            const email = escapeHTML(siteData.user.email || '');
            const emailDiv = document.createElement('p');
            emailDiv.innerHTML = `<span class="key">email:</span> <a href="mailto:${email}">${email}</a>`;
            const homepage = safeUrl(siteData.user.homepage || '');
            const homepageDiv = document.createElement('p');
            homepageDiv.innerHTML = `<span class="key">homepage:</span> ${homepage ? `<a href="${escapeHTML(homepage)}" target="_blank" rel="noopener noreferrer">${escapeHTML(homepage)}</a>` : 'N/A'}`;
            const github = safeUrl(siteData.user.github || '');
            const githubDiv = document.createElement('p');
            githubDiv.innerHTML = `<span class="key">github:</span> ${github ? `<a href="${escapeHTML(github)}" target="_blank" rel="noopener noreferrer">${escapeHTML(github)}</a>` : 'N/A'}`;
            const linkedin = safeUrl(siteData.user.linkedin || '');
            const linkedinDiv = document.createElement('p');
            linkedinDiv.innerHTML = `<span class="key">linkedin:</span> ${linkedin ? `<a href="${escapeHTML(linkedin)}" target="_blank" rel="noopener noreferrer">${escapeHTML(linkedin)}</a>` : 'N/A'}`;
            
            outputBlock.appendChild(emailDiv);
            outputBlock.appendChild(homepageDiv);
            outputBlock.appendChild(githubDiv);
            outputBlock.appendChild(linkedinDiv);

            const inspire = safeUrl(siteData.user.inspire || '');
            if (inspire) {
                const inspireDiv = document.createElement('p');
                inspireDiv.innerHTML = `<span class="key">inspire-hep:</span> <a href="${escapeHTML(inspire)}" target="_blank" rel="noopener noreferrer">${escapeHTML(inspire)}</a>`;
                outputBlock.appendChild(inspireDiv);
            }
        }
    },
    cv: {
        description: "Display curriculum vitae & credentials",
        execute: (args, termContent, outputBlock) => {
            const cv = siteData?.cv;
            const user = siteData?.user || {};
            const container = document.createElement('div');
            container.className = 'cv-container';

            const heading = cv?.heading || `CURRICULUM VITAE — ${(user.name || '').toUpperCase()}`;
            const role = cv?.role || user.role || '';
            const focus = cv?.focus || user.focus || '';

            let html = `<p class="glow-text">=== ${escapeHTML(heading)} ===</p>`;
            if (role) html += `<p><span class="key">Role:</span> ${escapeHTML(role)}</p>`;
            if (focus) html += `<p><span class="key">Focus:</span> ${escapeHTML(focus)}</p>`;

            if (Array.isArray(cv?.education) && cv.education.length > 0) {
                html += `<br><p class="glow-text">[ EDUCATION ]</p>`;
                cv.education.forEach(item => {
                    const period = item.period ? ` (${escapeHTML(item.period)})` : '';
                    const inst = item.institution ? ` — ${escapeHTML(item.institution)}` : '';
                    html += `<p>• <strong>${escapeHTML(item.title || '')}</strong>${period}${inst}`;
                    if (item.details) {
                        html += `<br>&nbsp;&nbsp;<em>${escapeHTML(item.details)}</em>`;
                    }
                    html += `</p>`;
                });
            }

            if (Array.isArray(cv?.experience) && cv.experience.length > 0) {
                html += `<br><p class="glow-text">[ APPOINTMENTS &amp; EXPERIENCE ]</p>`;
                cv.experience.forEach(item => {
                    const org = item.org ? ` @ ${escapeHTML(item.org)}` : '';
                    const period = item.period ? ` (${escapeHTML(item.period)})` : '';
                    html += `<p>• <strong>${escapeHTML(item.title || '')}</strong>${org}${period}`;
                    if (item.details) {
                        html += `<br>&nbsp;&nbsp;${escapeHTML(item.details)}`;
                    }
                    html += `</p>`;
                });
            }

            if (Array.isArray(cv?.publications) && cv.publications.length > 0) {
                html += `<br><p class="glow-text">[ SELECTED SOFTWARE &amp; PUBLICATIONS ]</p>`;
                cv.publications.forEach(item => {
                    const desc = item.description ? `: ${escapeHTML(item.description)}` : '';
                    const validUrl = safeUrl(item.url);
                    html += `<p>• <strong>${escapeHTML(item.title || '')}</strong>${desc}`;
                    if (validUrl) {
                        html += `<br>&nbsp;&nbsp;<a href="${escapeHTML(validUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(validUrl)}</a>`;
                    }
                    html += `</p>`;
                });
            }

            html += `<br><p class="cmd-hint">Tip: run '<span class="clickable-cmd" data-cmd="contact">contact</span>' to reach out or '<span class="clickable-cmd" data-cmd="skills">skills</span>' to view technology proficiencies.</p>`;
            container.innerHTML = html;
            outputBlock.appendChild(container);
        }
    },
    history: {
        description: "Display command history",
        execute: (args, termContent, outputBlock) => {
            if (!Store.commandHistory || Store.commandHistory.length === 0) {
                const p = document.createElement('p');
                p.textContent = "No commands in history yet.";
                outputBlock.appendChild(p);
                return;
            }
            const ol = document.createElement('ol');
            ol.style.paddingLeft = '1.5rem';
            ol.style.margin = '0.5rem 0';
            Store.commandHistory.forEach(cmd => {
                const li = document.createElement('li');
                li.textContent = cmd;
                ol.appendChild(li);
            });
            outputBlock.appendChild(ol);
        }
    },
    theme: {
        description: "View or set color theme (usage: theme [flavor])",
        execute: (args, termContent, outputBlock) => {
            const enabled = getEnabledThemes();
            const slugList = enabled.map(t => t.slug).join(', ');
            const usageList = enabled.map(t => t.slug).join('|');
            const targetTheme = args[0]?.toLowerCase();

            if (!targetTheme) {
                const activeMeta = getThemeMeta(Store.currentTheme, enabled);
                const activeName = activeMeta ? `${activeMeta.familyLabel} ${activeMeta.label} (${activeMeta.slug})` : Store.currentTheme;
                const p = document.createElement('p');
                p.innerHTML = `Current theme: <span class="glow-text">${escapeHTML(activeName)}</span>. Available: ${escapeHTML(slugList)}.<br><span class="cmd-hint">Usage: theme [${escapeHTML(usageList)}]</span>`;
                outputBlock.appendChild(p);
                return;
            }

            const normalized = normalizeThemeId(targetTheme, enabled);
            if (normalized) {
                setTheme(normalized);
                const meta = getThemeMeta(normalized, enabled);
                const p = document.createElement('p');
                p.textContent = `Theme set to: ${meta ? `${meta.familyLabel} ${meta.label}` : normalized}`;
                outputBlock.appendChild(p);
            } else {
                const p = document.createElement('p');
                p.textContent = `Unknown theme '${targetTheme}'. Valid options: ${slugList}`;
                outputBlock.appendChild(p);
            }
        }
    },
    projects: {
        description: "List highlighted engineering and research projects",
        execute: (args, termContent, outputBlock) => {
            const container = document.createElement('div');
            let html = '<p class="glow-text">=== PROJECTS &amp; RESEARCH REPOSITORIES ===</p>';
            if (siteData?.filesystem) {
                Object.entries(siteData.filesystem).forEach(([hubKey, hub]) => {
                    html += `<p style="margin-top: 0.5rem;"><span class="key">${escapeHTML(hub.title || hubKey)}</span> (/${escapeHTML(hubKey)}/):</p>`;
                    if (hub.children) {
                        Object.entries(hub.children).forEach(([fileKey, file]) => {
                            html += `<p>&nbsp;&nbsp;• <strong>${escapeHTML(file.title || fileKey)}</strong>: ${escapeHTML(file.synopsis || '')}</p>`;
                        });
                    }
                });
            }
            html += `<br><span class="cmd-hint">Tip: use 'cd &lt;dir&gt;' and 'cat &lt;file&gt;' to inspect details.</span>`;
            container.innerHTML = html;
            outputBlock.appendChild(container);
        }
    },
    sudo: {
        description: "Execute a command as superuser",
        execute: (args, termContent, outputBlock) => {
            const p = document.createElement('p');
            p.textContent = "User 'guest' is not in the sudoers file. This incident will be reported.";
            outputBlock.appendChild(p);
        }
    },
    echo: {
        description: "Print arguments to terminal",
        execute: (args, termContent, outputBlock) => {
            const p = document.createElement('p');
            p.textContent = args.join(' ');
            outputBlock.appendChild(p);
        }
    }
};

export const availableCommands = Object.keys(commandRegistry);

export function printPromptLine(rawCmd, termContent) {
    let newBlock = document.createElement('div');
    const pathStr = fs.getCurrentDirectory();
    newBlock.innerHTML = `<div class="term-line prompt-path">${escapeHTML(pathStr)}</div>
                          <div class="term-line"><span class="prompt"><span class="pastel-blue">∅</span><span class="pastel-grey">＞</span> </span> <span class="command"></span></div>`;
    newBlock.querySelector('.command').textContent = rawCmd;
    termContent.appendChild(newBlock);
    if (termContent.parentElement) {
        termContent.parentElement.scrollTop = termContent.parentElement.scrollHeight;
    }
}

export function printMessageAndPrompt(messageStr, currentInput, termContent) {
    printPromptLine(currentInput, termContent);
    if (messageStr) {
        let outputBlock = document.createElement('div');
        outputBlock.className = 'cmd-output';
        const p = document.createElement('p');
        p.style.whiteSpace = 'pre-wrap';
        p.textContent = messageStr;
        outputBlock.appendChild(p);
        termContent.appendChild(outputBlock);
        if (termContent.parentElement) {
            termContent.parentElement.scrollTop = termContent.parentElement.scrollHeight;
        }
    }
}

export function executeCommand(rawCmd, termContent) {
    const trimmed = rawCmd.trim();
    if (!trimmed) {
        // empty command, just print prompt
        printPromptLine('', termContent);
        return;
    }
    
    const tokens = trimmed.split(/\s+/);
    const cmdName = tokens[0].toLowerCase();
    const args = tokens.slice(1);

    if (cmdName === 'clear') {
        commandRegistry.clear.execute(args, termContent);
        return;
    }

    printPromptLine(rawCmd, termContent);

    let outputBlock = document.createElement('div');
    outputBlock.className = 'cmd-output';

    if (commandRegistry[cmdName]) {
        commandRegistry[cmdName].execute(args, termContent, outputBlock);
    } else {
        const p = document.createElement('p');
        p.textContent = `Command not recognized: ${cmdName}. Type "help" to see available commands.`;
        outputBlock.appendChild(p);
    }

    if (outputBlock.hasChildNodes()) {
        termContent.appendChild(outputBlock);
        if (termContent.parentElement) {
            termContent.parentElement.scrollTop = termContent.parentElement.scrollHeight;
        }
    }
}
