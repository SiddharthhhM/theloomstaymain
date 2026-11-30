/*
 * The hero "Check availability" bar — adapted from The Social Haven's BookingWidget.tsx
 * (same date fields, auto check-out, validateStay on submit, then open the booking pop-up).
 * The property selector is gone (one property) and the guest selector uses the Loom Stay limits.
 */
import { useState, type FormEvent } from 'react';
import { stayloom } from '../config/stayloom';
import { bookingStore } from './bookingStore';
import { GuestPicker, TooManyGuests } from './BookingDialog';
import { DateField } from './DateField';
import { addDays, dateFromDisplay, dateToDisplay, startOfToday } from './dates';
import { accommodationFor } from './occupancy';
import { validateStay } from './stayDates';

export function BookingWidget() {
  const [openCalendar, setOpenCalendar] = useState<'arrival' | 'departure' | null>(null);
  const [arrival, setArrival] = useState('');
  const [departure, setDeparture] = useState('');
  const [guests, setGuests] = useState(2);
  const [error, setError] = useState<string | null>(null);

  const today = startOfToday();
  const arrivalDate = dateFromDisplay(arrival);
  const earliestCheckOut = addDays(arrivalDate && arrivalDate >= today ? arrivalDate : today, 1);
  const tooMany = accommodationFor(guests, stayloom.capacity) === 'too-many';

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = validateStay(arrival, departure);

    if (message) {
      setError(message);
      return;
    }

    if (tooMany) return;

    setError(null);
    bookingStore.open({ stay: { arrival, departure, guests } });
  }

  return (
    <form aria-label="Check availability" className="widget" id="book" noValidate onSubmit={handleSubmit}>
      <div className="widget-fields">
        <DateField
          isOpen={openCalendar === 'arrival'}
          label="Check-In"
          minDate={today}
          value={arrival}
          rangeStart={arrival}
          rangeEnd={departure}
          onOpen={() => setOpenCalendar('arrival')}
          onClose={() => setOpenCalendar(null)}
          onChange={(value, selectedDate) => {
            setArrival(value);

            if (selectedDate) {
              const checkOut = dateFromDisplay(departure);

              if (!checkOut || checkOut <= selectedDate) setDeparture(dateToDisplay(addDays(selectedDate, 1)));
            }
          }}
          onSelectComplete={() => setOpenCalendar('departure')}
        />
        <DateField
          isOpen={openCalendar === 'departure'}
          label="Check-Out"
          minDate={earliestCheckOut}
          value={departure}
          rangeStart={arrival}
          rangeEnd={departure}
          onOpen={() => setOpenCalendar('departure')}
          onClose={() => setOpenCalendar(null)}
          onChange={(value) => setDeparture(value)}
        />
        <GuestPicker value={guests} onChange={setGuests} />
        <button className="btn btn-primary widget-submit" disabled={tooMany} type="submit">
          Check availability
        </button>
      </div>
      <div aria-live="polite" className="widget-status">
        {tooMany ? <TooManyGuests /> : error && <p className="widget-error">{error}</p>}
      </div>
    </form>
  );
}
