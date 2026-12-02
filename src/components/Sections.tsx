import { useEffect, useRef, useState } from 'react';
import { bookingStore } from '../booking/bookingStore';
import { BookingWidget } from '../booking/BookingWidget';
import { capacitySummary } from '../booking/occupancy';
import { createWhatsAppLink } from '../booking/whatsapp';
import { roomName, stayloom, type Room } from '../config/stayloom';
import { Logo, LogoMark } from './Brand';
import { navLinks } from './Header';
import { Photo } from './Photo';

const rules = stayloom.capacity;
const pending = 'Details to come';

function Leaves({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={`leaves ${className}`} viewBox="0 0 320 420">
      <g>
        <path d="M168 420C160 300 140 190 90 60" />
        <path d="M160 352c-52-6-88-34-104-74 48 2 86 28 104 74Z" />
        <path d="M156 292c42-18 64-52 66-96-40 14-62 48-66 96Z" />
        <path d="M146 232c-50-8-80-34-94-72 44 2 78 26 94 72Z" />
        <path d="M136 176c34-18 52-48 52-84-34 14-52 44-52 84Z" />
        <path d="M122 128c-36-10-56-32-62-62 34 4 54 26 62 62Z" />
        <path d="M108 90c22-14 32-34 30-58-22 10-32 30-30 58Z" />
      </g>
    </svg>
  );
}

export function Hero() {
  return (
    <section className="hero-band" id="home">
      {stayloom.photos.heroBackground && <div aria-hidden="true" className="hero-bg" style={{ backgroundImage: `url(${stayloom.photos.heroBackground})` }} />}
      <div className="hero">
      <div className="hero-media reveal">
        <Photo alt="A warm terracotta bedroom at The Loom Stay with a rattan bed and woven pendant lamp" className="hero-photo" eager label="Your hero photograph" src={stayloom.photos.hero} tone="sand" />
        <span aria-hidden="true" className="hero-sun" />
        <Leaves className="hero-leaves" />
      </div>
      <div className="hero-copy reveal">
        <p className="overline">A boutique homestay · six rooms</p>
        <h1>
          A little place
          <br />
          to <em>feel at home.</em>
        </h1>
        <p className="hero-lede">
          Slow mornings, cozy corners and rooms with their own kind of quiet. Come for a weekend with your person — or your people — and let the days unravel at their own pace.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#stay">
            Explore the stay
          </a>
          <button className="btn btn-ghost" type="button" onClick={() => bookingStore.open()}>
            Check availability
          </button>
        </div>
      </div>
      <div className="hero-widget reveal">
        <BookingWidget />
      </div>
      </div>
    </section>
  );
}

