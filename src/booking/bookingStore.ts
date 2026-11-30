/*
 * Booking state — adapted from The Social Haven's src/lib/bookingFlow.ts.
 * Same pattern: one module-level store read with useSyncExternalStore, `open()` from any CTA,
 * two screens (choose stay → guest details), selection reconciled whenever the guest count changes.
 * Changes for The Loom Stay: one property; a single selection (one room OR the flat) instead of a
 * multi-room cart; no Luxury/Premium/Economy categories; email added; meal plan only if configured.
 */
import { useSyncExternalStore } from 'react';
import { stayloom } from '../config/stayloom';
import { accommodationFor } from './occupancy';
import type { GuestDetails } from './validation';

export type Stay = { arrival: string; departure: string; guests: number };

export type FlowState = {
  isOpen: boolean;
  step: 'stay' | 'details';
  stay: Stay;
  /** A room id from the config, the flat id, or null. */
  selection: string | null;
  ageConfirmed: boolean;
  mealPlan: string | null;
  guest: GuestDetails;
};

const rules = stayloom.capacity;
const flatId = stayloom.flat.id;

export const isRoomId = (id: string | null) => Boolean(id && stayloom.rooms.some((room) => room.id === id));

let state: FlowState = {
  isOpen: false,
  step: 'stay',
  stay: { arrival: '', departure: '', guests: 2 },
  selection: null,
  ageConfirmed: false,
  mealPlan: null,
  guest: { name: '', phone: '', email: '', notes: '' },
};

const listeners = new Set<() => void>();

function update(next: Partial<FlowState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

/**
 * Keep the selection valid for the group size (the Social Haven equivalent is withoutUnavailableFlats):
 * 1–2 guests may hold a room but not the flat; 3–4 guests always get the flat; 5+ hold nothing.
 */
export function reconcileSelection(selection: string | null, guests: number): string | null {
  const kind = accommodationFor(guests, rules);

  if (kind === 'too-many') return null;
  if (kind === 'flat') return flatId;

  return isRoomId(selection) ? selection : null;
}

export const bookingStore = {
  open(options: { selection?: string | null; stay?: Partial<Stay> } = {}) {
    const stay = { ...state.stay, ...options.stay };
    const wanted = options.selection === undefined ? state.selection : options.selection;

    update({ isOpen: true, step: 'stay', stay, selection: reconcileSelection(wanted, stay.guests) });
  },
  close: () => update({ isOpen: false }),
  setStay(change: Partial<Stay>) {
    const stay = { ...state.stay, ...change };

    update({ stay, selection: reconcileSelection(state.selection, stay.guests) });
  },
  select: (selection: string | null) => update({ selection: reconcileSelection(selection, state.stay.guests) }),
  setStep: (step: FlowState['step']) => update({ step }),
  setAgeConfirmed: (ageConfirmed: boolean) => update({ ageConfirmed }),
  setMealPlan: (mealPlan: string) => update({ mealPlan }),
  setGuest: (guest: Partial<GuestDetails>) => update({ guest: { ...state.guest, ...guest } }),
  /** For tests. */
  reset() {
    state = { ...state, isOpen: false, step: 'stay', stay: { arrival: '', departure: '', guests: 2 }, selection: null, ageConfirmed: false, mealPlan: null, guest: { name: '', phone: '', email: '', notes: '' } };
  },
  get: () => state,
};

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function useBookingStore() {
  return useSyncExternalStore(subscribe, () => state);
}
