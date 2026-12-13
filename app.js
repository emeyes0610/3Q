require('dotenv').config();
const prisma = require('./lib/prisma');
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var session = require('express-session');
var pg = require('pg');
var pgSession = require('connect-pg-simple')(session);

var indexRouter = require('./routes/index');
var searchRouter = require('./routes/search');
var deleteRouter = require('./routes/delete');
var detailRouter = require('./routes/detail');
var editRouter = require('./routes/edit');
var answerRouter = require('./routes/answer');
var answerDeleteRouter = require('./routes/answerDelete');
var registerRouter = require('./routes/register');
var loginRouter = require('./routes/login');
var logoutRouter = require('./routes/logout');
var bestAnswerRouter = require('./routes/bestAnswer');
var resolvedRouter = require('./routes/resolved');
var likeRouter = require('./routes/like');
var notificationRouter = require('./routes/notification');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.set('trust proxy', 1);

app.use(session({
  store: new pgSession({
    pool: new pg.Pool({
      connectionString: process.env.DATABASE_URL
    }),
    createTableIfMissing: true
  }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24
  }
}));

// 全ページで使用する共通データ
app.use(async function(req, res, next) {

  res.locals.user = req.session.user || null;
  res.locals.unreadCount = 0;

  try {
    if (req.session.user) {
      res.locals.unreadCount = await prisma.notification.count({
        where: {
          userId: req.session.user.id,
          isRead: false,
        },
      });
    }

    next();

  } catch (error) {
    next(error);
  }
});

app.use('/', indexRouter);
app.use('/search', searchRouter);
app.use('/delete', deleteRouter);
app.use('/detail', detailRouter);
app.use('/edit', editRouter);
app.use('/answer', answerRouter);
app.use('/answerDelete', answerDeleteRouter);
app.use('/register', registerRouter);
app.use('/login', loginRouter);
app.use('/logout', logoutRouter);
app.use('/bestAnswer', bestAnswerRouter);
app.use('/resolved', resolvedRouter);
app.use('/like', likeRouter);
app.use('/notification', notificationRouter);


// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  console.error(err);
  res.send("エラーが発生しました");
});

module.exports = app;
