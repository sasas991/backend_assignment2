import * as tasksService from '../services/tasks.service.js';
import { HttpError } from '../utils/HttpError.js';

export async function getTasks(req, res) {
    let done;
    if (req.query.done !== undefined) {
        if (req.query.done !== 'true' && req.query.done !== 'false') {
            throw new HttpError(400, 'done must be true or false');
        }
        done = req.query.done === 'true';
    }

    let priority;
    if (req.query.priority !== undefined) {
        priority = Number(req.query.priority);
        if (![1, 2, 3].includes(priority) || req.query.priority.trim() === '') {
            throw new HttpError(400, 'priority must be 1, 2, or 3');
        }
    }

    const tasks = await tasksService.getAllTasks({ done, priority });
    res.json(tasks);
}

export async function getStats(req, res) {
    const stats = await tasksService.getTaskStats();
    res.json(stats);
}

export async function getTaskById(req, res) {
    const task = await tasksService.getTaskById(req.taskId);

    if (!task) {
        throw new HttpError(404, 'Task not found');
    }

    res.json(task);
}

export async function createTask(req, res) {
    const newTask = await tasksService.createTask(req.taskData);

    res.status(201)
        .set('Location', `${req.baseUrl}/${newTask.id}`)
        .json(newTask);
}

export async function updateTaskDone(req, res) {
    const { done } = req.body ?? {};

    if (typeof done !== 'boolean') {
        throw new HttpError(400, 'done must be true or false');
    }

    const task = await tasksService.updateTaskDone(req.taskId, done);

    if (!task) {
        throw new HttpError(404, 'Task not found');
    }

    res.json(task);
}

export async function deleteTask(req, res) {
    const deleted = await tasksService.deleteTask(req.taskId);

    if (!deleted) {
        throw new HttpError(404, 'Task not found');
    }

    res.sendStatus(204);
}
