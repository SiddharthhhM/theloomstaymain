// Reused unchanged from The Social Haven booking engine (src/lib or src/components). Brand-independent.
import { dateFromDisplay, startOfToday } from './dates';

export function validateStay(arrival: string, departure: string): string | null {
  const checkIn = dateFromDisplay(arrival);
  const checkOut = dateFromDisplay(departure);

  if (!checkIn) return 'Choose a check-in date.';
  if (checkIn < startOfToday()) return 'Check-in cannot be in the past.';
  if (!checkOut) return 'Choose a check-out date.';
  if (checkOut <= checkIn) return 'Check-out must be after check-in.';

  return null;
}
