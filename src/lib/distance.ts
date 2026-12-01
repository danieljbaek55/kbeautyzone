export interface LatLng {
  lat: number;
  lng: number;
}

const R_MILES = 3958.8;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle (haversine) distance in miles. */
export function distanceMiles(a: LatLng, b: LatLng): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R_MILES * Math.asin(Math.sqrt(h));
}

/** Nearest first; stable for equal distances. */
export function sortByDistance<T extends { geo: LatLng }>(items: T[], origin: LatLng): (T & { miles: number })[] {
  return items
    .map((item, i) => ({ item: { ...item, miles: distanceMiles(origin, item.geo) }, i }))
    .sort((x, y) => x.item.miles - y.item.miles || x.i - y.i)
    .map((x) => x.item);
}
