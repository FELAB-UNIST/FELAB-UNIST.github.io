// Projects Manager Module
const ProjectsManager = {
    data: [],
    agencyLogos: {},
    membersData: null,
    initialized: false,
    currentFilter: 'all',

    async init() {
        this.initialized = false;

        await this.loadData();
        await this.loadMembersData();
        this.render();
        this.initSearch();
        this.initFilters();
        this.initOverview();
        this.updateStatistics();
        this.initialized = true;
    },

    async loadData() {
        try {
            const response = await fetch('./data/projects.json');
            const jsonData = await response.json();
            this.data = jsonData.projects;
            this.agencyLogos = jsonData.agencyLogos || {};
        } catch (error) {
            console.error('Failed to load projects data:', error);
            this.data = [];
            this.agencyLogos = {};
        }
    },
    
    async loadMembersData() {
        try {
            const response = await fetch('./data/members.json');
            const jsonData = await response.json();
            this.membersData = jsonData;
        } catch (error) {
            console.error('Failed to load members data:', error);
            this.membersData = null;
        }
    },
    
    getMemberNameById(memberId) {
        if (!this.membersData) return null;
        
        // Search in all member categories
        const allMembers = [
            ...(this.membersData.current?.professor || []),
            ...(this.membersData.current?.phd_students || []),
            ...(this.membersData.current?.ms_students || []),
            ...(this.membersData.current?.interns || []),
            ...(this.membersData.alumni?.phd || []),
            ...(this.membersData.alumni?.ms || []),
            ...(this.membersData.alumni?.research_professors || [])
        ];
        
        const member = allMembers.find(m => m.id === memberId);
        return member ? member.name_kr || member.name : null;
    },
    
    render() {
        const container = document.getElementById('project-list');
        if (!container) return;
        
        // Group projects by status
        const groupedProjects = this.groupByStatus(this.data);
        
        let html = '';
        
        // Render ongoing projects first
        if (groupedProjects.ongoing && groupedProjects.ongoing.length > 0) {
            html += this.createStatusSection('ongoing', 'Ongoing Projects', groupedProjects.ongoing);
        }
        
        // Then completed projects
        if (groupedProjects.completed && groupedProjects.completed.length > 0) {
            html += this.createStatusSection('completed', 'Completed Projects', groupedProjects.completed);
        }
        
        container.innerHTML = html;
    },
    
    groupByStatus(projects) {
        return projects.reduce((acc, project) => {
            const status = project.status;
            if (!acc[status]) {
                acc[status] = [];
            }
            acc[status].push(project);
            return acc;
        }, {});
    },
    
    createStatusSection(status, title, projects) {
        const statusIcon = status === 'ongoing' 
            ? '<span class="w-2 h-2 bg-brand-teal rounded-full mr-3 animate-pulse"></span>'
            : '<span class="w-2 h-2 bg-gray-400 rounded-full mr-3"></span>';
            
        let html = `
            <div class="project-status-section" data-status="${status}">
                <h3 class="text-2xl font-bold text-brand-navy mb-8 flex items-center">
                    ${statusIcon}${title}
                </h3>
                <div class="grid gap-6">
        `;
        
        // Sort projects by start date (most recent first)
        projects.sort((a, b) => {
            const dateA = this.extractYear(a.duration);
            const dateB = this.extractYear(b.duration);
            return dateB - dateA;
        });
        
        projects.forEach(project => {
            html += this.createProjectHTML(project);
        });
        
        html += `</div></div>`;
        return html;
    },
    
    createProjectHTML(project) {
        const statusClass = project.status === 'ongoing' ? 'border-brand-teal' : 'border-gray-300';
        const statusBadge = project.status === 'ongoing'
            ? '<span class="inline-flex items-center gap-1.5 bg-brand-teal text-white text-xs font-medium px-2.5 py-1 rounded-full">진행중</span>'
            : '<span class="inline-flex items-center gap-1.5 bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-full">✓ 완료</span>';

        const keywordsHtml = this.formatKeywords(project.keywords);
        const participantsHtml = this.formatParticipants(project.participants);
        const logoHtml = this.getAgencyLogo(project.funding_agency);

        return `
            <div class="project-item bg-white rounded-xl shadow-sm hover:shadow-lg transition-all p-6 border-l-4 ${statusClass}">
                <div class="flex justify-between items-start gap-4 mb-4">
                    <div class="flex-1">
                        <div class="flex items-center gap-3 mb-2">
                            ${statusBadge}
                            <span class="text-sm text-gray-500">${project.duration}</span>
                        </div>
                        <h4 class="text-lg font-semibold text-brand-navy mb-1 project-title-kr">
                            ${project.title_kr}
                        </h4>
                        ${project.title_en ? `
                            <p class="text-sm text-gray-600 italic project-title-en">${project.title_en}</p>
                        ` : ''}
                    </div>
                    ${logoHtml}
                </div>
                
                <div class="space-y-2 mb-4">
                    <div class="flex items-start">
                        <span class="text-sm font-medium text-gray-700 w-20 flex-shrink-0">기관:</span>
                        <span class="text-sm text-gray-600 project-agency">${project.funding_agency}</span>
                    </div>
                    ${participantsHtml ? `
                        <div class="flex items-start">
                            <span class="text-sm font-medium text-gray-700 w-20 flex-shrink-0">참여자:</span>
                            <div class="text-sm text-gray-600 flex flex-wrap gap-2">
                                ${participantsHtml}
                            </div>
                        </div>
                    ` : ''}
                    ${project.project_number ? `
                        <div class="flex items-start">
                            <span class="text-sm font-medium text-gray-700 w-20 flex-shrink-0">과제번호:</span>
                            <span class="text-sm text-gray-500 font-mono">${project.project_number}</span>
                        </div>
                    ` : ''}
                    ${project.notes ? `
                        <div class="flex items-start">
                            <span class="text-sm font-medium text-gray-700 w-20 flex-shrink-0">비고:</span>
                            <span class="text-sm text-gray-600">${project.notes}</span>
                        </div>
                    ` : ''}
                </div>
                
                ${project.keywords && project.keywords.length > 0 ? `
                    <div class="flex flex-wrap gap-2">
                        ${keywordsHtml}
                    </div>
                ` : ''}

                ${project.overview_figure ? this.createOverviewHTML(project) : ''}
            </div>
        `;
    },

    createOverviewHTML(project) {
        return `
            <div class="project-overview mt-4 pt-4 border-t border-gray-100">
                <button type="button" class="overview-toggle inline-flex items-center gap-1.5 text-sm font-medium text-brand-accent hover:underline" aria-expanded="false">
                    <svg class="overview-chevron w-4 h-4 transition-transform" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                    <span class="overview-toggle-label">Overview 펼치기</span>
                </button>
                <div class="overview-panel hidden mt-4">
                    <div class="flex justify-end gap-2 mb-3">
                        <button type="button" class="overview-lang px-3 py-1 text-xs font-medium bg-brand-accent text-white rounded-lg transition-all" data-lang="ko">한국어</button>
                        <button type="button" class="overview-lang px-3 py-1 text-xs font-medium bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all" data-lang="en">English</button>
                    </div>
                    <img class="overview-image w-full h-auto rounded-lg border border-gray-200"
                         data-base="/public/images/projects/${project.id}"
                         alt="${project.title_kr} overview">
                </div>
            </div>
        `;
    },

    initOverview() {
        const container = document.getElementById('project-list');
        if (!container || container.dataset.overviewBound) return;
        container.dataset.overviewBound = 'true';

        container.addEventListener('click', (e) => {
            const toggle = e.target.closest('.overview-toggle');
            if (toggle) {
                const wrapper = toggle.closest('.project-overview');
                const panel = wrapper.querySelector('.overview-panel');
                const image = wrapper.querySelector('.overview-image');
                const isOpen = panel.classList.toggle('hidden') === false;

                // Load the Korean version by default on first open
                if (isOpen && !image.getAttribute('src')) {
                    image.src = `${image.dataset.base}_ko.webp`;
                }
                toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
                toggle.querySelector('.overview-chevron').classList.toggle('rotate-180', isOpen);
                toggle.querySelector('.overview-toggle-label').textContent = isOpen ? 'Overview 접기' : 'Overview 펼치기';
                return;
            }

            const langBtn = e.target.closest('.overview-lang');
            if (langBtn) {
                const wrapper = langBtn.closest('.project-overview');
                const image = wrapper.querySelector('.overview-image');
                const lang = langBtn.dataset.lang;

                wrapper.querySelectorAll('.overview-lang').forEach(b => {
                    b.classList.remove('bg-brand-accent', 'text-white');
                    b.classList.add('bg-gray-200', 'text-gray-700');
                });
                langBtn.classList.add('bg-brand-accent', 'text-white');
                langBtn.classList.remove('bg-gray-200', 'text-gray-700');

                image.src = `${image.dataset.base}_${lang}.webp`;
                image.alt = lang === 'en' ? 'Project overview (English)' : 'Project overview (Korean)';
            }
        });
    },
    
    formatParticipants(participants) {
        if (!participants || participants.length === 0) return '';
        
        return participants.map(participantId => {
            const name = this.getMemberNameById(participantId);
            if (name) {
                return `<span class="inline-flex items-center bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-medium">${name}</span>`;
            }
            return '';
        }).filter(html => html !== '').join('');
    },
    
    formatKeywords(keywords) {
        if (!keywords) return '';
        return keywords.map(kw =>
            `<span class="keyword text-xs font-medium bg-slate-100 text-slate-800 px-2 py-1 rounded-full">
                ${kw}
            </span>`
        ).join(' ');
    },

    getAgencyLogo(agencyName) {
        const logoFileName = this.agencyLogos[agencyName];
        if (!logoFileName) return '';

        return `
            <div class="agency-logo flex-shrink-0">
                <img src="/public/images/logos/${logoFileName}"
                     alt="${agencyName}"
                     class="h-16 w-auto object-contain opacity-80 hover:opacity-100 transition-opacity"
                     onerror="this.style.display='none'"
                     loading="lazy">
            </div>
        `;
    },

    extractYear(duration) {
        const match = duration.match(/(\d{4})/);
        return match ? parseInt(match[1]) : 0;
    },
    
    initSearch() {
        const searchInput = document.getElementById('project-search');
        if (!searchInput) return;
        
        let searchTimeout;
        
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                const query = e.target.value.toLowerCase().trim();
                this.performSearch(query);
            }, 200);
        });
    },
    
    initFilters() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active button
                filterButtons.forEach(b => {
                    b.classList.remove('active', 'bg-brand-accent', 'text-white');
                    b.classList.add('bg-gray-200', 'text-gray-700');
                });
                btn.classList.add('active', 'bg-brand-accent', 'text-white');
                btn.classList.remove('bg-gray-200', 'text-gray-700');
                
                // Apply filter
                const filterId = btn.id.replace('filter-', '');
                this.currentFilter = filterId;
                this.applyFilter();
            });
        });
    },
    
    applyFilter() {
        const sections = document.querySelectorAll('.project-status-section');
        
        sections.forEach(section => {
            const status = section.dataset.status;
            if (this.currentFilter === 'all' || this.currentFilter === status) {
                section.style.display = 'block';
            } else {
                section.style.display = 'none';
            }
        });
        
        // Clear search when filter changes
        const searchInput = document.getElementById('project-search');
        if (searchInput) {
            searchInput.value = '';
        }
        this.clearHighlights();
    },
    
    performSearch(query) {
        const projectItems = document.querySelectorAll('.project-item');
        const sections = document.querySelectorAll('.project-status-section');
        
        this.clearHighlights();
        
        if (!query) {
            // Show all items when search is empty and apply current filter
            projectItems.forEach(item => {
                item.style.display = 'block';
            });
            this.applyFilter();
            return;
        }
        
        let hasVisibleItems = false;
        
        projectItems.forEach(item => {
            const titleKr = item.querySelector('.project-title-kr')?.textContent?.toLowerCase() || '';
            const titleEn = item.querySelector('.project-title-en')?.textContent?.toLowerCase() || '';
            const agency = item.querySelector('.project-agency')?.textContent?.toLowerCase() || '';
            const keywords = Array.from(item.querySelectorAll('.keyword')).map(k => k.textContent.toLowerCase()).join(' ');
            
            const searchableText = `${titleKr} ${titleEn} ${agency} ${keywords}`;
            
            if (searchableText.includes(query)) {
                item.style.display = 'block';
                this.highlightText(item, query);
                hasVisibleItems = true;
            } else {
                item.style.display = 'none';
            }
        });
        
        // Show/hide sections based on visible items
        sections.forEach(section => {
            const visibleItems = section.querySelectorAll('.project-item[style*="display: block"], .project-item:not([style*="display: none"])');
            section.style.display = visibleItems.length > 0 ? 'block' : 'none';
        });
        
        this.toggleNoResultsMessage(!hasVisibleItems);
    },
    
    highlightText(item, query) {
        const titleElement = item.querySelector('.project-title-kr');
        if (titleElement) {
            const text = titleElement.textContent;
            const regex = new RegExp(`(${this.escapeRegExp(query)})`, 'gi');
            if (regex.test(text)) {
                titleElement.innerHTML = text.replace(regex, '<mark class="bg-yellow-200 px-1 rounded">$1</mark>');
            }
        }
    },
    
    clearHighlights() {
        document.querySelectorAll('mark').forEach(mark => {
            const parent = mark.parentNode;
            parent.replaceChild(document.createTextNode(mark.textContent), mark);
            parent.normalize();
        });
    },
    
    escapeRegExp(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    },
    
    toggleNoResultsMessage(show) {
        let noResultsEl = document.getElementById('no-results-message');
        
        if (show) {
            if (!noResultsEl) {
                noResultsEl = document.createElement('div');
                noResultsEl.id = 'no-results-message';
                noResultsEl.className = 'text-center py-12 text-gray-500';
                noResultsEl.innerHTML = `
                    <div class="text-4xl mb-4">📋</div>
                    <p class="text-lg font-semibold mb-2">No projects found</p>
                    <p class="text-sm">Try different keywords or check your spelling</p>
                `;
                document.getElementById('project-list').appendChild(noResultsEl);
            }
            noResultsEl.style.display = 'block';
        } else if (noResultsEl) {
            noResultsEl.style.display = 'none';
        }
    },
    
    updateStatistics() {
        const total = this.data.length;
        const ongoing = this.data.filter(p => p.status === 'ongoing').length;
        const completed = this.data.filter(p => p.status === 'completed').length;
        const agencies = new Set(this.data.map(p => p.funding_agency)).size;
        
        document.getElementById('total-projects').textContent = total;
        document.getElementById('ongoing-projects').textContent = ongoing;
        document.getElementById('completed-projects').textContent = completed;
        document.getElementById('funding-agencies').textContent = agencies;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProjectsManager;
}