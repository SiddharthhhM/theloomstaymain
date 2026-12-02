/*
 * THE LOOM STAY — business configuration
 * ------------------------------------------------------------------
 * Every client-specific detail lives in this one file, separate from the
 * website components. Anything set to `null` is still PENDING from the
 * client: the site shows a soft "details to come" state instead of
 * inventing a value. Fill these in as the client confirms them.
 *
 * Nothing in this file (or anywhere in this project) comes from
 * The Social Haven — no phone numbers, emails, rooms, prices or photos.
 */

/** A value the client has not supplied yet. */
export type Pending<T> = T | null;

export type Room = {
  /** Stable id used by the booking flow and the WhatsApp message. Do not change once live. */
  id: string;
  /** Confirmed room name. PENDING until supplied — the site falls back to "Room 01" etc. */
  name: Pending<string>;
  /** One or two sentences about the room. PENDING until supplied. */
  description: Pending<string>;
  /** Path under /public, e.g. "/images/rooms/room-01.jpg". PENDING until photos arrive. */
  image: Pending<string>;
  /** Extra photos for the room (optional). */
  gallery?: string[];
  /** Nightly price as display text, e.g. "₹3,500 / night". PENDING until confirmed. */
  price: Pending<string>;
  /** Confirmed amenities only. Leave empty until supplied. */
  amenities: string[];
};

export type GalleryItem = {
  /** Path under /public. PENDING until photos arrive. */
  image: Pending<string>;
  /** What the photo shows — used for alt text and the placeholder label. */
  label: string;
  /** Optional CSS object-position to choose which part of the photo stays in frame, e.g. '50% 70%'. */
  focus?: string;
  /** Layout hint for the mosaic. */
  shape: 'arch' | 'tall' | 'wide' | 'round' | 'square';
};

/** Compressed photographs per room (first = cover). Rooms 3–6 are still PENDING. */
const roomPhotos: string[][] = [
  ['/images/rooms/room-01-1.webp', '/images/rooms/room-01-2.webp', '/images/rooms/room-01-3.webp'],
  ['/images/rooms/room-02-1.webp'],
];

