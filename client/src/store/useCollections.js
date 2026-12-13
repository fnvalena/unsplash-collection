import { create } from 'zustand';
import { api } from '../lib/api.js';

// Estado global de las colecciones (Zustand).
export const useCollections = create((set, get) => ({
  collections: [],
  status: 'idle', // idle | loading | ready | error
  error: null,

  async fetchCollections() {
    set({ status: get().collections.length ? 'ready' : 'loading', error: null });
    try {
      set({ collections: await api.getCollections(), status: 'ready' });
    } catch (err) {
      set({ status: 'error', error: err.message });
    }
  },

  async createCollection(name) {
    const created = await api.createCollection(name);
    await get().fetchCollections();
    return created;
  },

  async deleteCollection(id) {
    await api.deleteCollection(id);
    set({ collections: get().collections.filter((c) => c.id !== id) });
  },

  async addImage(collectionId, photo) {
    await api.addImage(collectionId, photo);
    await get().fetchCollections();
  },

  async removeImage(collectionId, imageId) {
    await api.removeImage(collectionId, imageId);
    await get().fetchCollections();
  },
}));

// Selectores de ayuda
export const collectionsWith = (collections, imageId) =>
  collections.filter((c) => c.imageIds.includes(imageId));

export const collectionsWithout = (collections, imageId) =>
  collections.filter((c) => !c.imageIds.includes(imageId));
