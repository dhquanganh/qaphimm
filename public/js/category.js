(() => {
    const API_BASE = 'https://phimapi.com';
    const PER_PAGE = 24;
    // Thứ tự ưu tiên chọn đường dẫn chính; các bộ lọc còn lại thành query string.
    const PATHS = { list: 'danh-sach', category: 'the-loai', country: 'quoc-gia', year: 'nam' };
    const KINDS = Object.keys(PATHS);

    const $ = (id) => document.getElementById(id);
    const root = $('category-page');
    const form = $('category-filters');
    const grid = $('category-grid');
    const message = $('category-message');

    const query = new URLSearchParams(location.search);
    const state = { sort: query.get('sort') || '', lang: query.get('lang') || '' };
    KINDS.forEach((kind) => { state[kind] = query.get(kind) || ''; });
    state[root.dataset.kind] = root.dataset.value;
    const page = Math.max(1, parseInt(query.get('page'), 10) || 1);

    function pageUrl(filters, pageNumber = 1) {
        const main = KINDS.find((kind) => filters[kind]);
        if (!main) return '/danh-muc';
        const params = new URLSearchParams();
        [...KINDS, 'lang', 'sort'].forEach((key) => {
            if (key !== main && filters[key]) params.set(key, filters[key]);
        });
        if (pageNumber > 1) params.set('page', pageNumber);
        const search = params.toString();
        return `/${PATHS[main]}/${encodeURIComponent(filters[main])}${search ? `?${search}` : ''}`;
    }

    function apiUrl() {
        const main = KINDS.find((kind) => state[kind]);
        const [field, direction] = state.sort === 'year-asc' ? ['year', 'asc']
            : state.sort === 'year-desc' ? ['year', 'desc'] : ['modified.time', 'desc'];
        const params = new URLSearchParams({ page, limit: PER_PAGE, sort_field: field, sort_type: direction });
        if (state.lang) params.set('sort_lang', state.lang);
        KINDS.forEach((kind) => {
            if (kind !== main && state[kind]) params.set(kind, state[kind]);
        });
        return `${API_BASE}/v1/api/${PATHS[main]}/${encodeURIComponent(state[main])}?${params}`;
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function createCard(movie, cdn) {
        const card = el('a', 'movie-card category-card');
        const type = movie.type === 'single' ? 'movie' : 'tv';
        card.href = `/movie?${new URLSearchParams({ slug: movie.slug, type })}`;

        const poster = el('div', 'category-poster');
        const path = movie.poster_url || movie.thumb_url;
        if (path) {
            const img = el('img');
            img.loading = 'lazy';
            img.alt = '';
            img.onerror = () => img.remove();
            img.src = /^https?:/.test(path) ? path : `${cdn}/${path.replace(/^\//, '')}`;
            poster.append(img);
        }
        if (movie.quality) poster.append(el('span', 'category-badge', movie.quality));
        const rating = Number(movie.tmdb?.vote_average);
        if (rating) poster.append(el('div', 'rating-badge', `★ ${rating.toFixed(1)}`));
        if (movie.episode_current) poster.append(el('span', 'category-episode', movie.episode_current));

        const info = el('div', 'movie-card-info');
        const title = el('h4', '', movie.name);
        title.title = movie.name;
        const meta = el('div', 'meta');
        meta.append(el('span', '', movie.year || ''), el('span', '', movie.lang || ''));
        info.append(title, meta);
        card.append(poster, info);
        return card;
    }

    function renderPagination(totalPages) {
        const nav = $('pagination');
        if (totalPages < 2) return;
        const link = (label, target, name) => {
            const item = el('a', 'page-link', label);
            item.href = pageUrl(state, target);
            if (name) item.setAttribute('aria-label', name);
            return item;
        };
        const shown = [...new Set([1, page - 2, page - 1, page, page + 1, page + 2, totalPages])]
            .filter((n) => n >= 1 && n <= totalPages)
            .sort((a, b) => a - b);

        if (page > 1) nav.append(link('‹', page - 1, 'Trang trước'));
        shown.forEach((n, i) => {
            if (i && n - shown[i - 1] > 1) nav.append(el('span', 'page-gap', '…'));
            const item = link(n, n);
            if (n === page) {
                item.classList.add('active');
                item.setAttribute('aria-current', 'page');
            }
            nav.append(item);
        });
        if (page < totalPages) nav.append(link('›', page + 1, 'Trang sau'));
    }

    function showMessage(text, retry) {
        grid.replaceChildren();
        message.replaceChildren(el('p', '', text));
        if (retry) {
            const button = el('button', 'page-link', 'Thử lại');
            button.onclick = load;
            message.append(button);
        }
        message.hidden = false;
    }

    async function load() {
        message.hidden = true;
        $('pagination').replaceChildren();
        grid.replaceChildren(...Array.from({ length: 12 }, () => el('div', 'category-skeleton')));
        try {
            const res = await fetch(apiUrl());
            if (!res.ok && res.status !== 404) throw new Error(`HTTP ${res.status}`);
            const { data } = await res.json();
            const items = data?.items || [];
            const pagination = data?.params?.pagination || {};
            const total = Number(pagination.totalItems) || 0;
            const perPage = Number(pagination.totalItemsPerPage) || PER_PAGE;

            $('category-count').textContent = total ? `${total.toLocaleString('vi-VN')} phim` : '';
            if (!items.length) {
                showMessage('Không có phim nào phù hợp với bộ lọc này.');
                return;
            }
            const cdn = (data.APP_DOMAIN_CDN_IMAGE || 'https://phimimg.com').replace(/\/$/, '');
            grid.replaceChildren(...items.map((movie) => createCard(movie, cdn)));
            renderPagination(Number(pagination.totalPages) || Math.ceil(total / perPage));
        } catch (error) {
            console.error('Lỗi tải danh mục:', error);
            showMessage('Không tải được danh sách phim.', true);
        }
    }

    // Trình duyệt có thể tự khôi phục giá trị select cũ khi bấm Back.
    function syncForm() {
        [...form.querySelectorAll('select')].forEach((select) => { select.value = state[select.name]; });
    }

    form.addEventListener('change', () => {
        location.href = pageUrl(Object.fromEntries(new FormData(form)));
    });
    window.addEventListener('pageshow', syncForm);

    const reset = $('category-reset');
    reset.href = pageUrl({ [root.dataset.kind]: root.dataset.value });
    reset.hidden = location.pathname + location.search === reset.getAttribute('href');

    syncForm();
    load();
})();
