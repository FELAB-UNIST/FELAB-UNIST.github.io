// Profile Manager Module
    const ProfileManager = {
        memberData: null,
        publicationsData: null,
        projectsData: null,
        currentMemberId: null,
        
        async init(memberId) {
            console.log('Initializing profile for:', memberId);
            this.currentMemberId = memberId;
            
            // Load data
            await this.loadData();
            
            // Find member
            const member = this.findMember(memberId);
            
            if (member) {
                this.renderProfile(member);
                this.renderPublications(member);
                this.renderSectionNav();
            } else {
                console.error('Member not found:', memberId);
                // Redirect to members page if member not found
                window.location.hash = '#members';
            }
        },
        
        async loadData() {
            try {
                // Load members data
                const membersResponse = await fetch('./data/members.json');
                this.memberData = await membersResponse.json();
                
                // Load publications data
                const pubsResponse = await fetch('./data/publications.json');
                this.publicationsData = await pubsResponse.json();
                
                // Load projects data
                const projectsResponse = await fetch('./data/projects.json');
                this.projectsData = await projectsResponse.json();
            } catch (error) {
                console.error('Failed to load data:', error);
            }
        },
        
        findMember(memberId) {
            if (!this.memberData) return null;
            
            const { current, alumni } = this.memberData;
            
            // Search in current members
            const currentCategories = ['professor', 'phd_students', 'ms_students', 'interns'];
            
            for (const category of currentCategories) {
                if (current[category]) {
                    const member = current[category].find(m => m.id === memberId);
                    if (member) {
                        member.category = category;
                        return member;
                    }
                }
            }
            
            // Search in alumni
            if (alumni) {
                const alumniCategories = ['phd', 'ms', 'research_professors'];
                
                for (const category of alumniCategories) {
                    if (alumni[category]) {
                        const member = alumni[category].find(m => m.id === memberId);
                        if (member) {
                            member.category = 'alumni_' + category;
                            return member;
                        }
                    }
                }
            }
            
            return null;
        },
        
        renderProfile(member) {
            // Update breadcrumb
            const breadcrumb = document.getElementById('breadcrumb-name');
            if (breadcrumb) breadcrumb.textContent = member.name;
            
            // Update profile image
            const profileImage = document.getElementById('profile-image');
            if (profileImage) {
                profileImage.src = member.image || 'https://placehold.co/200x200/0B1220/F7F9FC?text=Profile';
                profileImage.alt = member.name;
            }
            
            // Update name
            const nameEnglish = document.getElementById('name-english');
            const nameKorean = document.getElementById('name-korean');
            if (nameEnglish) nameEnglish.textContent = member.name;
            if (nameKorean && member.name_kr) {
                nameKorean.textContent = `(${member.name_kr})`;
            } else if (nameKorean) {
                nameKorean.style.display = 'none';
            }
            
            // Update position and institution
            const position = document.getElementById('profile-position');
            const department = document.getElementById('profile-department');
            const institution = document.getElementById('profile-institution');
            const advisor = document.getElementById('profile-advisor');
            
            const isAlumni = (member.category || '').startsWith('alumni_');
            if (isAlumni) {
                // Alumni records are short: show the role and period at the lab, then where they are now.
                const role = { alumni_phd: 'Ph.D. Alumni', alumni_ms: 'M.S. Alumni', alumni_research_professors: 'Former Research Professor / Postdoc' }[member.category] || 'Alumni';
                if (position) position.textContent = `${role}${member.period ? ` (${member.period})` : ''}`;
                if (department) department.textContent = member.current_position ? `Current: ${member.current_position}` : '';
                if (institution) institution.textContent = member.notes || '';
            } else {
                if (position) position.textContent = member.position || '';
                if (department) department.textContent = member.department || member.program || '';
                if (institution) institution.textContent = member.institution || 'UNIST';
            }
            
            if (advisor && member.advisor) {
                advisor.innerHTML = `<strong>Advisor:</strong> ${member.advisor}`;
            } else if (advisor) {
                advisor.style.display = 'none';
            }
            
            // Update contact info
            this.renderContactInfo(member);
            
            // Update social links
            this.renderSocialLinks(member);
            
            // Render sections based on available data
            this.renderSections(member);
        },
        
        renderContactInfo(member) {
            const container = document.getElementById('contact-info');
            if (!container) return;
            
            let html = '';
            
            if (member.email) {
                html += `
                    <a href="mailto:${member.email}" 
                    class="flex items-center gap-2 text-gray-600 hover:text-brand-accent">
                        <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span>${member.email}</span>
                    </a>
                `;
            }
            
            if (member.office) {
                html += `
                    <div class="flex items-center gap-2 text-gray-600">
                        <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        <span>${member.office}</span>
                    </div>
                `;
            }
            
            container.innerHTML = html;
        },
        
        renderSocialLinks(member) {
            const container = document.getElementById('social-links');
            if (!container || !member.links) return;
            
            let html = '';
            
            if (member.links.google_scholar) {
                html += `
                    <a href="${member.links.google_scholar}" 
                    target="_blank"
                    class="text-gray-400 hover:text-brand-accent transition-colors"
                    title="Google Scholar">
                        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 24a7 7 0 110-14 7 7 0 010 14zm0-24L0 9.5l4.838 3.94A8 8 0 0112 9a8 8 0 017.162 4.44L24 9.5z"/>
                        </svg>
                    </a>
                `;
            }
            
            if (member.links.linkedin) {
                html += `
                    <a href="${member.links.linkedin}" 
                    target="_blank"
                    class="text-gray-400 hover:text-brand-accent transition-colors"
                    title="LinkedIn">
                        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                        </svg>
                    </a>
                `;
            }
            
            if (member.links.github) {
                html += `
                    <a href="${member.links.github}" 
                    target="_blank"
                    class="text-gray-400 hover:text-brand-accent transition-colors"
                    title="GitHub">
                        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                        </svg>
                    </a>
                `;
            }

            if (member.links.facebook) {
                html += `
                    <a href="${member.links.facebook}" 
                    target="_blank"
                    class="text-gray-400 hover:text-brand-accent transition-colors"
                    title="Facebook">
                        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                    </a>
                `;
            }

            if (member.links.website) {
                html += `
                    <a href="${member.links.website}" 
                    target="_blank"
                    class="text-gray-400 hover:text-brand-accent transition-colors"
                    title="Personal Website">
                        <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                        </svg>
                    </a>
                `;
            }

            if (member.links.cv) {
                html += `
                    <a href="${member.links.cv}" 
                    target="_blank"
                    class="inline-flex items-center gap-1 text-gray-400 hover:text-brand-accent transition-colors text-sm font-medium"
                    title="CV">
                        <svg class="w-5 h-5" style="transform: scale(1.14); transform-origin: center;" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm0 2.5L17.5 8H14V4.5zM8 13h8v1.5H8V13zm0 3h8v1.5H8V16z"/>
                        </svg>
                        <span>(CV)</span>
                    </a>
                `;
            }
            
            container.innerHTML = html;
        },
        
        renderSections(member) {
            // About section
            this.renderAbout(member);
            
            // Research Interests
            this.renderInterests(member);
            
            // Education
            this.renderEducation(member);
            
            // Experience
            this.renderExperience(member);
            
            // Projects
            this.renderProjects(member);
            
            // Awards
            this.renderAwards(member);
            
            // Teaching
            this.renderTeaching(member);
            
            // Service (for professors)
            this.renderService(member);
            
            // Selected talks
            this.renderTalks(member);
        },
        
        renderAbout(member) {
            const section = document.getElementById('about-section');
            const content = document.getElementById('about-content');
            
            if (member.bio_full || member.bio_short) {
                section.classList.remove('hidden');
                content.innerHTML = member.bio_full || member.bio_short;
            } else {
                section.classList.add('hidden');
            }
        },
        
        renderInterests(member) {
            const section = document.getElementById('interests-section');
            const content = document.getElementById('interests-content');
            
            if (member.research_interests && member.research_interests.length > 0) {
                section.classList.remove('hidden');
                content.innerHTML = member.research_interests.map(interest => 
                    `<span class="px-3 py-1 rounded-full text-sm bg-blue-50 text-blue-800">${interest}</span>`
                ).join('');
            } else {
                section.classList.add('hidden');
            }
        },
        
        renderEducation(member) {
            const section = document.getElementById('education-section');
            const content = document.getElementById('education-content');
            
            if (member.education && member.education.length > 0) {
                section.classList.remove('hidden');
                content.innerHTML = member.education.map(edu => `
                    <div class="flex items-baseline justify-between gap-4 border-l-4 border-blue-500 pl-4 py-1.5 rounded-r-md hover:bg-blue-50/50 transition-colors text-sm" style="word-break: keep-all;">
                        <div class="min-w-0">
                            <h4 class="font-semibold text-brand-navy">${edu.degree} in ${edu.field}</h4>
                            <p class="text-gray-600">${edu.institution}</p>
                            ${edu.thesis ? `<p class="text-xs text-gray-500 mt-0.5">Thesis: "${edu.thesis}"</p>` : ''}
                            ${edu.advisor ? `<p class="text-xs text-gray-500">Advisor: ${edu.advisor}</p>` : ''}
                            ${edu.honors ? `<p class="text-xs text-brand-accent mt-0.5">${edu.honors}</p>` : ''}
                            ${edu.note ? `<p class="text-xs text-gray-500 italic mt-0.5">${edu.note}</p>` : ''}
                        </div>
                        <span class="text-xs text-gray-500 whitespace-nowrap flex-shrink-0">${edu.period || edu.year}</span>
                    </div>
                `).join('');
            } else {
                section.classList.add('hidden');
            }
        },
        
        renderExperience(member) {
            const section = document.getElementById('experience-section');
            const content = document.getElementById('experience-content');
            
            if (member.experience && member.experience.length > 0) {
                section.classList.remove('hidden');
                content.innerHTML = member.experience.map(exp => `
                    <div class="flex items-baseline justify-between gap-4 border-l-4 border-emerald-500 pl-4 py-1.5 rounded-r-md hover:bg-emerald-50/50 transition-colors text-sm" style="word-break: keep-all;">
                        <div class="min-w-0">
                            <h4 class="font-semibold text-brand-navy">${exp.position}</h4>
                            <p class="text-gray-600">${exp.institution || exp.organization}</p>
                            ${exp.advisor ? `<p class="text-xs text-gray-500">Advisor: ${exp.advisor}</p>` : ''}
                        </div>
                        <span class="text-xs text-gray-500 whitespace-nowrap flex-shrink-0">${exp.period}</span>
                    </div>
                `).join('');
            } else {
                section.classList.add('hidden');
            }
        },
        
        renderProjects(member) {
            const section = document.getElementById('projects-section');
            const content = document.getElementById('projects-content');
            
            // Get projects from projectsData where member is a participant
            let memberProjects = [];
            
            if (this.projectsData && this.projectsData.projects) {
                memberProjects = this.projectsData.projects.filter(project => {
                    return project.participants && project.participants.includes(member.id);
                });
                
                // Sort projects by year (most recent first)
                memberProjects.sort((a, b) => {
                    const yearA = this.extractProjectYear(a.duration);
                    const yearB = this.extractProjectYear(b.duration);
                    return yearB - yearA;
                });
            }
            
            if (memberProjects.length > 0) {
                section.classList.remove('hidden');
                
                content.innerHTML = memberProjects.map(project => {
                    const statusColor = project.status === 'ongoing' ? 'border-green-500' : 'border-gray-400';
                    const statusBadge = project.status === 'ongoing' ? 
                        '<span class="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">Ongoing</span>' : 
                        '<span class="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">Completed</span>';
                    
                    const hasOverview = !!project.overview_figure;
                    return `
                        <div class="border-l-4 ${statusColor} pl-4 ${hasOverview ? 'profile-project cursor-pointer' : ''}" ${hasOverview ? `data-overview-base="./public/images/projects/${project.id}" role="button" tabindex="0" aria-expanded="false"` : ''}>
                            <div class="flex justify-between items-start">
                                <div class="flex-1">
                                    <h4 class="font-semibold text-brand-navy">${project.title_en}${hasOverview ? `
                                        <span class="profile-project-hint ml-2 text-xs font-medium text-brand-accent whitespace-nowrap">Overview ▾</span>` : ''}</h4>
                                    <p class="text-gray-600">${project.funding_agency}</p>
                                    <div class="flex gap-3 mt-1">
                                        <span class="text-sm text-gray-500">${project.duration}</span>
                                        ${statusBadge}
                                    </div>
                                    ${project.keywords && project.keywords.length > 0 ? `
                                        <div class="flex flex-wrap gap-1 mt-2">
                                            ${project.keywords.slice(0, 3).map(kw => 
                                                `<span class="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded">${kw}</span>`
                                            ).join('')}
                                        </div>
                                    ` : ''}
                                </div>
                            </div>
                            ${hasOverview ? `
                                <div class="profile-project-panel hidden mt-4">
                                    <div class="flex justify-end gap-2 mb-3">
                                        <button type="button" class="profile-project-lang px-3 py-1 text-xs font-medium bg-brand-accent text-white rounded-lg" data-lang="ko">한국어</button>
                                        <button type="button" class="profile-project-lang px-3 py-1 text-xs font-medium bg-gray-200 text-gray-700 rounded-lg" data-lang="en">English</button>
                                    </div>
                                    <img class="profile-project-image w-full h-auto rounded-lg border border-gray-200" alt="${project.title_en} overview">
                                </div>
                            ` : ''}
                        </div>
                    `;
                }).join('');

                // Clicking a project opens the overview figure shown on the Projects page.
                if (!content.dataset.overviewBound) {
                    content.dataset.overviewBound = 'true';
                    const toggle = (card) => {
                        const panel = card.querySelector('.profile-project-panel');
                        const image = card.querySelector('.profile-project-image');
                        const isOpen = panel.classList.toggle('hidden') === false;
                        if (isOpen && !image.getAttribute('src')) image.src = `${card.dataset.overviewBase}_ko.webp`;
                        card.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
                        card.querySelector('.profile-project-hint').textContent = isOpen ? 'Overview ▴' : 'Overview ▾';
                    };
                    content.addEventListener('click', (e) => {
                        const card = e.target.closest('.profile-project');
                        if (!card) return;
                        const langBtn = e.target.closest('.profile-project-lang');
                        if (langBtn) {
                            card.querySelectorAll('.profile-project-lang').forEach(b => {
                                const on = b === langBtn;
                                b.classList.toggle('bg-brand-accent', on);
                                b.classList.toggle('text-white', on);
                                b.classList.toggle('bg-gray-200', !on);
                                b.classList.toggle('text-gray-700', !on);
                            });
                            card.querySelector('.profile-project-image').src = `${card.dataset.overviewBase}_${langBtn.dataset.lang}.webp`;
                            return;
                        }
                        if (e.target.closest('.profile-project-panel')) return;
                        toggle(card);
                    });
                    content.addEventListener('keydown', (e) => {
                        if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('profile-project')) {
                            e.preventDefault();
                            toggle(e.target);
                        }
                    });
                }
            } else {
                section.classList.add('hidden');
            }
        },
        
        extractProjectYear(duration) {
            if (!duration) return 0;
            const match = duration.match(/(\d{4})/);
            return match ? parseInt(match[1]) : 0;
        },
        
        renderAwards(member) {
            const section = document.getElementById('awards-section');
            const content = document.getElementById('awards-content');
            
            if (member.awards && member.awards.length > 0 && member.service) {
                // Professor profile: compact one-line rows like Academic Service.
                section.classList.remove('hidden');
                content.className = 'space-y-2';
                content.innerHTML = member.awards.map(award => `
                    <div class="flex items-baseline justify-between gap-4 border-l-4 border-amber-400 pl-4 py-1.5 rounded-r-md hover:bg-amber-50/50 transition-colors text-sm" style="word-break: keep-all;">
                        <div class="min-w-0">
                            <span class="font-medium text-brand-navy">${award.title}</span>
                            <span class="text-gray-300 mx-1">·</span>
                            <span class="text-gray-600">${award.organization}</span>
                            ${award.paper ? `<div class="text-xs text-gray-500 mt-0.5">Paper: "${award.paper}"</div>` : ''}
                        </div>
                        <span class="text-xs text-gray-500 whitespace-nowrap flex-shrink-0">${award.year}</span>
                    </div>
                `).join('');
            } else if (member.awards && member.awards.length > 0) {
                section.classList.remove('hidden');
                content.className = 'space-y-3';
                content.innerHTML = member.awards.map(award => `
                    <div class="flex items-start gap-3">
                        <svg class="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                        </svg>
                        <div class="flex-1">
                            <p class="font-medium text-brand-navy">${award.title}</p>
                            <p class="text-sm text-gray-600">${award.organization}, ${award.year}</p>
                            ${award.paper ? `<p class="text-sm text-gray-500 mt-1">Paper: "${award.paper}"</p>` : ''}
                        </div>
                    </div>
                `).join('');
            } else {
                section.classList.add('hidden');
            }
        },
        
        renderTeaching(member) {
            const section = document.getElementById('teaching-section');
            const content = document.getElementById('teaching-content');
            
            // Support both new teaching_experience and legacy ta_experience
            const teachingData = member.teaching_experience || member.ta_experience;
            
            if (teachingData && teachingData.length > 0 && member.service) {
                // Professor profile: one row per course, semesters on the right.
                section.classList.remove('hidden');
                content.className = 'space-y-2';
                content.innerHTML = teachingData.map(teaching => teaching.titles ? `
                    <div class="border-l-4 border-teal-500 pl-4 py-1.5 rounded-r-md hover:bg-teal-50/50 transition-colors text-sm">
                        ${teaching.titles.map((t, i) => `
                            <div class="flex items-baseline justify-between gap-4 ${i > 0 ? 'mt-1' : ''}">
                                <span class="min-w-0 ${i === 0 ? 'font-medium text-brand-navy' : 'text-gray-600'}">
                                    ${i === 0 ? `${teaching.course} ` : `<span class="invisible font-medium" aria-hidden="true">${teaching.course} </span>`}${t.title}${t.note ? ` <span class="text-xs text-gray-400">(${t.note})</span>` : ''}
                                </span>
                                <span class="text-xs text-gray-500 text-right">${t.semester}</span>
                            </div>
                        `).join('')}
                    </div>
                ` : `
                    <div class="flex items-baseline justify-between gap-4 border-l-4 border-teal-500 pl-4 py-1.5 rounded-r-md hover:bg-teal-50/50 transition-colors text-sm">
                        <span class="min-w-0 font-medium text-brand-navy">${teaching.course}</span>
                        <span class="text-xs text-gray-500 text-right">${teaching.semester}</span>
                    </div>
                `).join('');
            } else if (teachingData && teachingData.length > 0) {
                section.classList.remove('hidden');
                content.className = 'grid md:grid-cols-2 gap-4';
                content.innerHTML = teachingData.map(teaching => {
                    const role = teaching.role || 'Teaching Assistant';
                    const roleBadgeColor = this.getRoleBadgeColor(role);
                    
                    return `
                        <div class="bg-gray-50 rounded-lg p-4">
                            <div class="flex items-start justify-between mb-2">
                                <h4 class="font-medium text-brand-navy">${teaching.course}</h4>
                                <span class="text-xs px-2 py-1 rounded-full ${roleBadgeColor}">${role}</span>
                            </div>
                            <p class="text-sm text-gray-600">${teaching.semester}</p>
                            <p class="text-sm text-gray-500">${teaching.institution}</p>
                        </div>
                    `;
                }).join('');
            } else {
                section.classList.add('hidden');
            }
        },
        
        getRoleBadgeColor(role) {
            const roleColors = {
                'Teaching Assistant': 'bg-blue-100 text-blue-700',
                'Lecturer': 'bg-green-100 text-green-700',
                'PhD Lecture': 'bg-purple-100 text-purple-700',
                'Guest Lecturer': 'bg-orange-100 text-orange-700',
                'Instructor': 'bg-indigo-100 text-indigo-700'
            };
            
            return roleColors[role] || 'bg-gray-100 text-gray-700';
        },
        
        renderService(member) {
            const section = document.getElementById('service-section');
            
            if (!member.service) {
                section.classList.add('hidden');
                return;
            }
            
            section.classList.remove('hidden');
            
            // Render each service category as compact one-line rows:
            // role · organization (linked), with the period on the right.
            const fill = (wrapperId, contentId, items, html) => {
                if (!items || items.length === 0) return;
                document.getElementById(wrapperId).classList.remove('hidden');
                document.getElementById(contentId).innerHTML = items.map(html).join('');
            };

            fill('service-journals', 'journals-content', member.service.journals, item => this.serviceRow({
                role: item.role,
                name: item.journal,
                url: item.url,
                detail: item.special_issue ? `Special Issue: ${item.special_issue}` : '',
                meta: item.period
            }));

            fill('service-conferences', 'conferences-content', member.service.conferences, item => this.serviceRow({
                role: item.role,
                name: item.conference,
                url: item.url
                // No date column: each event name already carries its year (e.g. SAC'27).
            }));

            fill('service-workshops', 'workshops-content', member.service.workshops, workshop => {
                // Support both old string format and new object format for backward compatibility
                const workshopName = typeof workshop === 'string' ? workshop : workshop.name;
                const workshopUrl = typeof workshop === 'object' ? workshop.url : '';
                return `<span class="px-3 py-1 rounded-full text-sm bg-blue-50 text-blue-800">${this.serviceLink(workshopName, workshopUrl)}</span>`;
            });

            fill('service-society', 'society-content', member.service.society, item => this.serviceRow({
                role: item.role,
                name: item.organization,
                url: item.url,
                meta: item.period
            }));

            // Advisory: entries sharing a `group` (e.g. one organization with
            // several roles or committees) are shown together under its name.
            const advisoryRows = [];
            const groups = new Map();
            (member.service.advisory || []).forEach(item => {
                if (!item.group) {
                    advisoryRows.push({ item });
                    return;
                }
                if (!groups.has(item.group)) {
                    const group = { group: item.group, items: [] };
                    groups.set(item.group, group);
                    advisoryRows.push(group);
                }
                groups.get(item.group).items.push(item);
            });
            fill('service-advisory', 'advisory-content', advisoryRows, row => {
                if (row.item) {
                    // Organization first, as in the grouped entries.
                    return `
                        <div class="flex items-baseline justify-between gap-4 py-2 border-b border-gray-100 text-sm" style="word-break: keep-all;">
                            <div class="min-w-0">
                                <span class="font-medium text-gray-700">${this.serviceLink(row.item.organization, row.item.url)}</span>
                                <span class="text-gray-300 mx-1">·</span>
                                <span class="font-medium text-brand-navy">${row.item.role}</span>
                            </div>
                            ${row.item.period ? `<span class="text-xs text-gray-500 whitespace-nowrap flex-shrink-0">${row.item.period}</span>` : ''}
                        </div>
                    `;
                }
                const url = (row.items.find(item => item.url) || {}).url;
                return `
                    <div class="py-2 border-b border-gray-100 text-sm" style="word-break: keep-all;">
                        <div class="font-medium text-gray-700">${this.serviceLink(row.group, url)}</div>
                        <div class="mt-1 pl-3 border-l-2 border-gray-200 space-y-1">
                            ${row.items.map(item => `
                                <div class="flex items-baseline justify-between gap-4">
                                    <div class="min-w-0">
                                        <span class="font-medium text-brand-navy">${item.role}</span>
                                        ${item.organization !== row.group ? `<span class="text-gray-300 mx-1">·</span><span class="text-gray-600">${item.organization}</span>` : ''}
                                    </div>
                                    ${item.period ? `<span class="text-xs text-gray-500 whitespace-nowrap flex-shrink-0">${item.period}</span>` : ''}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            });

            fill('service-review', 'review-content', member.service.review, item => this.serviceRow({
                role: item.role,
                name: item.venue,
                url: item.url
            }));
        },

        // Talks: each title with the venues it was given at. The first few talks
        // are shown; the rest open with a button so the section stays short.
        renderTalks(member) {
            const section = document.getElementById('talks-section');
            const content = document.getElementById('talks-content');
            if (!section || !content) return;
            const talks = member.talks || [];
            if (talks.length === 0) {
                section.classList.add('hidden');
                return;
            }
            section.classList.remove('hidden');

            const initialCount = 7;
            const chipClass = 'inline-flex items-center gap-1 ml-1.5 px-1.5 py-px rounded text-[11px] font-medium align-middle bg-blue-50 text-blue-700 hover:bg-blue-100 whitespace-nowrap cursor-pointer';
            // A link with `items` is a list (e.g. several news articles): it opens
            // as a small dropdown under its chip.
            const linkChips = (links) => (links || []).map(link => {
                if (link.items) {
                    return `
                        <details class="talk-links relative inline-block align-middle">
                            <summary class="${chipClass} list-none">${link.label} (${link.items.length}) ▾</summary>
                            <div class="absolute z-20 left-0 mt-1 w-80 max-w-[80vw] bg-white border border-gray-200 rounded-lg shadow-lg p-2 space-y-1">
                                ${link.items.map(item => `
                                    <a href="${item.url}" target="_blank" rel="noopener" class="block rounded px-2 py-1.5 hover:bg-gray-50">
                                        <span class="block text-[11px] font-semibold text-gray-500">${item.source}</span>
                                        <span class="block text-xs text-gray-700 leading-snug">${item.title}</span>
                                    </a>
                                `).join('')}
                            </div>
                        </details>`;
                }
                return `<a href="${link.url}" target="_blank" rel="noopener" class="${chipClass}">${link.label.startsWith('Video') || link.label === 'SBS News' ? '▶ ' : ''}${link.label}</a>`;
            }).join('');
            const talkHtml = (talk, index) => `
                <div style="word-break: keep-all;" class="border-l-4 border-violet-400 pl-4 pr-3 py-3 rounded-r-lg hover:bg-violet-50/40 transition-colors ${index >= initialCount ? 'talk-extra hidden' : ''}">
                    <p class="text-sm font-semibold text-brand-navy">${talk.title}${linkChips(talk.links)}</p>
                    <ul class="mt-1 space-y-0.5">
                        ${talk.venues.map(venue => `
                            <li class="flex items-baseline justify-between gap-4 text-sm text-gray-600">
                                <span class="min-w-0">${venue.type ? `<span class="text-xs font-medium text-gray-400 mr-1">${venue.type}</span>` : ''}${venue.event}${linkChips(venue.links)}</span>
                                <span class="text-xs text-gray-500 whitespace-nowrap flex-shrink-0">${venue.date || ''}</span>
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `;

            const hiddenCount = talks.length - initialCount;
            content.innerHTML = talks.map(talkHtml).join('') + (hiddenCount > 0 ? `
                <button type="button" id="talks-toggle" class="mt-4 text-sm font-medium text-blue-600 hover:text-blue-800">
                    Show all ${talks.length} talks
                </button>
            ` : '');

            content.addEventListener('toggle', (event) => {
                if (event.target.open) {
                    content.querySelectorAll('details.talk-links[open]').forEach(d => { if (d !== event.target) d.open = false; });
                }
            }, true);
            if (!this.talkLinksOutsideHandler) {
                this.talkLinksOutsideHandler = (event) => {
                    document.querySelectorAll('details.talk-links[open]').forEach(d => { if (!d.contains(event.target)) d.open = false; });
                };
                document.addEventListener('click', this.talkLinksOutsideHandler);
            }

            const toggle = document.getElementById('talks-toggle');
            if (toggle) {
                toggle.addEventListener('click', () => {
                    const expanded = toggle.dataset.expanded === 'true';
                    content.querySelectorAll('.talk-extra').forEach(el => el.classList.toggle('hidden', expanded));
                    toggle.dataset.expanded = String(!expanded);
                    toggle.textContent = expanded ? `Show all ${talks.length} talks` : 'Show fewer';
                    if (expanded) {
                        const top = section.getBoundingClientRect().top + window.scrollY - 100;
                        if (top < window.scrollY) window.scrollTo({ top });
                    }
                });
            }
        },
        
        serviceLink(name, url) {
            if (!url) return name;
            return `<a href="${url}" target="_blank" class="text-gray-700 hover:text-blue-600 transition-colors group">${name}<svg class="inline-block w-3 h-3 ml-1 -mt-0.5 text-gray-400 group-hover:text-blue-600 transition-colors" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg></a>`;
        },

        serviceRow({ role, name, url, detail, meta }) {
            return `
                <div class="flex items-baseline justify-between gap-4 py-2 border-b border-gray-100">
                    <div class="min-w-0 text-sm" style="word-break: keep-all;">
                        <span class="font-medium text-brand-navy">${role}</span>
                        <span class="text-gray-300 mx-1">·</span>
                        <span class="text-gray-600">${this.serviceLink(name, url)}</span>
                        ${detail ? `<div class="text-xs text-gray-500">${detail}</div>` : ''}
                    </div>
                    ${meta ? `<span class="text-xs text-gray-500 whitespace-nowrap flex-shrink-0">${meta}</span>` : ''}
                </div>
            `;
        },

        // Section navigation: a sticky list of the visible sections (and the
        // publication categories under Publications) that highlights where the
        // reader is and scrolls there on click. Hash links would trigger the
        // router, so the items are buttons that scroll directly.
        renderSectionNav() {
            const nav = document.getElementById('profile-section-nav');
            if (!nav) return;
            if (this.navScrollHandler) {
                window.removeEventListener('scroll', this.navScrollHandler);
                window.removeEventListener('resize', this.navScrollHandler);
                this.navScrollHandler = null;
            }

            const targets = [];
            document.querySelectorAll('#profile-content > div[id$="-section"]').forEach(section => {
                if (section.classList.contains('hidden')) return;
                const heading = section.querySelector('h2');
                if (!heading) return;
                targets.push({ el: section, label: heading.textContent.trim(), sub: false });
                if (section.id === 'publications-section') {
                    section.querySelectorAll('h3[data-nav-label]').forEach(h3 => {
                        targets.push({ el: h3, label: h3.dataset.navLabel, sub: true });
                    });
                }
            });
            if (targets.length < 3) {
                nav.classList.add('hidden');
                return;
            }

            nav.innerHTML = `
                <p class="hidden lg:block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">On this page</p>
                <ul class="flex gap-2 lg:flex-col lg:gap-0 lg:border-l lg:border-gray-200">
                    ${targets.map((target, index) => `
                        <li class="${target.sub ? 'hidden lg:block' : ''}">
                            <button type="button" data-nav-index="${index}"
                                class="profile-nav-item whitespace-nowrap text-sm rounded-full px-3 py-1 bg-white text-gray-600 shadow-sm
                                       lg:whitespace-normal lg:text-left lg:w-full lg:rounded-none lg:shadow-none lg:bg-transparent lg:-ml-px lg:border-l-2 lg:border-transparent
                                       lg:py-1.5 ${target.sub ? 'lg:pl-7 lg:text-xs' : 'lg:pl-4'} hover:text-brand-navy transition-colors">
                                ${target.label}
                            </button>
                        </li>
                    `).join('')}
                </ul>
            `;
            nav.classList.remove('hidden');

            const header = document.getElementById('main-header');
            const isWide = () => window.matchMedia('(min-width: 1024px)').matches;
            const headerHeight = () => (header ? header.offsetHeight : 0);
            const offset = () => headerHeight() + (isWide() ? 24 : nav.offsetHeight + 12);
            const buttons = [...nav.querySelectorAll('button[data-nav-index]')];

            nav.style.top = `${headerHeight() + (isWide() ? 24 : 0)}px`;

            buttons.forEach(button => button.addEventListener('click', () => {
                const target = targets[Number(button.dataset.navIndex)].el;
                const top = target.getBoundingClientRect().top + window.scrollY - offset();
                window.scrollTo({ top, behavior: 'smooth' });
            }));

            let activeIndex = -1;
            const setActive = (index) => {
                if (index === activeIndex) return;
                activeIndex = index;
                buttons.forEach((button, i) => {
                    button.classList.toggle('is-active', i === index);
                });
                // Keep the active chip in view on the horizontal strip.
                const button = buttons[index];
                if (button && !isWide()) {
                    const left = button.offsetLeft - (nav.clientWidth - button.offsetWidth) / 2;
                    nav.scrollTo({ left, behavior: 'smooth' });
                }
            };

            let ticking = false;
            const update = () => {
                ticking = false;
                if (!nav.isConnected) {
                    window.removeEventListener('scroll', this.navScrollHandler);
                    window.removeEventListener('resize', this.navScrollHandler);
                    return;
                }
                nav.style.top = `${headerHeight() + (isWide() ? 24 : 0)}px`;
                const line = offset() + 8;
                let index = 0;
                targets.forEach((target, i) => {
                    if (target.el.getBoundingClientRect().top <= line) index = i;
                });
                // At the very bottom, the last short section may never reach the line.
                if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
                    index = targets.length - 1;
                }
                // On the strip, publication categories are hidden: show their parent.
                if (!isWide() && targets[index].sub) {
                    while (index > 0 && targets[index].sub) index -= 1;
                }
                setActive(index);
            };
            this.navScrollHandler = () => {
                if (!ticking) {
                    ticking = true;
                    requestAnimationFrame(update);
                }
            };
            window.addEventListener('scroll', this.navScrollHandler, { passive: true });
            window.addEventListener('resize', this.navScrollHandler);
            update();
        },

        renderPublications(member) {
            const container = document.getElementById('publications-content');
            if (!container || !this.publicationsData) return;
            
            // Filter publications where this member is an author
            const memberPubs = this.publicationsData.publications.filter(pub => {
                return pub.author_ids && pub.author_ids.includes(member.id);
            });
            
            console.log(`Found ${memberPubs.length} publications for ${member.name} (id: ${member.id})`);
            
            if (memberPubs.length === 0) {
                container.innerHTML = `
                    <div class="text-gray-500 text-center py-8">
                        <p>No publications found.</p>
                    </div>
                `;
                return;
            }
            
            // Group publications by category
            const categories = {
                'Journal & Conference Papers': [],
                'Workshop & Bridge Papers': [],
                'Non-Refereed Papers': [],
                'Working Papers': []
            };
            
            memberPubs.forEach(pub => {
                if (pub.type === 'Journal' || pub.type === 'Conference') {
                    categories['Journal & Conference Papers'].push({...pub, subtype: pub.type});
                } else if (pub.type === 'Conference Workshop' || pub.type === 'Bridge Paper') {
                    categories['Workshop & Bridge Papers'].push({...pub, subtype: pub.type === 'Conference Workshop' ? 'Workshop' : 'Bridge'});
                } else if (pub.type === 'Non-Refereed Papers') {
                    categories['Non-Refereed Papers'].push(pub);
                } else if (pub.type === 'Working Papers' || pub.year === 'working_paper') {
                    categories['Working Papers'].push(pub);
                } else if (pub.type === 'Book in Progress') {
                    // Book in Progress goes to Working Papers category
                    categories['Working Papers'].push(pub);
                } else {
                    // Default to Journal & Conference
                    categories['Journal & Conference Papers'].push(pub);
                }
            });
            
            // Sort newest year first, then newest event date within the year.
            // Keep source order for ties and put undated papers after dated ones.
            Object.keys(categories).forEach(cat => {
                categories[cat].sort((a, b) => {
                    if (a.year !== b.year) {
                        if (a.year === 'working_paper') return 1;
                        if (b.year === 'working_paper') return -1;
                        const yearDifference = Number(b.year) - Number(a.year);
                        if (yearDifference) return yearDifference;
                    }

                    const aDate = Date.parse(a.event_date ? a.event_date + 'T00:00:00Z' : '');
                    const bDate = Date.parse(b.event_date ? b.event_date + 'T00:00:00Z' : '');
                    const aHasDate = Number.isFinite(aDate);
                    const bHasDate = Number.isFinite(bDate);
                    if (aHasDate && bHasDate) return bDate - aDate;
                    if (aHasDate !== bHasDate) return aHasDate ? -1 : 1;
                    return 0;
                });
            });
            
            // Render publications by category
            let html = '';
            
            Object.keys(categories).forEach(categoryName => {
                const pubs = categories[categoryName];
                if (pubs.length === 0) return;
                
                const categoryId = 'pubs-' + categoryName.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '');
                html += `
                    <div class="mb-8">
                        <h3 id="${categoryId}" data-nav-label="${categoryName}" class="text-lg font-bold text-brand-navy mb-4 pb-2 border-b-2 border-brand-accent">
                            ${categoryName} (${pubs.length})
                        </h3>
                `;
                
                // Group by year within category
                const pubsByYear = {};
                pubs.forEach(pub => {
                    const year = pub.year === 'working_paper' ? 'In Progress' : pub.year;
                    if (!pubsByYear[year]) {
                        pubsByYear[year] = [];
                    }
                    pubsByYear[year].push(pub);
                });
                
                // Sort years
                const years = Object.keys(pubsByYear).sort((a, b) => {
                    if (a === 'In Progress') return 1;
                    if (b === 'In Progress') return -1;
                    return b - a;
                });
                
                years.forEach(year => {
                    html += `
                        <div class="mb-6">
                            <h4 class="font-semibold text-gray-700 mb-3">${year}</h4>
                            <div class="space-y-3">
                    `;
                    
                    pubsByYear[year].forEach(pub => {
                        html += this.createPublicationCard(pub, member.id);
                    });
                    
                    html += `
                            </div>
                        </div>
                    `;
                });
                
                html += `</div>`;
            });
            
            container.innerHTML = html;
        },
        
        createPublicationCard(pub, memberId) {
            const typeBadge = pub.subtype ? this.getSubtypeBadge(pub.subtype) : this.getTypeBadge(pub.type);
            const notesParts = this.splitNotes(pub.notes);
            const oralBadge = this.getOralBadge(pub.notes);
            const awardBadge = this.getAwardBadge(pub.notes);
            
            return `
                <div class="publication-item p-4 hover:bg-gray-50 rounded-lg transition-colors">
                    <div class="flex items-start gap-4">
                        <div class="flex-1">
                            <div class="text-sm">
                                <!-- Type badge -->
                                ${typeBadge}
                                <div class="mb-2 mt-2">
                                    ${this.formatAuthors(pub.authors, memberId)}
                                </div>
                                <div class="font-semibold text-brand-navy mb-1">
                                    ${pub.link ? 
                                        `<a href="${pub.link}" target="_blank" class="hover:text-brand-accent transition-colors inline-flex items-center gap-1 group">
                                            <span class="underline decoration-gray-400 underline-offset-2 group-hover:decoration-gray-900">
                                                ${pub.title}
                                            </span>
                                            <svg class="w-3 h-3 text-gray-400 group-hover:text-gray-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                            </svg>
                                        </a>` : 
                                        pub.title
                                    }
                                </div>
                                ${pub.venue ? `<div class="text-gray-600 italic">${pub.venue}</div>` : ''}
                                ${notesParts.info ? `<div class="text-gray-500 text-xs mt-1">${notesParts.info}</div>` : ''}
                                ${notesParts.awards.map(a => `<div class="text-amber-700 text-xs font-medium mt-1">🏆 ${a}</div>`).join('')}
                                ${pub.keywords ? `
                                    <div class="flex flex-wrap gap-2 mt-2">
                                        ${pub.keywords.map(keyword => 
                                            `<span class="text-xs px-2 py-1 bg-gray-100 rounded">${keyword}</span>`
                                        ).join('')}
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                        ${awardBadge || oralBadge ? `
                            <div class="flex-shrink-0 flex flex-col gap-2">
                                ${awardBadge}
                                ${oralBadge}
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        },
        
        getSubtypeBadge(subtype) {
            const badgeColors = {
                'Journal': 'bg-blue-100 text-blue-700',
                'Conference': 'bg-green-100 text-green-700',
                'Workshop': 'bg-purple-100 text-purple-700',
                'Bridge': 'bg-orange-100 text-orange-700'
            };
            
            const color = badgeColors[subtype] || 'bg-gray-100 text-gray-700';
            return `<span class="inline-block text-xs font-medium px-2 py-0.5 rounded-full ${color}">${subtype}</span>`;
        },

        getTypeBadge(type) {
            if (!type) return '';
            
            const badgeColors = {
                'Journal': 'bg-blue-100 text-blue-700',
                'Conference': 'bg-green-100 text-green-700',
                'Conference Workshop': 'bg-purple-100 text-purple-700',
                'Bridge Paper': 'bg-orange-100 text-orange-700',
                'Working Papers': 'bg-gray-100 text-gray-700',
                'Non-Refereed Papers': 'bg-yellow-100 text-yellow-700',
                'Book in Progress': 'bg-indigo-100 text-indigo-700'
            };
            
            const color = badgeColors[type] || 'bg-gray-100 text-gray-700';
            
            // Simplify display name for some types
            const displayName = type === 'Conference Workshop' ? 'Workshop' : 
                            type === 'Bridge Paper' ? 'Bridge' :
                            type === 'Working Papers' ? 'Working' :
                            type === 'Non-Refereed Papers' ? 'Non-Refereed' :
                            type === 'Book in Progress' ? 'Book' :
                            type;
            
            return `<span class="inline-block text-xs font-medium px-2 py-0.5 rounded-full ${color}">${displayName}</span>`;
        },
        
        splitNotes(notes) {
            // Split on commas outside parentheses; award parts go on their own line.
            const parts = [];
            let depth = 0, cur = '';
            for (const ch of (notes || '')) {
                if (ch === '(') depth++;
                if (ch === ')') depth = Math.max(0, depth - 1);
                if (ch === ',' && depth === 0) { parts.push(cur.trim()); cur = ''; } else cur += ch;
            }
            if (cur.trim()) parts.push(cur.trim());
            return {
                info: parts.filter(p => !/award/i.test(p)).join(', '),
                awards: parts.filter(p => /award/i.test(p))
            };
        },

        getAwardBadge(notes) {
            if (notes && notes.toLowerCase().includes('award')) {
                return `
                    <span class="inline-flex items-center gap-1.5 bg-amber-100 text-amber-800 text-xs font-medium px-2.5 py-1 rounded-full">
                        <svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        Award
                    </span>
                `;
            }
            return '';
        },
        
        getOralBadge(notes) {
            if (notes && notes.toLowerCase().includes('oral')) {
                return `
                    <span class="inline-flex items-center gap-1.5 bg-rose-100 text-rose-700 text-xs font-medium px-2.5 py-1 rounded-full">
                        <svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                        </svg>
                        Oral
                    </span>
                `;
            }
            return '';
        },
        
        formatAuthors(authorsString, currentMemberId) {
            // Parse authors string and highlight current member
            const authors = authorsString.split(',').map(author => author.trim());
            
            return authors.map(author => {
                // Check if this author is the current member
                const isCurrentMember = this.isAuthorCurrentMember(author, currentMemberId);
                const isLabMember = this.isLabMember(author);
                
                // Extract symbols (*, **, †)
                const symbols = [];
                const cleanAuthor = author.replace(/\*+|†/g, (match) => {
                    symbols.push(match);
                    return '';
                }).trim();
                
                const symbolsHtml = symbols.length > 0 ? 
                    `<sup class="text-xs">${symbols.join('')}</sup>` : '';
                
                if (isCurrentMember) {
                    // 본인은 진한 파란색과 굵은 글씨
                    return `<span class="font-bold text-blue-600">${cleanAuthor}${symbolsHtml}</span>`;
                } else if (isLabMember) {
                    // 연구실 멤버는 인디고색 (보라빛 파란색)
                    return `<span class="text-indigo-600 font-medium">${cleanAuthor}${symbolsHtml}</span>`;
                } else {
                    // 외부 저자는 회색
                    return `<span class="text-gray-700">${cleanAuthor}${symbolsHtml}</span>`;
                }
            }).join(', ');
        },
        
        isAuthorCurrentMember(authorName, memberId) {
            // Get member data
            const member = this.findMember(memberId);
            if (!member) return false;
            
            // Clean author name (remove special characters)
            const cleanAuthor = authorName.replace(/[*†‡§¶]/g, '').trim();
            
            // Check if author name contains member's name
            return cleanAuthor.includes(member.name);
        },
        
        isLabMember(authorName) {
            // Clean author name
            const cleanAuthor = authorName.replace(/[*†‡§¶]/g, '').trim();
            
            // List of known lab members from the data
            const labMembers = [];
            const { current } = this.memberData;
            
            // Collect all lab member names
            ['professor', 'phd_students', 'ms_students', 'interns'].forEach(category => {
                if (current[category]) {
                    current[category].forEach(member => {
                        labMembers.push(member.name);
                    });
                }
            });
            
            // Also check alumni
            if (this.memberData.alumni) {
                ['phd', 'ms', 'research_professors'].forEach(category => {
                    if (this.memberData.alumni[category]) {
                        this.memberData.alumni[category].forEach(member => {
                            labMembers.push(member.name);
                        });
                    }
                });
            }
            
            // Check if author is in lab members list
            return labMembers.some(memberName => cleanAuthor.includes(memberName));
        }
    };

    // Export for use in other modules
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = ProfileManager;
    }
