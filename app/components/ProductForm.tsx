import {Link, useNavigate} from 'react-router';
import {type MappedProductOptions} from '@shopify/hydrogen';
import type {
  Maybe,
  ProductOptionValueSwatch,
} from '@shopify/hydrogen/storefront-api-types';
import {AddToCartButton} from './AddToCartButton';
import {BuyNowButton} from './BuynowButton';
import {useAside} from './Aside';
import type {ProductFragment} from 'storefrontapi.generated';

// Free-delivery threshold (PKR) — keep in sync with the Shipping Policy and
// the ProductTrustStrip copy.
const FREE_DELIVERY_THRESHOLD = 2499;

const PAYMENT_METHODS = [
  'Cash on Delivery',
  'JazzCash',
  'Easypaisa',
  'Bank Transfer',
  'Visa',
  'Mastercard',
];

export function ProductForm({
  productOptions,
  selectedVariant,
  quantity,
  onQuantityChange,
}: {
  productOptions: MappedProductOptions[];
  selectedVariant: ProductFragment['selectedOrFirstAvailableVariant'];
  quantity: number;
  onQuantityChange: (quantity: number) => void;
}) {
  const navigate = useNavigate();
  const {open} = useAside();

  const available = Boolean(selectedVariant?.availableForSale);
  const price = selectedVariant?.price;

  return (
    <div>
      {productOptions.map((option) => {
        // If there is only a single value in the option values, don't display the option
        if (option.optionValues.length === 1) return null;

        return (
          <div key={option.name} className="mt-7">
            <h3 className="font-body text-xs uppercase tracking-[0.2em] text-ink/65">
              {option.name}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {option.optionValues.map((value) => {
                const {
                  name,
                  handle,
                  variantUriQuery,
                  selected,
                  available: optionAvailable,
                  exists,
                  isDifferentProduct,
                  swatch,
                } = value;

                const pillClass = `border px-5 py-2.5 font-body text-sm transition-all duration-150 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                  selected
                    ? 'border-gold bg-ink text-parchment'
                    : 'border-ink/20 text-ink hover:border-gold'
                } ${optionAvailable ? '' : 'cursor-not-allowed opacity-30 line-through'}`;

                if (isDifferentProduct) {
                  // SEO
                  // When the variant is a combined listing child product
                  // that leads to a different url, we need to render it
                  // as an anchor tag
                  return (
                    <Link
                      key={option.name + name}
                      prefetch="intent"
                      preventScrollReset
                      replace
                      to={`/products/${handle}?${variantUriQuery}`}
                      className={pillClass}
                    >
                      <ProductOptionSwatch swatch={swatch} name={name} />
                    </Link>
                  );
                } else {
                  // SEO
                  // When the variant is an update to the search param,
                  // render it as a button with javascript navigating to
                  // the variant so that SEO bots do not index these as
                  // duplicated links
                  return (
                    <button
                      type="button"
                      key={option.name + name}
                      className={pillClass}
                      disabled={!exists}
                      onClick={() => {
                        if (!selected) {
                          void navigate(`?${variantUriQuery}`, {
                            replace: true,
                            preventScrollReset: true,
                          });
                        }
                      }}
                    >
                      <ProductOptionSwatch swatch={swatch} name={name} />
                    </button>
                  );
                }
              })}
            </div>
          </div>
        );
      })}

      {/* Stock status */}
      <p
        className={`mt-7 flex items-center gap-2 font-body text-sm ${
          available ? 'text-sage' : 'text-amber'
        }`}
      >
        <span
          aria-hidden="true"
          className={`h-2 w-2 rounded-full ${
            available ? 'bg-sage' : 'bg-amber'
          }`}
        />
        {available ? 'In stock — ready to ship' : 'Currently sold out'}
      </p>

      {/* Quantity stepper */}
      <div className="mt-6">
        <h3 className="font-body text-xs uppercase tracking-[0.2em] text-ink/65">
          Quantity
        </h3>
        <div className="mt-3 inline-flex items-center border border-ink/20">
          <button
            type="button"
            onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className="flex h-11 w-11 items-center justify-center font-body text-lg text-ink transition-colors hover:bg-ink/5 disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            &#8722;
          </button>
          <span
            aria-live="polite"
            className="w-12 text-center font-body text-sm tabular-nums text-ink"
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => onQuantityChange(quantity + 1)}
            aria-label="Increase quantity"
            className="flex h-11 w-11 items-center justify-center font-body text-lg text-ink transition-colors hover:bg-ink/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            &#43;
          </button>
        </div>
      </div>

      {/* Bulk-discount nudge — tiers correspond to the SAVE5 / SAVE15 codes */}
      <p className="mt-4 font-body text-sm text-amber">
        {quantity >= 3
          ? 'Use code SAVE15 at checkout for 15% off 3+ bottles.'
          : quantity === 2
            ? 'Use SAVE5 for 5% off — or add 1 more and use SAVE15 for 15% off.'
            : 'Buy 2 and save 5% (SAVE5), or 3+ and save 15% (SAVE15).'}
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <AddToCartButton
          disabled={!selectedVariant || !available}
          onClick={() => {
            open('cart');
          }}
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
          className="w-full flex-1 border border-gold bg-gold px-7 py-4 font-body text-sm font-medium uppercase tracking-[0.15em] text-ink shadow-[0_14px_32px_-14px_rgba(201,164,76,0.6)] transition-all duration-200 hover:bg-transparent hover:text-ink hover:shadow-none active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {available ? 'Add to cart' : 'Sold out'}
        </AddToCartButton>

        {available && selectedVariant && (
          <BuyNowButton
            disabled={!selectedVariant}
            lines={[
              {
                merchandiseId: selectedVariant.id,
                quantity,
                selectedVariant,
              },
            ]}
            className="w-full flex-1 border border-ink bg-ink px-7 py-4 font-body text-sm font-medium uppercase tracking-[0.15em] text-parchment transition-all duration-200 hover:bg-transparent hover:text-ink active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          />
        )}
      </div>

      {/* Progress toward free delivery */}
      {price && price.currencyCode === 'PKR' && (
        <FreeDeliveryMeter amount={parseFloat(price.amount) * quantity} />
      )}

      {/* Accepted payment methods */}
      <div className="mt-7 border-t border-ink/10 pt-5">
        <p className="font-body text-xs uppercase tracking-[0.2em] text-ink/50">
          Payment options
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {PAYMENT_METHODS.map((method) => (
            <span
              key={method}
              className="border border-ink/15 px-3 py-1 font-body text-xs text-ink/70"
            >
              {method}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function FreeDeliveryMeter({amount}: {amount: number}) {
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - amount);
  const pct = Math.min(100, (amount / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <div className="mt-6">
      <p className="font-body text-xs text-ink/70">
        {remaining > 0
          ? `Add Rs. ${remaining.toLocaleString('en-US')} more for free delivery`
          : 'Your order qualifies for free delivery.'}
      </p>
      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-ink/10">
        <div
          className="h-full rounded-full bg-gold transition-all duration-500"
          style={{width: `${pct}%`}}
        />
      </div>
    </div>
  );
}

function ProductOptionSwatch({
  swatch,
  name,
}: {
  swatch?: Maybe<ProductOptionValueSwatch> | undefined;
  name: string;
}) {
  const image = swatch?.image?.previewImage?.url;
  const color = swatch?.color;

  if (!image && !color) return name;

  return (
    <span
      aria-label={name}
      className="inline-block h-4 w-4 rounded-full border border-ink/20 align-middle"
      style={{
        backgroundColor: color || 'transparent',
      }}
    >
      {!!image && <img src={image} alt={name} className="h-full w-full rounded-full object-cover" />}
    </span>
  );
}