export function Offers() {
  const { offers, contact, brand } = stayloom;

  if (!offers.enabled || offers.items.length === 0) return null;

  return (
    <section aria-labelledby="offers-title" className="offers" id="offers">
      <div className="section-head reveal">
        <p className="overline">{offers.overline}</p>
        <h2 id="offers-title">{offers.title}</h2>
      </div>
      <ul className="offers-grid">
        {offers.items.map((offer) => (
          <li className="offer-card reveal" key={offer.title}>
            <span className="offer-tag">{offer.tag}</span>
            <h3>{offer.title}</h3>
            <p>{offer.text}</p>
            <a
              className="offer-link"
              href={createWhatsAppLink(`Hi ${brand.name}, I'd like to know more about your offer: ${offer.title}.`, contact.whatsapp)}
              rel="noreferrer"
              target="_blank"
            >
              Ask about this offer <span aria-hidden="true">→</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Intro() {
  return (
    <section aria-labelledby="intro-title" className="intro texture-plaster">
      <Leaves className="intro-leaves" />
      <div className="intro-inner reveal">
        <LogoMark className="intro-mark" light />
        <h2 id="intro-title">
          Sleep soft. Live cozy. Stay Loom.
          <br />
          <em>Somewhere softly in between.</em>
        </h2>
        <p>
          The Loom Stay is a small homestay of six rooms, made for couples, friends and corporate travellers who’d rather linger than rush. Warm light, earthy textures and places to sink into.
        </p>
      </div>
    </section>
  );
}

function RoomPhotos({ room, name, tone }: { room: Room; name: string; tone: 'sand' | 'clay' | 'sage' }) {
  const photos = [room.image, ...(room.gallery ?? [])].filter((src): src is string => Boolean(src));
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  if (photos.length < 2) {
    return <Photo alt={name} className="room-photo" label={name} src={photos[0] ?? null} tone={tone} />;
  }

  const go = (to: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: el.clientWidth * to, behavior: 'smooth' });
  };

  return (
    <>
      <div
        aria-label={`${name} photographs`}
        className="room-carousel"
        ref={track}
        onScroll={(event) => {
          const el = event.currentTarget;
          setActive(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
        }}
      >
        {photos.map((src, i) => (
          <Photo alt={`${name} — photo ${i + 1} of ${photos.length}`} className="room-photo" key={src} src={src} />
        ))}
      </div>
      <div className="room-dots" role="group" aria-label="Choose photograph">
        {photos.map((src, i) => (
          <button aria-current={i === active} aria-label={`Photo ${i + 1} of ${photos.length}`} className={i === active ? 'is-active' : undefined} key={src} type="button" onClick={() => go(i)} />
        ))}
      </div>
    </>
  );
}

export function TheStay() {
  return (
    <section aria-labelledby="stay-title" className="stay" id="stay">
      <div className="section-head reveal">
        <p className="overline">The stay</p>
        <h2 id="stay-title">
          Six rooms, <em>one gentle pace.</em>
        </h2>
        <ul className="rule-chips" aria-label="Who can stay">
          <li>
            <strong>{rules.totalRooms}</strong> rooms in one home
          </li>
          <li>
            <strong>{rules.maxGuestsPerRoom}</strong> guests per room, max
          </li>
          <li>
            <strong>
              {rules.flatFromGuests}–{rules.maxGuestsFlat}
            </strong>{' '}
            guests? Book the flat
          </li>
        </ul>
      </div>

      <ul className="room-grid" aria-label="Rooms">
        {stayloom.rooms.map((room, index) => {
          const name = roomName(room, index);

          return (
            <li className={`room-card reveal shape-${index % 3}`} key={room.id} style={{ transitionDelay: `${(index % 3) * 80}ms` }}>
              <div className="room-photo-wrap">
                <RoomPhotos name={name} room={room} tone={(['sand', 'clay', 'sage'] as const)[index % 3]} />
                <span className="room-number">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <div className="room-body">
                <h3>{name}</h3>
                {(room.description || !room.image) && (
                  <p className={room.description ? 'room-text' : 'room-text is-pending'}>{room.description ?? pending}</p>
                )}
                <ul className="room-meta">
                  <li>Up to {rules.maxGuestsPerRoom} guests</li>
                  <li>{room.price ?? 'Rate on request'}</li>
                </ul>
                {room.amenities.length > 0 && (
                  <ul className="tags">
                    {room.amenities.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                <button
                  className={`room-book tone-${(['sand', 'clay', 'sage'] as const)[index % 3]}-btn`}
                  type="button"
                  onClick={() => bookingStore.open({ selection: room.id, stay: bookingStore.get().stay.guests > rules.maxGuestsPerRoom ? { guests: 2 } : undefined })}
                >
                  <span>Book this room</span>
                  <span aria-hidden="true" className="room-book-arrow">
                    <svg viewBox="0 0 24 24">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="swipe-hint" aria-hidden="true">
        Swipe to see all six rooms →
      </p>

      <article aria-labelledby="flat-title" className="flat-feature reveal">
        <Photo alt={stayloom.flat.name} className="flat-photo" label={stayloom.flat.name} src={stayloom.flat.image} tone="olive" />
        <div className="flat-copy">
          <p className="overline">
            Travelling as {rules.flatFromGuests} or {rules.maxGuestsFlat}?
          </p>
          <h3 id="flat-title">{stayloom.flat.name}</h3>
          <p>
            {stayloom.flat.description ??
              `Rooms here are made for two, so groups of ${rules.flatFromGuests}–${rules.maxGuestsFlat} stay together in the flat rather than squeezing into a room. Flat details are on their way.`}
          </p>
          <ul className="room-meta">
            <li>Up to {rules.maxGuestsFlat} guests</li>
            <li>{stayloom.flat.price ?? 'Rate on request'}</li>
          </ul>
          <button className="btn btn-primary" type="button" onClick={() => bookingStore.open({ stay: { guests: Math.max(rules.flatFromGuests, Math.min(bookingStore.get().stay.guests, rules.maxGuestsFlat)) } })}>
            Book the flat
          </button>
        </div>
      </article>
    </section>
  );
}

export function Gallery() {
  return (
    <section aria-labelledby="gallery-title" className="gallery" id="gallery">
      <div className="section-head reveal">
        <p className="overline">Gallery</p>
        <h2 id="gallery-title">
          Corners, light <em>&amp; little details.</em>
        </h2>
      </div>
      <ul className={stayloom.gallery.length === 5 ? "mosaic mosaic-five" : "mosaic"}>
        {stayloom.gallery.map((item, index) => (
          <li className={`mosaic-item is-${item.shape} reveal`} key={`${item.label}-${index}`}>
            <Photo alt={item.label} label={item.label} src={item.image} style={item.focus ? { objectPosition: item.focus } : undefined} tone={(['sand', 'clay', 'sage', 'olive'] as const)[index % 4]} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function About() {
  return (
    <section aria-labelledby="about-title" className="about" id="about">
      <div className="about-copy reveal">
        <p className="overline">About The Loom Stay</p>
        <h2 id="about-title">
          Made for the trips where the plan is <em>“let’s see how we feel.”</em>
        </h2>
        <p>
          We think the best getaways are the unhurried ones — a late breakfast somewhere nearby, a long conversation, an afternoon nap that nobody apologises for. The Loom Stay was put together for exactly that.
        </p>
        <p>Every room is its own little world, woven from warm colours, natural textures and things that feel good to come back to. Bring your person, bring your friends, and make it yours for a few days.</p>
        <button className="btn btn-gold" type="button" onClick={() => bookingStore.open()}>
          Plan your stay
        </button>
      </div>
      <div className="about-media reveal">
        <span aria-hidden="true" className="about-block" />
        <Photo alt="A quiet moment at The Loom Stay" className="about-photo" label="About photograph" src={stayloom.photos.about} tone="clay" />
      </div>
    </section>
  );
}

export function Founder() {
  const { founder, contact, brand } = stayloom;

  if (!founder.enabled) return null;

  const initials = founder.name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const firstName = founder.name.split(/\s+/)[0];

  return (
    <section aria-labelledby="founder-title" className="founder" id="founder">
      <div className="founder-inner">
        <div className="founder-media reveal">
          <span aria-hidden="true" className="founder-block" />
          {founder.photo ? (
            <Photo alt={`${founder.name}, founder of ${brand.name}`} className="founder-photo" src={founder.photo} tone="sand" />
          ) : (
            <div aria-hidden="true" className="founder-photo founder-monogram">
              <span>{initials}</span>
            </div>
          )}
        </div>
        <div className="founder-copy reveal">
          <p className="overline">{founder.overline}</p>
          <h2 id="founder-title">{founder.name}</h2>
          <p className="founder-role">{founder.role}</p>
          <span aria-hidden="true" className="founder-rule" />
          <blockquote className="founder-question">“{founder.question}”</blockquote>
          {founder.paragraphs.map((paragraph) => {
            const at = paragraph.indexOf(founder.highlight);
            if (!founder.highlight || at === -1) return <p key={paragraph}>{paragraph}</p>;
            return (
              <p key={paragraph}>
                {paragraph.slice(0, at)}
                <mark className="founder-highlight">{founder.highlight}</mark>
                {paragraph.slice(at + founder.highlight.length)}
              </p>
            );
          })}
          <a
            className="btn btn-primary"
            href={createWhatsAppLink(`Hi ${firstName}, I'd like to know more about ${brand.name}.`, contact.whatsapp)}
            rel="noreferrer"
            target="_blank"
          >
            {founder.cta}
          </a>
        </div>
      </div>
    </section>
  );
}

export function Moments() {
  if (stayloom.moments.length === 0) return null;

  return (
    <section aria-labelledby="moments-title" className="moments">
      <div className="section-head reveal">
        <p className="overline">Guest moments</p>
        <h2 id="moments-title">From our corner of the internet</h2>
      </div>
      <ul className="moments-strip">
        {stayloom.moments.map((moment) => (
          <li key={moment.image}>
            <img alt={moment.caption ?? 'A moment at The Loom Stay'} loading="lazy" src={moment.image} />
          </li>
        ))}
      </ul>
      {stayloom.social.instagram && (
        <a className="btn btn-line" href={stayloom.social.instagram} rel="noreferrer" target="_blank">
          Follow along on Instagram
        </a>
      )}
    </section>
  );
}

const policy = (value: string | null, fallback: string) => value ?? fallback;

const faqs = [
  {
    q: 'What time is check-in and check-out?',
    a:
      stayloom.policies.checkIn && stayloom.policies.checkOut
        ? `Check-in is from ${stayloom.policies.checkIn} and check-out is by ${stayloom.policies.checkOut}.`
        : 'We’ll share exact check-in and check-out times when we reply to your request — they’ll be listed here soon.',
  },
  {
    q: 'How many guests can stay in a room?',
    a: `Each room hosts up to ${rules.maxGuestsPerRoom} guests. We don’t add extra people to a room, so everyone gets to sleep comfortably.`,
  },
  {
    q: `We’re a group of ${rules.flatFromGuests} or ${rules.maxGuestsFlat}. Can we stay?`,
    a: `Yes — groups of ${rules.flatFromGuests}–${rules.maxGuestsFlat} book ${stayloom.flat.name}, which is set up for up to ${rules.maxGuestsFlat} guests. Pick ${rules.flatFromGuests} or ${rules.maxGuestsFlat} guests when you check availability and we’ll show you the flat.`,
  },
  {
    q: `Can more than ${rules.maxGuestsPerBooking} of us book together?`,
    a: `Online requests are for up to ${rules.maxGuestsPerBooking} guests. If you’re a bigger group, message us on WhatsApp and we’ll talk it through.`,
  },
  {
    q: 'How do I book a room?',
    a: 'Choose your dates and number of guests, pick a room (or the flat for 3–4), add your details and send the request on WhatsApp. It takes about a minute.',
  },
  {
    q: 'Is my stay confirmed when I send the WhatsApp message?',
    a: 'Not yet — the message is a booking request. Your stay is confirmed once we reply on WhatsApp and confirm your dates.',
  },
  {
    q: 'What is your cancellation and payment policy?',
    a: [stayloom.policies.cancellation, stayloom.policies.payment].filter(Boolean).join(' ') || policy(null, 'We’ll share our cancellation and payment terms with you before your stay is confirmed. They’ll be published here soon.'),
  },
];

export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="faq" id="faq">
      <div className="faq-head reveal">
        <p className="overline">Good to know</p>
        <h2 id="faq-title">
          Questions, <em>answered.</em>
        </h2>
        <p>{capacitySummary(rules)}</p>
      </div>
      <div className="faq-list reveal">
        {faqs.map((item) => (
          <details key={item.q}>
            <summary>
              {item.q}
              <span aria-hidden="true" className="faq-icon" />
            </summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Footer() {
  const { contact, social } = stayloom;
  const enquiry = createWhatsAppLink(`Hi ${stayloom.brand.name}, I'd like to know more about a stay.`, contact.whatsapp);

  return (
    <footer className="site-footer texture-plaster" id="contact">
      <Leaves className="footer-leaves" />
      <div className="footer-top">
        <div className="footer-brand">
          <Logo light />
          <p>{stayloom.brand.tagline}</p>
          <a className="btn btn-sand" href={enquiry} rel="noreferrer" target="_blank">
            Chat with us on WhatsApp
          </a>
        </div>
        <nav aria-label="Footer" className="footer-nav">
          <p className="overline">Explore</p>
          <ul>
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="footer-contact">
          <p className="overline">Say hello</p>
          <ul>
            <li>{contact.phone ? <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}>{contact.phone}</a> : <span className="is-pending">Phone — coming soon</span>}</li>
            <li>{contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : <span className="is-pending">Email — coming soon</span>}</li>
            <li>
              {contact.address ? (
                contact.mapUrl ? (
                  <a href={contact.mapUrl} rel="noreferrer" target="_blank">
                    {contact.address}
                  </a>
                ) : (
                  contact.address
                )
              ) : (
                <span className="is-pending">Address — coming soon</span>
              )}
            </li>
            {social.instagram && (
              <li>
                <a href={social.instagram} rel="noreferrer" target="_blank">
                  Instagram
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} {stayloom.brand.name}. A {stayloom.brand.propertyType.toLowerCase()} for slow days.
        </p>
      </div>
    </footer>
  );
}

/** Phones: a slim "Check availability" bar that appears once the hero has scrolled away. */
export function MobileBookBar() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsVisible(window.scrollY > window.innerHeight * 0.9);

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div aria-hidden={!isVisible} className={isVisible ? 'mobile-bar is-visible' : 'mobile-bar'}>
      <span>
        <strong>The Loom Stay</strong>
        <small>Rooms for 2 · Flat for 3–4</small>
      </span>
      <button className="btn btn-primary btn-small" tabIndex={isVisible ? 0 : -1} type="button" onClick={() => bookingStore.open()}>
        Check availability
      </button>
    </div>
  );
}

/** "Site under construction" strip with the direct WhatsApp / call number. Toggle in config.notice. */
export function SiteNotice() {
  const { notice, contact } = stayloom;

  if (!notice.enabled) return null;

  const whatsapp = createWhatsAppLink(`Hi ${stayloom.brand.name}, I'd like to enquire about a stay.`, contact.whatsapp);
  const tel = contact.phone ? `tel:${contact.phone.replace(/[^\d+]/g, '')}` : null;

  return (
    <div className="site-notice" role="status">
      <span className="site-notice-badge">
        <span aria-hidden="true" className="site-notice-dot" />
        Under construction
      </span>
      <p>
        {notice.text} <span className="site-notice-action">{notice.action}</span>{' '}
        <a className="site-notice-number" href={whatsapp} rel="noreferrer" target="_blank">
          {contact.phone ?? 'WhatsApp'}
        </a>
      </p>
      <div aria-hidden="false" className="site-notice-marquee">
        <span className="site-notice-track">
          {[0, 1].map((copy) => (
            <span aria-hidden={copy === 1} className="site-notice-item" key={copy}>
              {notice.action}{' '}
              <a href={whatsapp} rel="noreferrer" tabIndex={copy === 1 ? -1 : undefined} target="_blank">
                {contact.phone ?? 'WhatsApp'}
              </a>
            </span>
          ))}
        </span>
      </div>
      <span className="site-notice-links">
        <a href={whatsapp} rel="noreferrer" target="_blank">
          WhatsApp
        </a>
        {tel && <a href={tel}>Call</a>}
      </span>
    </div>
  );
}
