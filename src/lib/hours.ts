import type { DayHours, Store } from './catalog';

export const STORE_TZ = 'America/New_York';
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
const DAY_LABELS = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' } as const;
type Day = (typeof DAYS)[number];
type HoursSource = Pick<Store, 'hours' | 'overrides'>;

export interface StoreStatus {
  open: boolean;
  label: string;
}

/** "10:00" → "10 AM", "19:30" → "7:30 PM" */
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

const range = (d: DayHours) => (d ? `${formatTime(d.open)} – ${formatTime(d.close)}` : 'Closed');

export function hoursSummary(store: HoursSource): string {
  const order: Day[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  const ranges = order.map((d) => range(store.hours[d]));
  if (ranges.every((r) => r === ranges[0])) return `Daily ${ranges[0]}`;
  return order.map((d, i) => `${DAY_LABELS[d]} ${ranges[i]}`).join('; ');
}

const fmt = new Intl.DateTimeFormat('en-US', {
  timeZone: STORE_TZ, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

/** Calendar date + minutes-since-midnight in store time, independent of the visitor's clock. */
function storeClock(now: Date) {
  const p = Object.fromEntries(fmt.formatToParts(now).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, minutes: +p.hour * 60 + +p.minute };
}

/** Date `offset` days after y-m-d, as ISO date + weekday (pure calendar math in UTC). */
function dayAt(y: number, m: number, d: number, offset: number) {
  const dt = new Date(Date.UTC(y, m - 1, d + offset));
  return { iso: dt.toISOString().slice(0, 10), day: DAYS[dt.getUTCDay()] };
}

function hoursOn(store: HoursSource, iso: string, day: Day) {
  const o = store.overrides.find((x) => x.date === iso);
  return o ? { hours: o.hours, note: o.note } : { hours: store.hours[day], note: undefined };
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export function getStoreStatus(store: HoursSource, now: Date): StoreStatus {
  const { y, m, d, minutes } = storeClock(now);
  const today = dayAt(y, m, d, 0);
  const t = hoursOn(store, today.iso, today.day);

  if (t.hours) {
    const open = toMin(t.hours.open);
    const close = toMin(t.hours.close);
    if (minutes >= open && minutes < close) return { open: true, label: `Open · until ${formatTime(t.hours.close)}` };
    if (minutes < open) return { open: false, label: `Closed · opens ${formatTime(t.hours.open)}` };
  } else if (t.note) {
    return { open: false, label: `Closed today · ${t.note}` };
  }

  for (let i = 1; i <= 7; i++) {
    const next = dayAt(y, m, d, i);
    const n = hoursOn(store, next.iso, next.day);
    if (n.hours) {
      const when = i === 1 ? 'tomorrow' : DAY_LABELS[next.day];
      return { open: false, label: `Closed · opens ${formatTime(n.hours.open)} ${when}` };
    }
  }
  return { open: false, label: 'Closed' };
}
