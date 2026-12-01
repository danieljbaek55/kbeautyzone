# Launch checklist — moving kbeautyzone.com from Wix to GitHub Pages

Domain registrar: **Bluehost** (paid through 2027-08-30). DNS is currently delegated to Wix (`ns4.wixdns.net`, `ns5.wixdns.net`). No email runs on the domain (the old MX record points to a host that doesn't exist), so nothing mail-related needs to move.

## 1. Preview on github.io (done by Claude with your OK)
- [ ] Repo `danieljbaek55/kbeautyzone` created, Pages source = **GitHub Actions**, repo variable `BASE_PATH` = `/kbeautyzone/`.
- [ ] Check https://danieljbaek55.github.io/kbeautyzone/ — home, a store page, products, phone links on your phone.

## 2. Verify the domain with GitHub (prevents takeover)
- [ ] GitHub → Settings (your account) → Pages → **Add a domain** → `kbeautyzone.com`. GitHub shows a TXT record (`_github-pages-challenge-danieljbaek55`). Keep this tab open; you'll add it in step 3.

## 3. Move DNS from Wix back to Bluehost
Do 3 and 4 back-to-back to keep any gap short (expect minutes to a few hours of propagation).
- [ ] Bluehost → Domains → kbeautyzone.com → **Nameservers** → switch from custom (Wix) to **Bluehost default**.
- [ ] Bluehost → DNS Zone Editor for kbeautyzone.com — delete any leftover A/CNAME for `@` and `www`, then add:

| Type | Host | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | danieljbaek55.github.io |
| TXT | _github-pages-challenge-danieljbaek55 | *(value from step 2)* |

- [ ] Do **not** recreate the old MX record.
- [ ] Back in GitHub, click **Verify** on the domain.

## 4. Point the site at the domain
- [ ] Repo → Settings → Secrets and variables → Actions → Variables: set `BASE_PATH` to `/` **first**.
- [ ] Repo → Settings → Pages → Custom domain: `www.kbeautyzone.com` → Save (GitHub adds the apex → www redirect).
- [ ] Actions → Deploy to GitHub Pages → **Run workflow** right away. Until that run finishes, www serves the preview build and its styles/images 404 — that's expected for a few minutes.
- [ ] When the certificate is ready, tick **Enforce HTTPS**.
- [ ] Check https://www.kbeautyzone.com and https://kbeautyzone.com (should redirect to www).

## 5. Retire Wix (only after step 4 works)
- [ ] Wix → Domains → disconnect kbeautyzone.com.
- [ ] Cancel the Wix Premium plan (or let it lapse).

## 6. After launch
- [ ] Google Business Profile for each H Mart counter → website = `https://www.kbeautyzone.com/stores/<fairfax|centreville|ellicott-city|frederick>/`.
- [ ] Confirm with Dad: Centreville location inside H Mart, sub-brand lists, new hours at all four stores, OK to use brand product photos, and that Shiseido is a counter (not an authorized-dealer claim).
- [ ] Curation pass with Dad: add anything not carried to `src/data/products.exclude.json`, mark staff picks `featured`.
- [ ] **Nature Collection has no products yet** (Whoo, OHUI, Sooryehan, Beyond, The Face Shop), and neither do Clé de Peau, IOPE, Hanyul or Charmzone — their sites can't be read automatically. Add product page URLs to `scripts/products/sources.json` or entries to `products.manual.json`. Until then Frederick's products view shows only K-Beauty Zone Collection brands.
