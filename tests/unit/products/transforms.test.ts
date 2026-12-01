import { describe, expect, it } from 'vitest';
import { isSellableSingle, cleanTitle, categorize, prepare, selectCore, fromShopify } from '../../../scripts/products/transforms';
import type { RawProduct } from '../../../scripts/products/types';
import sulwhasoo from '../../fixtures/shopify/sulwhasoo.json';
import mixsoon from '../../fixtures/shopify/mixsoon.json';
import roundLab from '../../fixtures/shopify/round-lab.json';

const raw = (title: string, productType = '', imageUrl: string | null = 'https://cdn.shopify.com/x.jpg'): RawProduct => ({
  brand: 'x', handle: title.toLowerCase().replace(/\W+/g, '-'), title, productType, imageUrl, sourceUrl: 'https://x.com/products/x',
});

describe('isSellableSingle', () => {
  it.each([
    ['The Ultimate S Cream Heritage Set', 'Set'],
    ['Dokdo Double Cleansing Bundle', 'Facial Cleansers'],
    ['[DEAL] Birch Moisturizing Sunscreen Double Bundle', 'Facial Sunscreen & Sun Care'],
    ['mixsoon Double Cleansing Duo Set', 'Set'],
    ['First Care Activating Serum VI 8mL', 'Sample'],
    ['Cozy Knit Pouch', 'Sample'],
    ['Free tote', 'FREEGIFT_HIDDEN'],
    ['Glow Kit', ''],
    ['Mini Trio', ''],
    ['mixsoon Mix&Match Case+Puff', 'Beauty Tools'],
    ['1025 Dokdo Cleanser + Dokdo Toner 200ml', ''],
    ['Water Bank Gift', 'Custom Bundle'],
    ['[Official Store ONLY] PDRN Caffeine Rejuvenating Eye Cream', ''],
    ['Online Exclusive Glow Serum', ''],
  ])('drops %s', (title, type) => expect(isSellableSingle(raw(title, type))).toBe(false));

  it.each([
    ['1025 Dokdo Toner', 'Toners'],
    ['Water Bank Blue Hyaluronic Cream Moisturizer', 'Moisturizer'],
    ['Relief Sun: Rice + Probiotics SPF50+', ''],
    ['Glow Serum : Propolis + Niacinamide', ''],
  ])('keeps %s', (title, type) => expect(isSellableSingle(raw(title, type))).toBe(true));

  it('drops items without an image', () => expect(isSellableSingle(raw('1025 Dokdo Toner', '', null))).toBe(false));
});

describe('cleanTitle', () => {
  it('removes promo prefixes, brand name and size', () => {
    expect(cleanTitle('🏆 TOP 1 | mixsoon Bean Cream 50ml', 'mixsoon')).toBe('Bean Cream');
    expect(cleanTitle('🏆 BEST SELLER ON SALE | mixsoon PDRN Collagen Tinted Moisturizer | All 10 Shades', 'mixsoon')).toBe('PDRN Collagen Tinted Moisturizer');
    expect(cleanTitle('COSRX The 6 Peptide Skin Booster Serum', 'COSRX')).toBe('The 6 Peptide Skin Booster Serum');
    expect(cleanTitle('mixsoon Bean Collagen Hydrogel Mask Pack (1PACK 5EA)', 'mixsoon')).toBe('Bean Collagen Hydrogel Mask Pack');
    expect(cleanTitle('mixsoon Daily Mask Pack 20ml X 10 sheets 1SET- 7-Mask Routine', 'mixsoon')).toBe('Daily Mask Pack');
  });
  it('removes bracket promo tags', () => {
    expect(cleanTitle('[BOGO] Mineral Weightless Finish Sunscreen', 'Anua')).toBe('Mineral Weightless Finish Sunscreen');
    expect(cleanTitle('[Vegan] Signature Essence Pact SPF 50+', "AGE20's")).toBe('Signature Essence Pact SPF 50+');
  });
  it('removes SEO tails after a spaced dash and trailing "for/with" phrases', () => {
    expect(cleanTitle('Green Tea Amino Acid Cleansing Foam – Gentle Face Cleanser', 'Innisfree')).toBe('Green Tea Amino Acid Cleansing Foam');
    expect(cleanTitle('Green Tea Seed Hyaluronic Serum - Face Serum', 'Innisfree')).toBe('Green Tea Seed Hyaluronic Serum');
    expect(cleanTitle('Cream Skin Milky Toner with Ceramides & Peptides for Nourishing Hydration', 'Laneige')).toBe('Cream Skin Milky Toner');
    expect(cleanTitle('Daily UV Invisible Barrier Sunscreen Serum Broad Spectrum SPF 47 with Green Tea', 'Innisfree')).toBe('Daily UV Invisible Barrier Sunscreen Serum Broad Spectrum SPF 47');
  });
  it('keeps "for" when nothing product-like precedes it', () => {
    expect(cleanTitle('Skin Strengthening Emulsion for Men', 'Sulwhasoo')).toBe('Skin Strengthening Emulsion for Men');
  });
  it('softens shouting caps but keeps acronyms', () => {
    expect(cleanTitle('AIRY-LIGHT OIL CONTROL CLEAR SUNSCREEN STICK SPF 50', 'COSRX')).toBe('Airy-Light Oil Control Clear Sunscreen Stick SPF 50');
    expect(cleanTitle('PDRN EXOSOME Skinplaning Glaze Mask', 'COSRX')).toBe('PDRN Exosome Skinplaning Glaze Mask');
    expect(cleanTitle('The N.M.F Ampoule Mask', 'Mediheal')).toBe('The N.M.F Ampoule Mask');
  });
  it('keeps meaningful descriptors', () => {
    expect(cleanTitle('Relief Sun: Rice + Probiotics SPF50+', 'Beauty of Joseon')).toBe('Relief Sun: Rice + Probiotics SPF50+');
    expect(cleanTitle('1025 Dokdo Toner', 'Round Lab')).toBe('1025 Dokdo Toner');
  });
});

