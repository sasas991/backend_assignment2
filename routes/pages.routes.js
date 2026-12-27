import { Router } from 'express';
import { showTasks, addTask } from '../controllers/pages.controller.js';
import { validateTask } from '../middleware/validateTask.js';

const router = Router();

router.get('/tasks', showTasks);
router.post('/tasks', validateTask, addTask);

export default router;
