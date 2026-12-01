import { afterEach, describe, expect, it } from 'vitest';
import { formatTime, getStoreStatus, hoursSummary } from '../../src/lib/hours';
import type { Store } from '../../src/lib/catalog';

const H = { open: '10:00', close: '19:30' };
const week = { mon: H, tue: H, wed: H, thu: H, fri: H, sat: H, sun: H };
const store = (overrides: Store['overrides'] = [], hours: Store['hours'] = week) => ({ hours, overrides });
const at = (iso: string) => new Date(iso);

describe('formatTime', () => {
  it('formats whole and half hours', () => {
    expect(formatTime('10:00')).toBe('10 AM');
    expect(formatTime('19:30')).toBe('7:30 PM');
    expect(formatTime('12:00')).toBe('12 PM');
    expect(formatTime('00:00')).toBe('12 AM');
  });
});

describe('hoursSummary', () => {
  it('collapses identical days', () => {
    expect(hoursSummary(store())).toBe('Daily 10 AM – 7:30 PM');
  });
  it('lists days when they differ', () => {
    expect(hoursSummary(store([], { ...week, sun: { open: '11:00', close: '18:00' } }))).toBe(
      'Mon 10 AM – 7:30 PM; Tue 10 AM – 7:30 PM; Wed 10 AM – 7:30 PM; Thu 10 AM – 7:30 PM; Fri 10 AM – 7:30 PM; Sat 10 AM – 7:30 PM; Sun 11 AM – 6 PM',
    );
  });
});

describe('getStoreStatus (America/New_York)', () => {
  const origTZ = process.env.TZ;
  afterEach(() => { process.env.TZ = origTZ; });

  it('closed one minute before opening', () => {
    expect(getStoreStatus(store(), at('2026-12-02T14:59:00Z'))).toEqual({ open: false, label: 'Closed · opens 10 AM' });
  });
  it('open at 10:00', () => {
    expect(getStoreStatus(store(), at('2026-12-02T15:00:00Z'))).toEqual({ open: true, label: 'Open · until 7:30 PM' });
  });
  it('open at 7:29 PM, closed at 7:30 PM until tomorrow', () => {
    expect(getStoreStatus(store(), at('2026-12-03T00:29:00Z')).open).toBe(true);
    expect(getStoreStatus(store(), at('2026-12-03T00:30:00Z'))).toEqual({ open: false, label: 'Closed · opens 10 AM tomorrow' });
  });
  it("ignores the visitor's own clock", () => {
    process.env.TZ = 'America/Los_Angeles';
    expect(getStoreStatus(store(), at('2026-12-03T00:30:00Z')).open).toBe(false);
    expect(getStoreStatus(store(), at('2026-12-02T15:00:00Z')).open).toBe(true);
  });
  it('handles both DST switches', () => {
    expect(getStoreStatus(store(), at('2026-03-08T14:00:00Z')).open).toBe(true); // 10:00 EDT
    expect(getStoreStatus(store(), at('2026-03-08T13:59:00Z')).open).toBe(false);
    expect(getStoreStatus(store(), at('2026-11-01T15:00:00Z')).open).toBe(true); // 10:00 EST
    expect(getStoreStatus(store(), at('2026-11-01T14:59:00Z')).open).toBe(false);
  });
  it('a closed-day override wins, with its note', () => {
    const s = store([{ date: '2026-11-26', hours: null, note: 'Thanksgiving' }]);
    expect(getStoreStatus(s, at('2026-11-26T17:00:00Z'))).toEqual({ open: false, label: 'Closed today · Thanksgiving' });
  });
  it('a short-day override changes closing time', () => {
    const s = store([{ date: '2026-12-24', hours: { open: '10:00', close: '17:00' } }]);
    expect(getStoreStatus(s, at('2026-12-24T17:00:00Z'))).toEqual({ open: true, label: 'Open · until 5 PM' });
  });
  it('after close, skips a closed next day and names the weekday', () => {
    const s = store([{ date: '2026-11-26', hours: null, note: 'Thanksgiving' }]);
    // Wed 2026-11-25 8 PM ET → Thu closed → opens Fri
    expect(getStoreStatus(s, at('2026-11-26T01:00:00Z'))).toEqual({ open: false, label: 'Closed · opens 10 AM Fri' });
  });
});
