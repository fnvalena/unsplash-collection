import { jsonStore } from './jsonStore.js';
import { mongoStore } from './mongoStore.js';

// Usa MongoDB si hay MONGODB_URI; si no, un archivo JSON local.
export const store = process.env.MONGODB_URI ? mongoStore : jsonStore;
