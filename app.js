import express from 'express';
import path from 'node:path';
import { logger } from './middleware/logger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import mainRouter from './routes/main.routes.js';
import pagesRouter from './routes/pages.routes.js';
import tasksRouter from './routes/tasks.routes.js';

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(import.meta.dirname, 'views'));

app.use(logger);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use('/', mainRouter);
app.use('/', pagesRouter);
app.use('/api/tasks', tasksRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
