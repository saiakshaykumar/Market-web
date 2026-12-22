# Local Kirana Store Website (Zero-Build Static Template)

A fast, mobile-first, bilingual (English & Telugu) storefront for an Indian kirana (grocery) store. Built with plain HTML, CSS, and ES modules—no frameworks, no build step, and no backend required. Prices and stock are managed by the shopkeeper directly from a published Google Sheet.

---

## Project Structure

```text
├── index.html                  # Semantic 14-section layout + cart drawer & QR modal
├── css/styles.css              # Design system tokens, responsive layout, reduced-motion
├── js/
│   ├── config.js               # ONLY file edited per client store
│   ├── i18n.js                 # English & Telugu UI dictionary
│   ├── products.js             # RFC-4180 CSV parser, Google Sheet loader, cache & fallback
│   ├── cart.js                 # Persistent cart, delivery/min-order math, WhatsApp URLs
│   ├── ui.js                   # DOM rendering, SEO JSON-LD hydration, modals & toasts
│   └── main.js                 # App entry point and event wiring
├── data/
│   ├── products.json           # Fallback catalog (40 realistic Indian kirana items)
│   └── products-template.csv   # Google Sheet column template
├── photos/                     # Local WebP photos (< 200 KB) & PWA icons
├── manifest.webmanifest        # Installable PWA manifest
├── robots.txt
├── sitemap.xml
├── _headers                    # Security & cache headers (Cloudflare Pages / Netlify)
├── README.md
└── OWNER-GUIDE.md              # Non-technical shopkeeper guide
```

---

## Cloning for a New Client

1. **Edit `js/config.js` only:**
   - Update `shopName`, `shopName_te`, `tagline`, `area`, `city`, `phone`, `whatsappNumber` (digits only with country code, e.g. `"919989506850"`), `address`, `openingHours`, `mapsEmbedUrl`.
   - Set `minOrder`, `deliveryCharge`, `freeDeliveryAbove`, `paymentModes`, and `upiId`.
   - Set `sinceYear`, `showStats`/`stats[]`, and `showTestimonials`/`testimonials[]` **only** if you have verified figures/reviews.
   - Set `demoMode: false` before launching live.
2. **Swap photos in `photos/`:**
   - Replace `hero-store.webp`, `delivery-service.webp`, and `cat-*.webp` with real store photos (WebP format, under 200 KB each).
   - Optional: add `photos/upi-qr.webp` and set `upiQrImage: "photos/upi-qr.webp"`.
   - If a product has no photo, leave its `image` column blank—the site renders a clean initial-letter placeholder automatically.

---

## Connecting a Google Sheet for Live Prices

1. Create a Google Sheet with these exact 12 header columns in Row 1 (see `data/products-template.csv`):
   `id, name_en, name_te, category, unit, price, mrp, in_stock, image, is_deal, deal_valid_till, is_bestseller`
2. In Google Sheets, go to **File → Share → Publish to web**.
3. Choose the product tab and select **Comma-separated values (.csv)**, then click **Publish**.
4. Copy the generated `https://docs.google.com/.../pub?output=csv` URL.
5. Paste it into `sheetCsvUrl` in `js/config.js`.

Every page load fetches the CSV with a cache-busting parameter, stores a backup in `localStorage`, and automatically falls back to the cached copy or `data/products.json` if the network or sheet fails.

---

## Deploying to Cloudflare Pages

1. Push this folder to a GitHub or GitLab repository (or use Direct Upload in Cloudflare Dashboard).
2. Log in to **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
3. Select **Connect to Git** (choose your repo) OR **Upload assets** (drag and drop this folder).
4. Configure build settings:
   - **Framework preset:** `None`
   - **Build command:** *(leave blank)*
   - **Build output directory:** `/` *(or `.`)*
5. Click **Save and Deploy**. Cloudflare automatically applies `_headers` for security and photo caching.
6. After deploying, update `siteUrl` in `js/config.js` and the `<loc>` in `sitemap.xml` with your live `*.pages.dev` or custom domain.
