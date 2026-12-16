import express from 'express';

const app = express();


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
    res.json(tasks);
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
