import {Money} from '@shopify/hydrogen';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';

export function ProductPrice({
  price,
  compareAtPrice,
}: {
  price?: MoneyV2;
  compareAtPrice?: MoneyV2 | null;
}) {
  const isOnSale =
    compareAtPrice != null &&
    price != null &&
    parseFloat(compareAtPrice.amount) > parseFloat(price.amount);

  if (isOnSale && compareAtPrice && price) {
    const percentOff = Math.round(
      ((parseFloat(compareAtPrice.amount) - parseFloat(price.amount)) /
        parseFloat(compareAtPrice.amount)) *
        100,
    );

    return (
      <div
        aria-label="Price"
        role="group"
        className="flex flex-wrap items-baseline gap-3"
      >
        <span className="text-amber">
          <Money data={price} />
        </span>
        <s className="font-body text-lg text-ink/40">
          <Money data={compareAtPrice} />
        </s>
        {percentOff > 0 && (
          <span className="rounded-sm bg-amber/10 px-2 py-0.5 font-body text-xs font-medium uppercase tracking-wider text-amber">
            Save {percentOff}%
          </span>
        )}
      </div>
    );
  }

  return (
    <div aria-label="Price" role="group">
      {price ? <Money data={price} /> : <span>&nbsp;</span>}
    </div>
  );
}