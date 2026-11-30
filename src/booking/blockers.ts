/*
 * What stops the guest moving on — the same chained "first blocker wins" approach as
 * The Social Haven's FlowDialog, with the Loom Stay occupancy rules.
 */
import { stayloom } from '../config/stayloom';
import type { FlowState } from './bookingStore';
import { accommodationFor, tooManyGuestsMessage } from './occupancy';
import { validateStay } from './stayDates';
import { validateGuest } from './validation';

/** Screen 1 (dates, guests, stay). null = ready to continue to guest details. */
export function stayBlocker(flow: Pick<FlowState, 'stay' | 'selection' | 'mealPlan'>): string | null {
  const kind = accommodationFor(flow.stay.guests, stayloom.capacity);

  return (
    validateStay(flow.stay.arrival, flow.stay.departure) ??
    (kind === 'too-many' ? tooManyGuestsMessage(stayloom.capacity) : null) ??
    (!flow.selection ? 'Choose a room for your stay.' : null) ??
    (stayloom.mealPlan.enabled && !flow.mealPlan ? `Choose a ${stayloom.mealPlan.label.toLowerCase()}.` : null) ??
    null
  );
}

/** Screen 2 (guest details + 18+). null = the WhatsApp button may be used. */
export function detailsBlocker(flow: FlowState): string | null {
  const stay = stayBlocker(flow);

  if (stay) return stay;

  const errors = validateGuest(flow.guest);
  const first = errors.name ?? errors.phone ?? errors.email;

  if (first) return first;
  if (!flow.ageConfirmed) return 'Please confirm that you are 18 years of age or older.';

  return null;
}

export const AGE_CONFIRMATION_TEXT = 'I confirm that I am 18 years of age or older.';
