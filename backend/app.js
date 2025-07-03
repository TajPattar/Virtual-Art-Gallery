import createError from 'http-errors';
import express from 'express';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import path from 'path'
import cors from 'cors'

import indexRouter from './routes/index.js';
import usersRouter from './routes/users.js';
import imagesRouter from './routes/images.js';
import galleriesRouter from './routes/galleries.js';

var app = express();
const apiRouter = express.Router()

app.use(logger('dev'));
app.use(cors())
app.use(express.json());
app.use(cookieParser());
app.use('/api/static', express.static(path.resolve('public')));

// IMPORTANT: define your routes here!
// Note: apiRouter.use('/example', exampleRouter); you can access these routes via /api/example
apiRouter.use('/', indexRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/images', imagesRouter);
apiRouter.use('/galleries', galleriesRouter);

app.use("/api", apiRouter)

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
  res.status(err.status || 500).json({ message: err.message });;
  res.render('error');
});

export default app;
