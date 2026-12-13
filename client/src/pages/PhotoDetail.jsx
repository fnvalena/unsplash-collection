import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AddToCollectionModal from '../components/AddToCollectionModal.jsx';
import CollectionThumb from '../components/CollectionThumb.jsx';
import { DownloadIcon, MinusIcon, PlusIcon } from '../components/Icons.jsx';
import { api } from '../lib/api.js';
import { downloadImage, formatDate, photoCount } from '../lib/format.js';
import { collectionsWith, useCollections } from '../store/useCollections.js';

export default function PhotoDetail() {
  const { id } = useParams();
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [removing, setRemoving] = useState(null);

  const { collections, fetchCollections, removeImage } = useCollections();
  const inCollections = useMemo(() => collectionsWith(collections, id), [collections, id]);

  useEffect(() => {
    let alive = true;
    setPhoto(null);
    setError('');
    api.getPhoto(id).then(
      (p) => alive && setPhoto(p),
      (err) => alive && setError(err.message),
    );
    fetchCollections();
    return () => {
      alive = false;
    };
  }, [id, fetchCollections]);

  const onDownload = async () => {
    setDownloading(true);
    try {
      const { url } = await api.getDownloadUrl(id);
      await downloadImage(url, `${photo.user.username || 'unsplash'}-${id}.jpg`);
    } catch (err) {
      alert(err.message);
    } finally {
      setDownloading(false);
    }
  };

  const onRemove = async (collectionId) => {
    setRemoving(collectionId);
    try {
      await removeImage(collectionId, id);
    } finally {
      setRemoving(null);
    }
  };

  if (error) return <main className="container"><p className="state-msg state-msg--error">{error}</p></main>;
  if (!photo) return <main className="container"><div className="spinner" aria-label="Cargando" /></main>;

  return (
    <main className="photo-detail container">
      <div className="photo-detail__image" style={{ backgroundColor: photo.color }}>
        <img
          src={photo.urls.regular}
          alt={photo.alt || `Foto de ${photo.user.name}`}
          style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
        />
      </div>

      <aside className="photo-detail__info">
        <div className="author">
          {photo.user.avatar ? (
            <img className="author__avatar" src={photo.user.avatar} alt="" />
          ) : (
            <span className="author__avatar author__avatar--initial">{photo.user.name[0]}</span>
          )}
          {photo.user.link ? (
            <a href={`${photo.user.link}?utm_source=photobox_collections&utm_medium=referral`} target="_blank" rel="noreferrer">
              {photo.user.name}
            </a>
          ) : (
            <span>{photo.user.name}</span>
          )}
        </div>
        <p className="published">Published on {formatDate(photo.createdAt)}</p>
        {photo.link && (
          <p className="credit">
            Photo by{' '}
            <a href={`${photo.user.link}?utm_source=photobox_collections&utm_medium=referral`} target="_blank" rel="noreferrer">
              {photo.user.name}
            </a>{' '}
            on{' '}
            <a href="https://unsplash.com/?utm_source=photobox_collections&utm_medium=referral" target="_blank" rel="noreferrer">
              Unsplash
            </a>
          </p>
        )}

        <div className="actions">
          <button type="button" className="btn" onClick={() => setModalOpen(true)}>
            <PlusIcon /> Add to Collection
          </button>
          <button type="button" className="btn" onClick={onDownload} disabled={downloading}>
            <DownloadIcon /> {downloading ? 'Downloading…' : 'Download'}
          </button>
        </div>

        <h2 className="section-title">Collections</h2>
        {inCollections.length ? (
          <ul className="collection-list">
            {inCollections.map((c) => (
              <li key={c.id} className="collection-row collection-row--static">
                <Link to={`/collections/${c.id}`} className="collection-row__link">
                  <CollectionThumb collection={c} />
                  <span className="collection-row__text">
                    <strong>{c.name}</strong>
                    <small>{photoCount(c.count)}</small>
                  </span>
                </Link>
                <button
                  type="button"
                  className="collection-row__action collection-row__remove"
                  onClick={() => onRemove(c.id)}
                  disabled={removing === c.id}
                  aria-label={`Quitar de ${c.name}`}
                >
                  <MinusIcon /> {removing === c.id ? 'Removing…' : 'Remove'}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-note">This image isn’t in any collection yet.</p>
        )}
      </aside>

      {modalOpen && <AddToCollectionModal photo={photo} onClose={() => setModalOpen(false)} />}
    </main>
  );
}
