import { Link } from 'react-router-dom';
import { photoCount } from '../lib/format.js';

// Tarjeta con mosaico: 1 foto grande a la izquierda y 2 apiladas a la derecha.
export default function CollectionCard({ collection }) {
  const covers = collection.covers || [];
  return (
    <Link to={`/collections/${collection.id}`} className="collection-card">
      <div className={`mosaic mosaic--${Math.max(1, covers.length)}`}>
        {covers.length ? (
          covers.map((c) => <img key={c.id} src={c.urls.small} alt="" loading="lazy" style={{ backgroundColor: c.color }} />)
        ) : (
          <span className="mosaic__empty">Empty collection</span>
        )}
      </div>
      <h3 className="collection-card__name">{collection.name}</h3>
      <p className="collection-card__count">{photoCount(collection.count)}</p>
    </Link>
  );
}
