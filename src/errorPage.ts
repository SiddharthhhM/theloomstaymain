import '@fontsource-variable/fraunces/soft.css';
import '@fontsource-variable/fraunces/soft-italic.css';
import '@fontsource-variable/manrope';
import './styles/stayloom.css';
import { createWhatsAppLink } from './booking/whatsapp';
import { stayloom } from './config/stayloom';

type Copy = { title: string; text: string };

const copy: Record<number, Copy> = {
  400: { title: 'That request didn’t look right.', text: 'Something about the link doesn’t add up. Head back home and try again.' },
  401: { title: 'This door needs a key.', text: 'You need to be signed in to see this page.' },
  403: { title: 'This door is closed.', text: 'You don’t have access to this page.' },
  404: { title: 'This page has wandered off.', text: 'The page you were looking for isn’t here — it may have moved, or the link might be mistyped.' },
  500: { title: 'Something went wrong on our side.', text: 'We hit a snag loading this page. Please try again in a moment.' },
  502: { title: 'We’re taking a short break.', text: 'The site couldn’t be reached just now. Please try again in a minute.' },
  503: { title: 'We’re taking a short break.', text: 'The site is briefly unavailable. Please try again in a minute.' },
  504: { title: 'That took too long.', text: 'The site didn’t answer in time. Please try again in a moment.' },
};

// Cloudflare Pages serves this page for unknown addresses. Other codes can be previewed with /404.html?code=500.
const requested = Number(new URLSearchParams(location.search).get('code'));
const code = copy[requested] ? requested : 404;
const { title, text } = copy[code];

const set = (id: string, value: string) => {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
};

set('error-code', String(code));
set('error-label', `Error ${code}`);
set('error-title', title);
set('error-text', text);
document.title = `${code} — ${title.replace(/\.$/, '')} · ${stayloom.brand.name}`;

if (location.pathname !== '/404.html' && location.pathname !== '/') {
  set('error-path', location.pathname);
  document.querySelector<HTMLElement>('.error-path')!.hidden = false;
}

const whatsapp = document.getElementById('error-whatsapp') as HTMLAnchorElement | null;
if (whatsapp) whatsapp.href = createWhatsAppLink(`Hi ${stayloom.brand.name}, I'd like to enquire about a stay.`, stayloom.contact.whatsapp);