export const stayloom = {
  brand: {
    name: 'The Loom Stay',
    propertyType: 'Homestay',
    tagline: 'A stay woven around good moments.',
    /** Path under /public to the final logo file. PENDING — a typeset placeholder wordmark is used until then. */
    logo: null as Pending<string>,
  },

  contact: {
    /**
     * WhatsApp number, digits only with country code (e.g. "91XXXXXXXXXX").
     * PENDING CLIENT DETAILS. Until it is set, the WhatsApp button opens WhatsApp's
     * own contact picker (wa.me/?text=…) so the flow can still be tested end to end.
     */
    whatsapp: '919315090915' as Pending<string>,
    email: 'loomstay01@gmail.com' as Pending<string>,
    phone: '+91 93150 90915' as Pending<string>,
    address: 'SK-A-30E, Sector 112, Noida, Uttar Pradesh 201305' as Pending<string>,
    /** Google Maps link for the property. */
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=SK-A-30E%2C%20Sector%20112%2C%20Noida%2C%20Uttar%20Pradesh%20201305' as Pending<string>,
  },

  /**
   * Search & sharing. `siteUrl` is the live web address used for the canonical link, sitemap and
   * social previews (the SITE_URL build variable, if set, overrides it).
   */
  seo: {
    siteUrl: 'https://www.theloomstay.com' as Pending<string>,
    /** Paste the code from Google Search Console's "HTML tag" verification (only the content value). Optional if you verify via DNS. */
    googleSiteVerification: null as Pending<string>,
    title: 'The Loom Stay — a boutique homestay in Noida',
    description:
      'The Loom Stay is a cozy six-room boutique homestay in Sector 112, Noida — rooms for two and a flat for three to four. Request your stay on WhatsApp.',
    locality: 'Noida',
    region: 'Uttar Pradesh',
    postalCode: '201305',
    streetAddress: 'SK-A-30E, Sector 112',
    country: 'IN',
  },

  social: {
    /** Full URL, e.g. "https://instagram.com/…". Hidden until supplied — never invent a handle. */
    instagram: null as Pending<string>,
  },

  /**
   * "Site under construction" notice shown above the header.
   * Set `enabled: false` once the website is finished.
   */
  /**
   * Founder note, shown under the About section. Set `photo` to a path under /public
   * (a portrait, roughly 4:5) once it is available — until then a monogram is shown.
   */
  founder: {
    enabled: true,
    name: 'Anurag Shukla',
    role: 'Founder and host',
    photo: '/images/founder.webp' as Pending<string>,
    overline: 'Meet the founder',
    question: 'Not just another pretty stay, but a thoughtfully hosted home designed by putting ourselves in a traveler’s shoes.',
    paragraphs: [
      'It all began with one question: what is the best way to make someone feel at home, when they are far from home? Our answer is simple: warm light, soft corners and a little care in the small things, so that from the moment you arrive you can put your bag down and let your shoulders drop.',
      'We want every guest to feel comfortable and as relaxed as they can be — like you have come home, not just checked in.',
    ],
    highlight: 'Our answer is simple',
    cta: 'Chat with Anurag on WhatsApp',
  },

  notice: {
    enabled: true,
    text: 'Our website is still being made.',
    action: 'For bookings & enquiries, WhatsApp or call',
  },

  /**
   * Special offers shown just under the hero. No prices or percentages are
   * invented here — edit the wording once the real offers are decided.
   * Set `enabled: false` to hide the whole section.
   */
  offers: {
    enabled: true,
    overline: 'Special offers',
    title: 'Little reasons to stay a little longer.',
    items: [
      { tag: 'Longer stays', title: 'Stay more, spend less', text: 'Planning more than a couple of nights? Ask us about our rates for longer stays.' },
      { tag: 'Weekdays', title: 'Quiet weekday escapes', text: 'Slower days, fewer crowds. Ask about weekday rates for your dates.' },
      { tag: 'Groups', title: 'The flat for your people', text: 'Three or four travelling together? The flat is made for you. Ask about group rates.' },
    ] as { tag: string; title: string; text: string }[],
  },

  /** Guest-capacity rules from the brief. The booking engine reads these; do not hard-code them elsewhere. */
  capacity: {
    totalRooms: 6,
    maxGuestsPerRoom: 2,
    maxGuestsFlat: 4,
    /** Groups from this size upward are directed to the flat. */
    flatFromGuests: 3,
    /** Largest group the site accepts. Anything above is blocked with a friendly message. */
    maxGuestsPerBooking: 4,
  },

  policies: {
    checkIn: '1:00 PM' as Pending<string>,
    checkOut: '11:00 AM' as Pending<string>,
    cancellation: null as Pending<string>,
    payment: null as Pending<string>,
  },

  /**
   * Meal / plan option carried over from the original booking flow.
   * OFF until the client confirms one exists — the site never assumes breakfast.
   * To enable, set `enabled: true` and list the choices, e.g. ['With breakfast', 'Without breakfast'].
   */
  mealPlan: {
    enabled: false,
    label: 'Meal plan',
    options: [] as string[],
  },

  /** The six rooms — the property's total inventory (not six categories). */
  rooms: Array.from({ length: 6 }, (_, index): Room => ({
    id: `room-${String(index + 1).padStart(2, '0')}`,
    name: null,
    description: null,
    image: roomPhotos[index]?.[0] ?? null,
    gallery: roomPhotos[index]?.slice(1),
    price: null,
    amenities: [],
  })),

  /** The flat, offered to groups of 3–4. */
  flat: {
    id: 'flat',
    name: 'The Flat' as string,
    description: null as Pending<string>,
    image: null as Pending<string>,
    price: null as Pending<string>,
    amenities: [] as string[],
  },

  gallery: [
    { image: '/images/rooms/room-02-1.webp', label: 'Room 02 — a deep blue feature wall above the bed', shape: 'arch', focus: '50% 55%' },
    { image: '/images/gallery/common-space.webp', label: 'The shared lounge', shape: 'wide', focus: '50% 72%' },
    { image: '/images/rooms/room-01-3.webp', label: 'Warm lantern light by the desk', shape: 'round', focus: '22% 58%' },
    { image: '/images/rooms/room-01-2.webp', label: 'Room 01 — a woven wall hanging by the bed', shape: 'tall', focus: '70% 50%' },
    { image: '/images/rooms/room-01-1.webp', label: 'Room 01 — patterned headboard and cushions', shape: 'square', focus: '50% 62%' },
  ] as GalleryItem[],

  /** Hero and About photographs. PENDING until supplied. */
  photos: {
    hero: '/images/hero-bedroom.webp' as Pending<string>,
    /** Pattern shown softly blurred behind the hero. */
    heroBackground: '/images/hero-texture.webp' as Pending<string>,
    about: '/images/rooms/room-01-2.webp' as Pending<string>,
  },

  /**
   * Guest moments / Instagram strip. The section stays hidden until the client supplies
   * approved images. Never add fabricated reviews, ratings or testimonials.
   */
  moments: [] as { image: string; caption?: string }[],
};

export type StayloomConfig = typeof stayloom;

/** Display name for a room: its confirmed name, or "Room 01"… while pending. */
export function roomName(room: Room, index?: number) {
  if (room.name) return room.name;

  const position = index ?? stayloom.rooms.findIndex((item) => item.id === room.id);

  return `Room ${String(position + 1).padStart(2, '0')}`;
}
