// Research & Writing Guide page (pages/guide.html): language switch,
// table-of-contents highlighting, reading progress, print.
const GuideManager = {
    storageKey: 'research-guide-language',
    bound: false,

    init() {
        const root = document.getElementById('guide-root');
        if (!root) return;

        if (!this.bound) {
            this.bound = true;
            document.addEventListener('click', (e) => this.onClick(e));
            window.addEventListener('scroll', () => this.onScroll(), { passive: true });
            window.addEventListener('resize', () => this.onScroll());
        }

        let lang = 'ko';
        try {
            if (localStorage.getItem(this.storageKey) === 'en') lang = 'en';
        } catch (e) { /* storage unavailable */ }
        this.setLanguage(lang);
    },

    root() {
        return document.getElementById('guide-root');
    },

    headerHeight() {
        const header = document.getElementById('main-header');
        return header ? header.offsetHeight : 0;
    },

    setLanguage(lang) {
        const root = this.root();
        if (!root) return;
        root.querySelectorAll('[data-guide-lang]').forEach((block) => {
            block.hidden = block.dataset.guideLang !== lang;
        });
        root.querySelectorAll('[data-guide-set]').forEach((button) => {
            const active = button.dataset.guideSet === lang;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        const print = root.querySelector('[data-guide-print]');
        if (print) print.textContent = lang === 'en' ? 'Print' : '인쇄';
        try {
            localStorage.setItem(this.storageKey, lang);
        } catch (e) { /* storage unavailable */ }
        this.onScroll();
    },

    onClick(e) {
        const root = this.root();
        if (!root || !root.contains(e.target)) return;

        const langButton = e.target.closest('[data-guide-set]');
        if (langButton) {
            this.setLanguage(langButton.dataset.guideSet);
            return;
        }
        if (e.target.closest('[data-guide-print]')) {
            window.print();
            return;
        }
        // Table of contents: scroll in place and keep the "#guide" route in the URL.
        const link = e.target.closest('.g-toc a[href^="#"]');
        if (link) {
            e.preventDefault();
            const target = document.getElementById(link.getAttribute('href').slice(1));
            if (target) {
                const top = target.getBoundingClientRect().top + window.scrollY - this.headerHeight() - 24;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        }
    },

    onScroll() {
        const root = this.root();
        if (!root) return;

        const header = this.headerHeight();
        const progress = root.querySelector('.guide-progress');
        if (progress) {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            progress.style.top = header + 'px';
            progress.firstElementChild.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0) + '%';
        }

        const block = root.querySelector('[data-guide-lang]:not([hidden])');
        if (!block) return;
        let current = '';
        block.querySelectorAll('.g-chapter').forEach((chapter) => {
            if (chapter.getBoundingClientRect().top <= header + 60) current = chapter.id;
        });
        block.querySelectorAll('.g-toc a').forEach((a) => {
            a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
        });
    }
};

window.GuideManager = GuideManager;
