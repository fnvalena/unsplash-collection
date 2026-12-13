// Almacén en archivo JSON: sirve para desarrollar sin base de datos.
// No lo uses en producción serverless (Vercel), porque el disco no persiste ahí.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { toSummary, toDetail } from './summary.js';

const DATA_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../data/collections.json');

let cache = null;
let writing = Promise.resolve();

async function load() {
  if (cache) return cache;
  try {
    cache = JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch {
    cache = [];
  }
  return cache;
}

function save() {
  // Encadena las escrituras para que no se pisen entre sí.
  writing = writing.then(async () => {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(cache, null, 2));
  });
  return writing;
}

async function find(id) {
  return (await load()).find((c) => c.id === id) || null;
}

export const jsonStore = {
  name: 'json',

  async list() {
    return (await load()).map(toSummary);
  },

  async get(id) {
    const c = await find(id);
    return c && toDetail(c);
  },

  async create(name) {
    const c = { id: randomUUID(), name, createdAt: new Date().toISOString(), images: [] };
    (await load()).push(c);
    await save();
    return toDetail(c);
  },

  async remove(id) {
    const all = await load();
    const i = all.findIndex((c) => c.id === id);
    if (i === -1) return false;
    all.splice(i, 1);
    await save();
    return true;
  },

  async addImage(id, photo) {
    const c = await find(id);
    if (!c) return null;
    if (!c.images.some((img) => img.id === photo.id)) {
      c.images.push({ ...photo, addedAt: new Date().toISOString() });
      await save();
    }
    return toDetail(c);
  },

  async removeImage(id, imageId) {
    const c = await find(id);
    if (!c) return null;
    c.images = c.images.filter((img) => img.id !== imageId);
    await save();
    return toDetail(c);
  },
};
