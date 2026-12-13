import { useMemo, useState } from 'react';
import Modal from './Modal.jsx';
import CollectionThumb from './CollectionThumb.jsx';
import { PlusIcon } from './Icons.jsx';
import { collectionsWithout, useCollections } from '../store/useCollections.js';
import { photoCount } from '../lib/format.js';

// Muestra solo las colecciones donde la imagen TODAVÍA no está.
export default function AddToCollectionModal({ photo, onClose }) {
  const { collections, addImage, createCollection } = useCollections();
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');

  const available = useMemo(() => collectionsWithout(collections, photo.id), [collections, photo.id]);
  const q = query.trim().toLowerCase();
  const matches = q ? available.filter((c) => c.name.toLowerCase().includes(q)) : available;
  const canCreate = q && !collections.some((c) => c.name.toLowerCase() === q);

  const run = async (key, fn) => {
    setBusy(key);
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  const add = (c) => run(c.id, () => addImage(c.id, photo));

  const createAndAdd = () =>
    run('new', async () => {
      const created = await createCollection(query.trim());
      await addImage(created.id, photo);
      setQuery('');
    });

  return (
    <Modal title="Add to Collections" onClose={onClose} className="modal--wide">
      <div className="modal__search">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search collections..."
          aria-label="Buscar colecciones"
        />
      </div>

      <p className="modal__meta">
        {matches.length} match{matches.length === 1 ? '' : 'es'}
      </p>
      {error && <p className="form-error">{error}</p>}

      <ul className="collection-list">
        {matches.map((c) => (
          <li key={c.id}>
            <button type="button" className="collection-row" onClick={() => add(c)} disabled={!!busy}>
              <CollectionThumb collection={c} />
              <span className="collection-row__text">
                <strong>{c.name}</strong>
                <small>{photoCount(c.count)}</small>
              </span>
              <span className="collection-row__action">
                {busy === c.id ? 'Adding…' : <><PlusIcon /> Add to collection</>}
              </span>
            </button>
          </li>
        ))}

        {canCreate && (
          <li>
            <button type="button" className="collection-row collection-row--new" onClick={createAndAdd} disabled={!!busy}>
              <span className="collection-thumb collection-thumb--new"><PlusIcon /></span>
              <span className="collection-row__text">
                <strong>Create “{query.trim()}”</strong>
                <small>New collection with this photo</small>
              </span>
            </button>
          </li>
        )}

        {!matches.length && !canCreate && (
          <li className="empty-note">
            {available.length ? 'No collections match your search.' : 'This photo is already in all your collections. Type a name to create a new one.'}
          </li>
        )}
      </ul>
    </Modal>
  );
}
