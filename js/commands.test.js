/**
 * @jest-environment jsdom
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { Store } from './store.js';

const mockFs = {
    getCurrentDirectory: vi.fn(),
    setCurrentDirectory: vi.fn(),
    listDirectory: vi.fn(),
    isDirectory: vi.fn(),
    isFile: vi.fn(),
    getNode: vi.fn()
};

const mockContent = {
    siteData: {
        user: {
            name: 'Lampros Trifyllis',
            role: 'AI Engineer | Systems Developer | Theoretical Physicist',
            focus: 'Agentic Workflows, RAG, Formal Verification',
            email: 'info@nullsequitur.com',
            homepage: 'https://nullsequitur.com',
            github: 'https://github.com/test',
            linkedin: 'https://linkedin.com/in/test',
            inspire: 'https://inspirehep.net/authors/1674064'
        },
        cv: {
            heading: 'CURRICULUM VITAE — LAMPROS TRIFYLLIS',
            role: 'AI Engineer | Theoretical Physicist (PhD)',
            focus: 'Agentic Workflows, RAG',
            education: [
                {
                    title: 'PhD in Theoretical High Energy Physics',
                    period: '2022',
                    institution: 'University of Ioannina',
                    details: 'SMEFT thesis'
                }
            ],
            experience: [
                {
                    title: 'AI Engineer',
                    org: 'NIKI Digital Engineering',
                    period: '2022 – Present',
                    details: 'RAG pipelines'
                }
            ],
            publications: [
                {
                    title: 'SmeftFR',
                    description: 'Automated Feynman Rules',
                    url: 'https://arxiv.org/abs/1908.05295'
                }
            ]
        },
        skills: {
            ai: ['RAG Architecture', 'Agentic Harnesses'],
            sys: ['Docker', 'Arch Linux'],
            academic: ['Theoretical Physics', 'LaTeX'],
            languages: ['Python', 'Bash']
        },
        filesystem: {
            ai_ml: {
                type: 'directory',
                title: 'AI Engineering',
                children: {
                    agents: {
                        type: 'file',
                        title: 'Agentic Systems',
                        synopsis: 'Autonomous workflows.'
                    }
                }
            }
        }
    }
};

vi.mock('./filesystem.js', () => mockFs);
vi.mock('./content.js', () => mockContent);

const { availableCommands, executeCommand } = await import('./commands.js');
const fs = await import('./filesystem.js');

describe('Terminal Commands', () => {
    let termContent;

    beforeEach(() => {
        termContent = document.createElement('div');
        Store.reset();
        localStorage.clear();
        document.documentElement.removeAttribute('data-theme');
        document.documentElement.removeAttribute('data-theme-mode');
        vi.clearAllMocks();
        fs.isDirectory.mockReturnValue(false);
        fs.isFile.mockReturnValue(false);
    });

    test('availableCommands list is correct', () => {
        const expectedCmds = [
            'whoami', 'skills', 'clear', 'help', 'ls', 'cd', 'cat', 'pwd',
            'contact', 'settings', 'fetch', 'cv', 'history', 'theme',
            'projects', 'sudo', 'echo'
        ];
        expect(availableCommands).toEqual(expect.arrayContaining(expectedCmds));
        expect(availableCommands.length).toBe(17);
    });

    test('executeCommand renders input safely without evaluating HTML (XSS prevention)', () => {
        const xssPayload = '<img src=x onerror=alert(1)>';
        executeCommand(xssPayload, termContent);

        expect(termContent.querySelector('img')).toBeNull();
        const commandSpan = termContent.querySelector('.command');
        expect(commandSpan).not.toBeNull();
        expect(commandSpan.textContent).toBe(xssPayload);
    });
    
    test('clear command empties the terminal', () => {
        termContent.innerHTML = '<div>Old content</div>';
        executeCommand('clear', termContent);
        expect(termContent.innerHTML).toBe('');
    });

    test('whoami command displays correct info', () => {
        executeCommand('whoami', termContent);
        expect(termContent.textContent).toContain('Lampros Trifyllis');
        expect(termContent.textContent).toContain('AI Engineer');
        expect(termContent.textContent).toContain('Theoretical Physicist');
    });

    test('skills command displays all skills without flags', () => {
        executeCommand('skills', termContent);
        expect(termContent.textContent).toContain('languages: Python, Bash');
        expect(termContent.textContent).toContain('ai: RAG Architecture, Agentic Harnesses');
        expect(termContent.textContent).toContain('sys: Docker, Arch Linux');
        expect(termContent.textContent).toContain('academic: Theoretical Physics, LaTeX');
    });

    test('skills command displays specific category with flags', () => {
        executeCommand('skills --ai', termContent);
        expect(termContent.textContent).toContain('ai: RAG Architecture, Agentic Harnesses');
        expect(termContent.textContent).not.toContain('languages: Python');
        expect(termContent.textContent).not.toContain('sys: Docker');
        
        termContent.innerHTML = '';
        executeCommand('skills --sys', termContent);
        expect(termContent.textContent).toContain('sys: Docker, Arch Linux');
        expect(termContent.textContent).not.toContain('ai:');
    });

    test('ls command uses filesystem mock', () => {
        fs.getCurrentDirectory.mockReturnValue('/home');
        fs.listDirectory.mockReturnValue(['file1.txt', 'dir1']);
        fs.isDirectory.mockImplementation(path => path.includes('dir1'));
        
        executeCommand('ls', termContent);
        
        expect(fs.listDirectory).toHaveBeenCalledWith('/home');
        expect(termContent.textContent).toContain('file1.txt');
        expect(termContent.textContent).toContain('dir1/');
        
        const output = termContent.querySelector('.cmd-output');
        const spans = output.querySelectorAll('span');
        expect(spans.length).toBe(2);
        
        expect(spans[0].className).toBe('file-name');
        expect(spans[1].className).toBe('dir-name');
    });

    test('ls command surfaces Not a directory error from filesystem', () => {
        fs.listDirectory.mockImplementation(() => {
            throw new Error("ls: cannot list 'academic/phd': Not a directory");
        });
        executeCommand('ls academic/phd', termContent);
        expect(termContent.textContent).toContain("ls: cannot list 'academic/phd': Not a directory");
    });

    test('cd command changes directory', () => {
        fs.setCurrentDirectory.mockReturnValue(true);
        executeCommand('cd /tmp', termContent);
        expect(fs.setCurrentDirectory).toHaveBeenCalledWith('/tmp');
        expect(termContent.textContent).not.toContain('No such file or directory');
        
        fs.setCurrentDirectory.mockImplementation(() => { throw new Error('cd: /invalid: No such file or directory'); });
        executeCommand('cd /invalid', termContent);
        expect(termContent.textContent).toContain('cd: /invalid: No such file or directory');
    });

    test('cat command prints file contents with rel="noopener noreferrer"', () => {
        fs.isFile.mockReturnValue(true);
        fs.getNode.mockReturnValue({
            synopsis: 'A test file synopsis',
            url: 'https://example.com/test'
        });
        
        executeCommand('cat /test.txt', termContent);
        expect(fs.isFile).toHaveBeenCalledWith('/test.txt');
        expect(fs.getNode).toHaveBeenCalledWith('/test.txt');
        
        expect(termContent.textContent).toContain('A test file synopsis');
        const anchor = termContent.querySelector('a');
        expect(anchor.href).toBe('https://example.com/test');
        expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
    });

    test('cat command omits anchor tag when url is # or missing', () => {
        fs.isFile.mockReturnValue(true);
        fs.getNode.mockReturnValue({
            synopsis: 'A file without external url',
            url: '#'
        });
        
        executeCommand('cat /nourl.txt', termContent);
        expect(termContent.textContent).toContain('A file without external url');
        expect(termContent.querySelector('a')).toBeNull();
    });

    test('cat on a directory shows Is a directory with clickable ls/cd hints', () => {
        fs.isDirectory.mockReturnValue(true);
        executeCommand('cat ai_ml', termContent);
        expect(termContent.textContent).toContain('cat: ai_ml: Is a directory');
        const hints = Array.from(termContent.querySelectorAll('.clickable-cmd')).map(el => el.getAttribute('data-cmd'));
        expect(hints).toEqual(['ls ai_ml', 'cd ai_ml']);
    });
    
    test('cat errors on non-existent file', () => {
        fs.isDirectory.mockReturnValue(false);
        fs.isFile.mockReturnValue(false);
        executeCommand('cat /invalid', termContent);
        expect(termContent.textContent).toContain('cat: /invalid: No such file or directory');
    });

    test('contact command displays email, homepage, github, linkedin, and inspire links with noopener noreferrer', () => {
        executeCommand('contact', termContent);
        expect(termContent.textContent).toContain('email: info@nullsequitur.com');
        expect(termContent.textContent).toContain('homepage: https://nullsequitur.com');
        expect(termContent.textContent).toContain('github: https://github.com/test');
        expect(termContent.textContent).toContain('linkedin: https://linkedin.com/in/test');
        expect(termContent.textContent).toContain('inspire-hep: https://inspirehep.net/authors/1674064');

        const emailLink = termContent.querySelector('a[href="mailto:info@nullsequitur.com"]');
        expect(emailLink).not.toBeNull();
        expect(emailLink.textContent).toBe('info@nullsequitur.com');

        const externalLinks = termContent.querySelectorAll('a[target="_blank"]');
        expect(externalLinks.length).toBe(4);
        externalLinks.forEach(link => {
            expect(link.getAttribute('rel')).toBe('noopener noreferrer');
        });
    });

    test('cv command renders structured data from siteData.cv with safe external links', () => {
        executeCommand('cv', termContent);
        expect(termContent.textContent).toContain('CURRICULUM VITAE — LAMPROS TRIFYLLIS');
        expect(termContent.textContent).toContain('PhD in Theoretical High Energy Physics');
        expect(termContent.textContent).toContain('NIKI Digital Engineering');
        expect(termContent.textContent).toContain('SmeftFR');
        const link = termContent.querySelector('a[href="https://arxiv.org/abs/1908.05295"]');
        expect(link).not.toBeNull();
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    });

    test('history command displays command history or empty notice', () => {
        executeCommand('history', termContent);
        expect(termContent.textContent).toContain('No commands in history yet.');

        termContent.innerHTML = '';
        Store.commandHistory = ['whoami', 'ls'];
        executeCommand('history', termContent);
        const items = Array.from(termContent.querySelectorAll('ol li')).map(li => li.textContent);
        expect(items).toEqual(['whoami', 'ls']);
    });

    test('theme command views and updates Albedo themes', () => {
        executeCommand('theme', termContent);
        expect(termContent.textContent).toContain('Albedo Umbra');
        expect(termContent.textContent).toContain('umbra, penumbra, antumbra, corona');

        termContent.innerHTML = '';
        executeCommand('theme antumbra', termContent);
        expect(termContent.textContent).toContain('Theme set to: Albedo Antumbra');
        expect(document.documentElement.getAttribute('data-theme')).toBe('albedo-antumbra');

        termContent.innerHTML = '';
        executeCommand('theme nonexistent', termContent);
        expect(termContent.textContent).toContain("Unknown theme 'nonexistent'");
    });

    test('projects command lists siteData projects and renders literal angle brackets in tip', () => {
        executeCommand('projects', termContent);
        expect(termContent.textContent).toContain('AI Engineering');
        expect(termContent.textContent).toContain('Agentic Systems');
        expect(termContent.textContent).toContain("use 'cd <dir>' and 'cat <file>'");
    });

    test('sudo and echo commands behave as expected', () => {
        executeCommand('sudo rm -rf /', termContent);
        expect(termContent.textContent).toContain('not in the sudoers file');

        termContent.innerHTML = '';
        executeCommand('echo hello <script>alert(1)</script>', termContent);
        expect(termContent.querySelector('script')).toBeNull();
        expect(termContent.textContent).toContain('hello <script>alert(1)</script>');
    });
});
