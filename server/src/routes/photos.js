import { Router } from 'express';
import { searchPhotos, getPhoto, getDownloadUrl, HttpError } from '../unsplash.js';

const router = Router();
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// GET /api/photos/search?query=...&page=1
router.get('/search', wrap(async (req, res) => {
  const query = String(req.query.query || '').trim();
  const page = Math.max(1, Math.min(100, Number(req.query.page) || 1));
  if (!query) throw new HttpError(400, 'Escribe al menos una palabra clave');
  res.json(await searchPhotos(query, page));
}));

// GET /api/photos/:id
router.get('/:id', wrap(async (req, res) => {
  res.json(await getPhoto(req.params.id));
}));

// GET /api/photos/:id/download -> { url }
router.get('/:id/download', wrap(async (req, res) => {
  res.json({ url: await getDownloadUrl(req.params.id) });
}));

export default router;
