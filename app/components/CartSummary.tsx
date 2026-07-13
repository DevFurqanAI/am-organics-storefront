import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {CartLayout} from '~/components/CartMain';
import {Money, type OptimisticCart} from '@shopify/hydrogen';
import {useId} from 'react';

type CartSummaryProps = {
  cart: OptimisticCart<CartApiQueryFragment | null>;
  layout: CartLayout;
};

export function CartSummary({cart, layout}: CartSummaryProps) {
  const className =
    layout === 'page'
      ? 'mt-8'
      : 'sticky bottom-0 -mx-6 mt-6 border-t border-ink/10 bg-parchment px-6 pt-5 pb-2';
  const summaryId = useId();

  return (
    <div aria-labelledby={summaryId} className={className}>
      <h4
        id={summaryId}
        className="font-display text-lg text-ink"
      >
        Totals
      </h4>
      <FreeDeliveryNudge subtotal={cart?.cost?.subtotalAmount} />
      <dl role="group" className="mt-3 flex items-center justify-between font-body text-sm text-ink/80">
        <dt>Subtotal</dt>
        <dd>
          {cart?.cost?.subtotalAmount?.amount ? (
            <Money data={cart?.cost?.subtotalAmount} />
          ) : (
            '-'
          )}
        </dd>
      </dl>
      <p className="mt-2 font-body text-xs text-ink/50">
        Discount and gift card codes can be applied at checkout.
      </p>
      <CartCheckoutActions checkoutUrl={cart?.checkoutUrl} />
    </div>
  );
}

const FREE_DELIVERY_THRESHOLD = 2499;

function FreeDeliveryNudge({
  subtotal,
}: {
  subtotal?: {amount?: string; currencyCode?: string};
}) {
  if (!subtotal?.amount) return null;

  const amount = parseFloat(subtotal.amount);
  if (Number.isNaN(amount)) return null;

  const remaining = FREE_DELIVERY_THRESHOLD - amount;

  if (remaining <= 0) {
    return (
      <p className="mt-2 font-body text-xs text-amber">
        You&rsquo;ve unlocked free delivery.
      </p>
    );
  }

  return (
    <p className="mt-2 font-body text-xs text-ink/60">
      Add Rs. {Math.ceil(remaining).toLocaleString()} more for free delivery.
    </p>
  );
}

function CartCheckoutActions({checkoutUrl}: {checkoutUrl?: string}) {
  if (!checkoutUrl) return null;

  return (
    <a
      href={checkoutUrl}
      target="_self"
      className="mt-4 block w-full bg-gold py-3.5 text-center font-body text-sm font-medium text-ink transition-colors hover:bg-amber hover:text-parchment focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      Continue to Checkout &rarr;
    </a>
  );
}