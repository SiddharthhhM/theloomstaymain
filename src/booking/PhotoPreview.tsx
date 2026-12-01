import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';

/**
 * A small "view photo" button for the booking flow. It sits on top of a room card
 * (inside the radio label), so it must NOT change the selected room — hence the
 * preventDefault/stopPropagation. The full-size viewer is portalled to <body> and
 * handles its own keyboard (Esc closes only the viewer, never the booking dialog).
 */
export function PhotoPreview({ name, photos }: { name: string; photos: string[] }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);

  if (photos.length === 0) return null;

  const stop = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <>
      <button
        aria-label={`View photo${photos.length > 1 ? 's' : ''} of ${name}`}
        className="photo-preview-btn"
        ref={opener}
        title="View photo"
        type="button"
        onClick={(event) => {
          stop(event);
          setOpen(true);
        }}
      >
        <svg aria-hidden="true" fill="none" height="15" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="15">
          <rect height="16" rx="3" width="18" x="3" y="4" />
          <circle cx="9" cy="10" r="1.6" />
          <path d="m21 16-5-5-8 8" />
        </svg>
      </button>
      {open && (
        <Viewer
          name={name}
          photos={photos}
          onClose={() => {
            setOpen(false);
            opener.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}

function Viewer({ name, photos, onClose }: { name: string; photos: string[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const many = photos.length > 1;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    el.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      // Handled here first so the booking dialog's own Esc / Tab handling never sees it.
      event.stopPropagation();
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current();
      } else if (event.key === 'ArrowRight') {
        setIndex((i) => (i + 1) % photos.length);
      } else if (event.key === 'ArrowLeft') {
        setIndex((i) => (i - 1 + photos.length) % photos.length);
      } else if (event.key === 'Tab') {
        const items = Array.from(el.querySelectorAll<HTMLElement>('button'));
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
  }, [photos.length]);

  return createPortal(
    <div
      aria-label={`${name} photographs`}
      aria-modal="true"
      className="photo-viewer"
      ref={root}
      role="dialog"
      tabIndex={-1}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button aria-label="Close photo" className="photo-viewer-close" type="button" onClick={onClose}>
        ✕
      </button>
      {many && (
        <button aria-label="Previous photo" className="photo-viewer-nav is-prev" type="button" onClick={() => setIndex((i) => (i - 1 + photos.length) % photos.length)}>
          ‹
        </button>
      )}
      <img alt={`${name} — photo ${index + 1} of ${photos.length}`} className="photo-viewer-img" src={photos[index]} />
      {many && (
        <button aria-label="Next photo" className="photo-viewer-nav is-next" type="button" onClick={() => setIndex((i) => (i + 1) % photos.length)}>
          ›
        </button>
      )}
      <p className="photo-viewer-caption">
        {name}
        {many ? ` · ${index + 1} / ${photos.length}` : ''}
      </p>
    </div>,
    document.body,
  );
}
