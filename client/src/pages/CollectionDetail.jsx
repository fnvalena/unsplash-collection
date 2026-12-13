import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import MasonryGrid from '../components/MasonryGrid.jsx';
import { TrashIcon } from '../components/Icons.jsx';
import { api } from '../lib/api.js';
import { photoCount } from '../lib/format.js';
import { useCollections } from '../store/useCollections.js';

export default function CollectionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const deleteCollection = useCollections((s) => s.deleteCollection);
  const [collection, setCollection] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setCollection(null);
    setError('');
    api.getCollection(id).then(
      (c) => alive && setCollection(c),
      (err) => alive && setError(err.message),
    );
    return () => {
      alive = false;
    };
  }, [id]);

  const onDelete = async () => {
    if (!window.confirm(`Delete the collection “${collection.name}”? The photos stay on Unsplash.`)) return;
    await deleteCollection(id);
    navigate('/collections');
  };

  if (error) return <main className="container"><p className="state-msg state-msg--error">{error}</p></main>;
  if (!collection) return <main className="container"><div className="spinner" aria-label="Cargando" /></main>;

  return (
    <main className="container collection-detail">
      <header className="page-heading">
        <h1 className="gradient-text">{collection.name}</h1>
        <p>{photoCount(collection.count)}</p>
        <button type="button" className="btn btn--subtle" onClick={onDelete}>
          <TrashIcon /> Delete collection
        </button>
      </header>

      {collection.images.length ? (
        <MasonryGrid photos={collection.images} />
      ) : (
        <p className="state-msg">This collection is empty. Search for images and add them from their detail page.</p>
      )}
    </main>
  );
}
