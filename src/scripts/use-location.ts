import { sortByDistance } from '../lib/distance';

const NOTE = "Couldn't get your location, so all stores are shown.";
const miles = (m: number) => (m < 1 ? '<1 mi' : `~${Math.round(m)} mi`);

/** On click, ask for location (only then) and reorder the store list nearest-first. */
export function initUseLocation(button: HTMLElement, list: HTMLElement, geo: Geolocation | undefined = navigator.geolocation): void {
  const note = list.ownerDocument.querySelector<HTMLElement>('[data-location-note]');
  if (!geo) {
    button.hidden = true;
    return;
  }
  const label = button.textContent;
  const done = () => {
    button.textContent = label;
    button.removeAttribute('aria-busy');
  };
  button.addEventListener('click', () => {
    button.textContent = 'Locating…';
    button.setAttribute('aria-busy', 'true');
    geo.getCurrentPosition(
      ({ coords }) => {
        done();
        const items = Array.from(list.querySelectorAll<HTMLElement>(':scope > [data-store]')).map((el) => ({
          el,
          geo: { lat: Number(el.dataset.lat), lng: Number(el.dataset.lng) },
        }));
        for (const { el, miles: m } of sortByDistance(items, { lat: coords.latitude, lng: coords.longitude })) {
          const out = el.querySelector('[data-miles]');
          if (out) out.textContent = miles(m);
          list.appendChild(el);
        }
        if (note) note.hidden = true;
        if (button.hasAttribute('data-scroll')) list.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
      () => {
        done();
        if (note) {
          note.textContent = NOTE;
          note.hidden = false;
        }
      },
      { timeout: 10000, maximumAge: 600000 },
    );
  });
}
