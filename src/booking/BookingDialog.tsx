/*
 * The booking pop-up — adapted from The Social Haven's src/components/BookingFlow.tsx.
 * Same journey: dates + guests + choose the stay → guest details → WhatsApp (new tab, with the
 * "press Send there" note). Same date picker, date validation, modal behaviour, phone cleaning and
 * message-building approach. Loom Stay changes: one room OR the flat (never split), 5+ blocked,
 * no category tabs, email added, 18+ confirmation sits with the guest details, meal plan only if configured.
 */
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { roomName, stayloom } from '../config/stayloom';
import { Photo } from '../components/Photo';
import { PhotoPreview } from './PhotoPreview';
import { AGE_CONFIRMATION_TEXT, detailsBlocker, stayBlocker } from './blockers';
import { bookingStore, useBookingStore, type FlowState } from './bookingStore';
import { DateField } from './DateField';
import { addDays, dateFromDisplay, dateToDisplay, startOfToday } from './dates';
import { accommodationFor, capacitySummary, guestOptions, tooManyGuestsMessage } from './occupancy';
import { useModalBehavior } from './useModalBehavior';
import { cleanPhone, validateGuest } from './validation';
import { buildEnquiryMessage, createWhatsAppLink, formatLongDate, nightsBetween } from './whatsapp';

const rules = stayloom.capacity;

function stayName(selection: string | null) {
  if (selection === stayloom.flat.id) return stayloom.flat.name;

  const index = stayloom.rooms.findIndex((room) => room.id === selection);

  return index >= 0 ? roomName(stayloom.rooms[index], index) : '';
}

