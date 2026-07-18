import {Analytics, getShopAnalytics, useNonce} from '@shopify/hydrogen';
import {
  Outlet,
  useRouteError,
  isRouteErrorResponse,
  type ShouldRevalidateFunction,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
} from 'react-router';
import type {Route} from './+types/root';
import favicon from '~/assets/favicon.png';
import {FOOTER_QUERY, HEADER_QUERY} from '~/lib/fragments';
import resetStyles from '~/styles/reset.css?url';
import tailwindCss from './styles/tailwind.css?url';
import {PageLayout} from './components/PageLayout';
import {TopLoadingBar} from './components/TopLoadingBar';
import {SITE_NAME} from '~/lib/seo';

export type RootLoader = typeof loader;

// Organization schema is site-wide (every page benefits from it, and it's
// how Google resolves the brand panel / sitelinks search box), so it lives
// on the root route rather than being repeated per-page.
// NOTE: Site-wide Organization structured data is intentionally NOT returned
// here. In React Router, a leaf route's `meta` REPLACES the root meta, so
// anything returned from the root meta is dropped on every page that defines
// its own meta (which is all of them). The Organization schema is instead
// rendered as a <script> in the App component below, so it appears on every
// page regardless of route-level meta.

/**
 * This is important to avoid re-fetching root queries on sub-navigations
 */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  formMethod,
  currentUrl,
  nextUrl,
}) => {
  // revalidate when a mutation is performed e.g add to cart, login...
  if (formMethod && formMethod !== 'GET') return true;

  // revalidate when manually revalidating via useRevalidator
  if (currentUrl.toString() === nextUrl.toString()) return true;

  // Defaulting to no revalidation for root loader data to improve performance.
  // When using this feature, you risk your UI getting out of sync with your server.
  // Use with caution. If you are uncomfortable with this optimization, update the
  // line below to `return defaultShouldRevalidate` instead.
  // For more details see: https://remix.run/docs/en/main/route/should-revalidate
  return false;
};

/**
 * The main and reset stylesheets are added in the Layout component
 * to prevent a bug in development HMR updates.
 *
 * This avoids the "failed to execute 'insertBefore' on 'Node'" error
 * that occurs after editing and navigating to another page.
 *
 * It's a temporary fix until the issue is resolved.
 * https://github.com/remix-run/remix/issues/9242
 */
export function links() {
  return [
    {
      rel: 'preconnect',
      href: 'https://cdn.shopify.com',
    },
    {
      rel: 'preconnect',
      href: 'https://shop.app',
    },
    {rel: 'icon', type: 'image/png', href: favicon},
    {rel: 'apple-touch-icon', href: '/logo.png'},
    {
      rel: 'preconnect',
      href: 'https://fonts.googleapis.com',
    },
    {
      rel: 'preconnect',
      href: 'https://fonts.gstatic.com',
      crossOrigin: 'anonymous',
    },
    {
      // Only the weights actually used in the codebase are requested here
      // (font-normal/400, font-medium/500, font-semibold/600 — font-bold/700
      // is never used by either family), which trims the download.
      //
      // `display=swap`: for a premium brand the on-brand face (Fraunces)
      // must always render — `display=optional` would leave first-time
      // visitors on slow connections seeing a system serif for that render,
      // undercutting the whole look. `swap` guarantees the webfont paints
      // once it arrives; the preconnect above keeps that window short.
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap',
    }
  ];
}

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  const {storefront, env} = args.context;

  return {
    ...deferredData,
    ...criticalData,
    origin: new URL(args.request.url).origin,
    publicStoreDomain: env.PUBLIC_STORE_DOMAIN,
    shop: getShopAnalytics({
      storefront,
      publicStorefrontId: env.PUBLIC_STOREFRONT_ID,
    }),
    consent: {
      checkoutDomain: env.PUBLIC_CHECKOUT_DOMAIN,
      storefrontAccessToken: env.PUBLIC_STOREFRONT_API_TOKEN,
      withPrivacyBanner: false,
      // localize the privacy banner
      country: args.context.storefront.i18n.country,
      language: args.context.storefront.i18n.language,
    },
  };
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context}: Route.LoaderArgs) {
  const {storefront} = context;

  const [header] = await Promise.all([
    storefront.query(HEADER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        headerMenuHandle: 'main-menu', // Adjust to your header menu handle
      },
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  return {header};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  const {storefront, customerAccount, cart} = context;

  // defer the footer query (below the fold)
  const footer = storefront
    .query(FOOTER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        footerMenuHandle: 'footer', // Adjust to your footer menu handle
      },
    })
    .catch((error: Error) => {
      // Log query errors, but don't throw them so the page can still render
      console.error(error);
      return null;
    });
  return {
    cart: cart.get(),
    isLoggedIn: customerAccount.isLoggedIn(),
    footer,
  };
}

