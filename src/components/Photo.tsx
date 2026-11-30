import type { CSSProperties } from 'react';

type PhotoProps = {
  src: string | null;
  alt: string;
  /** Shown on the placeholder while the client's photograph is pending. */
  label?: string;
  className?: string;
  tone?: 'sand' | 'clay' | 'sage' | 'olive';
  sizes?: string;
  eager?: boolean;
  style?: CSSProperties;
};

/**
 * A client photograph, or — until it is supplied — a clearly labelled, on-brand placeholder.
 * Never substitutes stock imagery or another property's photos.
 */
export function Photo({ src, alt, label, className = '', tone = 'sand', sizes, eager, style }: PhotoProps) {
  if (src) {
    return (
      <img
        alt={alt}
        className={`photo ${className}`}
        decoding="async"
        fetchPriority={eager ? 'high' : undefined}
        loading={eager ? 'eager' : 'lazy'}
        sizes={sizes}
        src={src}
        style={style}
      />
    );
  }

  return (
    <div aria-label={`${alt} — photograph coming soon`} className={`photo photo-placeholder tone-${tone} ${className}`} role="img" style={style}>
      <svg aria-hidden="true" className="photo-leaf" viewBox="0 0 200 260">
        <path d="M100 255C98 190 92 120 70 40" />
        <path d="M96 210c-28-6-46-22-54-44 26 0 46 14 54 44Z" />
        <path d="M93 168c22-10 34-28 36-52-22 8-34 26-36 52Z" />
        <path d="M86 128c-26-4-42-18-50-38 24 0 42 12 50 38Z" />
        <path d="M80 92c18-10 28-26 28-46-18 8-28 24-28 46Z" />
        <path d="M74 62c-18-6-28-18-32-34 18 2 28 14 32 34Z" />
      </svg>
      {label && (
        <span className="photo-placeholder-label">
          <em>{label}</em>
          <small>Photograph to come</small>
        </span>
      )}
    </div>
  );
}
