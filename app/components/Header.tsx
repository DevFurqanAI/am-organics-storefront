import {Suspense, useEffect, useState} from 'react';
import {Await, NavLink, useAsyncValue} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';

interface HeaderProps {
  header: HeaderQuery;
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
}

type Viewport = 'desktop' | 'mobile';

// Shared focus-visible treatment for every interactive element in the header,
// since none of them can rely on the browser default outline (removed by hover
// color-only styling below) and none of them were consistent before.
const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';

// True once the page has scrolled past the hero. Used to tighten the header
// and add a hairline shadow, so the bar reads as "static furniture" at rest
// and "in front of content" once something is happening underneath it —
// rather than looking identical (and slightly inert) in both states.
function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);
  return scrolled;
}

export function Header({
  header,
  isLoggedIn,
  cart,
  publicStoreDomain,
}: HeaderProps) {
  const {menu} = header;
  const scrolled = useScrolled();

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-parchment/95 backdrop-blur transition-[border-color,box-shadow,padding] duration-300 ${
        scrolled
          ? 'border-ink/10 shadow-[0_1px_0_0_rgba(15,27,15,0.04),0_8px_24px_-16px_rgba(15,27,15,0.35)]'
          : 'border-transparent shadow-none'
      }`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between px-6 transition-[padding] duration-300 ${
          scrolled ? 'py-3' : 'py-5'
        }`}
      >
        {/* Brand mark only — the wordmark lives inside the logo asset itself */}
        <NavLink
          prefetch="intent"
          to="/"
          end
          className={`flex shrink-0 items-center rounded-sm ${FOCUS_RING}`}
        >
          <img
            src="/logo.png"
            alt="AM Organics"
            className={`w-auto object-contain transition-[height] duration-300 ${
              scrolled ? 'h-8 md:h-9' : 'h-9 md:h-11'
            }`}
          />
        </NavLink>

        {/* Hairline separates the brand mark from the navigation, giving the
            logo its own quiet zone instead of butting straight into text */}
        <span
          aria-hidden="true"
          className="mx-8 hidden h-6 w-px shrink-0 bg-ink/10 md:block"
        />

        <div className="hidden flex-1 md:block">
          <HeaderMenu
            menu={menu}
            viewport="desktop"
            primaryDomainUrl={header.shop.primaryDomain.url}
            publicStoreDomain={publicStoreDomain}
          />
        </div>

        <span
          aria-hidden="true"
          className="mx-8 hidden h-6 w-px shrink-0 bg-ink/10 md:block"
        />

        <HeaderCtas isLoggedIn={isLoggedIn} cart={cart} />
      </div>
    </header>
  );
}