export function Layout({children}: {children?: React.ReactNode}) {
  const nonce = useNonce();

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta name="theme-color" content="#F7F3E8" />
        <link rel="stylesheet" href={tailwindCss}></link>
        <link rel="stylesheet" href={resetStyles}></link>
        <Meta />
        <Links />
        {/* Without JS the IntersectionObserver never runs, so scroll-reveal
            elements would stay at their hidden opacity:0. Force them visible
            for no-JS visitors (and as a hydration safety net). */}
        <noscript>
          <style nonce={nonce}>{`.reveal{opacity:1 !important;transform:none !important;}`}</style>
        </noscript>
      </head>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded focus:bg-gold focus:px-4 focus:py-2 focus:font-body focus:text-sm focus:font-medium focus:text-ink"
        >
          Skip to content
        </a>
        <TopLoadingBar />
        {children}
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App() {
  const data = useRouteLoaderData<RootLoader>('root');
  const nonce = useNonce();

  if (!data) {
    return <Outlet />;
  }

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: data.origin,
    logo: `${data.origin}/logo.png`,
    sameAs: [
      'https://www.facebook.com/profile.php?id=61589528787670',
      'https://www.instagram.com/amorganicsmtn',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: '+92-302-3534440',
      email: 'info@amorganics.pk',
      areaServed: 'PK',
      availableLanguage: ['en', 'ur'],
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Multan',
      addressRegion: 'Punjab',
      addressCountry: 'PK',
    },
  };

  return (
    <Analytics.Provider cart={data.cart} shop={data.shop} consent={data.consent}>
      {/* Site-wide brand entity — rendered here (not in root meta) so it
          survives route-level meta overrides and appears on every page. */}
      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{__html: JSON.stringify(organizationSchema)}}
      />
      <PageLayout {...data}>
        <Outlet />
      </PageLayout>
    </Analytics.Provider>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  let errorMessage = 'Unknown error';
  let errorStatus = 500;

  if (isRouteErrorResponse(error)) {
    errorMessage = error?.data?.message ?? error.data;
    errorStatus = error.status;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  const isNotFound = errorStatus === 404;

  // Raw error text (stack traces, GraphQL errors, etc.) is only useful to
  // us during development — showing it to customers in production is both
  // unpolished and a minor info leak, so it's gated behind the same env
  // check React Router itself uses for its default error overlay.
  const showRawError =
    import.meta.env.DEV && Boolean(errorMessage) && !isNotFound;

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-parchment px-6 py-24">
      <div className="mx-auto max-w-lg text-center">
        <p className="font-body text-xs uppercase tracking-[0.25em] text-amber">
          {isNotFound ? 'Page not found' : 'Something went wrong'}
        </p>

        <h1 className="mt-4 font-display text-5xl leading-tight tracking-tight text-ink md:text-6xl">
          {isNotFound ? "This page wandered off." : 'Oops, that\u2019s on us.'}
        </h1>

        <p className="mt-5 font-body text-sm leading-relaxed text-ink/70">
          {isNotFound
            ? "We couldn't find what you were looking for. It may have moved, or the link might be out of date."
            : "The page hit an unexpected error. Please try again, and if it keeps happening, reach out and we'll sort it out."}
        </p>

        <div className="mt-9 flex items-center justify-center gap-6">
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-sm bg-gold px-7 py-3.5 font-body text-sm font-medium text-ink transition-colors hover:bg-amber hover:text-parchment focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            Back to home
          </a>
          <a
            href="/pages/contact"
            className="rounded-sm font-body text-sm text-ink/70 underline decoration-amber/40 underline-offset-4 transition-colors hover:text-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            Contact us
          </a>
        </div>

        {showRawError && (
          <pre className="mt-10 overflow-x-auto rounded-sm border border-ink/10 bg-ink/[0.03] p-4 text-left font-body text-xs text-ink/60">
            {errorMessage}
          </pre>
        )}
      </div>
    </div>
  );
}