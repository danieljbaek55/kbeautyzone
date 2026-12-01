/**
 * Build site-internal URLs that respect Astro's `base`.
 * The site is previewed at /kbeautyzone/ on github.io before the domain moves,
 * so every internal link and asset must go through `url()`.
 */
export function makeUrl(base: string) {
  const prefix = base.endsWith('/') ? base.slice(0, -1) : base;
  return (path: string): string => {
    const p = path.startsWith('/') ? path : `/${path}`;
    return `${prefix}${p}`.replace(/\/{2,}/g, '/');
  };
}

export const url = makeUrl(import.meta.env.BASE_URL ?? '/');
