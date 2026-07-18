import {Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import type {
  ProductItemFragment,
  CollectionItemFragment,
} from 'storefrontapi.generated';
import {useVariantUrl} from '~/lib/variants';

export function ProductItem({
  product,
  loading,
}: {
  product: CollectionItemFragment | ProductItemFragment;
  loading?: 'eager' | 'lazy';
}) {
  const variantUrl = useVariantUrl(product.handle);
  const image = product.featuredImage;
  const {minVariantPrice, maxVariantPrice} = product.priceRange;
  const isRange = minVariantPrice.amount !== maxVariantPrice.amount;
  const isSoldOut = product.availableForSale === false;

  return (
    <Link
      className="group block rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      key={product.id}
      prefetch="intent"
      to={variantUrl}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-sm border border-ink/10 bg-parchment shadow-[0_20px_45px_-28px_rgba(92,58,33,0.4)] transition-shadow duration-300 group-hover:shadow-[0_32px_60px_-24px_rgba(92,58,33,0.55)]">
        {isSoldOut && (
          <span className="absolute left-3 top-3 z-10 bg-ink px-2.5 py-1 font-body text-[11px] uppercase tracking-wider text-parchment">
            Sold out
          </span>
        )}
        {image ? (
          <Image
            alt={image.altText || product.title}
            aspectRatio="1/1"
            data={image}
            loading={loading}
            sizes="(min-width: 45em) 400px, 100vw"
            className={`h-full w-full object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.06] ${
              isSoldOut ? 'opacity-50' : ''
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-ink/5 font-body text-xs uppercase tracking-wider text-ink/50">
            No image
          </div>
        )}

        {/* Slide-up affordance on hover */}
        {!isSoldOut && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-ink/85 py-3 text-center backdrop-blur-sm transition-transform duration-300 ease-out group-hover:translate-y-0">
            <span className="font-body text-xs uppercase tracking-[0.2em] text-parchment">
              View product
            </span>
          </div>
        )}
      </div>

      <div className="mt-4">
        <h3
          className={`font-display text-lg leading-snug transition-colors group-hover:text-amber ${
            isSoldOut ? 'text-ink/50' : 'text-ink'
          }`}
        >
          {product.title}
        </h3>
        <p className="mt-1 font-display text-base text-ink/90">
          {isRange && !isSoldOut && (
            <span className="mr-1 font-body text-[11px] uppercase tracking-wider text-ink/60">
              From
            </span>
          )}
          <Money data={minVariantPrice} />
        </p>
      </div>
    </Link>
  );
}
