import { siteData } from './content.js';

export function renderContent() {
    const mainContainer = document.querySelector('main.container');
    
    if (!mainContainer || !siteData.filesystem) return;

    // Remove old dynamic sections to avoid duplication
    document.querySelectorAll('.dynamic-section').forEach(el => el.remove());

    Object.entries(siteData.filesystem).forEach(([dirName, dirData]) => {
        if (dirData.type !== 'directory') return;

        // Generate Content Section
        const section = document.createElement('section');
        section.id = `${dirName}-section`;
        section.className = 'content-section dynamic-section terminal-block';
        
        const termHeader = document.createElement('div');
        termHeader.className = 'terminal-header';
        termHeader.innerHTML = '<span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span>';
        section.appendChild(termHeader);

        const termBody = document.createElement('div');
        termBody.className = 'terminal-body';
        termBody.style.height = 'auto'; // Let content dictate height
        termBody.style.minHeight = '400px';

        const sectionHeading = document.createElement('h2');
        sectionHeading.className = 'section-heading';
        sectionHeading.textContent = `/${dirName} `;
        const headingSubtitle = document.createElement('span');
        headingSubtitle.className = 'section-heading-subtitle';
        headingSubtitle.textContent = `— ${dirData.title || ''}`;
        sectionHeading.appendChild(headingSubtitle);
        termBody.appendChild(sectionHeading);
        
        const sectionContent = document.createElement('div');
        sectionContent.className = 'section-content';
        
        if (dirData.children && Object.keys(dirData.children).length > 0) {
            Object.entries(dirData.children).forEach(([fileName, fileData]) => {
                const fileBlock = document.createElement('div');
                fileBlock.className = 'file-block';
                
                const fileTitle = document.createElement('h3');
                fileTitle.className = 'file-title';
                fileTitle.textContent = `${fileData.title || fileName} `;
                const fileSub = document.createElement('span');
                fileSub.className = 'file-subtitle';
                fileSub.textContent = fileData.subtitle || '';
                fileTitle.appendChild(fileSub);
                fileBlock.appendChild(fileTitle);
                
                const synopsis = document.createElement('p');
                synopsis.className = 'file-synopsis';
                synopsis.textContent = fileData.synopsis || '';
                fileBlock.appendChild(synopsis);
                
                if (fileData.url && fileData.url !== '#') {
                    const viewRes = document.createElement('a');
                    viewRes.href = fileData.url;
                    viewRes.target = '_blank';
                    viewRes.className = 'file-link';
                    viewRes.textContent = '[ View Resource ]';
                    fileBlock.appendChild(viewRes);
                }
                
                sectionContent.appendChild(fileBlock);
            });
        } else {
            const noFiles = document.createElement('p');
            noFiles.textContent = 'No files found.';
            sectionContent.appendChild(noFiles);
        }
        
        termBody.appendChild(sectionContent);
        section.appendChild(termBody);
        
        mainContainer.appendChild(section);
    });
}
