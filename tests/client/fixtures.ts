import { stores } from '../../src/lib/data';

/** Minimal markup mirroring what StoreCard renders. */
export function storeListHtml(): string {
  return `<button data-use-location>Use my location</button><p data-location-note hidden></p>
  <ol data-store-list>${stores
    .map(
      (s) => `<li data-store="${s.slug}" data-lat="${s.geo.lat}" data-lng="${s.geo.lng}"
        data-hours='${JSON.stringify({ hours: s.hours, overrides: s.overrides })}'>
        <span data-status>Daily 10 AM – 7:30 PM</span><span data-miles></span></li>`,
    )
    .join('')}</ol>`;
}
