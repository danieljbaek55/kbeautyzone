import { describe, expect, it } from 'vitest';
import { makeUrl } from '../../src/lib/url';

describe('url()', () => {
  it('leaves paths alone at the root base', () => {
    const url = makeUrl('/');
    expect(url('/stores/fairfax/')).toBe('/stores/fairfax/');
    expect(url('/')).toBe('/');
  });

  it('prefixes the github.io preview base', () => {
    const url = makeUrl('/kbeautyzone/');
    expect(url('/stores/')).toBe('/kbeautyzone/stores/');
    expect(url('/')).toBe('/kbeautyzone/');
    expect(url('/#stores')).toBe('/kbeautyzone/#stores');
    expect(url('/products/?category=mask')).toBe('/kbeautyzone/products/?category=mask');
  });

  it('accepts a base without trailing slash', () => {
    expect(makeUrl('/kbeautyzone')('/about/')).toBe('/kbeautyzone/about/');
  });
});
