import { Link, NavLink, useLocation } from 'react-router-dom';
import logo from '../assets/logo.svg?raw';
import { useTheme } from '../store/useTheme.js';
import { MoonIcon, SunIcon } from './Icons.jsx';

export default function Header() {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';
  const { pathname } = useLocation();

  return (
    <header className="header">
      <Link to="/" className="header__logo" aria-label="UnsplashBox, inicio" dangerouslySetInnerHTML={{ __html: logo }} />
      <nav className="header__nav">
        {/* "Home" queda activo en búsqueda, resultados y detalle de imagen, como en el diseño */}
        <NavLink to="/" className={() => `nav-link ${!pathname.startsWith('/collections') ? 'is-active' : ''}`}>
          Home
        </NavLink>
        <NavLink to="/collections" className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
          Collections
        </NavLink>
        <button
          type="button"
          className="theme-toggle"
          onClick={toggle}
          aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          title={isDark ? 'Modo claro' : 'Modo oscuro'}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>
      </nav>
    </header>
  );
}
