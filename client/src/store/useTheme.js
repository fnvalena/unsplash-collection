import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const initial =
  document.documentElement.dataset.theme ||
  (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

export const useTheme = create(
  persist(
    (set, get) => ({
      theme: initial,
      toggle: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
    }),
    { name: 'uc-theme' },
  ),
);
