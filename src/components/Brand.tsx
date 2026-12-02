import { stayloom } from '../config/stayloom';

/** Brand mark: a single-line house with a lit door and a window. */
export function LogoMark({ className = '', light = false }: { className?: string; light?: boolean }) {
  return (
    <img
      alt=""
      aria-hidden="true"
      className={`logo-mark ${className}`}
      height="482"
      src={light ? '/images/logo-mark-light.webp' : '/images/logo-mark.webp'}
      width="737"
    />
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  if (stayloom.brand.logo) {
    return <img alt={stayloom.brand.name} className="logo-image" src={stayloom.brand.logo} />;
  }

  return (
    <span className={light ? 'logo is-light' : 'logo'}>
      <LogoMark light={light} />
      <span className="logo-word">
        <small>The</small>
        Loom Stay
      </span>
    </span>
  );
}
