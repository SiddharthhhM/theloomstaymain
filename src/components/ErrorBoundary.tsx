import { Component, type ReactNode } from 'react';
import { stayloom } from '../config/stayloom';
import { createWhatsAppLink } from '../booking/whatsapp';

type State = { failed: boolean };

/** If something in the page crashes, show a friendly error screen (with its code) instead of a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('The Loom Stay: page error', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    const whatsapp = createWhatsAppLink(`Hi ${stayloom.brand.name}, I'd like to enquire about a stay.`, stayloom.contact.whatsapp);

    return (
      <div className="error-body">
        <main className="error-page" role="alert">
          <a className="error-brand" href="/">
            {stayloom.brand.name}
          </a>
          <div aria-hidden="true" className="error-arch">
            <span>500</span>
          </div>
          <p className="overline">Error 500</p>
          <h1>Something went wrong on our side.</h1>
          <p className="error-text">The page hit a snag while loading. Please refresh — or reach us directly and we’ll sort your stay out.</p>
          <div className="error-actions">
            <button className="btn btn-primary" type="button" onClick={() => window.location.reload()}>
              Try again
            </button>
            <a className="btn btn-ghost" href={whatsapp} rel="noreferrer" target="_blank">
              WhatsApp us
            </a>
          </div>
        </main>
      </div>
    );
  }
}
