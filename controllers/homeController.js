

class HomeController {
    homeIndex(req, res) {
        res.render('index', { title: 'Trộm Phim' });
    }

    async movieShow(req, res) {
        res.render('movieDetail');
    }

    movieSearch(req, res) {
        res.render('searchMovie');
    }

    aboutPage(req, res) {
        res.render('author');
    }
};

module.exports = new HomeController;