describe('categorize', () => {
  it.each([
    ['Dokdo Cleanser', 'Facial Cleansers', 'cleanser'],
    ['Glow Serum : Propolis + Niacinamide', '', 'serum'],
    ['Lip Sleeping Mask', 'Lip Balm', 'eye-lip'],
    ['Bean Eye Cream', 'Cream & Balm', 'eye-lip'],
    ['Bio Collagen-Real Deep Mask', '', 'mask'],
    ['Daily UV Defense Sunscreen', 'SPF', 'sunscreen'],
    ['Bean Essence', 'Essence', 'serum'],
    ['Glacier Water Hyaluronic Acid Serum', 'Special Care', 'serum'],
    ['Essential Revitalizing Water EX', '', 'toner'],
    ['Galactomyces Toner Pad', 'Toner & Mist', 'toner'],
    ['Birch Moisturizing Cream', 'Moisturisers & Mists', 'moisturizer'],
    ['PDRN Collagen Tinted Moisturizer', 'Cream & Balm', 'makeup'],
    ['Perfect Cover Cushion', 'Makeup', 'makeup'],
    ['Pine Calming Cica Body Wash', '', 'cleanser'],
    ['Signature Lamp', '', 'other'],
    ['Water Bank Blue Hyaluronic Cream Moisturizer', 'Bundle', 'moisturizer'],
    ['The Ceramide Skin Barrier Moisturizer', '', 'moisturizer'],
    ['Barrier Reboot Milky Foam Toner', '', 'toner'],
    ['PDRN 100 Hyaluronic Acid Booster Toner', '', 'toner'],
    ['Cream Skin Milky Toner', '', 'toner'],
    ['Pore Scaling Enzyme Cleansing Powder', '', 'cleanser'],
    ['Signature Essence Pact SPF 50+', '', 'makeup'],
    ['Tinted Mineral Dayscreen SPF 30', '', 'sunscreen'],
    ['Red Bean Water Gel', '', 'moisturizer'],
    ['Collagen Ampoule Pad', '', 'toner'],
    ['Lumiwise Brightening Essence Emulsion', '', 'moisturizer'],
  ])('%s → %s', (title, type, cat) => expect(categorize(title, type)).toBe(cat));
  it('falls back to product type only when the title is unclear', () => {
    expect(categorize('Concentrated Ginseng Rejuvenating', 'Cream')).toBe('moisturizer');
  });
});

describe('prepare + selectCore on real feeds', () => {
  const sw = prepare(fromShopify((sulwhasoo as any).products, 'sulwhasoo', 'https://us.sulwhasoo.com'), 'Sulwhasoo');
  const mx = prepare(fromShopify((mixsoon as any).products, 'mixsoon', 'https://mixsoon.us'), 'mixsoon');
  const rl = prepare(fromShopify((roundLab as any).products, 'round-lab', 'https://roundlab.com'), 'Round Lab');

  it('drops every Sulwhasoo sample, pouch and set', () => {
    expect(sw.map((p) => p.name)).not.toContain('Cozy Knit Pouch');
    expect(sw.every((p) => !/set|pouch|keychain|sample/i.test(p.name))).toBe(true);
    expect(sw.map((p) => p.name)).toContain('Overnight Recharging Mask');
  });
  it('collapses size variants into one product', () => {
    expect(mx.filter((p) => p.name === 'Bean Cream').length).toBe(1);
    expect(mx.filter((p) => p.name === 'Glacier Water Hyaluronic Acid Serum').length).toBe(1);
  });
  it('ordered mode keeps bestseller order', () => {
    const picked = selectCore(mx, { max: 5, mode: 'ordered' }).map((p) => p.name);
    expect(picked.slice(0, 2)).toEqual(['Bean Cream', 'Bean Essence']);
    expect(picked.length).toBe(5);
  });
  it('per-category mode spreads across categories', () => {
    const picked = selectCore(rl, { max: 6, mode: 'per-category' });
    expect(new Set(picked.map((p) => p.category)).size).toBeGreaterThanOrEqual(5);
  });
  it('builds source URLs from the store base and handle', () => {
    expect(rl[0].sourceUrl).toMatch(/^https:\/\/roundlab\.com\/products\//);
  });
});
