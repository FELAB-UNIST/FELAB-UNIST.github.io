// Home page: research areas at a glance and the recent-news list.
const HomeManager = {
    newsCount: 7,

    escape(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    },

    init() {
        this.renderResearch();
        this.renderNews();
    },

    async renderResearch() {
        const root = document.getElementById('home-research');
        if (!root) return;
        try {
            const response = await fetch('./data/research-config.json');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const config = await response.json();
            if (!root.isConnected) return;
            root.innerHTML = (config.themes || []).map((theme) => `
                <figure class="research-motion home-research-card"
                        data-theme="${this.escape(theme.id)}" data-sub="all"
                        data-label="${this.escape(theme.index)}" data-title="${this.escape(theme.title)}"
                        data-statement="${this.escape(theme.statement)}"
                        data-subs="${this.escape(JSON.stringify(theme.subthemes.map((sub) => sub.title)))}"></figure>
            `).join('');
            if (typeof ResearchMotion !== 'undefined') ResearchMotion.mountAll(root);
        } catch (error) {
            console.error('Failed to load research areas:', error);
            root.innerHTML = '<p class="home-empty">Unable to load research areas at this time.</p>';
        }
    },

    async renderNews() {
        const root = document.getElementById('home-news');
        if (!root) return;
        const categories = { award: 'Award', achievement: 'Achievement', collaboration: 'Collaboration', event: 'Event', grant: 'Grant', general: 'News' };
        try {
            const response = await fetch('./data/news.json');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            if (!root.isConnected) return;
            const items = [...data.news].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, this.newsCount);
            root.innerHTML = items.map((news) => `
                <li>
                    <a href="#news" class="home-row" data-news-id="${this.escape(news.id)}">
                        <time class="home-row-date" datetime="${this.escape(news.date)}">${this.formatDate(news.date)}</time>
                        <span class="home-row-body">
                            <strong>${this.escape(news.title)}</strong>
                            <span>${this.escape(news.summary)}</span>
                        </span>
                        <span class="home-row-tag">${categories[news.category] || 'News'}</span>
                    </a>
                </li>
            `).join('');
            if (!root.dataset.bound) {
                root.dataset.bound = 'true';
                root.addEventListener('click', (event) => {
                    const row = event.target.closest('[data-news-id]');
                    if (!row) return;
                    event.preventDefault();
                    this.openNews(row.dataset.newsId);
                });
            }
        } catch (error) {
            console.error('Failed to load news:', error);
            root.innerHTML = '<li class="home-empty">Unable to load news at this time.</li>';
        }
    },

    formatDate(value) {
        const date = new Date(`${value}T00:00:00`);
        if (Number.isNaN(date.getTime())) return this.escape(value);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    },

    openNews(id) {
        if (typeof App === 'undefined' || !App.loadPage) return;
        App.loadPage('news');
        setTimeout(() => {
            if (typeof NewsManager !== 'undefined' && NewsManager.openNewsDetail) NewsManager.openNewsDetail(id);
        }, 500);
    }
};
