import SearchInput from '../components/SearchInput.jsx';

export default function Home() {
  return (
    <main className="home">
      <img className="home__deco home__deco--left" src="/hero-left.png" alt="" aria-hidden="true" />
      <img className="home__deco home__deco--right" src="/hero-right.png" alt="" aria-hidden="true" />
      <section className="home__center">
        <h1 className="home__title">Search</h1>
        <p className="home__subtitle">Search high-resolution images from Unsplash</p>
        <SearchInput className="search-input--home" />
      </section>
    </main>
  );
}
