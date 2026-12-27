import { Router } from 'express';
import { readFile } from 'node:fs/promises';

const router = Router();

router.get('/', (req, res) => {
    res.send('My Task Manager API');
});

router.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

router.get('/todo', (req, res) => {
    res.redirect('/api/tasks?done=false');
});

router.get('/echo', (req, res) => {
    res.json({
        method: req.method,
        path: req.path,
        originalUrl: req.originalUrl,
        query: req.query,
        userAgent: req.get('User-Agent'),
        ip: req.ip
    });
});

router.get('/debug/fail', async (req, res) => {
    await readFile('missing.json', 'utf8');
});

export default router;
