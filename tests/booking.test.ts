import { beforeEach, describe, expect, it } from 'vitest';
import { stayloom } from '../src/config/stayloom';
import { detailsBlocker, stayBlocker } from '../src/booking/blockers';
import { bookingStore } from '../src/booking/bookingStore';
import { addDays, dateToDisplay, startOfToday } from '../src/booking/dates';
import { accommodationFor, guestOptions } from '../src/booking/occupancy';
import { cleanPhone, validateGuest } from '../src/booking/validation';
import { buildEnquiryMessage, createWhatsAppLink } from '../src/booking/whatsapp';

const rules = stayloom.capacity;
const inDays = (days: number) => dateToDisplay(addDays(startOfToday(), days));
const goodGuest = { name: 'Asha Rao', phone: '9876543210', email: 'asha@example.com', notes: '' };

beforeEach(() => bookingStore.reset());

describe('occupancy rules', () => {
  it.each([
    [1, 'room'],
    [2, 'room'],
    [3, 'flat'],
    [4, 'flat'],
    [5, 'too-many'],
    [9, 'too-many'],
  ] as const)('%i guest(s) → %s', (guests, expected) => {
    expect(accommodationFor(guests, rules)).toBe(expected);
  });

  it('offers 1–4 plus a blocked "5+" choice', () => {
    expect(guestOptions(rules).map((option) => option.label)).toEqual(['1', '2', '3', '4', '5+']);
  });

  it('has six rooms and no categories', () => {
    expect(stayloom.rooms).toHaveLength(6);
    expect(JSON.stringify(stayloom).toLowerCase()).not.toMatch(/luxury|premium|economy/);
  });
});

describe('selection follows the guest count', () => {
  it('1–2 guests can pick an individual room', () => {
    bookingStore.open({ selection: 'room-03', stay: { guests: 2 } });
    expect(bookingStore.get().selection).toBe('room-03');
    bookingStore.setStay({ guests: 1 });
    expect(bookingStore.get().selection).toBe('room-03');
  });

  it('3–4 guests are moved to the flat, never a room', () => {
    bookingStore.open({ selection: 'room-03', stay: { guests: 3 } });
    expect(bookingStore.get().selection).toBe('flat');
    bookingStore.select('room-01');
    expect(bookingStore.get().selection).toBe('flat');
    bookingStore.setStay({ guests: 4 });
    expect(bookingStore.get().selection).toBe('flat');
  });

  it('going back to 2 guests drops the flat', () => {
    bookingStore.open({ stay: { guests: 4 } });
    bookingStore.setStay({ guests: 2 });
    expect(bookingStore.get().selection).toBeNull();
  });

  it('5+ guests hold no selection and are blocked', () => {
    bookingStore.open({ stay: { guests: 5, arrival: inDays(3), departure: inDays(5) } });
    expect(bookingStore.get().selection).toBeNull();
    expect(stayBlocker(bookingStore.get())).toMatch(/up to 4 guests/);
  });
});

describe('dates', () => {
  it('blocks check-out on or before check-in', () => {
    const base = { selection: 'room-01', mealPlan: null };
    expect(stayBlocker({ ...base, stay: { arrival: inDays(4), departure: inDays(4), guests: 2 } })).toBe('Check-out must be after check-in.');
    expect(stayBlocker({ ...base, stay: { arrival: inDays(4), departure: inDays(2), guests: 2 } })).toBe('Check-out must be after check-in.');
    expect(stayBlocker({ ...base, stay: { arrival: inDays(-1), departure: inDays(2), guests: 2 } })).toBe('Check-in cannot be in the past.');
    expect(stayBlocker({ ...base, stay: { arrival: inDays(2), departure: inDays(4), guests: 2 } })).toBeNull();
  });

  it('requires a room before continuing', () => {
    expect(stayBlocker({ selection: null, mealPlan: null, stay: { arrival: inDays(2), departure: inDays(4), guests: 2 } })).toBe('Choose a room for your stay.');
  });
});

describe('guest details and 18+', () => {
  it('validates name, 10-digit mobile and email', () => {
    expect(validateGuest(goodGuest)).toEqual({});
    expect(Object.keys(validateGuest({ name: '', phone: '123', email: 'nope', notes: '' })).sort()).toEqual(['email', 'name', 'phone']);
    expect(validateGuest({ ...goodGuest, email: '' })).toEqual({});
    expect(cleanPhone('+91 98765-43210')).toBe('9876543210');
  });

  it('cannot send until every field is valid and 18+ is ticked', () => {
    bookingStore.open({ selection: 'room-02', stay: { guests: 2, arrival: inDays(3), departure: inDays(6) } });
    expect(detailsBlocker(bookingStore.get())).toMatch(/full name/);
    bookingStore.setGuest({ ...goodGuest, email: 'not-an-email' });
    expect(detailsBlocker(bookingStore.get())).toMatch(/email/);
    bookingStore.setGuest({ email: '' });
    expect(detailsBlocker(bookingStore.get())).toMatch(/18 years/);
    bookingStore.setAgeConfirmed(true);
    expect(detailsBlocker(bookingStore.get())).toBeNull();
  });
});

describe('WhatsApp handoff', () => {
  const summary = {
    brandName: 'The Loom Stay',
    arrival: '21/11/2026',
    departure: '23/11/2026',
    name: 'Asha Rao',
    phone: '9876543210',
    email: 'asha@example.com',
    ageConfirmationText: 'I confirm that I am 18 years of age or older.',
  };

  it('names the room for an individual booking', () => {
    const message = buildEnquiryMessage({ ...summary, stayName: 'Room 02', kind: 'room', guests: 2 });
    expect(message).toContain('Stay: Room 02 — individual room');
    expect(message).toContain('(2 nights)');
    expect(message).toContain('Email: asha@example.com');
    expect(message).toContain('18 years of age or older');
  });

  it('leaves the email line out when no email was given', () => {
    expect(buildEnquiryMessage({ ...summary, email: '', stayName: 'Room 02', kind: 'room', guests: 2 })).not.toContain('Email:');
  });

  it('identifies the flat booking for 3–4 guests', () => {
    expect(buildEnquiryMessage({ ...summary, stayName: 'The Flat', kind: 'flat', guests: 3 })).toContain('flat booking for 3 guests');
  });

  it('uses the configured Loom Stay number and never The Social Haven', () => {
    const message = buildEnquiryMessage({ ...summary, stayName: 'Room 01', kind: 'room', guests: 1 });
    expect(createWhatsAppLink(message, '91 00000 00000')).toMatch(/^https:\/\/wa\.me\/910000000000\?text=/);
    expect(createWhatsAppLink(message, null)).toMatch(/^https:\/\/wa\.me\/\?text=/);
    expect(decodeURIComponent(createWhatsAppLink(message, stayloom.contact.whatsapp))).not.toMatch(/social ha|9911557596|9953015689/i);
  });
});
