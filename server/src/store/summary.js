// Formato de salida común para ambos almacenes (JSON y MongoDB).

export function toSummary(c) {
  return {
    id: c.id,
    name: c.name,
    createdAt: c.createdAt,
    count: c.images.length,
    imageIds: c.images.map((img) => img.id),
    // Las 3 imágenes más recientes forman el mosaico de la tarjeta.
    covers: c.images.slice(-3).reverse().map((img) => ({
      id: img.id,
      color: img.color,
      alt: img.alt,
      urls: { small: img.urls.small },
    })),
  };
}

export function toDetail(c) {
  return { ...toSummary(c), images: [...c.images].reverse() };
}
