// Cliente de la API de Unsplash.
// Normaliza las respuestas a un formato "Photo" propio, que es también
// lo que se guarda dentro de las colecciones.
// Sin UNSPLASH_ACCESS_KEY funciona en modo demo con imágenes de picsum.photos.

const API = 'https://api.unsplash.com';
const PER_PAGE = 20;

export const isDemoMode = () => !process.env.UNSPLASH_ACCESS_KEY;

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function unsplashFetch(path) {
  const res = await fetch(`${API}${path}`, {
    headers: {
      Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
      'Accept-Version': 'v1',
    },
  });
  if (!res.ok) {
    const msg = res.status === 404 ? 'Imagen no encontrada' : `Error de Unsplash (${res.status})`;
    throw new HttpError(res.status === 404 ? 404 : 502, msg);
  }
  return res.json();
}

export function normalizePhoto(p) {
  return {
    id: p.id,
    width: p.width,
    height: p.height,
    color: p.color || '#E5E7EB',
    alt: p.alt_description || p.description || '',
    createdAt: p.created_at,
    urls: {
      small: p.urls.small,
      regular: p.urls.regular,
      full: p.urls.full,
    },
    user: {
      name: p.user?.name || 'Desconocido',
      username: p.user?.username || '',
      avatar: p.user?.profile_image?.medium || '',
      link: p.user?.links?.html || '',
    },
    link: p.links?.html || '',
  };
}

// ---------- Modo demo ----------
// picsum.photos tiene ids 0..1084; algunos no existen, así que usamos una lista conocida.
const DEMO_IDS = [
  10, 11, 13, 15, 16, 17, 18, 19, 20, 22, 24, 25, 27, 28, 29, 37, 39, 40, 42, 43, 47, 48,
  49, 50, 54, 56, 57, 58, 59, 61, 62, 64, 65, 66, 68, 69, 70, 71, 73, 74, 75, 76, 77, 78,
];
const DEMO_SIZES = [
  [800, 1200], [1200, 800], [900, 900], [800, 1100], [1200, 900], [700, 1050],
];
const DEMO_NAMES = ['Michael Baccin', 'Ana Rojas', 'Lucas Pérez', 'Sofía Díaz', 'Tomás Vera'];

function demoPhoto(picsumId) {
  const [w, h] = DEMO_SIZES[picsumId % DEMO_SIZES.length];
  const base = `https://picsum.photos/id/${picsumId}`;
  const date = new Date(Date.UTC(2022, picsumId % 12, (picsumId % 27) + 1));
  return {
    id: `demo-${picsumId}`,
    width: w,
    height: h,
    color: '#E5E7EB',
    alt: `Foto de demostración ${picsumId}`,
    createdAt: date.toISOString(),
    urls: {
      small: `${base}/400/${Math.round((400 * h) / w)}`,
      regular: `${base}/1080/${Math.round((1080 * h) / w)}`,
      full: `${base}/${w * 2}/${h * 2}`,
    },
    user: {
      name: DEMO_NAMES[picsumId % DEMO_NAMES.length],
      username: '',
      avatar: '',
      link: '',
    },
    link: '',
  };
}

function hash(str) {
  let h = 0;
  for (const c of str.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

function demoSearch(query, page) {
  // Resultados deterministas según la búsqueda, para que se vean "distintos".
  const start = hash(query) % DEMO_IDS.length;
  const results = Array.from({ length: PER_PAGE }, (_, i) =>
    demoPhoto(DEMO_IDS[(start + (page - 1) * PER_PAGE + i) % DEMO_IDS.length]),
  );
  return { total: 200, totalPages: 10, results };
}

// ---------- API pública ----------
export async function searchPhotos(query, page = 1) {
  if (isDemoMode()) return demoSearch(query, page);
  const params = new URLSearchParams({ query, page: String(page), per_page: String(PER_PAGE) });
  const data = await unsplashFetch(`/search/photos?${params}`);
  return {
    total: data.total,
    totalPages: data.total_pages,
    results: data.results.map(normalizePhoto),
  };
}

export async function getPhoto(id) {
  if (isDemoMode() || id.startsWith('demo-')) {
    const n = Number(id.replace('demo-', ''));
    if (!Number.isInteger(n)) throw new HttpError(404, 'Imagen no encontrada');
    return demoPhoto(n);
  }
  return normalizePhoto(await unsplashFetch(`/photos/${encodeURIComponent(id)}`));
}

// Unsplash pide "registrar" cada descarga llamando a download_location.
export async function getDownloadUrl(id) {
  if (isDemoMode() || id.startsWith('demo-')) return (await getPhoto(id)).urls.full;
  const data = await unsplashFetch(`/photos/${encodeURIComponent(id)}/download`);
  return data.url;
}
