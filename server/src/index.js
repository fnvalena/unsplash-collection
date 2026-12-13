import app from './app.js';
import { isDemoMode } from './unsplash.js';
import { store } from './store/index.js';

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`API lista en http://localhost:${PORT}`);
  console.log(`  Unsplash: ${isDemoMode() ? 'MODO DEMO (falta UNSPLASH_ACCESS_KEY)' : 'API real'}`);
  console.log(`  Colecciones: ${store.name === 'json' ? 'archivo data/collections.json' : 'MongoDB'}`);
});
