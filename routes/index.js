const express = require('express');
const homeRouter = require('./homeRouter');
const categoryRouter = require('./categoryRouter');

/* GET home page. */
function router(app) {
    app.use('/', homeRouter);
    app.use('/', categoryRouter);
}

module.exports = router;
