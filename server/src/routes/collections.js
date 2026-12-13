import { Router } from 'express';
import { store } from '../store/index.js';
import { getPhoto, HttpError } from '../unsplash.js';

const router = Router();
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

const str = (v, max = 2048) => (typeof v === 'string' ? v.slice(0, max) : '');
const isHttpUrl = (v) => typeof v === 'string' && /^https:\/\//.test(v);

// Limpia la foto que manda el cliente para guardar solo campos conocidos.
function sanitizePhoto(p) {
  if (!p || typeof p !== 'object' || !str(p.id, 100)) return null;
  if (!isHttpUrl(p.urls?.small) || !isHttpUrl(p.urls?.regular)) return null;
  return {
    id: str(p.id, 100),
    width: Number(p.width) || 0,
    height: Number(p.height) || 0,
    color: str(p.color, 20),
    alt: str(p.alt, 300),
    createdAt: str(p.createdAt, 40),
    urls: { small: p.urls.small, regular: p.urls.regular, full: isHttpUrl(p.urls.full) ? p.urls.full : p.urls.regular },
    user: {
      name: str(p.user?.name, 120),
      username: str(p.user?.username, 120),
      avatar: isHttpUrl(p.user?.avatar) ? p.user.avatar : '',
      link: isHttpUrl(p.user?.link) ? p.user.link : '',
    },
    link: isHttpUrl(p.link) ? p.link : '',
  };
}

const notFound = () => new HttpError(404, 'Colección no encontrada');

// GET /api/collections
router.get('/', wrap(async (_req, res) => {
  res.json(await store.list());
}));

// POST /api/collections  { name }
router.post('/', wrap(async (req, res) => {
  const name = str(req.body?.name, 60).trim();
  if (!name) throw new HttpError(400, 'El nombre de la colección es obligatorio');
  const all = await store.list();
  if (all.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
    throw new HttpError(409, 'Ya existe una colección con ese nombre');
  }
  res.status(201).json(await store.create(name));
}));

// GET /api/collections/:id
router.get('/:id', wrap(async (req, res) => {
  const c = await store.get(req.params.id);
  if (!c) throw notFound();
  res.json(c);
}));

// DELETE /api/collections/:id
router.delete('/:id', wrap(async (req, res) => {
  if (!(await store.remove(req.params.id))) throw notFound();
  res.status(204).end();
}));

// GET /api/collections/:id/images
router.get('/:id/images', wrap(async (req, res) => {
  const c = await store.get(req.params.id);
  if (!c) throw notFound();
  res.json(c.images);
}));

// POST /api/collections/:id/images  { photo } o { imageId }
router.post('/:id/images', wrap(async (req, res) => {
  let photo = sanitizePhoto(req.body?.photo);
  if (!photo) {
    const imageId = str(req.body?.imageId, 100);
    if (!imageId) throw new HttpError(400, 'Falta la imagen a agregar');
    photo = await getPhoto(imageId);
  }
  const c = await store.addImage(req.params.id, photo);
  if (!c) throw notFound();
  res.status(201).json(c);
}));

// DELETE /api/collections/:id/images/:imageId
router.delete('/:id/images/:imageId', wrap(async (req, res) => {
  const c = await store.removeImage(req.params.id, req.params.imageId);
  if (!c) throw notFound();
  res.json(c);
}));

export default router;
