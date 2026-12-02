import { useEffect } from 'react';
import { BookingDialog } from './booking/BookingDialog';
import { Header } from './components/Header';
import { About, Faq, Footer, Gallery, Founder, Hero, Intro, MobileBookBar, Moments, Offers, SiteNotice, TheStay } from './components/Sections';

/** Gentle fade/slide-in for anything with .reveal (skipped entirely for reduced-motion users via CSS). */
function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('.reveal');

    if (!('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );

    items.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, []);
}

export default function App() {
  useReveal();

  return (
    <>
      <a className="skip-link" href="#stay">
        Skip to the rooms
      </a>
      <SiteNotice />
      <Header />
      <main>
        <Hero />
        <Offers />
        <Intro />
        <TheStay />
        <Gallery />
        <About />
        <Founder />
        <Moments />
        <Faq />
      </main>
      <Footer />
      <MobileBookBar />
      <BookingDialog />
    </>
  );
}
