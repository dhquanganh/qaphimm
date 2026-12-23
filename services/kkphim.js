const fallback = require('../config/taxonomy');

const API_BASE = 'https://phimapi.com';
const TIMEOUT = 3000;
const CACHE_OK = 6 * 60 * 60 * 1000;
const CACHE_FAILED = 5 * 60 * 1000;

let cache = null;
let expiresAt = 0;
let pending = null;

async function fetchRows(path) {
    const res = await fetch(API_BASE + path, { signal: AbortSignal.timeout(TIMEOUT) });
    if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
    const body = await res.json();
    const rows = Array.isArray(body) ? body : body.data?.items;
    if (!rows?.length) throw new Error(`${path}: danh sách rỗng`);
    return rows;
}

async function fetchItems(path) {
    const rows = await fetchRows(path);
    return rows
        .filter((row) => row.name && /^[a-z0-9-]+$/.test(row.slug))
        .map(({ slug, name }) => ({ slug, name }));
}

async function fetchYears() {
    const rows = await fetchRows('/nam-phat-hanh');
    return rows.map((row) => Number(row.year)).filter(Boolean);
}

async function load() {
    const [genres, countries, years] = await Promise.allSettled([
        fetchItems('/the-loai'),
        fetchItems('/quoc-gia'),
        fetchYears(),
    ]);
    const failed = [genres, countries, years].filter((r) => r.status === 'rejected');
    failed.forEach((r) => console.error('KKPhim:', r.reason.message));

    // Lỗi tạm thời không được ghi đè dữ liệu tốt đã lấy trước đó.
    cache = {
        genres: genres.value || cache?.genres || fallback.genres,
        countries: countries.value || cache?.countries || fallback.countries,
        years: years.value || cache?.years || fallback.getYears(),
    };
    expiresAt = Date.now() + (failed.length ? CACHE_FAILED : CACHE_OK);
}

/** Thể loại, quốc gia, năm (từ API, có cache) cùng các danh sách cố định. */
async function getTaxonomy() {
    if (Date.now() >= expiresAt) {
        pending = pending || load().finally(() => { pending = null; });
        await pending;
    }
    return {
        lists: fallback.lists,
        languages: fallback.languages,
        ...cache,
    };
}

module.exports = { getTaxonomy };
