import express from 'express';

const app = express();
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
            return res.status(400).json({
                error: 'done must be true or false'
            });
        }

        const done = req.query.done === 'true';
        filteredTasks = filteredTasks.filter(task => task.done === done);
    }

    if (req.query.priority !== undefined) {
        const priority = Number(req.query.priority);

        if (![1, 2, 3].includes(priority) || req.query.priority.trim() === '') {
            return res.status(400).json({
                error: 'priority must be 1, 2, or 3'
            });
        }

        filteredTasks = filteredTasks.filter(task => task.priority === priority);
    }

    res.json(filteredTasks);
});


app.post('/tasks', (req, res) => {
    const { title, course, priority = 2 } = req.body ?? {};

    if (typeof title !== 'string' || title.trim().length < 3 || title.trim().length > 60) {
        return res.status(400).json({
            error: 'title must be between 3 and 60 characters'
        });
    }

    if (typeof course !== 'string' || course.trim().length < 2 || course.trim().length > 40) {
        return res.status(400).json({
            error: 'course must be between 2 and 40 characters'
        });
    }

    if (![1, 2, 3].includes(priority)) {
        return res.status(400).json({
            error: 'priority must be 1, 2, or 3'
        });
    }

    const newTask = {
        id: Math.max(0, ...tasks.map(task => task.id)) + 1,
        title: title.trim(),
        course: course.trim(),
        priority,
        done: false
    };

    tasks.push(newTask);

    res.status(201)
        .set('Location', `/tasks/${newTask.id}`)
        .json(newTask);
});


app.patch('/tasks/:id', (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: 'Task id must be a positive integer'
        });
    }

    const task = tasks.find(task => task.id === id);

    if (!task) {
        return res.status(404).json({
            error: 'Task not found'
        });
    }

    const { done } = req.body ?? {};

    if (typeof done !== 'boolean') {
        return res.status(400).json({
            error: 'done must be true or false'
        });
    }

    task.done = done;

    res.json(task);
});



app.delete('/tasks/:id', (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: 'Task id must be a positive integer'
        });
    }

    const index = tasks.findIndex(task => task.id === id);

    if (index === -1) {
        return res.status(404).json({
            error: 'Task not found'
        });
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

app.get('/tasks/:id', (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: 'Task id must be a positive integer'
        });
    }

    const task = tasks.find(task => task.id === id);

    if (!task) {
        return res.status(404).json({
            error: 'Task not found'
        });
    }

    res.json(task);
});

app.get('/', (req, res) => {
    res.send('My Task Manager API');
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});
