/*
 * Guest-detail validation — the Social Haven rules (lead-guest name required, 10-digit
 * mobile, +91 prefix stripped) plus the email address the Loom Stay brief adds.
 */

/** From The Social Haven's BookingFlow.tsx: keep digits, drop a leading 91 country code, cap at 10. */
export function cleanPhone(value: string) {
  let digits = value.replace(/\D/g, '');

  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);

  return digits.slice(0, 10);
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type GuestDetails = { name: string; phone: string; email: string; notes: string };

export type FieldErrors = Partial<Record<'name' | 'phone' | 'email', string>>;

export function validateGuest(guest: GuestDetails): FieldErrors {
  const errors: FieldErrors = {};

  if (!guest.name.trim()) errors.name = 'Enter the lead guest’s full name.';
  else if (guest.name.trim().length < 2) errors.name = 'Enter the full name.';

  if (guest.phone.length !== 10) errors.phone = 'Enter a 10-digit mobile number.';

  // Email is optional — only check its shape when the guest has typed one.
  if (guest.email.trim() && !emailPattern.test(guest.email.trim())) errors.email = 'Enter a valid email address.';

  return errors;
}