export function HeaderMenu({
  menu,
  primaryDomainUrl,
  viewport,
  publicStoreDomain,
}: {
  menu: HeaderProps['header']['menu'];
  primaryDomainUrl: HeaderProps['header']['shop']['primaryDomain']['url'];
  viewport: Viewport;
  publicStoreDomain: HeaderProps['publicStoreDomain'];
}) {
  const {close} = useAside();

  // Nav links borrow the eyebrow typography used throughout the rest of the
  // site (uppercase, wide tracking) instead of plain small sans text, so the
  // header reads as designed rather than a default component-library navbar.
  // The underline is a real element that grows from 0 width on hover/active,
  // not just a color swap, which is what makes it feel considered.
  const linkClass = ({isActive}: {isActive: boolean}) =>
    `group relative inline-flex items-center py-1 font-body text-xs uppercase tracking-[0.16em] transition-colors ${FOCUS_RING} rounded-sm ${
      isActive ? 'text-ink' : 'text-ink/60 hover:text-ink'
    }`;

  const underlineClass = (isActive: boolean) =>
    `pointer-events-none absolute -bottom-0.5 left-0 h-px bg-gold transition-all duration-300 ease-out ${
      isActive ? 'w-full' : 'w-0 group-hover:w-full'
    }`;

  const items = (menu || FALLBACK_HEADER_MENU).items;

  if (viewport === 'mobile') {
    return (
      <nav className="flex flex-col gap-1" role="navigation">
        {items.map((item) => {
          if (!item.url) return null;
          const url =
            item.url.includes('myshopify.com') ||
            item.url.includes(publicStoreDomain) ||
            item.url.includes(primaryDomainUrl)
              ? new URL(item.url).pathname
              : item.url;
          return (
            // No `end` here: a link to a section root (e.g. /collections)
            // should stay highlighted while browsing anything nested under it
            // (e.g. /collections/all), so people keep their sense of place.
            <NavLink
              className={linkClass}
              key={item.id}
              onClick={close}
              prefetch="intent"
              to={url}
            >
              {({isActive}) => (
                <>
                  {item.title}
                  <span aria-hidden="true" className={underlineClass(isActive)} />
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="flex items-center justify-center gap-9" role="navigation">
      {items.map((item) => {
        if (!item.url) return null;
        const url =
          item.url.includes('myshopify.com') ||
          item.url.includes(publicStoreDomain) ||
          item.url.includes(primaryDomainUrl)
            ? new URL(item.url).pathname
            : item.url;
        return (
          // Same reasoning as above: no `end`, so the nav reflects where
          // the person actually is once they're a level deep.
          <NavLink className={linkClass} key={item.id} prefetch="intent" to={url}>
            {({isActive}) => (
              <>
                {item.title}
                <span aria-hidden="true" className={underlineClass(isActive)} />
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

function HeaderCtas({
  isLoggedIn,
  cart,
}: Pick<HeaderProps, 'isLoggedIn' | 'cart'>) {
  return (
    <nav className="flex shrink-0 items-center gap-5 md:gap-6" role="navigation">
      <NavLink
        prefetch="intent"
        to="/account"
        aria-label="Account"
        className={`inline-flex items-center rounded-sm text-ink/60 transition-colors hover:text-amber ${FOCUS_RING}`}
      >
        <span className="hidden font-body text-xs uppercase tracking-[0.16em] md:inline">
          <Suspense fallback="Sign in">
            <Await resolve={isLoggedIn} errorElement="Sign in">
              {(isLoggedIn) => (isLoggedIn ? 'Account' : 'Sign in')}
            </Await>
          </Suspense>
        </span>
        <AccountIcon className="md:hidden" />
      </NavLink>
      <SearchToggle />
      <CartToggle cart={cart} />
      <HeaderMenuMobileToggle />
    </nav>
  );
}

function AccountIcon({className = ''}: {className?: string}) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      className={className}
    >
      <circle cx="10" cy="6.5" r="3.25" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M3.5 17.5c1.2-3.2 3.9-5 6.5-5s5.3 1.8 6.5 5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HeaderMenuMobileToggle() {
  const {open} = useAside();
  return (
    <button
      type="button"
      aria-label="Open menu"
      className={`rounded-sm text-ink md:hidden ${FOCUS_RING}`}
      onClick={() => open('mobile')}
    >
      <svg width="22" height="16" viewBox="0 0 22 16" fill="none">
        <path d="M0 1H22M0 8H22M0 15H22" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </button>
  );
}

function SearchToggle() {
  const {open} = useAside();
  return (
    <button
      type="button"
      aria-label="Search"
      className={`inline-flex items-center rounded-sm text-ink/60 transition-colors hover:text-amber ${FOCUS_RING}`}
      onClick={() => open('search')}
    >
      <span className="hidden font-body text-xs uppercase tracking-[0.16em] md:inline">
        Search
      </span>
      <SearchIcon className="md:hidden" />
    </button>
  );
}

function SearchIcon({className = ''}: {className?: string}) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      className={className}
    >
      <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M17 17l-3.5-3.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CartIcon({className = ''}: {className?: string}) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      className={className}
    >
      <path
        d="M4 6h12l-0.8 10.5H4.8L4 6Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M7 6V5a3 3 0 0 1 6 0v1"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CartBadge({count}: {count: number}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();

  return (
    <a
      href="/cart"
      aria-label={count > 0 ? `Cart, ${count} items` : 'Cart, empty'}
      className={`relative inline-flex items-center rounded-sm text-ink/60 transition-colors hover:text-amber ${FOCUS_RING}`}
      onClick={(e) => {
        e.preventDefault();
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: window.location.href || '',
        } as CartViewPayload);
      }}
    >
      <span className="hidden font-body text-xs uppercase tracking-[0.16em] md:inline">
        {count > 0 ? `Cart (${count})` : 'Cart'}
      </span>
      <span className="relative md:hidden">
        <CartIcon />
        {count > 0 && (
          <span className="absolute -right-2 -top-2 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-gold px-1 font-body text-[10px] font-medium leading-none text-ink">
            {count}
          </span>
        )}
      </span>
    </a>
  );
}

function CartToggle({cart}: Pick<HeaderProps, 'cart'>) {
  return (
    <Suspense fallback={<CartBadge count={0} />}>
      <Await resolve={cart}>
        <CartBanner />
      </Await>
    </Suspense>
  );
}

function CartBanner() {
  const originalCart = useAsyncValue() as CartApiQueryFragment | null;
  const cart = useOptimisticCart(originalCart);
  return <CartBadge count={cart?.totalQuantity ?? 0} />;
}

const FALLBACK_HEADER_MENU = {
  id: 'gid://shopify/Menu/199655587896',
  items: [
    {
      id: 'gid://shopify/MenuItem/000000000000',
      resourceId: null,
      tags: [],
      title: 'Home',
      type: 'HTTP',
      url: '/',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609500728',
      resourceId: null,
      tags: [],
      title: 'Collections',
      type: 'HTTP',
      url: '/collections',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609533496',
      resourceId: null,
      tags: [],
      title: 'Blog',
      type: 'HTTP',
      url: '/blogs/journal',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609566264',
      resourceId: null,
      tags: [],
      title: 'Policies',
      type: 'HTTP',
      url: '/policies',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609599032',
      resourceId: 'gid://shopify/Page/92591030328',
      tags: [],
      title: 'About',
      type: 'PAGE',
      url: '/pages/about',
      items: [],
    },
  ],
};