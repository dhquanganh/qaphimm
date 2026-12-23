const express = require('express');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const app = express();
const port = process.env.PORT || 3000;
const router = require('./routes');
const { getTaxonomy } = require('./services/kkphim');
// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layout/main');

// middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// dữ liệu danh mục dùng chung cho menu và các trang danh mục
app.use(async (req, res, next) => {
  try {
    res.locals.currentPath = req.path;
    res.locals.taxonomy = await getTaxonomy();
    next();
  } catch (err) {
    next(err);
  }
});

// routes
router(app);

// catch 404 and forward to error handler
app.use((req, res, next) => {
  const err = new Error('Not Found');
  err.status = 404;
  next(err);
});

// error handler
app.use((err, req, res, next) => {
  res.status(err.status || 500);
  res.render('error', {
    message: err.message,
    error: req.app.get('env') === 'development' ? err : {}
  });
});


app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
