// Miniatura cuadrada de una colección (primera portada o un cuadro vacío).
export default function CollectionThumb({ collection, size = 72 }) {
  const cover = collection.covers?.[0];
  return (
    <span className="collection-thumb" style={{ width: size, height: size }}>
      {cover && <img src={cover.urls.small} alt="" loading="lazy" />}
    </span>
  );
}
