import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SearchIcon } from './Icons.jsx';

// Al presionar Enter con al menos una palabra, navega a /search?q=...
export default function SearchInput({ initialValue = '', className = '' }) {
  const [value, setValue] = useState(initialValue);
  const navigate = useNavigate();

  useEffect(() => setValue(initialValue), [initialValue]);

  const onSubmit = (e) => {
    e.preventDefault();
    const q = value.trim();
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <form className={`search-input ${className}`} role="search" onSubmit={onSubmit}>
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Enter your keywords..."
        aria-label="Buscar imágenes"
      />
      <button type="submit" aria-label="Buscar" disabled={!value.trim()}>
        <SearchIcon />
      </button>
    </form>
  );
}
