// Cliente HTTP para el backend propio.
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

export const api = {
  health: () => request('/health'),
  searchPhotos: (query, page = 1) =>
    request(`/photos/search?${new URLSearchParams({ query, page })}`),
  getPhoto: (id) => request(`/photos/${encodeURIComponent(id)}`),
  getDownloadUrl: (id) => request(`/photos/${encodeURIComponent(id)}/download`),

  getCollections: () => request('/collections'),
  getCollection: (id) => request(`/collections/${id}`),
  createCollection: (name) => request('/collections', { method: 'POST', body: { name } }),
  deleteCollection: (id) => request(`/collections/${id}`, { method: 'DELETE' }),
  addImage: (id, photo) =>
    request(`/collections/${id}/images`, { method: 'POST', body: { photo } }),
  removeImage: (id, imageId) =>
    request(`/collections/${id}/images/${encodeURIComponent(imageId)}`, { method: 'DELETE' }),
};
