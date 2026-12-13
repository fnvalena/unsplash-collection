import { useState } from 'react';
import Modal from './Modal.jsx';
import { useCollections } from '../store/useCollections.js';

export default function NewCollectionModal({ onClose, onCreated }) {
  const createCollection = useCollections((s) => s.createCollection);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError('');
    try {
      const created = await createCollection(name.trim());
      onCreated?.(created);
      onClose();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal title="Add Collection" onClose={onClose}>
      <form onSubmit={onSubmit} className="new-collection-form">
        <label htmlFor="collection-name" className="sr-only">Nombre de la colección</label>
        <input
          id="collection-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Collection name"
          maxLength={60}
        />
        {error && <p className="form-error">{error}</p>}
        <div className="form-actions">
          <button type="submit" className="btn btn--primary" disabled={!name.trim() || saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Modal>
  );
}
