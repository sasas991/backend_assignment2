import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DATA_PATH = path.join(import.meta.dirname, '..', 'data', 'tasks.json');

export async function readAll() {
    const raw = await readFile(DATA_PATH, 'utf8');
    return JSON.parse(raw);
}

export async function writeAll(tasks) {
    await writeFile(DATA_PATH, JSON.stringify(tasks, null, 2), 'utf8');
}
