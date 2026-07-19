import {useState, type ReactNode} from 'react';
import type {Route} from './+types/pages.contact';

// The contact form hands off to WhatsApp — the brand's primary support channel.
// On submit we open a wa.me deep link with the customer's name + message
// pre-filled; they tap send in WhatsApp, and because it comes from their own
// number we can reply directly. No backend, no email service, no spam surface.

const WHATSAPP_NUMBER = '923023534440'; // +92 302 3534440, international format

export const meta: Route.MetaFunction = () => {
  return [{title: 'AM Organics | Contact'}];
};

function FieldShell({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="group">
      <label
        htmlFor={id}
        className="font-body text-xs uppercase tracking-[0.2em] text-parchment/50"
      >
        {label}
      </label>
      <div className="mt-2 border-b border-parchment/25 transition-colors group-focus-within:border-gold">
        {children}
      </div>
    </div>
  );
}

const inputClasses =
  'w-full bg-transparent py-3 font-body text-[15px] text-parchment placeholder:text-parchment/30 outline-none';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [opened, setOpened] = useState(false);

  const canSend = name.trim() !== '' && message.trim() !== '';
  const waHref = canSend
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Hi AM Organics! I'm ${name.trim()}.\n\n${message.trim()}`,
      )}`
    : undefined;

  return (
    <section className="relative overflow-hidden bg-ink text-parchment">
      {/* faint botanical texture, matches Hero */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -bottom-32 h-[500px] w-[500px] opacity-[0.06]"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path
          d="M100 10C60 40 40 80 40 120C40 160 70 190 100 190C130 190 160 160 160 120C160 80 140 40 100 10Z"
          stroke="#F7F3E8"
          strokeWidth="1"
        />
        <path d="M100 10V190" stroke="#F7F3E8" strokeWidth="1" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-6 py-20 md:py-28">
        <div className="max-w-xl">
          <p className="animate-rise font-body text-xs uppercase tracking-[0.25em] text-gold/90">
            We&rsquo;d love to hear from you
          </p>
          <h1
            className="animate-rise mt-5 font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl"
            style={{animationDelay: '0.08s'}}
          >
            Get in touch
          </h1>
          <p
            className="animate-rise mt-6 font-body text-base leading-relaxed text-parchment/70"
            style={{animationDelay: '0.16s'}}
          >
            Questions about the oil, your order, or anything else &mdash;
            we usually reply the same day.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-px overflow-hidden bg-parchment/10 md:grid-cols-5 md:gap-0 md:border md:border-parchment/10">
          {/* Contact detail cards */}
          <div className="grid grid-cols-1 divide-y divide-parchment/10 bg-ink md:col-span-2 md:border-r md:border-parchment/10 md:divide-y">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noreferrer"
              className="group flex items-start gap-4 p-8 transition-colors hover:bg-parchment/[0.03]"
            >
              <span className="mt-0.5 flex h-10 w-10 flex-shrink-0 items-center justify-center border border-gold/40 text-gold">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                  <path
                    d="M12 3C7 3 3 6.8 3 11.5c0 1.9.7 3.6 1.8 5L3 21l4.7-1.6c1.3.7 2.7 1.1 4.3 1.1 5 0 9-3.8 9-8.5S17 3 12 3z"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M8.7 10.3c.3 2 2.3 4 4.3 4.3.7.1 1.2-.5 1.4-1.1"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <div>
                <h2 className="font-display text-lg text-parchment transition-colors group-hover:text-gold">
                  WhatsApp
                </h2>
                <p className="mt-1 font-body text-sm text-parchment/50">
                  Fastest response &middot; Mon&ndash;Sat 9AM&ndash;9PM
                </p>
                <span className="mt-2 inline-block font-body text-sm font-medium text-gold">
                  +92 302 3534440
                </span>
              </div>
            </a>

            <a
              href="mailto:info@amorganics.pk"
              className="group flex items-start gap-4 p-8 transition-colors hover:bg-parchment/[0.03]"
            >
              <span className="mt-0.5 flex h-10 w-10 flex-shrink-0 items-center justify-center border border-gold/40 text-gold">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                  <rect x="3" y="5" width="18" height="14" rx="1" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M3.5 6L12 13L20.5 6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
              </span>
              <div>
                <h2 className="font-display text-lg text-parchment transition-colors group-hover:text-gold">
                  Email
                </h2>
                <p className="mt-1 font-body text-sm text-parchment/50">
                  We reply within 24 hours
                </p>
                <span className="mt-2 inline-block font-body text-sm font-medium text-gold">
                  info@amorganics.pk
                </span>
              </div>
            </a>

            <div className="flex items-start gap-4 p-8">
              <span className="mt-0.5 flex h-10 w-10 flex-shrink-0 items-center justify-center border border-gold/40 text-gold">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                  <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M12 7.5V12L15 14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
              </span>
              <div>
                <h2 className="font-display text-lg text-parchment">Hours</h2>
                <p className="mt-1 font-body text-sm text-parchment/50">
                  Mon&ndash;Sat: 9 AM &ndash; 9 PM
                  <br />
                  Sunday: 10 AM &ndash; 6 PM
                </p>
              </div>
            </div>
          </div>

          {/* WhatsApp hand-off form */}
          <div className="bg-ink p-8 md:col-span-3 md:p-12">
            <form
              className="space-y-7"
              onSubmit={(e) => {
                // The submit button is an <a> (below); this guards against an
                // Enter-key submit doing a page reload when fields are empty.
                e.preventDefault();
              }}
            >
              <FieldShell id="name" label="Name">
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={200}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClasses}
                />
              </FieldShell>
              <FieldShell id="message" label="Message">
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className={`${inputClasses} resize-none`}
                />
              </FieldShell>

              {canSend ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setOpened(true)}
                  className="inline-flex items-center gap-2 bg-gold px-8 py-3.5 font-body text-sm font-medium text-ink transition-colors hover:bg-parchment"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                    <path
                      d="M12 3C7 3 3 6.8 3 11.5c0 1.9.7 3.6 1.8 5L3 21l4.7-1.6c1.3.7 2.7 1.1 4.3 1.1 5 0 9-3.8 9-8.5S17 3 12 3z"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M8.7 10.3c.3 2 2.3 4 4.3 4.3.7.1 1.2-.5 1.4-1.1"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                  Send via WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="inline-flex cursor-not-allowed items-center gap-2 bg-gold/40 px-8 py-3.5 font-body text-sm font-medium text-ink/70"
                >
                  Send via WhatsApp
                </button>
              )}

              {opened ? (
                <p
                  role="status"
                  className="flex items-start gap-2 font-body text-sm text-sage"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="mt-0.5 h-4 w-4 flex-shrink-0">
                    <path d="M4 12.5L9.5 18L20 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  WhatsApp should have opened in a new tab &mdash; tap send there
                  and we&rsquo;ll reply right away. If nothing opened, message us
                  at +92 302 3534440.
                </p>
              ) : (
                <p className="font-body text-xs text-parchment/40">
                  Opens WhatsApp with your message ready to send &mdash; no app?
                  It opens in your browser.
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
