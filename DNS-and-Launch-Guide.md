# The Loom Stay — Cloudflare, DNS & Google Launch Guide

Site address: **https://www.theloomstay.com** (already set in the project — canonical link, sitemap, `robots.txt`, social preview and structured data all use it).

---

## 1. Put the code on GitHub
Push the project so that `package.json`, `src/`, `public/`, `index.html` and `404.html` are at the **top level** of the repository (not inside another folder).

## 2. Create the site on Cloudflare Pages
1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** → pick your repository.
2. Build settings:

| Setting | Value |
|---|---|
| Framework preset | Vite (or None) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | leave empty (only set it if the project is inside a sub-folder) |
| Environment variable (optional) | `NODE_VERSION` = `20` (the project also has a `.node-version` file) |

3. **Save and Deploy.** You get a test address like `your-project.pages.dev` — check the site works there first.

What's already built in for Cloudflare Pages:
- `public/_headers` → security headers + long caching for images/CSS/JS
- `404.html` → Cloudflare serves it automatically for any unknown address (a top-level `404.html` also turns off Pages' single-page fallback)
- Clean URLs are automatic

## 3. Connect www.theloomstay.com

**Recommended: use Cloudflare for the domain's DNS (free).** If the domain was bought elsewhere (GoDaddy, Namecheap, etc.): Cloudflare → **Add a domain** → `theloomstay.com` → Free plan → copy the two Cloudflare nameservers → paste them at your registrar under *Nameservers*. Wait until Cloudflare says **Active**.

Then:
1. Pages project → **Custom domains → Set up a domain** → enter `www.theloomstay.com` → Continue. Cloudflare adds the DNS record for you.
   (Always add the domain here first — a CNAME pointing to Pages without this step gives a 522 error.)
2. The record that results:

| Type | Name | Target | Proxy |
|---|---|---|---|
| CNAME | `www` | `<your-project>.pages.dev` | Proxied (orange cloud) |

   If you keep DNS at another provider instead, add that same CNAME there — it works for `www`, but the bare `theloomstay.com` can't point to Pages unless the domain's nameservers are on Cloudflare.

3. **Send the bare domain to www** (so Google sees one address):
   - DNS → add `A` record, name `@`, IPv4 `192.0.2.1`, **Proxied** (a placeholder; Cloudflare answers before it's used)
   - **Rules → Redirect Rules → Create rule**: *If* Hostname equals `theloomstay.com` → *Then* Dynamic redirect to `concat("https://www.theloomstay.com", http.request.uri.path)`, status **301**, preserve query string.
4. SSL/TLS is automatic. Check **SSL/TLS → Overview** is set to *Full* or *Full (strict)*.
5. Optional but tidy: redirect `your-project.pages.dev` → `https://www.theloomstay.com` (Bulk Redirects), so the test address isn't indexed separately. The canonical link already tells Google which one is the real one.

Email: you use Gmail, so **no MX records are needed**. If you later make `hello@theloomstay.com`, add the email provider's MX/SPF/DKIM records in the same DNS page.

---

## 4. Google Search Console
1. https://search.google.com/search-console → **Add property → Domain** → `theloomstay.com`.
2. Google shows a TXT record → in Cloudflare **DNS → Add record → TXT**, name `@`, paste the value → back in Search Console click **Verify** (one Domain property covers www and non-www).
3. **Sitemaps** → submit `https://www.theloomstay.com/sitemap.xml`.
4. **URL Inspection** → `https://www.theloomstay.com/` → **Request indexing**.
5. After a few days: *Pages* should say *Indexed*; also watch *Core Web Vitals*.

## 5. What the site already does for Google
- Unique title + description, canonical link, `robots.txt`, `sitemap.xml`
- Structured data (schema.org *LodgingBusiness*): name, address (Sector 112, Noida), phone, email, check-in 1 PM / check-out 11 AM, 6 rooms
- Social / WhatsApp link preview image (`og-image.jpg`, 1200 × 630), favicons, web manifest
- Mobile-first layout, compressed WebP photos, lazy images, hero preloaded, caching + security headers
- Real **404 page** showing the error code and the missing address, with links home / WhatsApp. Preview other codes at `/404.html?code=500` (also 403, 503 …). A crash inside the page shows a friendly 500 screen instead of a blank one.

## 6. Get found locally — Google Business Profile (biggest win)
1. https://business.google.com → add **The Loom Stay**, category *Homestay* (or *Bed & breakfast*), address SK-A-30E, Sector 112, Noida 201305, phone +91 93150 90915, website `https://www.theloomstay.com`.
2. Verify, then add photos, check-in/out times and WhatsApp number.
3. Ask real guests for reviews (never fake ones).
4. Use the same name/address/phone on Instagram and any listing sites, linking back to the website.

## 7. Before you flip it live
- [ ] `www.theloomstay.com` opens with HTTPS, bare domain redirects to www
- [ ] In `src/config/stayloom.ts` set `notice.enabled: false` (removes the "Under construction" banner)
- [ ] Add Instagram link (`social.instagram`)
- [ ] Real room names/descriptions/prices, remaining photos (rooms 3–6, flat), final logo
- [ ] Search Console verified + sitemap submitted, Google Business Profile started
- [ ] Phone test: booking → WhatsApp message opens with the right details
