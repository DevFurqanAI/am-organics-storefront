import {Suspense} from 'react';
import {Await, NavLink, useFetcher} from 'react-router';
import type {FooterQuery, HeaderQuery} from 'storefrontapi.generated';

interface FooterProps {
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
}

const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold rounded-sm';

export function Footer({footer, header, publicStoreDomain}: FooterProps) {
  return (
    <footer className="bg-ink text-parchment">
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        {/* Brand anchor */}
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="AM Organics"
            className="h-16 w-auto opacity-90"
          />
          <span className="font-display text-lg text-parchment">
            AM Organics
          </span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-12 border-t border-parchment/10 pt-10 md:grid-cols-[1fr_auto] md:gap-16">
          {/* Dynamic Shopify footer menu */}
          <div>
            <p className="font-body text-xs uppercase tracking-[0.2em] text-gold/70">
              Explore
            </p>
            <Suspense fallback={<FooterMenuFallback />}>
              <Await resolve={footer}>
                {(footerData) => (
                  <FooterMenu
                    menu={footerData?.menu}
                    primaryDomainUrl={header.shop.primaryDomain.url}
                    publicStoreDomain={publicStoreDomain}
                  />
                )}
              </Await>
            </Suspense>
          </div>

          {/* Newsletter */}
          <NewsletterSignup />
        </div>

        {/* Social */}
        <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3">
          <SocialLink
            href="https://www.facebook.com/profile.php?id=61589528787670"
            label="Facebook"
            icon={<FacebookIcon />}
          />
          <SocialLink
            href="https://www.instagram.com/amorganicsmtn"
            label="Instagram"
            icon={<InstagramIcon />}
          />
          {/* <SocialLink
            href="https://youtube.com/@amorganicsmtn"
            label="YouTube"
            icon={<YoutubeIcon />}
          /> */}
          {/* <SocialLink
            href="https://tiktok.com/@amorganicsmtn"
            label="TikTok"
            icon={<TiktokIcon />}
          /> */}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col gap-2 border-t border-parchment/15 pt-6 font-body text-xs text-parchment/55 md:flex-row md:items-center md:justify-between">
          <p>&copy; {new Date().getFullYear()} AM Organics. All rights reserved.</p>
          <p>Made in Multan, Pakistan.</p>
        </div>
      </div>
    </footer>
  );
}

