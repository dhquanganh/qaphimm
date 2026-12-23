const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');

router.get("/movie", homeController.movieShow);
router.get("/search", homeController.movieSearch);
router.get("/api/search/actor", homeController.actorSearch);
router.get("/about", homeController.aboutPage);
router.get('/', homeController.homeIndex);

module.exports = router;