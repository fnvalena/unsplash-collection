import express from 'express';
import cors from 'cors';
import collectionsRouter from './routes/collections.js';
import photosRouter from './routes/photos.js';
import { isDemoMode } from './unsplash.js';
import { store } from './store/index.js';

const app = express();

app.use(cors(process.env.CLIENT_ORIGIN ? { origin: process.env.CLIENT_ORIGIN.split(',') } : {}));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, demo: isDemoMode(), storage: store.name });
});

app.use('/api/photos', photosRouter);
app.use('/api/collections', collectionsRouter);

app.use('/api', (_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// Manejo de errores centralizado.
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  // En producción se oculta el detalle de los errores internos; en local se muestra para depurar.
  const hide = status >= 500 && !err.status && process.env.NODE_ENV === 'production';
  res.status(status).json({ error: hide ? 'Error interno del servidor' : err.message });
});

export default app;
