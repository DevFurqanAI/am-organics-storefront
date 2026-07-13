import {Link} from 'react-router';
import {Image, Money, Pagination} from '@shopify/hydrogen';
import {urlWithTrackingParams, type RegularSearchReturn} from '~/lib/search';

type SearchItems = RegularSearchReturn['result']['items'];
type PartialSearchResult<ItemType extends keyof SearchItems> = Pick<
  SearchItems,
  ItemType
> &
  Pick<RegularSearchReturn, 'term'>;

type SearchResultsProps = RegularSearchReturn & {
  children: (args: SearchItems & {term: string}) => React.ReactNode;
};

export function SearchResults({
  term,
  result,
  children,
}: Omit<SearchResultsProps, 'error' | 'type'>) {
  if (!result?.total) {
    return null;
  }

  return children({...result.items, term});
}

SearchResults.Articles = SearchResultsArticles;
SearchResults.Pages = SearchResultsPages;
SearchResults.Products = SearchResultsProducts;
SearchResults.Empty = SearchResultsEmpty;

const SECTION_CLASS =
  'mt-10 border-t border-ink/10 pt-8 first:mt-0 first:border-t-0 first:pt-0';
const SECTION_HEADING_CLASS =
  'font-body text-xs uppercase tracking-[0.25em] text-amber/80';
const ROW_LINK_CLASS =
  'flex items-center gap-4 rounded-sm py-3 transition-colors hover:bg-ink/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';

function SearchResultsArticles({
  term,
  articles,
}: PartialSearchResult<'articles'>) {
  if (!articles?.nodes.length) {
    return null;
  }

  return (
    <div className={SECTION_CLASS}>
      <h2 className={SECTION_HEADING_CLASS}>Articles</h2>
      <div className="mt-3">
        {articles?.nodes?.map((article) => {
          const articleUrl = urlWithTrackingParams({
            baseUrl: `/blogs/${article.handle}`,
            trackingParams: article.trackingParameters,
            term,
          });

          return (
            <div key={article.id} className="border-b border-ink/5 last:border-b-0">
              <Link prefetch="intent" to={articleUrl} className={ROW_LINK_CLASS}>
                <span className="font-display text-base text-ink">
                  {article.title}
                </span>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SearchResultsPages({term, pages}: PartialSearchResult<'pages'>) {
  if (!pages?.nodes.length) {
    return null;
  }

  return (
    <div className={SECTION_CLASS}>
      <h2 className={SECTION_HEADING_CLASS}>Pages</h2>
      <div className="mt-3">
        {pages?.nodes?.map((page) => {
          const pageUrl = urlWithTrackingParams({
            baseUrl: `/pages/${page.handle}`,
            trackingParams: page.trackingParameters,
            term,
          });

          return (
            <div key={page.id} className="border-b border-ink/5 last:border-b-0">
              <Link prefetch="intent" to={pageUrl} className={ROW_LINK_CLASS}>
                <span className="font-display text-base text-ink">
                  {page.title}
                </span>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SearchResultsProducts({
  term,
  products,
}: PartialSearchResult<'products'>) {
  if (!products?.nodes.length) {
    return null;
  }

  return (
    <div className={SECTION_CLASS}>
      <h2 className={SECTION_HEADING_CLASS}>Products</h2>
      <Pagination connection={products}>
        {({nodes, isLoading, NextLink, PreviousLink}) => {
          const ItemsMarkup = nodes.map((product) => {
            const productUrl = urlWithTrackingParams({
              baseUrl: `/products/${product.handle}`,
              trackingParams: product.trackingParameters,
              term,
            });

            const price = product?.selectedOrFirstAvailableVariant?.price;
            const compareAtPrice =
              product?.selectedOrFirstAvailableVariant?.compareAtPrice;
            const image = product?.selectedOrFirstAvailableVariant?.image;
            const isOnSale =
              compareAtPrice &&
              price &&
              parseFloat(compareAtPrice.amount) > parseFloat(price.amount);

            return (
              <div key={product.id} className="border-b border-ink/5 last:border-b-0">
                <Link prefetch="intent" to={productUrl} className={ROW_LINK_CLASS}>
                  {image && (
                    <Image
                      data={image}
                      alt={product.title}
                      width={64}
                      height={64}
                      className="h-16 w-16 flex-shrink-0 border border-ink/10 bg-parchment object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base text-ink">
                      {product.title}
                    </p>
                    {price && (
                      <p className="mt-1 font-body text-sm text-ink/60">
                        {isOnSale ? (
                          <span className="text-amber">
                            <Money data={price} />
                          </span>
                        ) : (
                          <Money data={price} />
                        )}
                        {isOnSale && compareAtPrice && (
                          <s className="ml-2 text-ink/40">
                            <Money data={compareAtPrice} />
                          </s>
                        )}
                      </p>
                    )}
                  </div>
                </Link>
              </div>
            );
          });

          return (
            <div>
              <div className="mb-4 flex justify-center">
                <PreviousLink className="font-body text-xs uppercase tracking-[0.2em] text-amber/80 transition-colors hover:text-ink">
                  {isLoading ? 'Loading…' : <span>↑ Load previous</span>}
                </PreviousLink>
              </div>
              <div className="mt-3">{ItemsMarkup}</div>
              <div className="mt-8 flex justify-center">
                <NextLink className="font-body text-xs uppercase tracking-[0.2em] text-amber/80 transition-colors hover:text-ink">
                  {isLoading ? 'Loading…' : <span>Load more ↓</span>}
                </NextLink>
              </div>
            </div>
          );
        }}
      </Pagination>
    </div>
  );
}

function SearchResultsEmpty() {
  return (
    <div className="flex flex-col items-center gap-2 border border-dashed border-ink/15 py-16 text-center">
      <p className="font-body text-sm text-ink/60">
        No results, try a different search.
      </p>
    </div>
  );
}