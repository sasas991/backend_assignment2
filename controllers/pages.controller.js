import * as tasksService from '../services/tasks.service.js';

export async function showTasks(req, res) {
    const tasks = await tasksService.getAllTasks();
    res.render('tasks', { tasks });
}

export async function addTask(req, res) {
    await tasksService.createTask(req.taskData);
    res.redirect('/tasks');
}
