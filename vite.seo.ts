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
          .replaceAll('%JSON_LD%', jsonLd(siteUrl));
      },
    },
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);

      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /404.html\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteUrl}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`,
      });
    },
  };
}
