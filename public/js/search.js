(() => {
    const API_BASE = 'https://phimapi.com';
    const $ = (id) => document.getElementById(id);
    const input = $('search-input');
    const dropdown = $('search-dropdown');
    const message = $('search-message');
    const keyword = $('search-page').dataset.keyword;
    const actorUrl = (name) => `/search?${new URLSearchParams({ q: name })}`;

    async function getJson(url) {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
    }

    async function searchTitle(q, page = 1) {
        const { data } = await getJson(`${API_BASE}/v1/api/tim-kiem?${new URLSearchParams({ keyword: q, page })}`);
        const pagination = data?.params?.pagination || {};
        return {
            items: data?.items || [],
            total: Number(pagination.totalItems) || 0,
            totalPages: Number(pagination.totalPages) || 1,
        };
    }

    const searchActor = (q, page = 1) => getJson(`/api/search/actor?${new URLSearchParams({ q, page })}`);

    // --- Trang kết quả ---
    function createSection(heading, result, loadPage) {
        const section = el('section', 'search-section');
        const title = el('h2', '', heading);
        title.append(el('span', '', `${result.total.toLocaleString('vi-VN')} phim`));
        const grid = el('div', 'movie-grid');
        grid.append(...result.items.map((movie) => createCard(movie)));
        section.append(title, grid);

        if (result.totalPages > 1) {
            let page = 1;
            const more = el('button', 'page-link search-more', 'Xem thêm');
            more.onclick = async () => {
                more.disabled = true;
                try {
                    const next = await loadPage(page + 1);
                    page++;
                    grid.append(...next.items.map((movie) => createCard(movie)));
                    more.textContent = 'Xem thêm';
                    if (page >= result.totalPages) more.remove();
                } catch (error) {
                    console.error('Lỗi tải thêm:', error);
                    more.textContent = 'Lỗi, thử lại';
                }
                more.disabled = false;
            };
            section.append(more);
        }
        return section;
    }

    function createActorSection(result) {
        const single = result.actors.length === 1;
        const heading = single ? `Phim có ${result.actors[0].name}` : `Phim có diễn viên “${keyword}”`;
        const section = createSection(heading, result, (page) => searchActor(keyword, page));
        if (!single) {
            const chips = el('div', 'actor-chips');
            result.actors.forEach((actor) => {
                const chip = el('a', '', `${actor.name} (${actor.count})`);
                chip.href = actorUrl(actor.name);
                chips.append(chip);
            });
            section.querySelector('h2').after(chips);
        }
        return section;
    }

    async function showResults() {
        message.textContent = 'Đang tìm...';
        message.hidden = false;
        const [byTitle, byActor] = await Promise.allSettled([searchTitle(keyword), searchActor(keyword)]);
        const failed = [byTitle, byActor].filter((r) => r.status === 'rejected');
        failed.forEach((r) => console.error('Lỗi tìm kiếm:', r.reason));

        const sections = [];
        if (byTitle.value?.items.length) {
            sections.push(createSection('Phim theo tên', byTitle.value, (page) => searchTitle(keyword, page)));
        }
        if (byActor.value?.items.length) {
            const section = createActorSection(byActor.value);
            // Gõ đúng tên diễn viên thì phim của họ lên đầu
            if (byActor.value.exact) sections.unshift(section);
            else sections.push(section);
        }
        $('search-results').replaceChildren(...sections);
        message.hidden = sections.length > 0;
        message.textContent = failed.length
            ? 'Đã xảy ra lỗi khi tìm kiếm, vui lòng thử lại.'
            : `Không tìm thấy phim hoặc diễn viên nào cho “${keyword}”.`;
    }

    // --- Gợi ý khi gõ ---
    function createItem(href, visual, name, detail) {
        const item = el('a', 'dropdown-item');
        item.href = href;
        const info = el('div', 'dropdown-item-info');
        info.append(el('h4', '', name), el('p', '', detail));
        item.append(visual, info);
        return item;
    }

    async function showSuggestions(q) {
        const [byTitle, byActor] = await Promise.allSettled([searchTitle(q), searchActor(q)]);
        if (input.value.trim() !== q) return; // người dùng đã gõ tiếp

        const actors = (byActor.value?.actors || []).slice(0, 3).map((actor) => {
            const visual = el('div', 'dropdown-actor-icon');
            visual.append(el('i', 'fas fa-user'));
            return createItem(actorUrl(actor.name), visual, actor.name, `Diễn viên - ${actor.count} phim`);
        });
        const movies = (byTitle.value?.items || []).slice(0, 10).map((movie) => {
            const visual = el('img');
            visual.alt = '';
            const poster = movie.poster_url || '';
            visual.src = /^https?:/.test(poster) ? poster : `https://phimimg.com/${poster}`;
            const type = movie.type === 'single' ? 'movie' : 'tv';
            return createItem(`/movie?${new URLSearchParams({ slug: movie.slug, type })}`, visual, movie.name,
                `${movie.year || ''} - ${type === 'tv' ? 'Phim bộ' : 'Phim lẻ'}`);
        });
        const items = byActor.value?.exact ? [...actors, ...movies] : [...movies.slice(0, 5), ...actors, ...movies.slice(5)];
        dropdown.replaceChildren(...items);
        dropdown.style.display = items.length ? 'block' : 'none';
    }

    let timer;
    input.addEventListener('input', () => {
        clearTimeout(timer);
        const q = input.value.trim();
        if (q.length < 2) {
            dropdown.style.display = 'none';
            return;
        }
        timer = setTimeout(() => showSuggestions(q), 400);
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-box')) dropdown.style.display = 'none';
    });

    $('search-form').addEventListener('submit', (e) => {
        if (!input.value.trim()) e.preventDefault();
    });

    if (keyword) showResults();
    else input.focus();
})();