function NewsletterSignup() {
  const fetcher = useFetcher<{ok: boolean; message: string; already?: boolean}>();
  const submitting = fetcher.state !== 'idle';
  const result = fetcher.data;
  const subscribed = result?.ok === true;

  return (
    <div className="md:w-72">
      <p className="font-body text-xs uppercase tracking-[0.2em] text-gold/70">
        Stay connected
      </p>

      {subscribed ? (
        <p
          role="status"
          className="mt-4 font-body text-sm leading-relaxed text-parchment/85"
        >
          {result?.message}
        </p>
      ) : (
        <>
          <fetcher.Form
            method="post"
            action="/newsletter"
            className="mt-4 flex items-center gap-3 border-b border-parchment/30 pb-2"
          >
            {/* Honeypot: hidden from real users, catches auto-filling bots.
                Must not be display-toggled by JS so bots still see it. */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="footer-company">Company</label>
              <input
                id="footer-company"
                name="company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>
            <label htmlFor="footer-newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="footer-newsletter-email"
              name="email"
              type="email"
              placeholder="Email address"
              required
              disabled={submitting}
              className={`autofill-on-dark min-w-0 flex-1 border-0 bg-transparent p-0 font-body text-sm text-parchment placeholder-parchment/50 outline-none disabled:opacity-60 ${FOCUS_RING}`}
            />
            <button
              type="submit"
              disabled={submitting}
              className={`shrink-0 font-body text-sm font-medium text-gold transition-colors hover:text-parchment disabled:opacity-60 ${FOCUS_RING}`}
            >
              {submitting ? 'Joining…' : 'Subscribe'}
            </button>
          </fetcher.Form>

          {result && !result.ok ? (
            <p role="alert" className="mt-2 font-body text-xs text-gold">
              {result.message}
            </p>
          ) : (
            <p className="mt-3 font-body text-xs text-parchment/55">
              Occasional notes on new products &amp; restocks. No spam.
            </p>
          )}
        </>
      )}
    </div>
  );
}

function SocialLink({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noreferrer"
      className={`flex items-center gap-2 font-body text-sm text-parchment/80 transition-colors hover:text-gold ${FOCUS_RING}`}
    >
      <span aria-hidden="true" className="text-parchment/60">
        {icon}
      </span>
      {label}
    </a>
  );
}

// Thin-stroke line icons, matching the weight and style already used in Benefits.tsx
function FacebookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M14 8.5h2.5V5.5h-2.5c-2.2 0-4 1.8-4 4V12H8v3h2.5v6.5h3V15H16l.5-3h-3v-2c0-.83.67-1.5 1.5-1.5Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="12" cy="12" r="3.75" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M10.5 9.5v5l4.5-2.5-4.5-2.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

function TiktokIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M14 3.5c.4 2.2 1.9 3.7 4.2 3.9v2.7c-1.5 0-2.9-.5-4.2-1.4v6.4a5.1 5.1 0 1 1-4.4-5.1v2.8a2.3 2.3 0 1 0 1.7 2.3V3.5H14Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FooterMenu({
  menu,
  primaryDomainUrl,
  publicStoreDomain,
}: {
  menu: FooterQuery['menu'] | null | undefined;
  primaryDomainUrl: string;
  publicStoreDomain: string;
}) {
  const items = (menu || FALLBACK_FOOTER_MENU).items;

  return (
    <nav className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 font-body text-sm text-parchment/90 sm:grid-cols-2 md:grid-cols-3">
      {items.map((item) => {
        if (!item.url) return null;
        const url =
          item.url.includes('myshopify.com') ||
          item.url.includes(publicStoreDomain) ||
          item.url.includes(primaryDomainUrl)
            ? new URL(item.url).pathname
            : item.url;
        return (
          <NavLink
            key={item.id}
            to={url}
            prefetch="intent"
            className={`w-fit transition-colors hover:text-gold ${FOCUS_RING}`}
          >
            {item.title}
          </NavLink>
        );
      })}
    </nav>
  );
}

function FooterMenuFallback() {
  return (
    <nav className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 font-body text-sm text-parchment/90 sm:grid-cols-2 md:grid-cols-3">
      {FALLBACK_FOOTER_MENU.items.map((item) => (
        <a
          key={item.id}
          href={item.url}
          className={`w-fit transition-colors hover:text-gold ${FOCUS_RING}`}
        >
          {item.title}
        </a>
      ))}
    </nav>
  );
}

// Used if the "Footer" menu hasn't been created in Shopify admin yet,
// so the site never ships with a broken/empty footer.
const FALLBACK_FOOTER_MENU = {
  id: 'fallback-footer',
  items: [
    {id: 'about-us', title: 'About Us', url: '/pages/about'},
    {
      id: 'shipping-returns',
      title: 'Shipping & Returns',
      url: '/policies/shipping-policy',
    },
    {
      id: 'terms-conditions',
      title: 'Terms & Conditions',
      url: '/policies/terms-of-service',
    },
    {
      id: 'refund-policy',
      title: 'Refund Policy',
      url: '/policies/refund-policy',
    },
    {
      id: 'privacy-policy',
      title: 'Privacy Policy',
      url: '/policies/privacy-policy',
    },
    {id: 'ingredients', title: 'Ingredients', url: '/pages/ingredients'},
    {id: 'legal-notice', title: 'Legal Notice', url: '/pages/legal-notice'},
    {id: 'contact', title: 'Contact', url: '/pages/contact'},
    {id: 'faqs', title: 'FAQs', url: '/pages/faqs'},
  ],
};