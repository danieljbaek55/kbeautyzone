/**
 * npm run products:sync [-- --dry-run] [-- --brand <id>]
 * Pulls each brand's core products into src/data/products.json and saves their photos
 * under src/assets/products/. Respects products.exclude.json and products.manual.json.
 */
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CATEGORIES } from '../../src/lib/schemas';
import type { Brand, Product } from '../../src/lib/catalog';
import { categorize, cleanTitle, prepare, selectCore } from './transforms';
import { downloadImage, fetchProductPage, fetchShopify } from './fetchers';
import { mergeCatalog } from './merge';
import type { Candidate, Source } from './types';

const MAX_PER_BRAND = 15;
const ROOT = join(import.meta.dirname, '../..');
const DATA = join(ROOT, 'src/data');
const IMAGES = join(ROOT, 'src/assets/products');
const readJson = <T>(p: string): T => JSON.parse(readFileSync(p, 'utf8'));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const onlyBrand = args.includes('--brand') ? args[args.indexOf('--brand') + 1] : null;

const sources = readJson<Source[]>(join(import.meta.dirname, 'sources.json')).filter((s) => !onlyBrand || s.brand === onlyBrand);
const brands = readJson<Brand[]>(join(DATA, 'brands.json'));
const existing = readJson<Product[]>(join(DATA, 'products.json'));
const exclusions = readJson<string[]>(join(DATA, 'products.exclude.json'));
const manual = readJson<Product[]>(join(DATA, 'products.manual.json'));

const scraped = new Map<string, Candidate[] | Error>();
const imageUrls = new Map<string, string>();
const notes: string[] = [];
const failedUrls: string[] = [];

for (const src of sources) {
  const brand = brands.find((b) => b.id === src.brand);
  if (!brand) { notes.push(`${src.brand}: not in brands.json — skipped`); continue; }
  if (src.kind === 'pages' && src.urls.length === 0) { notes.push(`${brand.name}: no product pages listed yet`); continue; }
  process.stdout.write(`${brand.name} … `);
  try {
    let cands: Candidate[];
    if (src.kind === 'shopify') {
      cands = selectCore(prepare(await fetchShopify(src), brand.name), { max: MAX_PER_BRAND, mode: src.mode });
    } else {
      cands = [];
      for (const url of src.urls) {
        try {
          const raw = await fetchProductPage(url, brand.id);
          const name = cleanTitle(raw.title, brand.name);
          cands.push({ ...raw, name, category: categorize(name, raw.productType) });
        } catch (e) {
          failedUrls.push(url);
          notes.push(`${brand.name}: ${(e as Error).message} — keeping any existing product for it`);
        }
        await sleep(400);
      }
      if (cands.length === 0) throw new Error('no pages could be read');
    }
    for (const c of cands) if (c.imageUrl) imageUrls.set(`${brand.id}--${c.handle}`, c.imageUrl);
    scraped.set(brand.id, cands);
    console.log(`${cands.length} products`);
  } catch (e) {
    scraped.set(brand.id, e as Error);
    console.log(`FAILED (${(e as Error).message}) — keeping existing products`);
  }
  await sleep(400);
}

let { products, report } = mergeCatalog({ existing, scraped, manual, exclusions, brands, failedUrls });
const toDownload = products.filter((p) => !existsSync(join(IMAGES, p.image)) && imageUrls.has(p.id));
const missing = products.filter((p) => !existsSync(join(IMAGES, p.image)) && !imageUrls.has(p.id));

console.log('\nBrand report:');
for (const b of brands) if (report[b.id]) console.log(`  ${b.name.padEnd(22)} kept ${report[b.id].kept}, excluded ${report[b.id].dropped}${report[b.id].failed ? '  ⚠ site failed, kept old data' : ''}`);
for (const n of notes) console.log(`  · ${n}`);
console.log(`\n${products.length} products total; ${toDownload.length} new images to download from the brands' official sites.`);
if (missing.length) console.log(`⚠ ${missing.length} products have no image file and no source image: ${missing.map((p) => p.id).join(', ')}`);

if (dryRun) {
  console.log('\nDry run — nothing written.');
  process.exit(0);
}

const failedImages = new Set<string>();
for (const p of toDownload) {
  try {
    await downloadImage(imageUrls.get(p.id)!, join(IMAGES, p.image));
  } catch (e) {
    failedImages.add(p.id);
    console.log(`  image failed for ${p.id}: ${(e as Error).message}`);
  }
  await sleep(150);
}
const noImage = products.filter((p) => failedImages.has(p.id) || !existsSync(join(IMAGES, p.image)));
for (const p of noImage) console.log(`  ⚠ left out (no photo at src/assets/products/${p.image}): ${p.id}`);
products = products.filter((p) => !noImage.includes(p));

const brandOrder = new Map(brands.map((b, i) => [b.id, i]));
products.sort((a, b) =>
  brandOrder.get(a.brand)! - brandOrder.get(b.brand)! ||
  CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) ||
  a.name.localeCompare(b.name),
);
writeFileSync(join(DATA, 'products.json'), JSON.stringify(products, null, 2) + '\n');
console.log(`\nWrote ${products.length} products to src/data/products.json`);

// Remove photos no product uses any more (e.g. after adding to products.exclude.json).
if (!onlyBrand && existsSync(IMAGES)) {
  const used = new Set([...products, ...manual].map((p) => p.image));
  let removed = 0;
  for (const brandDir of readdirSync(IMAGES)) {
    for (const f of readdirSync(join(IMAGES, brandDir))) {
      if (!used.has(`${brandDir}/${f}`)) { rmSync(join(IMAGES, brandDir, f)); removed++; }
    }
  }
  if (removed) console.log(`Removed ${removed} unused photos.`);
}
