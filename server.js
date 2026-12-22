import { readFile } from 'node:fs/promises';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { HttpError } from './utils/HttpError.js';
import express from 'express';
import { logger } from './middleware/logger.js';
import { validateId } from './middleware/validateId.js';
import { validateTask } from './middleware/validateTask.js';

const app = express();
app.use(logger);
app.use(express.json());
const tasks = [
    {
        id: 1,
        title: 'Learn JavaScript',
        course: 'Web Technologies 2',
        priority: 1,
        done: true
    },
    {
        id: 2,
        title: 'Build REST API',
        course: 'Web Technologies 2',
        priority: 2,
        done: false
    },
    {
        id: 3,
        title: 'Study MongoDB',
        course: 'Database Systems',
        priority: 3,
        done: true
    },
    {
        id: 4,
        title: 'Complete assignment',
        course: 'Software Engineering',
        priority: 2,
        done: false
    }
];

app.get('/tasks', (req, res) => {
    let filteredTasks = tasks;

    if (req.query.done !== undefined) {
        if (req.query.done !== 'true' && req.query.done !== 'false') {
            throw new HttpError(400, 'done must be true or false');
        }

        const done = req.query.done === 'true';
        filteredTasks = filteredTasks.filter(task => task.done === done);
    }

    if (req.query.priority !== undefined) {
        const priority = Number(req.query.priority);

        if (![1, 2, 3].includes(priority) || req.query.priority.trim() === '') {
            throw new HttpError(400, 'priority must be 1, 2, or 3');
        }

        filteredTasks = filteredTasks.filter(task => task.priority === priority);
    }

    res.json(filteredTasks);
});


app.post('/tasks', validateTask, (req, res) => {
    const { title, course, priority } = req.taskData;

    const newTask = {
        id: Math.max(0, ...tasks.map(task => task.id)) + 1,
        title,
        course,
        priority,
        done: false
    };

    tasks.push(newTask);

    res.status(201)
        .set('Location', `/tasks/${newTask.id}`)
        .json(newTask);
});


app.patch('/tasks/:id', validateId, (req, res) => {
    const id = req.taskId;

    const task = tasks.find(task => task.id === id);

    if (!task) {
        throw new HttpError(404, 'Task not found');
    }

    const { done } = req.body ?? {};

    if (typeof done !== 'boolean') {
        throw new HttpError(400, 'done must be true or false');
    }

    task.done = done;

    res.json(task);
});



app.delete('/tasks/:id', validateId, (req, res) => {
    const id = req.taskId;

    const index = tasks.findIndex(task => task.id === id);

    if (index === -1) {
        throw new HttpError(404, 'Task not found');
    }

    tasks.splice(index, 1);

    res.sendStatus(204);
});


app.get('/todo', (req, res) => {
    res.redirect('/tasks?done=false');
});


app.get('/echo', (req, res) => {
    res.json({
        method: req.method,
        path: req.path,
        originalUrl: req.originalUrl,
        query: req.query,
        userAgent: req.get('User-Agent'),
        ip: req.ip
    });
});


app.get('/tasks/stats', (req, res) => {
    const total = tasks.length;
    const done = tasks.filter(task => task.done).length;
    const open = tasks.filter(task => !task.done).length;

    res.json({ total, done, open });
});

app.get('/tasks/:id', validateId, (req, res) => {
    const id = req.taskId;

    const task = tasks.find(task => task.id === id);

    if (!task) {
        throw new HttpError(404, 'Task not found');
    }

    res.json(task);
});

app.get('/', (req, res) => {
    res.send('My Task Manager API');
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.get('/debug/fail', async (req, res) => {
    await readFile('missing.json', 'utf8');
});

app.use(notFound);
app.use(errorHandler);

app.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});
