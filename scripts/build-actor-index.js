// Tạo chỉ mục diễn viên -> phim (data/actor-index.json), vì API KKPhim không
// tìm được theo diễn viên. Lần đầu quét toàn bộ, các lần sau chỉ lấy phim mới cập nhật.
//   npm run index:actors            cập nhật
//   npm run index:actors -- --full  quét lại từ đầu
const fs = require('fs');
const path = require('path');

const API_BASE = 'https://phimapi.com';
const OUT = process.env.ACTOR_INDEX_OUT || path.join(__dirname, '../data/actor-index.json');
const CONCURRENCY = 10;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url) {
    for (let attempt = 1; ; attempt++) {
        try {
            const res = await fetch(API_BASE + url, { signal: AbortSignal.timeout(20000) });
            if (res.status === 404) return null;
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.json();
        } catch (error) {
            if (attempt === 4) throw new Error(`${url}: ${error.message}`);
            await sleep(attempt * 3000);
        }
    }
}

async function runPool(items, worker) {
    const queue = items.values();
    await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
        for (const item of queue) await worker(item);
    }));
}

const listPage = async (page) => {
    const body = await getJson(`/v1/api/danh-sach/phim-moi?page=${page}`);
    if (!body?.data?.items) throw new Error(`Trang ${page} không có dữ liệu`);
    return body.data;
};

/** Slug các phim cập nhật sau mốc `since` (null = tất cả), cùng mốc mới. */
async function findChanged(since) {
    const first = await listPage(1);
    const totalPages = first.params.pagination.totalPages;
    const newest = first.items[0].modified.time;
    const slugs = new Set();
    const add = (items) => {
        const changed = items.filter((m) => !since || m.modified.time > since);
        changed.forEach((m) => slugs.add(m.slug));
        return changed.length === items.length;
    };

    const more = add(first.items);
    if (!since) {
        const pages = Array.from({ length: totalPages - 1 }, (_, i) => i + 2);
        await runPool(pages, async (page) => add((await listPage(page)).items));
    } else if (more) {
        for (let page = 2; page <= totalPages; page++) {
            if (!add((await listPage(page)).items)) break;
        }
    }
    return { slugs, newest };
}

function toRow(movie) {
    const actors = [...new Set((movie.actor || []).map((name) => name.trim()))]
        .filter((name) => name && !/^(đang cập nhật|n\/a|updating)$/i.test(name));
    if (!actors.length) return null;
    const poster = (movie.poster_url || movie.thumb_url || '').replace(/^https:\/\/phimimg\.com\//, '');
    return [movie.slug, movie.name, poster, movie.year || 0, movie.type, movie.quality || '',
        movie.lang || '', Math.round((movie.tmdb?.vote_average || 0) * 10) / 10, actors];
}

async function main() {
    const full = process.argv.includes('--full') || !fs.existsSync(OUT);
    const old = full ? { since: null, failed: [], movies: [] } : JSON.parse(fs.readFileSync(OUT, 'utf8'));
    const rows = new Map(old.movies.map((row) => [row[0], row]));

    const { slugs, newest } = await findChanged(old.since);
    old.failed.forEach((slug) => slugs.add(slug));
    console.log(`Cần lấy ${slugs.size} phim`);

    const failed = [];
    let done = 0;
    await runPool([...slugs], async (slug) => {
        try {
            const body = await getJson(`/phim/${encodeURIComponent(slug)}`);
            const row = body?.movie && toRow(body.movie);
            if (row) rows.set(slug, row);
            else rows.delete(slug);
        } catch (error) {
            failed.push(slug); // thử lại ở lần chạy sau
            console.error(error.message);
            if (failed.length > 200) throw new Error('Quá nhiều lỗi, dừng lại');
        }
        if (++done % 1000 === 0) console.log(`${done}/${slugs.size}`);
    });

    // Mỗi phim một dòng, xếp theo slug để diff trong git gọn
    const movies = [...rows.values()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
    const head = `"since":${JSON.stringify(newest)},"failed":${JSON.stringify(failed.sort())}`;
    fs.writeFileSync(OUT, `{${head},"movies":[\n${movies.map((row) => JSON.stringify(row)).join(',\n')}\n]}\n`);
    console.log(`Xong: ${movies.length} phim có diễn viên, ${failed.length} lỗi`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
