import { useEffect, useState } from 'react';
import { bookingStore } from '../booking/bookingStore';
import { Logo } from './Brand';

export const navLinks = [
  { href: '#home', label: 'Home' },
  { href: '#stay', label: 'The Stay' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#about', label: 'About' },
  { href: '#faq', label: 'FAQ' },
  { href: '#contact', label: 'Contact' },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', isOpen);
  }, [isOpen]);

  return (
    <header className={isScrolled ? 'site-header is-scrolled' : 'site-header'}>
      <div className="header-inner">
        <a aria-label="The Loom Stay — home" className="header-logo" href="#home">
          <Logo />
        </a>
        <nav aria-label="Main" className={isOpen ? 'main-nav is-open' : 'main-nav'} id="main-nav">
          <ul>
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={() => setIsOpen(false)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button className="btn btn-primary btn-small header-book" type="button" onClick={() => bookingStore.open()}>
          Book your stay
        </button>
        <button
          aria-controls="main-nav"
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          className={isOpen ? 'menu-toggle is-open' : 'menu-toggle'}
          type="button"
          onClick={() => setIsOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
