import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Home from './pages/Home.jsx';
import SearchResults from './pages/SearchResults.jsx';
import PhotoDetail from './pages/PhotoDetail.jsx';
import Collections from './pages/Collections.jsx';
import CollectionDetail from './pages/CollectionDetail.jsx';
import { useTheme } from './store/useTheme.js';
import { api } from './lib/api.js';

function NotFound() {
  return <main className="container"><p className="state-msg">Page not found.</p></main>;
}

export default function App() {
  const theme = useTheme((s) => s.theme);
  const { pathname } = useLocation();
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    api.health().then((h) => setDemo(h.demo), () => {});
  }, []);

  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/photos/:id" element={<PhotoDetail />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/collections/:id" element={<CollectionDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <footer className="author-info">
        {demo && <span className="demo-badge">Demo mode: sample photos</span>}
        Coded by <a href="https://github.com/fnvalena" target="_blank" rel="noreferrer">Valentina Ferreira</a> | Challenge by{' '}
        <a href="https://www.devchallenges.io?ref=challenge" target="_blank" rel="noreferrer">devChallenges.io</a>.
      </footer>
    </>
  );
}
