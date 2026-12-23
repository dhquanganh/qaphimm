const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');

router.get('/danh-muc', categoryController.index);
router.get('/danh-sach/:slug([a-z0-9-]+)', categoryController.list);
router.get('/the-loai/:slug([a-z0-9]+(?:-[a-z0-9]+)*)', categoryController.genre);
router.get('/quoc-gia/:slug([a-z0-9]+(?:-[a-z0-9]+)*)', categoryController.country);
router.get('/nam/:year(\\d{4})', categoryController.year);

// Đường dẫn cũ
const redirects = {
    '/the-loai': '/danh-muc#the-loai',
    '/quoc-gia': '/danh-muc#quoc-gia',
    '/nam': '/danh-muc#nam',
    '/movie-list': '/danh-sach/phim-le',
    '/tv-series': '/danh-sach/phim-bo',
    '/list-anime-series': '/danh-sach/hoat-hinh',
    '/list-anime-movie': '/danh-sach/hoat-hinh',
};
Object.entries(redirects).forEach(([from, to]) => {
    router.get(from, (req, res) => res.redirect(to));
});

module.exports = router;
