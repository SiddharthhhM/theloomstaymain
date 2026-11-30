/*
 * Occupancy rules — adapted from The Social Haven's src/lib/occupancy.ts.
 * The Social Haven split larger groups across several rooms and offered a flat to 5–6 guests.
 * The Loom Stay brief replaces that with: 1–2 guests → one room, 3–4 guests → the flat,
 * 5+ → blocked. Groups are never split across rooms. Limits come from the config layer.
 */

export type CapacityRules = {
  maxGuestsPerRoom: number;
  maxGuestsFlat: number;
  flatFromGuests: number;
  maxGuestsPerBooking: number;
};

export type Accommodation = 'room' | 'flat' | 'too-many';

/** Which kind of stay a group of this size may book. */
export function accommodationFor(guests: number, rules: CapacityRules): Accommodation {
  if (guests > rules.maxGuestsPerBooking || guests > rules.maxGuestsFlat) return 'too-many';
  if (guests >= rules.flatFromGuests || guests > rules.maxGuestsPerRoom) return 'flat';

  return 'room';
}

/** Guest-selector options: 1…max, plus one "max+1 or more" choice that is shown but cannot proceed. */
export function guestOptions(rules: CapacityRules) {
  const options = Array.from({ length: rules.maxGuestsPerBooking }, (_, index) => ({
    value: index + 1,
    label: String(index + 1),
    long: `${index + 1} guest${index === 0 ? '' : 's'}`,
  }));

  const over = rules.maxGuestsPerBooking + 1;

  return [...options, { value: over, label: `${over}+`, long: `${over} or more guests` }];
}

/** Friendly explanation shown when the group is larger than the property can take in one booking. */
export function tooManyGuestsMessage(rules: CapacityRules) {
  return `We can host up to ${rules.maxGuestsPerBooking} guests per booking — rooms sleep ${rules.maxGuestsPerRoom}, the flat sleeps ${rules.maxGuestsFlat}. For a larger group, message us and we'll see what we can work out.`;
}

/** Short, visible statement of the rule (shown before the enquiry step). */
export function capacitySummary(rules: CapacityRules) {
  return `Rooms host up to ${rules.maxGuestsPerRoom} guests.`;
}
