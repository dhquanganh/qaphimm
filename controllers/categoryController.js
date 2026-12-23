const findName = (items, slug) => items.find((item) => item.slug === slug)?.name;
const humanize = (slug) => slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
// Một số thể loại đã có sẵn chữ "Phim", ví dụ "Phim Ngắn"
const withPrefix = (name) => (name.startsWith('Phim ') ? name : `Phim ${name}`);

class CategoryController {
    // Trang tổng hợp tất cả danh mục
    index(req, res) {
        res.render('categories', { title: 'Danh Mục Phim' });
    }

    list(req, res, next) {
        const name = findName(res.locals.taxonomy.lists, req.params.slug);
        if (!name) return next();
        renderCategory(res, 'list', req.params.slug, name);
    }

    genre(req, res) {
        const { slug } = req.params;
        const name = findName(res.locals.taxonomy.genres, slug) || humanize(slug);
        renderCategory(res, 'category', slug, withPrefix(name));
    }

    country(req, res) {
        const { slug } = req.params;
        const name = findName(res.locals.taxonomy.countries, slug) || humanize(slug);
        renderCategory(res, 'country', slug, withPrefix(name));
    }

    year(req, res, next) {
        if (!res.locals.taxonomy.years.includes(Number(req.params.year))) return next();
        renderCategory(res, 'year', req.params.year, `Phim Năm ${req.params.year}`);
    }
}

function renderCategory(res, kind, value, heading) {
    res.render('category', { title: heading, heading, base: { kind, value } });
}

module.exports = new CategoryController();
