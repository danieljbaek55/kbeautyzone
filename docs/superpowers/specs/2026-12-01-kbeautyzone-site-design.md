# K-Beauty Zone website — design

Date: 2026-12-01 · Owner/maintainer: Daniel (son of the business owner)

## 1. Intent

K-Beauty Zone is a family-owned Korean beauty retailer with four counters inside H Mart stores in Virginia and Maryland. It is an authorized dealer for Aritaum and Nature Collection, and also carries Shiseido, Clé de Peau and a house "K-Beauty Zone Collection" of indie K-beauty brands.

The business takes **no online orders**. The website exists to **get people into the stores**:

1. **First priority: store locations.** A visitor should find the nearest counter, where it is inside H Mart, today's hours, and a one-tap way to get directions or call — within seconds, on a phone.
2. **Second: showcase products and brands** so people know what's worth the trip — a browsable catalog of the core products the stores carry, with photos, but no prices and no ordering.

The current site (kbeautyzone.com) is a single Wix page Daniel built and doesn't like. This project replaces it with a rebranded static site on GitHub Pages at the same domain.

## 2. Goals, non-goals, anti-goals

**Goals**
- Stores are the first thing on every entry point (desktop and mobile home, nav, footer).
- Feels like a premium Korean beauty brand, not a template.
- Daniel can update hours, phones, brands and picks by editing one data file and pushing.
- Fast on phones (most visitors arrive from a "K-beauty near me" / "Aritaum Fairfax" search).
- Each store is findable in search on its own (per-store pages with structured data).

**Non-goals (for this version)**
- Online ordering, cart, prices, inventory.
- A CMS or admin UI (Daniel edits files in the repo).
- A full Korean translation (Korean appears only as decorative accents — see §5).
- Blog, newsletter, accounts.

**Anti-goals — failure even if it "works"**
- **AI-generated or restyled photos presented as our stores.** If a customer arrives and the counter doesn't match the photo, trust is lost. Only real photos of the real counters are used for stores.
- Anything that reads like an online shop (prices, "add to cart", "buy now") and confuses people into thinking they can order.
- Linking products out to the brands' own online stores — that sends the customer away to buy online instead of coming in.
- Showing products the stores don't carry, so a customer drives in for something that isn't there (mitigated by curation + "call ahead" note, §7).
- Wrong or stale store info (the current site lists Centreville as "inside H Mart Fairfax").
- A heavy, slow page (current store photos are 1–3 MB each).

## 3. Constraints

- **Hosting:** GitHub Pages, repo `danieljbaek55/kbeautyzone` (public — required for Pages on a free account; all content is public anyway).
- **Domain:** `kbeautyzone.com`, registered at **Bluehost** (paid through 2027-08-30). DNS is currently delegated to **Wix nameservers** (`ns4/ns5.wixdns.net`). The existing MX record points to `mail.kbeautyzone.com`, which does not resolve — no email runs on the domain, so nothing mail-related needs preserving. Contact email is `kbeautyzoneVAMD@gmail.com`.
- **Maintainer:** Daniel only. He is comfortable with git, Node and the terminal.
- **Photos:** real photos exist only for Fairfax (see §7). Other stores have none yet.

## 4. Approaches considered

