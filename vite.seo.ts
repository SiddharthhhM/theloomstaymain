import type { Plugin } from 'vite';
import { stayloom } from './src/config/stayloom';

/** Resolves the public web address used for canonical links, the sitemap and social previews. */
export function resolveSiteUrl() {
  const raw = process.env.SITE_URL?.trim() || stayloom.seo.siteUrl || 'http://localhost:4173';

  return raw.replace(/\/+$/, '');
}

function jsonLd(siteUrl: string) {
  const { brand, contact, policies, capacity, seo } = stayloom;

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    '@id': `${siteUrl}/#lodging`,
    name: brand.name,
    description: seo.description,
    url: `${siteUrl}/`,
    image: [`${siteUrl}/og-image.jpg`],
    numberOfRooms: capacity.totalRooms,
    address: {
      '@type': 'PostalAddress',
      streetAddress: seo.streetAddress,
      addressLocality: seo.locality,
      addressRegion: seo.region,
      postalCode: seo.postalCode,
      addressCountry: seo.country,
    },
  };

  if (stayloom.founder.enabled) data.founder = { '@type': 'Person', name: stayloom.founder.name, jobTitle: stayloom.founder.role };
  if (contact.phone) data.telephone = contact.phone.replace(/\s+/g, '');
  if (contact.email) data.email = contact.email;
  if (contact.mapUrl) data.hasMap = contact.mapUrl;
  if (stayloom.social.instagram) data.sameAs = [stayloom.social.instagram];
  if (policies.checkIn) data.checkinTime = toTwentyFourHour(policies.checkIn);
  if (policies.checkOut) data.checkoutTime = toTwentyFourHour(policies.checkOut);

  return JSON.stringify(data);
}

function toTwentyFourHour(value: string) {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(value.trim());
  if (!match) return value;

  let hours = Number(match[1]) % 12;
  if (match[3].toUpperCase() === 'PM') hours += 12;

  return `${String(hours).padStart(2, '0')}:${match[2]}`;
}

function plainSummary() {
  const { contact, policies, capacity, seo } = stayloom;
  return {
    address: contact.address ?? `${seo.streetAddress}, ${seo.locality}, ${seo.region} ${seo.postalCode}`,
    stay: `${capacity.totalRooms} rooms (up to ${capacity.maxGuestsPerRoom} guests each) and a flat for ${capacity.flatFromGuests}–${capacity.maxGuestsFlat} guests`,
    times: [policies.checkIn && `Check-in ${policies.checkIn}`, policies.checkOut && `Check-out ${policies.checkOut}`].filter(Boolean).join(' · '),
    phone: contact.phone,
    email: contact.email,
    online: `Online requests are for up to ${capacity.maxGuestsPerBooking} guests; for a larger group, message us.`,
  };
}

function llmsTxt(siteUrl: string) {
  const f = plainSummary();
  const lines = [
    `# ${stayloom.brand.name}`,
    '',
    `> ${stayloom.seo.description}`,
    '',
    '## Key facts',
    `- Location: ${f.address}`,
    `- Accommodation: ${f.stay}`,
    f.times && `- Times: ${f.times}`,
    f.phone && `- WhatsApp / phone: ${f.phone}`,
    f.email && `- Email: ${f.email}`,
    `- ${f.online}`,
    '- Booking: guests choose dates, guests, a room or the flat, then send a stay request on WhatsApp. A request is not a confirmed booking — the homestay confirms it personally.',
    '- Rates: on request (not published online).',
    '',
    '## Pages',
    `- [Home](${siteUrl}/): the homestay, rooms, gallery, FAQ and the stay-request form`,
    `- [Rooms](${siteUrl}/#stay): the six rooms and the flat`,
    `- [Gallery](${siteUrl}/#gallery): photographs of the homestay`,
    `- [FAQ](${siteUrl}/#faq): check-in, check-out and booking questions`,
    `- [Contact](${siteUrl}/#contact): address, phone, email and map`,
    '',
    '## Optional',
    `- [Sitemap](${siteUrl}/sitemap.xml)`,
    '',
  ];
  return lines.join("\n");
}

function noscriptContent() {
  const f = plainSummary();
  const items = [f.stay, f.times, f.online].filter(Boolean).map((t) => `<li>${t}</li>`).join('');
  const contact = [f.phone && `WhatsApp / phone: ${f.phone}`, f.email && `Email: ${f.email}`].filter(Boolean).join(' · ');
  return `<noscript><div style="max-width:40rem;margin:0 auto;padding:2rem 1.25rem;font:1.05rem/1.6 Georgia,serif;color:#39382F;background:#F5F0E5"><h1>${stayloom.brand.name} — a boutique homestay in Noida</h1><p>${stayloom.seo.description}</p><ul>${items}</ul><p>${f.address}</p><p>${contact}</p><p>Please turn on JavaScript to see the rooms and send a stay request, or simply message us on WhatsApp.</p></div></noscript>`;
}

/** Preloads the above-the-fold fonts so text doesn't wait on the stylesheet → font chain. */
export function fontPreloadPlugin(): Plugin {
  return {
    name: 'loom-stay-font-preload',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const names = Object.keys(ctx.bundle ?? {}).filter((name) =>
          /(fraunces-latin-soft-(normal|italic)|manrope-latin-wght-normal)-.+\.woff2$/.test(name),
        );
        return names.map((name) => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${name}`, crossorigin: '' },
          injectTo: 'head' as const,
        }));
      },
    },
  };
}

/** Fills in canonical/social tags, structured data, robots.txt and sitemap.xml at build time. */
export function seoPlugin(): Plugin {
  const siteUrl = resolveSiteUrl();

  return {
    name: 'loom-stay-seo',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const verification = stayloom.seo.googleSiteVerification
          ? `<meta name="google-site-verification" content="${stayloom.seo.googleSiteVerification}" />`
          : '';

        return html
          .replaceAll('%SITE_URL%', siteUrl)
          .replaceAll('%SEO_TITLE%', stayloom.seo.title)
          .replaceAll('%SEO_DESCRIPTION%', stayloom.seo.description)
          .replaceAll('%GSC_VERIFICATION%', verification)
          .replaceAll('%JSON_LD%', jsonLd(siteUrl))
          .replaceAll('%NOSCRIPT_CONTENT%', noscriptContent());
      },
    },
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);

      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /404.html\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      });
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llmsTxt(siteUrl) });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteUrl}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`,
      });
    },
  };
}
