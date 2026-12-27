import { readAll, writeAll } from '../models/tasks.model.js';

export async function getAllTasks({ done, priority } = {}) {
    let tasks = await readAll();

    if (done !== undefined) {
        tasks = tasks.filter(task => task.done === done);
    }

    if (priority !== undefined) {
        tasks = tasks.filter(task => task.priority === priority);
    }

    return tasks;
}

export async function getTaskStats() {
    const tasks = await readAll();
    const total = tasks.length;
    const done = tasks.filter(task => task.done).length;
    const open = total - done;

    return { total, done, open };
}

export async function getTaskById(id) {
    const tasks = await readAll();
    return tasks.find(task => task.id === id) ?? null;
}

export async function createTask({ title, course, priority }) {
    const tasks = await readAll();
    const newTask = {
        id: Math.max(0, ...tasks.map(task => task.id)) + 1,
        title,
        course,
        priority,
        done: false
    };

    tasks.push(newTask);
    await writeAll(tasks);

    return newTask;
}

export async function updateTaskDone(id, done) {
    const tasks = await readAll();
    const task = tasks.find(item => item.id === id);

    if (!task) {
        return null;
    }

    task.done = done;
    await writeAll(tasks);

    return task;
}

export async function deleteTask(id) {
    const tasks = await readAll();
    const index = tasks.findIndex(item => item.id === id);

    if (index === -1) {
        return false;
    }

    tasks.splice(index, 1);
    await writeAll(tasks);

    return true;
}
