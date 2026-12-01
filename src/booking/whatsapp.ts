/*
 * WhatsApp handoff — same pattern as The Social Haven (src/lib/contact.ts + DetailsStep):
 * build a plain-text message line by line, encodeURIComponent it, open wa.me in a new tab.
 * The number is passed in from the Loom Stay config, never hard-coded here.
 */
import { dateFromDisplay } from './dates';

/** From The Social Haven's contact.ts, with the number injected instead of read from its site data. */
export function createWhatsAppLink(message: string, whatsappNumber: string | null) {
  const encodedMessage = encodeURIComponent(message);
  const digits = (whatsappNumber ?? '').replace(/\D/g, '');

  // No number configured yet (pending client details): wa.me/?text= lets WhatsApp ask who to send it to.
  return digits ? `https://wa.me/${digits}?text=${encodedMessage}` : `https://wa.me/?text=${encodedMessage}`;
}

/** From The Social Haven's BookingFlow.tsx. */
export function formatLongDate(display: string) {
  const date = dateFromDisplay(display);

  return date ? date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : display;
}

export function nightsBetween(arrival: string, departure: string) {
  const from = dateFromDisplay(arrival);
  const to = dateFromDisplay(departure);

  if (!from || !to) return 0;

  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
}

export type EnquirySummary = {
  brandName: string;
  /** "Room 01" or "The Flat". */
  stayName: string;
  kind: 'room' | 'flat';
  arrival: string;
  departure: string;
  guests: number;
  mealPlan?: string | null;
  name: string;
  phone: string;
  email: string;
  notes?: string;
  ageConfirmationText: string;
};

export function buildEnquiryMessage(summary: EnquirySummary) {
  const nights = nightsBetween(summary.arrival, summary.departure);
  const stayLine =
    summary.kind === 'flat'
      ? `Stay: ${summary.stayName} — flat booking for ${summary.guests} guests`
      : `Stay: ${summary.stayName} — individual room`;

  return [
    `Hi ${summary.brandName}, I'd like to request a stay.`,
    '',
    stayLine,
    `Check-in: ${formatLongDate(summary.arrival)}`,
    `Check-out: ${formatLongDate(summary.departure)}${nights > 0 ? ` (${nights} night${nights === 1 ? '' : 's'})` : ''}`,
    `Guests: ${summary.guests}`,
    ...(summary.mealPlan ? [`Meal plan: ${summary.mealPlan}`] : []),
    '',
    `Name: ${summary.name.trim()}`,
    `Mobile: ${summary.phone}`,
    ...(summary.email.trim() ? [`Email: ${summary.email.trim()}`] : []),
    ...(summary.notes?.trim() ? [`Notes: ${summary.notes.trim()}`] : []),
    '',
    summary.ageConfirmationText,
    'Please let me know if these dates are available.',
  ].join('\n');
}