| Approach | Trade-off | Verdict |
|---|---|---|
| **Astro, built by GitHub Actions → Pages** | Needs a build step and `package.json`. In return: one data file drives every page, per-store pages generated from data, automatic responsive image optimization, sitemap. | **Chosen** (Daniel agreed). |
| Plain HTML/CSS, no build | Simplest to deploy, but store info is duplicated by hand across pages and images must be resized manually. Only reasonable if the site stays one page forever. | Rejected. |
| Jekyll (Pages' built-in) | No Action needed and supports data files, but Ruby-based, aging, and no image optimization. A sideways step with fewer benefits. | Rejected. |

## 5. Visual direction (decided)

Chosen from mockups: **"Heritage branding on Editorial structure"** (v2). Reference mockup: `docs/mockups/brand-direction-v2.html` (copied into the repo from the brainstorm session).

- **Branding (from the Sulwhasoo/Amorepacific-inspired option):** warm ivory paper background (`#f7f2ea`), ink `#2b2620`, muted text `#6b5f50`, gold labels `#9a7b4f`, warm rule lines `#cbbba3`, deep brown panel `#3b2b22`, accent deep red `#8c2f2f`. Serif display type (Cormorant Garamond), clean sans body (Pretendard), Korean accents in Noto Serif KR.
- **Structure (from the Sephora-inspired option):** hard-ruled grid with thin rules between regions; split hero (headline + CTA left, dark photo panel right); four stores in one ruled strip; "The Edit" picks row with "View all"; uppercase small-caps labels and underlined text links instead of buttons where possible.
- **Language:** English throughout. Korean is decorative only: wordmark subtitle 케이뷰티존, hero kicker 아름다움을 가까이, section labels like 추천 (The Edit) and 매장 안내 (Stores). No language switch.
- **Logo:** a new text wordmark "K·BEAUTY ZONE" in Cormorant with 케이뷰티존 beneath/beside it. The current logo (an AI-generated image) is retired. Favicon: a "K" monogram in the same serif.

## 6. Site structure

| Route | Purpose |
|---|---|
| `/` | Home: hero → store strip → brand row → The Edit → short Our Story teaser → footer |
| `/stores/` | All four stores, larger cards, sorted by distance if the visitor allows location |
| `/stores/[slug]/` | One page per store: where in H Mart, address, hours, open-now, phones per counter, brands carried, photo(s) if real ones exist, directions + call |
| `/brands/` | Every brand, grouped by counter (Aritaum, Nature Collection, Shiseido, Clé de Peau, K-Beauty Zone Collection), each listing which stores carry it |
| `/products/` | Product catalog: filter by category and by brand; each card shows brand, name, photo, which stores carry it. Note at top: "Selection varies by store — call ahead to check." |
| `/edit/` | All staff picks |
| `/about/` | Our Story: family-owned, authorized dealer, serving VA & MD |

Nav: Stores · Products · Brands · The Edit · Our Story, plus "VA · MD" on desktop. Footer: all four stores (name, address, hours), email, © year.

### Home page sections (desktop and mobile per mockup)
- **Hero:** kicker 아름다움을 가까이, headline "Korean beauty, *in person.*", one line on authorized counters inside four H Marts, CTA "Find your store →" (desktop) / "📍 Use my location" (mobile). Right panel (desktop) / below (mobile): real photo(s), rotating if more than one, with a small caption of what's in store.
- **Store strip:** four columns on desktop, stacked rows on mobile. Each: state label, city in serif, location within H Mart, street address, live status ("Open · until 7:30 PM" / "Closed · opens 10 AM"), Directions and Call. On mobile, Directions and Call are large tap targets; Call opens a chooser when a store has several counter numbers (see §8).
- **Brand row:** brand names set in type (not logo images), for visual consistency.
- **The Edit:** up to 4 picks on home, each with brand, product name, which stores carry it. Hidden entirely if there are no picks.

## 7. Content and data

All editable content lives in `src/data/` (YAML or JSON — builder's call), validated by a schema at build time so a typo fails the build instead of shipping.

### Stores (current data — corrected)
All four: **open daily 10:00 AM – 7:30 PM** (updated 2026-12-01; the current Wix site and the v2 mockup still show the old 9:30–8:00).

| Store | Inside H Mart, near | Address | Counters & phones | Brands carried |
|---|---|---|---|---|
| Fairfax, VA (`fairfax`) | food court | 10780 Fairfax Blvd, Fairfax, VA 22030 | Aritaum 703-267-6669 · Nature Collection 703-277-1081 · Shiseido 703-359-7080 | Aritaum, Nature Collection, Shiseido, K-Beauty Zone Collection |
| Centreville, VA (`centreville`) | **unknown — see §11** | 13818 Braddock Rd, Centreville, VA 20121 | Shiseido & Clé de Peau 571-655-2269 · Nature Collection 571-655-2223 | Nature Collection, Shiseido, Clé de Peau, K-Beauty Zone Collection |
| Ellicott City, MD (`ellicott-city`) | pharmacy | 3301 N Ridge Rd, Ellicott City, MD 21043 | Aritaum 410-480-8027 · Nature Collection 410-480-8028 | Aritaum, Nature Collection, K-Beauty Zone Collection |
| Frederick, MD (`frederick`) | food court | 1063 W Patrick St, Ste A, Frederick, MD 21702 | Nature Collection 240-831-4957 | Nature Collection, K-Beauty Zone Collection |

Google Maps links exist on the current site for each H Mart; the builder may reuse them or generate `maps/search/?api=1&query=` links from the address. Lat/long per store is needed for distance sorting (derive from the Maps links: Fairfax 38.8578,-77.3320; Centreville 38.8378,-77.4273; Ellicott City 39.2805,-76.8165; Frederick 39.4188,-77.4465).

Store data shape (per store): slug, city, state, H Mart location note, address lines, lat/lng, weekly hours (structured, so open-now and JSON-LD use the same source), optional date overrides (holidays/closures), list of counters each with name + phone, list of brand-group ids, photos (optional list of image + alt), maps URL.

### Brand groups
- **Aritaum:** Sulwhasoo, IOPE, Hanyul, Laneige, Innisfree
- **Nature Collection:** The History of Whoo, OHUI, Sooryehan, Beyond, The Face Shop
- **Shiseido:** Future Solution LX, Vital Perfection (and the core line)
- **Clé de Peau Beauté** (Centreville)
- **K-Beauty Zone Collection** (every store): mixsoon, Round Lab, Charmzone, Biodance, Anua, AGE20's, Beauty of Joseon, COSRX, Mediheal, "and more in store"

The current site has spelling errors (Shisedo/Shisheido, Soonyehm, Natural vs Nature Collection, "Innis"). The spellings above are the corrected ones; Daniel should confirm the sub-brand lists with his dad (§11).

### Product catalog (decided: "core products, auto-filled, dad removes")

A re-runnable **scraper script** in the repo (`npm run products:sync`) builds the catalog from the brands' official US sites. Daniel runs it locally and commits the result; it does **not** run in CI.

**Sources (verified 2026-12-01).** These brand sites publish a public Shopify product feed (`/products.json`, `/collections/<handle>/products.json`) with names, product types and images:

| Brand | Site | "Core" source |
|---|---|---|
| Laneige | us.laneige.com | `/collections/best-sellers` |
| Innisfree | us.innisfree.com | `/collections/best-sellers` |
| Beauty of Joseon | www.beautyofjoseon.com | `/collections/best-sellers` |
| COSRX | www.cosrx.com | `/collections/best` |
| mixsoon | mixsoon.us | `/collections/best` |
| Mediheal | www.medihealus.com | `/collections/bestsellers` |
| Round Lab | roundlab.com | `/collections/best-sellers` |
| Biodance | www.biodance.com | `/collections/best-sellers` |
| Sulwhasoo | us.sulwhasoo.com | no bestseller list → top items per category from `/products.json` |
| Anua | anua.us | no bestseller list → top items per category from `/products.json` |
| AGE20's | www.age20s.com | whole catalog (10 products) |

**Brands without a feed** — Shiseido, Clé de Peau, The History of Whoo, OHUI, Sooryehan, Beyond, The Face Shop, IOPE, Hanyul, Charmzone — get a **hand-picked list of product page URLs** (5–8 signature products each) in a config file; the script reads name and main image from each page's structured data (JSON-LD / Open Graph). If a page can't be read, the script reports it and moves on; Daniel can fill that product in by hand.

**Rules the script applies:**
- Keep at most **15 products per brand** (bestseller order where available).
- Drop bundles, sets, kits, samples, gifts, deals and hidden items (by product type and by title keywords such as "set", "bundle", "kit", "duo", "sample", "gift", "[DEAL]", "FREEGIFT").
- Clean titles (strip emoji, "🏆 TOP 1 |", leading brand name, size suffixes where they duplicate).
- Map each brand's product types and titles into one category list: **Cleanser, Toner, Essence & Serum, Moisturizer, Sunscreen, Mask, Eye & Lip, Makeup, Other**.
- Download each product's main image once into the repo, so the site never hot-links brand servers; Astro optimizes them at build.
- Never overwrite hand edits: products listed in the **exclusions file** (things the stores don't carry) are never re-added, and manual products/overrides are preserved on re-run.
- Print a summary: per brand, how many kept, dropped, failed.

**Data per product:** id (brand + handle), brand, name, category, image path, source URL (kept for re-sync, **never shown or linked**), `featured` flag. Which stores carry a product is derived from its brand's counter group (e.g. Sulwhasoo → Aritaum → Fairfax, Ellicott City; K-Beauty Zone Collection → all stores), with an optional per-product override.

**Curation workflow:** after a sync, Daniel reviews the generated list with his dad; anything not carried goes into the exclusions file; re-run.

### The Edit (staff picks)
The Edit is the subset of catalog products with `featured: true`, plus an optional one-line note. Home shows the first 4; `/edit/` shows all. If none are featured, the section and nav item are hidden, so the site can launch before picks are ready. Picks are chosen by Daniel and his dad.

### Photos
Exported from Wix into the repo's raw asset folder (all 31 files kept for reference, outside the published site). **Allowed on the site** (real):
- `TalkMedia_11.jpg` — Fairfax Aritaum counter with staff (2880×2160). Primary hero image.
- `B5C0E0BA.png` and its two crops — Fairfax Shiseido and Whoo/OHUI/su:m37 counters.

**Not allowed** (AI-generated or restyled): `Fairfax1.jpg`, `Fairfax2.png`, `Ellicott1.png`, `Ellicott2.png`, `Fredrick.png`, `Centreville.png`, all `ChatGPT-*` files, `BannerImage*`, `Logo.png`.

Stores without a real photo get a typographic card (city in serif on ivory, location note) — designed to look intentional, and replaced by a photo simply by adding one to the data. Brand logo PNGs from Wix are kept in the raw folder but the site sets brand names in type.

### Copy
Short, warm, factual. Existing value props carry over: authorized dealer (authentic products from official brand partners), convenient (inside H Mart, one-stop shopping), family-owned (local, trusted, community-focused).

## 8. Behavior

- **Open-now status:** computed in the browser in `America/New_York` time from the same structured hours used for JSON-LD; renders a sensible static fallback ("Daily 10 AM – 7:30 PM") without JavaScript. Date overrides (e.g. Thanksgiving) take precedence.
- **Use my location:** asks for browser geolocation only when tapped, then reorders stores by straight-line distance and shows "~X mi". If denied or unavailable, the order stays as is with no error UI beyond a quiet note.
- **Call:** `tel:` links. A store with one counter dials directly; with several, the button reveals the list of counters ("Aritaum · 703-267-6669") to choose from.
- **Directions:** opens Google Maps for that H Mart.
- **Hero photos:** if more than one real photo, crossfade slowly; respects `prefers-reduced-motion` (no rotation).

## 9. Search and sharing

- Per-store JSON-LD (`Store` / `HealthAndBeautyBusiness`) with address, geo, opening hours, telephone(s), `containedInPlace` H Mart; generated from the store data.
- Sitemap, canonical URLs, sensible titles ("K-Beauty Zone Fairfax · Aritaum & Nature Collection inside H Mart").
- Open Graph image for link previews (ivory wordmark card).
- Out of scope but noted: Daniel should point each store's Google Business Profile "website" at its `/stores/[slug]/` page after launch.

## 10. Hosting, domain and cutover

- GitHub Actions workflow builds Astro and deploys to Pages on every push to `main`.
- Canonical host: **`www.kbeautyzone.com`** (matches today's URL); apex redirects to www via GitHub Pages. *(Builder-check call; either works.)*
- **DNS move (Daniel performs; the plan should give exact steps):**
  1. Deploy and verify the site at `danieljbaek55.github.io/kbeautyzone` first.
  2. At Bluehost, switch the domain's nameservers from Wix back to Bluehost DNS, then create: apex A records `185.199.108.153`, `.109.153`, `.110.153`, `.111.153` (and the matching AAAA `2606:50c0:8000::153` … `8003::153`); `www` CNAME → `danieljbaek55.github.io`. Do not recreate the dead MX record.
  3. Verify the domain in GitHub account settings (TXT record) to prevent takeover, set the custom domain on the repo, wait for the certificate, enable "Enforce HTTPS".
  4. Only after the new site is live on the domain: disconnect the domain in Wix and cancel/let lapse the Wix premium plan.
- Expected downtime: minutes to a few hours of DNS propagation during step 2; doing steps 2–3 back-to-back keeps it short.

## 11. Open items for Daniel (do not block the build)

- **Centreville location within H Mart** — the current site wrongly copies Fairfax's "near the food court". Until confirmed, show "Inside H Mart".
- **Sub-brand lists per counter** — confirm with his dad (especially Innisfree vs "Innis", Sooryehan, Shiseido lines).
- **Initial Edit picks** (4–8 products) and their images.
- **Photos for Centreville, Ellicott City, Frederick** — real phone photos of each counter.
- Social links, if any exist (none on the current site).
- **Product image rights** — the catalog uses the brands' official product photos. That's normal for an authorized dealer, but Daniel/his dad may want to confirm with their Aritaum / Nature Collection reps.
- **Confirm the new hours (10:00 AM – 7:30 PM) apply to all four stores.**
- **First curation pass** of the synced catalog (exclusions).

## 11a. Calls made during design review (Daniel to check)

- **Name styling:** "K-Beauty Zone" in running text and page titles; "K·BEAUTY ZONE" only as the wordmark.
- **Canonical host:** `www.kbeautyzone.com`, apex redirects.
- **DNS host:** Bluehost (the registrar) rather than adding Cloudflare — one fewer account.
- **No analytics at launch.** Easy to add a privacy-friendly counter later.
- **Our Story copy:** built from the current About text; Daniel can expand later.
- **Brand names set in type, not logos**, for consistency with the editorial look.

## 12. Left to the builder

Scraper language and libraries (Node to match the repo is preferred), exact keyword lists for filtering and category mapping, the starting URL lists for the no-feed brands, product card layout on `/products/` within the v2 style,
component breakdown, data format (YAML vs JSON), font loading and Korean font subsetting, exact responsive breakpoints, image sizes/formats, test approach, lint/format tooling, the precise open-now and distance code, and the brand row's exact contents/order.
