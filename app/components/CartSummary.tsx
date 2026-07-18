import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {CartLayout} from '~/components/CartMain';
import {Money, type OptimisticCart} from '@shopify/hydrogen';
import {useId} from 'react';

type CartSummaryProps = {
  cart: OptimisticCart<CartApiQueryFragment | null>;
  layout: CartLayout;
};

// Keep in sync with the Shipping Policy and ProductForm meter.
const FREE_DELIVERY_THRESHOLD = 2499;

export function CartSummary({cart, layout}: CartSummaryProps) {
  const className =
    layout === 'page'
      ? 'mt-8'
      : 'sticky bottom-0 -mx-6 mt-6 border-t border-ink/10 bg-parchment px-6 pb-2 pt-5';
  const summaryId = useId();

  return (
    <div aria-labelledby={summaryId} className={className}>
      <FreeDeliveryMeter subtotal={cart?.cost?.subtotalAmount} />

      <dl className="mt-4 flex items-baseline justify-between">
        <dt
          id={summaryId}
          className="font-body text-sm uppercase tracking-[0.15em] text-ink/60"
        >
          Subtotal
        </dt>
        <dd className="font-display text-xl text-ink">
          {cart?.cost?.subtotalAmount?.amount ? (
            <Money data={cart.cost.subtotalAmount} />
          ) : (
            '—'
          )}
        </dd>
      </dl>
      <p className="mt-1 font-body text-xs text-ink/50">
        Taxes and delivery calculated at checkout. Discount &amp; gift card
        codes can be applied there too.
      </p>
      <CartCheckoutActions checkoutUrl={cart?.checkoutUrl} />
    </div>
  );
}

function FreeDeliveryMeter({
  subtotal,
}: {
  subtotal?: {amount?: string; currencyCode?: string};
}) {
  if (!subtotal?.amount) return null;

  const amount = parseFloat(subtotal.amount);
  if (Number.isNaN(amount)) return null;

  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - amount);
  const pct = Math.min(100, (amount / FREE_DELIVERY_THRESHOLD) * 100);
  const unlocked = remaining <= 0;

  return (
    <div>
      <p className={`font-body text-xs ${unlocked ? 'text-sage' : 'text-ink/70'}`}>
        {unlocked
          ? 'You’ve unlocked free delivery.'
          : `Add Rs. ${Math.ceil(remaining).toLocaleString('en-US')} more for free delivery.`}
      </p>
      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-ink/10">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            unlocked ? 'bg-sage' : 'bg-gold'
          }`}
          style={{width: `${pct}%`}}
        />
      </div>
    </div>
  );
}

function CartCheckoutActions({checkoutUrl}: {checkoutUrl?: string}) {
  if (!checkoutUrl) return null;

  return (
    <a
      href={checkoutUrl}
      target="_self"
      className="mt-4 block w-full rounded-sm bg-gold py-4 text-center font-body text-sm font-medium uppercase tracking-[0.15em] text-ink shadow-[0_14px_32px_-14px_rgba(201,164,76,0.6)] transition-all duration-200 hover:bg-ink hover:text-parchment hover:shadow-none active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      Continue to checkout &rarr;
    </a>
  );
}
