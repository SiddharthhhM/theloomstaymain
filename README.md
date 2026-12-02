# The Loom Stay — website

A new website for **The Loom Stay**, a six-room boutique homestay. It has its own look and copy, and it runs on the same booking journey as The Social Haven: dates, then guests, then choosing the stay, then guest details, then a WhatsApp enquiry.

This is a **separate project**. Nothing in The Social Haven folder was changed. The booking code was copied out of it and adapted here.

## Run it

```bash
npm install
npm run dev      # local site at http://localhost:5173
npm test         # booking-rule tests
npm run build    # production build in dist/ (static site, ready for Cloudflare Pages)
```

## Deploy on Cloudflare                                        Pages

Live address: **https://www.theloomstay.com** (set in `src/config/stayloom.ts` → `seo.siteUrl`).

- **Git route:** push this folder's contents to GitHub (files at the top level), then in Cloudflare: Workers & Pages → Create → Pages → Connect to Git. Build command `npm run build`, output directory `dist`.
- **Direct-upload route:** run `npm run build`, then upload the **contents of `dist/`** (zip with `index.html` at the root) in Workers & Pages → Create → Pages → Upload assets.
- Cloudflare-specific files: `public/_headers` (security + caching), `404.html` (served for unknown addresses), `.node-version` (Node 20).
- Full domain, DNS and Google steps: `DNS-and-Launch-Guide.md`.

## Where to change things

| I want to change… | Edit |
|---|---|
| WhatsApp number, email, phone, address, map link, Instagram | `src/config/stayloom.ts` → `contact`, `social` |
| Room names, descriptions, photos, prices, amenities | `src/config/stayloom.ts` → `rooms` (six entries) |
| Flat details, photo, price | `src/config/stayloom.ts` → `flat` |
| Check-in / check-out times, cancellation, payment | `src/config/stayloom.ts` → `policies` (the FAQ picks them up) |
| Guest limits (2 per room, 4 for the flat, 4 per booking) | `src/config/stayloom.ts` → `capacity` |
| Breakfast / meal plan option | `src/config/stayloom.ts` → `mealPlan` (off until confirmed) |
| Hero, About and gallery photos | `src/config/stayloom.ts` → `photos`, `gallery`. Put the files in `public/images/…` |
| Guest moments / Instagram strip | `src/config/stayloom.ts` → `moments` (the section stays hidden while this is empty) |
| Logo | Put the file in `public/brand/` and set `brand.logo` |
| Colours, fonts, layout | `src/styles/stayloom.css` (the tokens are at the top) |

A value that is still `null` is **pending from the client**. Where that happens, the site shows a soft "details to come" or "Rate on request" label and makes nothing up. Photos that haven't arrived show a labelled, on-brand placeholder ("Photograph to come"). The site never fills the gap with stock images.

> **WhatsApp / phone:** set to 9315090915 (`contact.whatsapp` = `919315090915`). Every booking request, enquiry button and call link goes there.
>
> **Under-construction strip:** shown above the header while `notice.enabled` is `true` in `src/config/stayloom.ts`. Set it to `false` when the site is finished.

## Booking engine (`src/booking/`)

| File | Origin |
|---|---|
| `dates.ts`, `stayDates.ts`, `DateField.tsx`, `useModalBehavior.ts` | Copied unchanged from The Social Haven |
| `bookingStore.ts` | Adapted from TSH `lib/bookingFlow.ts`. Same store pattern and same two screens. It holds one selection (a room or the flat) instead of a multi-room cart |
| `BookingDialog.tsx`, `BookingWidget.tsx` | Adapted from TSH `BookingFlow.tsx` and `BookingWidget.tsx`. Same journey and the same new-tab WhatsApp handoff with a "press Send" note |
| `whatsapp.ts` | TSH `createWhatsAppLink` pattern (encodeURIComponent + wa.me). The number comes from the config |
| `validation.ts` | TSH phone cleaning and name check, plus email |
| `occupancy.ts`, `blockers.ts` | The Loom Stay rules: 1–2 guests book a room, 3–4 book the flat, 5+ are blocked with a friendly message. A group is never split across rooms |

The changes from The Social Haven, as the brief asks: there is one property, there are no Luxury/Premium/Economy tabs, an email field is added, and the 18+ confirmation ("I confirm that I am 18 years of age or older.") sits with the guest details. The Send button stays disabled until every field is valid and the box is ticked. Breakfast is not offered unless the client enables it. The site never says a booking is confirmed. It is always a request.

There is no live availability check. The Loom Stay has no availability database yet, so the site does not claim that dates are free. The host confirms the dates on WhatsApp.

## Still needed from the client

Logo · six room photos and names · flat photos and details · room and flat prices · amenities · WhatsApp number · email and phone · address and map · check-in and check-out times · Instagram · approved reviews (none are shown until supplied) · cancellation and payment policies.

## Tested

- `npm test`: 19 tests covering the occupancy rules for 1–5+ guests, date validation, required fields, the 18+ box, and the WhatsApp message for a room and for the flat. One test checks that no Social Haven details appear.
- A browser run (Playwright) on desktop at 1440px and on a phone at 390px with touch: every booking path, the calendar, the menu, and no sideways scrolling.
