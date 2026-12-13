import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

function useColumnCount() {
  const get = () => (window.innerWidth >= 1024 ? 4 : window.innerWidth >= 640 ? 3 : 2);
  const [n, setN] = useState(get);
  useEffect(() => {
    const onResize = () => setN(get());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return n;
}

// Reparte las fotos en columnas, poniendo cada una en la columna más corta.
// Así se mantiene el orden de lectura de izquierda a derecha.
export default function MasonryGrid({ photos }) {
  const count = useColumnCount();

  const columns = useMemo(() => {
    const cols = Array.from({ length: count }, () => ({ height: 0, items: [] }));
    for (const p of photos) {
      const ratio = p.width && p.height ? p.height / p.width : 1;
      const shortest = cols.reduce((a, b) => (b.height < a.height ? b : a));
      shortest.items.push(p);
      shortest.height += ratio;
    }
    return cols;
  }, [photos, count]);

  return (
    <div className="masonry" style={{ '--cols': count }}>
      {columns.map((col, i) => (
        <div className="masonry__col" key={i}>
          {col.items.map((p) => (
            <Link key={p.id} to={`/photos/${p.id}`} className="photo-card" style={{ backgroundColor: p.color }}>
              <img
                src={p.urls.small}
                alt={p.alt || `Foto de ${p.user?.name ?? 'Unsplash'}`}
                loading="lazy"
                style={{ aspectRatio: p.width && p.height ? `${p.width} / ${p.height}` : undefined }}
              />
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}
