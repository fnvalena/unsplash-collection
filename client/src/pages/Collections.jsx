import { useEffect, useState } from 'react';
import CollectionCard from '../components/CollectionCard.jsx';
import NewCollectionModal from '../components/NewCollectionModal.jsx';
import { PlusIcon } from '../components/Icons.jsx';
import { useCollections } from '../store/useCollections.js';

export default function Collections() {
  const { collections, status, error, fetchCollections } = useCollections();
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  return (
    <main className="container collections-page">
      <header className="page-heading">
        <h1 className="gradient-text">Collections</h1>
        <p>
          Explore the world through collections of beautiful photos free to use under the{' '}
          <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash License</a>.
        </p>
      </header>

      {status === 'error' && <p className="state-msg state-msg--error">{error}</p>}
      {status === 'loading' && <div className="spinner" aria-label="Cargando" />}

      <div className="collections-grid">
        {collections.map((c) => (
          <CollectionCard key={c.id} collection={c} />
        ))}
        {status !== 'loading' && (
          <button type="button" className="add-collection-card" onClick={() => setModalOpen(true)}>
            <PlusIcon width={24} height={24} />
            <span>Add new collection</span>
          </button>
        )}
      </div>

      {modalOpen && <NewCollectionModal onClose={() => setModalOpen(false)} />}
    </main>
  );
}
