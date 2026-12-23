// Thẻ phim dùng chung cho trang danh mục và trang tìm kiếm
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function createCard(movie, cdn = 'https://phimimg.com') {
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
