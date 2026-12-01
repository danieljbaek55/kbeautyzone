import type { ImageMetadata } from 'astro';

const photos = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*', { eager: true });
const productImages = import.meta.glob<{ default: ImageMetadata }>('../assets/products/**/*', { eager: true });

/** Store photo by file name, e.g. "fairfax-aritaum-counter.jpg". */
export function photo(name: string): ImageMetadata {
  const hit = photos[`../assets/photos/${name}`];
  if (!hit) throw new Error(`Missing store photo: src/assets/photos/${name}`);
  return hit.default;
}

/** Product image by path relative to src/assets/products, e.g. "cosrx/snail-mucin.jpg". */
export function productImage(path: string): ImageMetadata | undefined {
  return productImages[`../assets/products/${path}`]?.default;
}
