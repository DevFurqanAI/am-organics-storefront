import {Await, Link} from 'react-router';
import {Suspense, useId} from 'react';
import type {
  CartApiQueryFragment,
  FooterQuery,
  HeaderQuery,
} from 'storefrontapi.generated';
import {Aside} from '~/components/Aside';
import {Footer} from '~/components/Footer';
import {Header, HeaderMenu} from '~/components/Header';
import {CartMain} from '~/components/CartMain';
import {
  SEARCH_ENDPOINT,
  SearchFormPredictive,
} from '~/components/SearchFormPredictive';
import {SearchResultsPredictive} from '~/components/SearchResultsPredictive';

interface PageLayoutProps {
  cart: Promise<CartApiQueryFragment | null>;
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  children?: React.ReactNode;
}

export function PageLayout({
  cart,
  children = null,
  footer,
  header,
  isLoggedIn,
  publicStoreDomain,
}: PageLayoutProps) {
  return (
    <Aside.Provider>
      <CartAside cart={cart} />
      <SearchAside />
      <MobileMenuAside header={header} publicStoreDomain={publicStoreDomain} />
      {header && (
        <Header
          header={header}
          cart={cart}
          isLoggedIn={isLoggedIn}
          publicStoreDomain={publicStoreDomain}
        />
      )}
      <main id="main-content">{children}</main>
      <Footer
        footer={footer}
        header={header}
        publicStoreDomain={publicStoreDomain}
      />
    </Aside.Provider>
  );
}

function CartAside({cart}: {cart: PageLayoutProps['cart']}) {
  return (
    <Aside type="cart" heading="CART">
      <Suspense fallback={<p>Loading cart ...</p>}>
        <Await resolve={cart}>
          {(cart) => {
            return <CartMain cart={cart} layout="aside" />;
          }}
        </Await>
      </Suspense>
    </Aside>
  );
}

function SearchAside() {
  const queriesDatalistId = useId();
  return (
    <Aside type="search" heading="SEARCH">
      <div className="font-body">
        <SearchFormPredictive>
          {({fetchResults, goToSearch, inputRef}) => (
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
                  <path
                    d="M20 20l-3.5-3.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <input
                name="q"
                onChange={fetchResults}
                onFocus={fetchResults}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    goToSearch();
                  }
                }}
                placeholder="Search products, ingredients…"
                ref={inputRef}
                type="search"
                list={queriesDatalistId}
                className="w-full border border-ink/15 bg-parchment py-2.5 pl-10 pr-3 font-body text-sm text-ink placeholder-ink/40 outline-none transition-colors focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold/40"
              />
            </div>
          )}
        </SearchFormPredictive>

        <SearchResultsPredictive>
          {({items, total, term, state, closeSearch}) => {
            const {articles, collections, pages, products, queries} = items;

            if (!term.current) {
              return <SearchSuggestions closeSearch={closeSearch} />;
            }

            if (state === 'loading') {
              return <SearchSkeleton />;
            }

            if (!total) {
              return <SearchResultsPredictive.Empty term={term} />;
            }

            return (
              <>
                <SearchResultsPredictive.Queries
                  queries={queries}
                  queriesDatalistId={queriesDatalistId}
                />
                <SearchResultsPredictive.Products
                  products={products}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Collections
                  collections={collections}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Pages
                  pages={pages}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Articles
                  articles={articles}
                  closeSearch={closeSearch}
                  term={term}
                />
                {term.current && total ? (
                  <Link
                    onClick={closeSearch}
                    to={`${SEARCH_ENDPOINT}?q=${term.current}`}
                    className="mt-6 flex items-center justify-center gap-2 border-t border-ink/10 pt-5 font-body text-xs uppercase tracking-[0.2em] text-amber transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    View all results for <q>{term.current}</q>
                    <span aria-hidden="true">→</span>
                  </Link>
                ) : null}
              </>
            );
          }}
        </SearchResultsPredictive>
      </div>
    </Aside>
  );
}

// Shown in the search drawer before anything is typed, so it never sits empty.
function SearchSuggestions({closeSearch}: {closeSearch: () => void}) {
  const suggestions = [
    {label: 'Shop the oil', to: '/collections/all'},
    {label: 'Ingredients', to: '/pages/ingredients'},
    {label: 'How to use & FAQs', to: '/pages/faqs'},
    {label: 'Shipping & returns', to: '/policies/shipping-policy'},
  ];

  return (
    <div className="mt-6">
      <h5 className="font-body text-xs uppercase tracking-[0.2em] text-amber/80">
        Popular
      </h5>
      <ul className="mt-2 flex flex-col">
        {suggestions.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              onClick={closeSearch}
              prefetch="intent"
              className="flex items-center justify-between rounded-sm py-2.5 font-body text-sm text-ink transition-colors hover:text-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <span>{item.label}</span>
              <span aria-hidden="true" className="text-gold">
                &rarr;
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Placeholder rows while predictive results are loading.
function SearchSkeleton() {
  return (
    <div className="mt-6 space-y-3" aria-hidden="true">
      {['a', 'b', 'c', 'd'].map((k) => (
        <div key={k} className="flex items-center gap-3">
          <div className="h-12 w-12 shrink-0 animate-pulse rounded-sm bg-ink/10" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-2/3 animate-pulse rounded bg-ink/10" />
            <div className="h-2.5 w-1/3 animate-pulse rounded bg-ink/10" />
          </div>
        </div>
      ))}
    </div>
  );
}

function MobileMenuAside({
  header,
  publicStoreDomain,
}: {
  header: PageLayoutProps['header'];
  publicStoreDomain: PageLayoutProps['publicStoreDomain'];
}) {
  return (
    header.menu &&
    header.shop.primaryDomain?.url && (
      <Aside type="mobile" heading="MENU">
        <HeaderMenu
          menu={header.menu}
          viewport="mobile"
          primaryDomainUrl={header.shop.primaryDomain.url}
          publicStoreDomain={publicStoreDomain}
        />
      </Aside>
    )
  );
}