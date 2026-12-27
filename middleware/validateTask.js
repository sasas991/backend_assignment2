import { HttpError } from '../utils/HttpError.js';

export function validateTask(req, res, next) {
    const { title, course, priority = 2 } = req.body ?? {};

    if (typeof title !== 'string' || title.trim().length < 3 || title.trim().length > 60) {
        throw new HttpError(400, 'title must be between 3 and 60 characters');
    }

    if (typeof course !== 'string' || course.trim().length < 2 || course.trim().length > 40) {
        throw new HttpError(400, 'course must be between 2 and 40 characters');
    }

    const parsedPriority = typeof priority === 'boolean' ? NaN : Number(priority);

    if (![1, 2, 3].includes(parsedPriority)) {
        throw new HttpError(400, 'priority must be 1, 2, or 3');
    }

    req.taskData = { title: title.trim(), course: course.trim(), priority: parsedPriority };
    next();
}
