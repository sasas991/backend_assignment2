import { Router } from 'express';
import {
    getTasks,
    getStats,
    getTaskById,
    createTask,
    updateTaskDone,
    deleteTask
} from '../controllers/tasks.controller.js';
import { validateId } from '../middleware/validateId.js';
import { validateTask } from '../middleware/validateTask.js';

const router = Router();

router.get('/', getTasks);
router.get('/stats', getStats);
router.get('/:id', validateId, getTaskById);
router.post('/', validateTask, createTask);
router.patch('/:id', validateId, updateTaskDone);
router.delete('/:id', validateId, deleteTask);

export default router;
