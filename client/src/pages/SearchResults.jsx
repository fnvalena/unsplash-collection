import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SearchInput from '../components/SearchInput.jsx';
import MasonryGrid from '../components/MasonryGrid.jsx';
import { api } from '../lib/api.js';

export default function SearchResults() {
  const [params] = useSearchParams();
  const query = (params.get('q') || '').trim();

  const [photos, setPhotos] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const sentinel = useRef(null);
  const requestId = useRef(0);

  const load = useCallback(async (q, p) => {
    const id = ++requestId.current;
    setStatus('loading');
    try {
      const data = await api.searchPhotos(q, p);
      if (id !== requestId.current) return; // respuesta antigua: se ignora
      setPhotos((prev) => {
        const seen = new Set(p === 1 ? [] : prev.map((x) => x.id));
        const fresh = data.results.filter((x) => !seen.has(x.id));
        return p === 1 ? fresh : [...prev, ...fresh];
      });
      setTotalPages(data.totalPages);
      setPage(p);
      setStatus('ready');
    } catch (err) {
      if (id !== requestId.current) return;
      setError(err.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    setPhotos([]);
    setError('');
    if (query) load(query, 1);
  }, [query, load]);

  // Scroll infinito: carga la página siguiente al llegar al final.
  const hasMore = page < totalPages;
  useEffect(() => {
    const el = sentinel.current;
    if (!el || status !== 'ready' || !hasMore) return;
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && load(query, page + 1), {
      rootMargin: '600px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, [status, hasMore, page, query, load]);

  return (
    <main className="results">
      <div className="results__banner" />
      <div className="results__search">
        <SearchInput initialValue={query} />
      </div>

      <section className="container">
        {!query && <p className="state-msg">Type a keyword and press Enter to search.</p>}
        {status === 'error' && <p className="state-msg state-msg--error">{error}</p>}
        {status === 'ready' && !photos.length && (
          <p className="state-msg">No images found for “{query}”.</p>
        )}
        <MasonryGrid photos={photos} />
        {status === 'loading' && <div className="spinner" aria-label="Cargando" />}
        <div ref={sentinel} />
      </section>
    </main>
  );
}
