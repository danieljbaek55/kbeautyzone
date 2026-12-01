# K-Beauty Zone website

Static Astro site for [kbeautyzone.com](https://www.kbeautyzone.com) — four Korean beauty counters inside H Mart (Fairfax & Centreville, VA; Ellicott City & Frederick, MD). No online orders; the site gets people into the stores.

Design: [`docs/superpowers/specs/2026-12-01-kbeautyzone-site-design.md`](docs/superpowers/specs/2026-12-01-kbeautyzone-site-design.md) · Launch steps: [`docs/launch-checklist.md`](docs/launch-checklist.md)

## Everyday edits

Everything editable is JSON in `src/data/`. A typo fails the build (and the tests), so a bad edit never ships.

| To change… | Edit |
|---|---|
| Hours, phone numbers, address, "near the food court" | `src/data/stores.json` |
| A holiday closure or short day | `overrides` in that store: `{ "date": "2026-12-25", "hours": null, "note": "Christmas" }` or `"hours": { "open": "10:00", "close": "17:00" }` |
| Which brands a counter carries | `src/data/brands.json` (each brand belongs to one counter group) |
| Store photos | drop a real photo in `src/assets/photos/` and add it to that store's `photos` with alt text. **Only real photos of the real counter.** |
| Instagram/TikTok posts on the home page | `src/data/social.json` (`url`, `handle`, `caption`, and the `product` id it features). The player loads only when a visitor presses Play. |
| Staff picks (The Edit) | set `"featured": true` (and optionally `"note"`) on products in `src/data/products.json` |

Then:

```bash
npm test && npm run build && npm run test:dist
git commit -am "Update Fairfax hours" && git push
```

Pushing to `main` deploys automatically (GitHub Actions → Pages).

## Product catalog

```bash
npm run products:sync -- --dry-run     # see what would change, writes nothing
npm run products:sync                  # update src/data/products.json + download new photos
npm run products:sync -- --brand cosrx # one brand only
```

- Sources are in `scripts/products/sources.json`: brands with a Shopify store use their bestseller list; others list product page URLs by hand (empty lists are skipped).
- **Store doesn't carry something?** Add its `id` (e.g. `"cosrx--advanced-snail-96-mucin-power-essence"`) to `src/data/products.exclude.json`. Re-syncing never adds it back.
- **Add a product by hand** (or fix a name): put a full product entry in `src/data/products.manual.json` and its photo under `src/assets/products/<brand>/`. Manual entries always win.
- If a brand's site is down (or returns nothing), the sync keeps that brand's existing products. Products you featured, noted or pinned to stores are kept even if they drop off the brand's bestseller list.
- The sync deletes photos in `src/assets/products/` that no product uses — add a manual product to `products.manual.json` *before* running a full sync, or its photo will be removed.
- If a local build ever fails with `ENOENT` on an image after a sync, clear Astro's cache: `rm -rf node_modules/.astro` and build again.
- Filtering/category keyword lists live at the top of `scripts/products/transforms.ts`.

## Development

```bash
npm install
npm run dev          # http://localhost:4321
npm test             # unit + browser-script tests
npm run build && npm run test:dist   # checks the built pages
BASE_PATH=/kbeautyzone/ npm run build && npm run test:dist   # checks the github.io preview build
```

Requires Node ≥ 22.12.
