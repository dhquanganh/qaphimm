
const { searchByActor } = require('../services/actors');

class HomeController {
    homeIndex(req, res) {
        res.render('index', { title: 'Trộm Phim' });
    }

    async movieShow(req, res) {
        res.render('movieDetail');
    }

    movieSearch(req, res) {
        const keyword = String(req.query.q || '').trim();
        res.render('searchMovie', { title: keyword ? `Tìm kiếm: ${keyword}` : 'Tìm kiếm', keyword });
    }

    // API KKPhim chỉ tìm theo tên phim, nên tìm theo diễn viên dùng chỉ mục riêng
    actorSearch(req, res) {
        const keyword = String(req.query.q || '').slice(0, 100);
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        res.set('Cache-Control', 'public, max-age=300');
        res.json(searchByActor(keyword, page));
    }

    aboutPage(req, res) {
        res.render('author');
    }
};

module.exports = new HomeController;