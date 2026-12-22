import { HttpError } from '../utils/HttpError.js';
export function validateId(req, res, next) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        throw new HttpError(400, 'Task id must be a positive integer');
    }

    req.taskId = id;
    next();
}
