const aliases = require('../config/actorAliases');


const PER_PAGE = 24;
const MAX_ACTORS = 12;

const clean = (text) => text.normalize('NFC').toLowerCase().replace(/['’.]/g, '');
const fold = (text) => clean(text).normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
const words = (text) => text.split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean);

/** Các dạng so sánh của một tên: "Lee Min-ho", "Lee Min Ho" và "lee minho" cho cùng `compact`. */
function describe(name) {
    const lower = clean(name);
    const folded = fold(name);
    return {
        words: words(lower),
        foldedWords: words(folded),
        compact: words(lower).join(''),
        foldedCompact: words(folded).join(''),
        // Tên Latin hay bị đảo họ/tên: "Zhao Liying" và "Liying Zhao"
        sorted: words(folded.replace(/-/g, '')).sort().join(' '),
        hasAccent: lower !== folded,
    };
}

// Có dấu thì phải đúng dấu ("Hồng Thanh" khác "Hồng Thành"), trừ khi một bên viết không dấu.
function isSameName(a, b) {
    if (a.hasAccent && b.hasAccent) return a.compact === b.compact;
    if (a.foldedCompact === b.foldedCompact) return true;
    return !a.hasAccent && !b.hasAccent && a.sorted === b.sorted;
}

// Khớp một phần: đủ mọi từ, từ cuối có thể đang gõ dở.
function isPartialMatch(query, name) {
    const accent = query.hasAccent && name.hasAccent;
    const wanted = accent ? query.words : query.foldedWords;
    const have = accent ? name.words : name.foldedWords;
    return wanted.every((word, i) => have.some((w) => (
        w === word || (i === wanted.length - 1 && word.length > 1 && w.startsWith(word))
    )));
}

function buildEntries(movies) {
    const keyOf = (info) => (info.hasAccent ? info.compact : info.foldedCompact);
    const entries = new Map();
    // Các tên gọi khác nhau của cùng một người dùng chung một mục
    aliases.forEach((names) => {
        const entry = { name: names[0], variants: names.map(describe), movies: new Set() };
        entry.variants.forEach((info) => entries.set(keyOf(info), entry));
    });
    movies.forEach((row, index) => {
        row[8].forEach((name) => {
            const info = describe(name);
            const key = keyOf(info);
            if (!key) return;
            if (!entries.has(key)) entries.set(key, { name, variants: [info], movies: new Set() });
            entries.get(key).movies.add(index);
        });
    });
    return [...new Set(entries.values())].filter((entry) => entry.movies.size);
}

// Chỉ mục khá lớn nên chỉ nạp khi có người tìm kiếm lần đầu
let index = null;
function getIndex() {
    if (!index) {
        const { movies } = require('../data/actor-index.json');
        index = { movies, entries: buildEntries(movies) };
    }
    return index;
}

const toMovie = ([slug, name, poster, year, type, quality, lang, rating]) => ({
    slug, name, poster_url: poster, year, type, quality, lang, tmdb: { vote_average: rating },
});

/** Tìm phim theo tên diễn viên. `exact` = từ khóa là tên đầy đủ của một diễn viên. */
function searchByActor(keyword, page = 1) {
    const { movies, entries } = getIndex();
    const query = describe(keyword);
    const find = (matches) => (query.foldedCompact.length < 2 ? [] : entries)
        .filter((entry) => entry.variants.some((name) => matches(query, name)))
        .sort((a, b) => b.movies.size - a.movies.size);

    const same = find(isSameName);
    const exact = same.length > 0;
    // "lee min" có thể là gõ dở "Lee Min-ho", nên luôn gợi ý thêm tên khớp một phần
    const partial = find(isPartialMatch);
    const matched = [...new Set([...same, ...partial])];

    const found = [...new Set((exact ? same : partial).flatMap((entry) => [...entry.movies]))]
        .map((i) => movies[i])
        .sort((a, b) => b[3] - a[3]);
    return {
        exact,
        actors: matched.slice(0, MAX_ACTORS).map((e) => ({ name: e.name, count: e.movies.size })),
        total: found.length,
        page,
        totalPages: Math.ceil(found.length / PER_PAGE),
        items: found.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(toMovie),
    };
}

module.exports = { searchByActor };
