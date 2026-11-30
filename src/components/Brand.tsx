import { stayloom } from '../config/stayloom';

/** Placeholder brand mark: an arch threaded like a loom. Replace with the client's logo via config.brand.logo. */
export function LogoMark({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={`logo-mark ${className}`} viewBox="0 0 40 48">
      <path className="logo-arch" d="M4 46V20a16 16 0 0 1 32 0v26" />
      <path className="logo-thread" d="M10 24h20M10 30h20M10 36h20M10 42h20" />
      <path className="logo-warp" d="M20 8v38" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  if (stayloom.brand.logo) {
    return <img alt={stayloom.brand.name} className="logo-image" src={stayloom.brand.logo} />;
  }

  return (
    <span className={light ? 'logo is-light' : 'logo'}>
      <LogoMark />
      <span className="logo-word">
        <small>The</small>
        Loom Stay
      </span>
    </span>
  );
}