export function GuestPicker({ value, onChange, id }: { value: number; onChange: (guests: number) => void; id?: string }) {
  const labelId = useId();

  return (
    <div className="field">
      <span className="field-label" id={id ?? labelId}>
        Guests
      </span>
      <div aria-labelledby={id ?? labelId} className="guest-picker" role="radiogroup">
        {guestOptions(rules).map((option) => (
          <button
            aria-checked={value === option.value}
            aria-label={option.long}
            className={value === option.value ? 'is-active' : undefined}
            key={option.value}
            role="radio"
            type="button"
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TooManyGuests() {
  const link = createWhatsAppLink(`Hi ${stayloom.brand.name}, I'm planning a stay for a group of more than ${rules.maxGuestsPerBooking}.`, stayloom.contact.whatsapp);

  return (
    <div className="notice notice-warm" role="alert">
      <p>{tooManyGuestsMessage(rules)}</p>
      <a href={link} rel="noreferrer" target="_blank">
        Message us about a larger group →
      </a>
    </div>
  );
}

function StayDates({ flow }: { flow: FlowState }) {
  const [openCalendar, setOpenCalendar] = useState<'arrival' | 'departure' | null>(null);
  const today = startOfToday();
  const arrivalDate = dateFromDisplay(flow.stay.arrival);
  const earliestCheckOut = addDays(arrivalDate && arrivalDate >= today ? arrivalDate : today, 1);

  return (
    <div className="flow-dates">
      <DateField
        isOpen={openCalendar === 'arrival'}
        label="Check-In"
        minDate={today}
        value={flow.stay.arrival}
        rangeStart={flow.stay.arrival}
        rangeEnd={flow.stay.departure}
        onOpen={() => setOpenCalendar('arrival')}
        onClose={() => setOpenCalendar(null)}
        onChange={(value, selectedDate) => {
          bookingStore.setStay({ arrival: value });

          if (selectedDate) {
            const checkOut = dateFromDisplay(flow.stay.departure);

            if (!checkOut || checkOut <= selectedDate) bookingStore.setStay({ departure: dateToDisplay(addDays(selectedDate, 1)) });
          }
        }}
        onSelectComplete={() => setOpenCalendar('departure')}
      />
      <DateField
        isOpen={openCalendar === 'departure'}
        label="Check-Out"
        minDate={earliestCheckOut}
        value={flow.stay.departure}
        rangeStart={flow.stay.arrival}
        rangeEnd={flow.stay.departure}
        onOpen={() => setOpenCalendar('departure')}
        onClose={() => setOpenCalendar(null)}
        onChange={(value) => bookingStore.setStay({ departure: value })}
      />
    </div>
  );
}

function RoomChoices({ flow }: { flow: FlowState }) {
  return (
    <fieldset className="flow-choices">
      <legend>Choose your room</legend>
      <ul>
        {stayloom.rooms.map((room, index) => {
          const name = roomName(room, index);
          const isSelected = flow.selection === room.id;

          return (
            <li key={room.id}>
              <label className={isSelected ? 'choice is-selected' : 'choice'}>
                <input checked={isSelected} name="stay-room" type="radio" value={room.id} onChange={() => bookingStore.select(room.id)} />
                <Photo alt={name} className="choice-photo" src={room.image} tone={index % 2 ? 'clay' : 'sand'} />
                <PhotoPreview name={name} photos={[room.image, ...(room.gallery ?? [])].filter((src): src is string => Boolean(src))} />
                <span className="choice-body">
                  <strong>{name}</strong>
                  <span>Up to {rules.maxGuestsPerRoom} guests</span>
                  <span className="choice-price">{room.price ?? 'Rate on request'}</span>
                </span>
                <span aria-hidden="true" className="choice-tick" />
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

function FlatChoice({ flow }: { flow: FlowState }) {
  const flat = stayloom.flat;

  return (
    <section aria-labelledby="flow-flat-title" className="flow-flat">
      <div className="flow-flat-media">
        <Photo alt={flat.name} className="flow-flat-photo" src={flat.image} tone="olive" />
        <PhotoPreview name={flat.name} photos={[flat.image].filter((src): src is string => Boolean(src))} />
      </div>
      <div>
        <p className="overline">For your group of {flow.stay.guests}</p>
        <h3 id="flow-flat-title">{flat.name}</h3>
        <p>
          {flat.description ??
            `Individual rooms host up to ${rules.maxGuestsPerRoom} guests, so groups of ${rules.flatFromGuests}–${rules.maxGuestsFlat} book the flat together. Full flat details are on their way.`}
        </p>
        <p className="choice-price">{flat.price ?? 'Rate on request'}</p>
        {flat.amenities.length > 0 && (
          <ul className="tags">
            {flat.amenities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        <p className="flow-flat-selected">✓ Selected for this request</p>
      </div>
    </section>
  );
}

function StayStep({ flow }: { flow: FlowState }) {
  const kind = accommodationFor(flow.stay.guests, rules);

  return (
    <>
      <StayDates flow={flow} />
      <GuestPicker value={flow.stay.guests} onChange={(guests) => bookingStore.setStay({ guests })} />
      <p className="capacity-note">
        <span aria-hidden="true" className="note-star">✦</span> {capacitySummary(rules)}
      </p>
      {(stayloom.policies.checkIn || stayloom.policies.checkOut) && (
        <p className="capacity-note">
          <span aria-hidden="true" className="note-star">✦</span>
          {[stayloom.policies.checkIn && `Check-in from ${stayloom.policies.checkIn}`, stayloom.policies.checkOut && `Check-out by ${stayloom.policies.checkOut}`].filter(Boolean).join(' · ')}
        </p>
      )}

      {kind === 'too-many' && <TooManyGuests />}
      {kind === 'room' && <RoomChoices flow={flow} />}
      {kind === 'flat' && <FlatChoice flow={flow} />}

      {stayloom.mealPlan.enabled && kind !== 'too-many' && (
        <fieldset className="flow-meal">
          <legend>{stayloom.mealPlan.label}</legend>
          {stayloom.mealPlan.options.map((option) => (
            <label key={option}>
              <input checked={flow.mealPlan === option} name="meal-plan" type="radio" value={option} onChange={() => bookingStore.setMealPlan(option)} />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>
      )}
    </>
  );
}

function Summary({ flow }: { flow: FlowState }) {
  const nights = nightsBetween(flow.stay.arrival, flow.stay.departure);
  const isFlat = flow.selection === stayloom.flat.id;

  return (
    <section aria-label="Your stay" className="flow-summary">
      <dl>
        <div className="is-wide">
          <dt>Your stay</dt>
          <dd>
            {stayName(flow.selection)} <small>{isFlat ? '· flat booking' : '· individual room'}</small>
          </dd>
        </div>
        <div>
          <dt>Check-in</dt>
          <dd>{formatLongDate(flow.stay.arrival)}</dd>
        </div>
        <div>
          <dt>Check-out</dt>
          <dd>{formatLongDate(flow.stay.departure)}</dd>
        </div>
        <div>
          <dt>Nights</dt>
          <dd>{nights}</dd>
        </div>
        <div>
          <dt>Guests</dt>
          <dd>{flow.stay.guests}</dd>
        </div>
        {flow.mealPlan && (
          <div>
            <dt>{stayloom.mealPlan.label}</dt>
            <dd>{flow.mealPlan}</dd>
          </div>
        )}
      </dl>
      <button className="link-button" type="button" onClick={() => bookingStore.setStep('stay')}>
        Change
      </button>
    </section>
  );
}

function DetailsStep({ flow }: { flow: FlowState }) {
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [whatsappLink, setWhatsappLink] = useState<string | null>(null);
  const errors = validateGuest(flow.guest);
  const blocker = detailsBlocker(flow);
  const show = (field: 'name' | 'phone' | 'email') => (touched[field] ? errors[field] : undefined);
  const touch = (field: string) => setTouched((current) => ({ ...current, [field]: true }));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched({ name: true, phone: true, email: true });

    if (blocker) return;

    const message = buildEnquiryMessage({
      brandName: stayloom.brand.name,
      stayName: stayName(flow.selection),
      kind: flow.selection === stayloom.flat.id ? 'flat' : 'room',
      arrival: flow.stay.arrival,
      departure: flow.stay.departure,
      guests: flow.stay.guests,
      mealPlan: flow.mealPlan,
      name: flow.guest.name,
      phone: flow.guest.phone,
      email: flow.guest.email,
      notes: flow.guest.notes,
      ageConfirmationText: AGE_CONFIRMATION_TEXT,
    });
    const link = createWhatsAppLink(message, stayloom.contact.whatsapp);

    setWhatsappLink(link);
    // Opens in a new tab so the visitor stays on this site (same as The Social Haven).
    window.open(link, '_blank', 'noopener,noreferrer');
  }

  return (
    <>
      <Summary flow={flow} />
      <form className="flow-form" id="flow-details-form" noValidate onSubmit={handleSubmit}>
        <label className={show('name') ? 'field has-error' : 'field'}>
          <span className="field-label">Full name</span>
          <input
            aria-invalid={Boolean(show('name'))}
            autoComplete="name"
            name="name"
            type="text"
            value={flow.guest.name}
            onBlur={() => touch('name')}
            onChange={(event) => bookingStore.setGuest({ name: event.target.value })}
          />
          {show('name') && <span className="field-error">{show('name')}</span>}
        </label>
        <label className={show('phone') ? 'field has-error' : 'field'}>
          <span className="field-label">Mobile number</span>
          <input
            aria-invalid={Boolean(show('phone'))}
            autoComplete="tel-national"
            inputMode="numeric"
            name="phone"
            placeholder="10-digit mobile number"
            type="tel"
            value={flow.guest.phone}
            onBlur={() => touch('phone')}
            onChange={(event) => bookingStore.setGuest({ phone: cleanPhone(event.target.value) })}
          />
          {show('phone') && <span className="field-error">{show('phone')}</span>}
        </label>
        <label className={show('email') ? 'field has-error' : 'field'}>
          <span className="field-label">Email address <small className="field-optional">(optional)</small></span>
          <input
            aria-invalid={Boolean(show('email'))}
            autoComplete="email"
            inputMode="email"
            name="email"
            type="email"
            value={flow.guest.email}
            onBlur={() => touch('email')}
            onChange={(event) => bookingStore.setGuest({ email: event.target.value })}
          />
          {show('email') && <span className="field-error">{show('email')}</span>}
        </label>
        <label className="field">
          <span className="field-label">
            Anything we should know? <small>(optional)</small>
          </span>
          <textarea name="notes" rows={2} value={flow.guest.notes} onChange={(event) => bookingStore.setGuest({ notes: event.target.value })} />
        </label>

        <label className="age-check">
          <input checked={flow.ageConfirmed} name="age" type="checkbox" onChange={(event) => bookingStore.setAgeConfirmed(event.target.checked)} />
          <span>{AGE_CONFIRMATION_TEXT}</span>
        </label>

        <p className="flow-fineprint">
          This sends a booking request to {stayloom.brand.name} on WhatsApp. It isn’t a confirmed reservation — we’ll reply to confirm your dates.
        </p>

        {whatsappLink && (
          <p className="notice notice-calm" role="status">
            WhatsApp has opened in a new tab with your request. Press <strong>Send</strong> there to share it — we haven’t received it until you do.{' '}
            <a href={whatsappLink} rel="noreferrer" target="_blank">
              Open WhatsApp again
            </a>
          </p>
        )}
      </form>
    </>
  );
}

function FlowDialog({ flow }: { flow: FlowState }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);

  useModalBehavior(dialogRef, bookingStore.close);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [flow.step]);

  const blocker = flow.step === 'stay' ? stayBlocker(flow) : detailsBlocker(flow);

  return createPortal(
    <div className="flow-backdrop" role="presentation" onPointerDown={(event) => event.target === event.currentTarget && bookingStore.close()}>
      <div aria-labelledby="flow-title" aria-modal="true" className="flow-dialog" ref={dialogRef} role="dialog" tabIndex={-1}>
        <header className="flow-head">
          <div>
            <p className="overline">{stayloom.brand.name}</p>
            <h2 id="flow-title">{flow.step === 'stay' ? 'Plan your stay' : 'Your details'}</h2>
          </div>
          <button aria-label="Close booking" className="flow-close" type="button" onClick={bookingStore.close}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <ol aria-label="Booking steps" className="flow-steps">
            <li aria-current={flow.step === 'stay' ? 'step' : undefined} className={flow.step === 'stay' ? 'is-current' : 'is-done'}>
              <span>1</span> Dates &amp; stay
            </li>
            <li aria-current={flow.step === 'details' ? 'step' : undefined} className={flow.step === 'details' ? 'is-current' : undefined}>
              <span>2</span> Details
            </li>
            <li>
              <span>3</span> WhatsApp
            </li>
          </ol>
        </header>
        <div className="flow-main" ref={mainRef}>
          {flow.step === 'stay' ? <StayStep flow={flow} /> : <DetailsStep flow={flow} />}
        </div>
        <footer className="flow-footer">
          <p aria-live="polite" className={blocker ? 'flow-footer-note' : 'flow-footer-note is-ready'}>
            {blocker ?? (flow.step === 'stay' ? `${stayName(flow.selection)} · ready to continue` : 'All set — send your request on WhatsApp.')}
          </p>
          <div className="flow-footer-actions">
            {flow.step === 'details' && (
              <button className="btn btn-ghost" type="button" onClick={() => bookingStore.setStep('stay')}>
                Back
              </button>
            )}
            {flow.step === 'stay' ? (
              <button className="btn btn-primary" disabled={blocker !== null} type="button" onClick={() => bookingStore.setStep('details')}>
                Continue
              </button>
            ) : (
              <button className="btn btn-primary btn-whatsapp" disabled={blocker !== null} form="flow-details-form" type="submit">
                Send request on WhatsApp
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>,
    document.body,
  );
}

export function BookingDialog() {
  const flow = useBookingStore();

  return flow.isOpen ? <FlowDialog flow={flow} /> : null;
}
