import {useState} from 'react';
import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/products.$handle';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
} from '@shopify/hydrogen';
import {ProductPrice} from '~/components/ProductPrice';
import {ProductGallery} from '~/components/ProductGallery';
import {ProductForm} from '~/components/ProductForm';
import {AddToCartButton} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';
import {ProductTrustStrip} from '~/components/ProductTrustStrip';
import {HideOverFooter} from '~/components/HideOverFooter';
import {ProductDetailsAccordion} from '~/components/ProductDetailsAccordion';
import {Testimonials} from '~/components/Testimonials';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {buildMeta} from '~/lib/seo';

export const meta: Route.MetaFunction = ({data}) => {
  if (!data?.product) return [];
  const {product, canonicalUrl} = data;
  const variant = product.selectedOrFirstAvailableVariant;

  return [
    ...buildMeta({
      // product.seo.title/description come from the Shopify admin "Search
      // engine listing" fields — they take priority over the raw title
      // because merchandisers use them to hand-tune SERP copy (e.g. adding
      // price or a stronger hook) without touching the on-page H1.
      title: product.seo?.title || product.title,
      description: product.seo?.description || product.description,
      url: canonicalUrl,
      image: variant?.image?.url,
      type: 'product',
    }),
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.title,
        description: product.seo?.description || product.description,
        image: product.images?.nodes?.map((img) => img.url) ?? [],
        sku: variant?.sku || undefined,
        brand: {
          '@type': 'Brand',
          name: product.vendor || 'AM Organics',
        },
        offers: variant
          ? {
              '@type': 'Offer',
              url: canonicalUrl,
              priceCurrency: variant.price.currencyCode,
              price: variant.price.amount,
              availability: variant.availableForSale
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            }
          : undefined,
      },
    },
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {'@type': 'ListItem', position: 1, name: 'Home', item: '/'},
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Shop',
            item: '/collections/all',
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: product.title,
            item: canonicalUrl,
          },
        ],
      },
    },
  ];
};

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  const [{product}] = await Promise.all([
    storefront.query(PRODUCT_QUERY, {
      variables: {handle, selectedOptions: getSelectedProductOptions(request)},
      cache: storefront.CacheLong(),
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  if (!product?.id) {
    throw new Response(null, {status: 404});
  }

  // The API handle might be localized, so redirect to the localized handle
  redirectIfHandleIsLocalized(request, {handle, data: product});

  const url = new URL(request.url);

  return {
    product,
    canonicalUrl: `${url.origin}/products/${product.handle}`,
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context, params}: Route.LoaderArgs) {
  // Put any API calls that is not critical to be available on first page render
  // For example: product reviews, product recommendations, social feeds.

  return {};
}

export default function Product() {
  const {product} = useLoaderData<typeof loader>();

  // Optimistically selects a variant with given available variant information
  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );

  // Sets the search param to the selected variant without navigation
  // only when no search params are set in the url
  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);

  // Get the product options array
  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const {title, descriptionHtml} = product;
  const {open} = useAside();
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="bg-parchment">
      {/* Breadcrumb */}
      <div className="mx-auto max-w-7xl px-6 pt-8">
        <Link
          to="/collections/all"
          className="font-body text-xs uppercase tracking-[0.2em] text-amber/80 hover:text-amber"
        >
          &larr; Back to shop
        </Link>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 py-10 md:grid-cols-2 md:gap-16 md:py-14">
        {/* Gallery */}
        <ProductGallery
          selectedImage={selectedVariant?.image}
          images={product.images?.nodes ?? []}
        />

        {/* Buy box */}
        <div className="pb-24 md:pb-0">
          <p className="animate-rise font-body text-xs uppercase tracking-[0.25em] text-amber/80">
            {product.vendor || 'AM Organics'}
          </p>
          <h1
            className="animate-rise mt-3 font-display text-4xl leading-tight tracking-tight text-ink md:text-5xl"
            style={{animationDelay: '0.08s'}}
          >
            {title}
          </h1>

          <div
            className="animate-rise mt-5 font-display text-2xl text-ink"
            style={{animationDelay: '0.16s'}}
          >
            <ProductPrice
              price={selectedVariant?.price}
              compareAtPrice={selectedVariant?.compareAtPrice}
            />
          </div>

          <p
            className="animate-rise mt-5 max-w-md font-body text-sm leading-relaxed text-ink/70"
            style={{animationDelay: '0.24s'}}
          >
            Apply 2&ndash;3 times a week and most people notice a difference
            within 6&ndash;8 weeks. Suitable for all hair types, for men &amp;
            women &mdash; no fillers, no synthetics.
          </p>

          <ProductForm
            productOptions={productOptions}
            selectedVariant={selectedVariant}
            quantity={quantity}
            onQuantityChange={setQuantity}
          />

          <div className="mt-8">
            <ProductTrustStrip />
          </div>

          <ProductDetailsAccordion descriptionHtml={descriptionHtml} />
        </div>
      </div>

      {/* Mobile sticky add-to-cart bar — hidden once the footer scrolls into view */}
      <HideOverFooter>
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-ink/10 bg-parchment px-6 py-4 md:hidden">
          <div className="font-display text-lg text-ink">
            <ProductPrice
              price={selectedVariant?.price}
              compareAtPrice={selectedVariant?.compareAtPrice}
            />
          </div>
          <AddToCartButton
            disabled={!selectedVariant || !selectedVariant.availableForSale}
            onClick={() => open('cart')}
            lines={
              selectedVariant
                ? [
                    {
                      merchandiseId: selectedVariant.id,
                      quantity,
                      selectedVariant,
                    },
                  ]
                : []
            }
            className="shrink-0 bg-gold px-8 py-3.5 font-body text-sm font-medium uppercase tracking-[0.15em] text-ink shadow-[0_10px_28px_-12px_rgba(201,164,76,0.6)] transition-all duration-200 hover:bg-amber hover:text-parchment active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            {selectedVariant?.availableForSale ? 'Add to cart' : 'Sold out'}
          </AddToCartButton>
        </div>
      </HideOverFooter>

      <Testimonials />

      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </div>
  );
}

const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
` as const;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    descriptionHtml
    description
    encodedVariantExistence
    encodedVariantAvailability
    images(first: 10) {
      nodes {
        __typename
        id
        url
        altText
        width
        height
      }
    }
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    adjacentVariants (selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    seo {
      description
      title
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
` as const;

const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
` as const;