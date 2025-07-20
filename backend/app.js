import createError from 'http-errors';
import express from 'express';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import path from 'path';
import cors from 'cors';

import indexRouter from './routes/index.js';
import usersRouter from './routes/users.js';
import searchRouter from './routes/search.js';
import imagesRouter from './routes/images.js';
import authRouter from './routes/auth.js';
import galleriesRouter from './routes/galleries.js';

var app = express();
const apiRouter = express.Router();

app.use(logger('dev'));
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'], // Add frontend URLs
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(cookieParser());
app.use('/api/static', express.static(path.resolve('public')));
// go to /api/test/mochawesome.html, only works after running "npm test" otherwise you will get "API route not found."
app.use('/api/test', express.static(path.resolve('mochawesome-report')))

// TODO: remove, test loading middleware
// app.use(async (req, res, next) => {
//   await new Promise(resolve => setTimeout(resolve, 500))
//   next()
// })

// IMPORTANT: define your routes here!
// Note: apiRouter.use('/example', exampleRouter); you can access these routes via /api/example
apiRouter.use('/', indexRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/search', searchRouter);
apiRouter.use('/images', imagesRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/galleries', galleriesRouter);

app.use("/api", apiRouter)

// go to /api/test/mochawesome.html, only works after running "npm test" otherwise you will get "API route not found."
app.use('/api/test', express.static(path.resolve('mochawesome-report')))

// catch 404 and forward to error handler
app.use((req, res, next) => {
  // console.error(err)
  next(createError(404, "API route not found."));
});

// error handler

app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    message: err.message, // TODO: do not show message on prod
  })
});

export default app;
