import { promises as fs } from 'fs';
import path from 'path';

const DB_PATH = path.resolve('./db.json');

async function read() {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    if (e.code === 'ENOENT') {
      const initial = { users: [], products: [], orders: [] };
      await fs.writeFile(DB_PATH, JSON.stringify(initial, null, 2));
      return initial;
    }
    throw e;
  }
}

async function write(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

export async function getDB() {
  return await read();
}

export async function saveDB(db) {
  await write(db);
}
