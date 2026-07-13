import {useEffect} from 'react';
import {type FetcherWithComponents} from 'react-router';
import {CartForm, type OptimisticCartLineInput} from '@shopify/hydrogen';

/**
 * Adds the given line(s) to the cart, then redirects straight to Shopify's
 * hosted checkout as soon as the cart mutation resolves — skipping the cart
 * drawer entirely. This is a client-side redirect (not the CartForm
 * `redirectTo` field) because the checkout URL only exists once the cart has
 * been created/updated, so we can't know it ahead of the submission.
 */
export function BuyNowButton({
  disabled,
  lines,
  className,
}: {
  disabled?: boolean;
  lines: Array<OptimisticCartLineInput>;
  className?: string;
}) {
  return (
    <CartForm route="/cart" inputs={{lines}} action={CartForm.ACTIONS.LinesAdd}>
      {(fetcher: FetcherWithComponents<any>) => (
        <BuyNowSubmit
          fetcher={fetcher}
          disabled={disabled}
          className={className}
        />
      )}
    </CartForm>
  );
}

function BuyNowSubmit({
  fetcher,
  disabled,
  className,
}: {
  fetcher: FetcherWithComponents<any>;
  disabled?: boolean;
  className?: string;
}) {
  const checkoutUrl = fetcher.data?.cart?.checkoutUrl;

  useEffect(() => {
    if (fetcher.state === 'idle' && checkoutUrl) {
      window.location.href = checkoutUrl;
    }
  }, [fetcher.state, checkoutUrl]);

  const isRedirecting = fetcher.state !== 'idle' || Boolean(checkoutUrl);

  return (
    <button
      type="submit"
      disabled={disabled ?? isRedirecting}
      className={
        className ??
        'w-full border border-ink bg-ink px-7 py-4 font-body text-sm font-medium uppercase tracking-[0.15em] text-parchment transition-colors hover:bg-transparent hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold'
      }
    >
      {isRedirecting ? 'Redirecting…' : 'Buy it now'}
    </button>
  );
}