// Reused unchanged from The Social Haven booking engine (src/lib or src/components). Brand-independent.
import { useEffect, useId, useRef, useState } from 'react';
import {
  dateFromDisplay,
  dateToDisplay,
  formatDateInput,
  getCalendarDays,
  monthNames,
  weekDays,
} from './dates';

type DateFieldProps = {
  label: string;
  isOpen: boolean;
  value: string;
  rangeStart?: string;
  rangeEnd?: string;
  minDate: Date;
  /** 'full' days are faded and cannot be picked; 'some' days get a small dot. */
  dayStatus?: (date: Date) => 'full' | 'some' | null;
  onOpen: () => void;
  onClose: () => void;
  onChange: (value: string, selectedDate?: Date) => void;
  onSelectComplete?: () => void;
};

export function DateField({
  isOpen,
  label,
  onChange,
  onClose,
  onOpen,
  onSelectComplete,
  minDate,
  dayStatus,
  rangeEnd,
  rangeStart,
  value,
}: DateFieldProps) {
  const inputId = useId();
  const fieldRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Bring the calendar fully on screen when it opens (on phones it can open below the fold).
  useEffect(() => {
    if (isOpen) popoverRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [isOpen]);
  const calendarButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const selectedDate = dateFromDisplay(value);
  const startDate = dateFromDisplay(rangeStart ?? '');
  const endDate = dateFromDisplay(rangeEnd ?? '');
  const [visibleMonth, setVisibleMonth] = useState(selectedDate ?? new Date());
  // Touch devices pick from the calendar instead of the on-screen keyboard, which would cover it.
  const isTouchInput = window.matchMedia('(pointer: coarse)').matches;
  const minTime = minDate.getTime();
  const canShowPreviousMonth =
    new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1).getTime() >
    new Date(minDate.getFullYear(), minDate.getMonth(), 1).getTime();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (fieldRef.current && !fieldRef.current.contains(event.target as Node)) {
        onCloseRef.current();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCloseRef.current();
        calendarButtonRef.current?.focus();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    // Capture phase: Escape closes the calendar first, and never reaches a surrounding dialog.
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen]);

  function openPicker() {
    setVisibleMonth(selectedDate ?? new Date());
    if (isOpen) {
      onClose();
      return;
    }

    onOpen();
  }

  function changeMonth(offset: number) {
    setVisibleMonth(
      (current) => new Date(current.getFullYear(), current.getMonth() + offset, 1),
    );
  }

  function selectDate(date: Date) {
    onChange(dateToDisplay(date), date);
    if (onSelectComplete) {
      onSelectComplete();
      return;
    }

    onClose();
  }

  const calendarDays = getCalendarDays(visibleMonth);
  const selectedTime = selectedDate?.getTime();
  const startTime = startDate?.getTime();
  const endTime = endDate?.getTime();

  function getDayClassName(date: Date) {
    const dateTime = date.getTime();
    const classNames: string[] = [];

    const status = dayStatus?.(date);

    if (status === 'full') {
      classNames.push('is-booked');
    } else if (status === 'some') {
      classNames.push('is-partly-booked');
    }

    if (dateTime === selectedTime) {
      classNames.push('is-selected');
    }

    if (startTime && endTime && dateTime >= startTime && dateTime <= endTime) {
      classNames.push('is-in-range');
    }

    if (startTime && dateTime === startTime) {
      classNames.push('is-range-start');
    }

    if (endTime && dateTime === endTime) {
      classNames.push('is-range-end');
    }

    return classNames.join(' ') || undefined;
  }

  return (
    <div className="booking-field" ref={fieldRef}>
      <label htmlFor={inputId}>{label}</label>
      <div className="date-field-control">
        <input
          id={inputId}
          type="text"
          inputMode={isTouchInput ? 'none' : 'numeric'}
          placeholder="DD/MM/YYYY"
          value={value}
          onChange={(event) => onChange(formatDateInput(event.target.value))}
          onClick={onOpen}
          onFocus={isTouchInput ? undefined : onOpen}
          pattern="\d{2}/\d{2}/\d{4}"
          required
        />
        <button
          aria-label={`Open calendar for ${label.toLowerCase()}`}
          aria-expanded={isOpen}
          className="calendar-button"
          ref={calendarButtonRef}
          type="button"
          onClick={openPicker}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M7 2v3M17 2v3M4 9h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
          </svg>
        </button>
        {isOpen && (
          <div className="calendar-popover" ref={popoverRef} role="group" aria-label={`Choose ${label.toLowerCase()} date`}>
            <div className="calendar-header">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                disabled={!canShowPreviousMonth}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M14.5 6 8.5 12l6 6" /></svg>
              </button>
              <strong>
                {monthNames[visibleMonth.getMonth()]} {visibleMonth.getFullYear()}
              </strong>
              <button type="button" onClick={() => changeMonth(1)} aria-label="Next month">
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9.5 6l6 6-6 6" /></svg>
              </button>
            </div>
            <div className="calendar-grid calendar-weekdays" aria-hidden="true">
              {weekDays.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
            <div className="calendar-grid">
              {calendarDays.map((date, index) =>
                date ? (
                  <button
                    aria-label={`${date.toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'long',
                      weekday: 'long',
                      year: 'numeric',
                    })}${dayStatus?.(date) === 'full' ? ', fully booked' : dayStatus?.(date) === 'some' ? ', some rooms booked' : ''}`}
                    aria-pressed={date.getTime() === selectedTime}
                    className={getDayClassName(date)}
                    disabled={date.getTime() < minTime || dayStatus?.(date) === 'full'}
                    key={date.toISOString()}
                    type="button"
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={() => selectDate(date)}
                  >
                    {date.getDate()}
                  </button>
                ) : (
                  <span key={`empty-${index}`} />
                ),
              )}
            </div>
            {dayStatus && (
              <p className="calendar-legend">
                <span className="calendar-legend-booked">12</span> Fully booked
                <span className="calendar-legend-some" /> Some rooms booked
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
