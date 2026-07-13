import {redirect, useLoaderData, Link} from 'react-router';
import type {Route} from './+types/account.orders.$id';
import {Money, Image} from '@shopify/hydrogen';
import type {
  OrderLineItemFullFragment,
  OrderQuery,
} from 'customer-accountapi.generated';
import {CUSTOMER_ORDER_QUERY} from '~/graphql/customer-account/CustomerOrderQuery';

export const meta: Route.MetaFunction = ({data}) => {
  return [{title: `AM Organics | Order ${data?.order?.name}`}];
};

export async function loader({params, context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  if (!params.id) {
    return redirect('/account/orders');
  }

  const orderId = atob(params.id);
  const {data, errors}: {data: OrderQuery; errors?: Array<{message: string}>} =
    await customerAccount.query(CUSTOMER_ORDER_QUERY, {
      variables: {
        orderId,
        language: customerAccount.i18n.language,
      },
    });

  if (errors?.length || !data?.order) {
    throw new Error('Order not found');
  }

  const {order} = data;

  // Extract line items directly from nodes array
  const lineItems = order.lineItems.nodes;

  // Extract discount applications directly from nodes array
  const discountApplications = order.discountApplications.nodes;

  // Get fulfillment status from first fulfillment node
  const fulfillmentStatus = order.fulfillments.nodes[0]?.status ?? 'N/A';

  // Get first discount value with proper type checking
  const firstDiscount = discountApplications[0]?.value;

  // Type guard for MoneyV2 discount
  const discountValue =
    firstDiscount?.__typename === 'MoneyV2'
      ? (firstDiscount as Extract<
          typeof firstDiscount,
          {__typename: 'MoneyV2'}
        >)
      : null;

  // Type guard for percentage discount
  const discountPercentage =
    firstDiscount?.__typename === 'PricingPercentageValue'
      ? (
          firstDiscount as Extract<
            typeof firstDiscount,
            {__typename: 'PricingPercentageValue'}
          >
        ).percentage
      : null;

  return {
    order,
    lineItems,
    discountValue,
    discountPercentage,
    fulfillmentStatus,
  };
}

export default function OrderRoute() {
  const {
    order,
    lineItems,
    discountValue,
    discountPercentage,
    fulfillmentStatus,
  } = useLoaderData<typeof loader>();

  return (
    <div>
      <Link
        to="/account/orders"
        className="font-body text-xs uppercase tracking-[0.2em] text-amber/80 transition-colors hover:text-ink"
      >
        &larr; All orders
      </Link>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 className="font-display text-2xl text-ink md:text-3xl">
          Order {order.name}
        </h2>
        <span className="font-body text-xs uppercase tracking-[0.15em] text-amber">
          {fulfillmentStatus}
        </span>
      </div>
      <p className="mt-2 font-body text-sm text-ink/50">
        Placed on {new Date(order.processedAt!).toDateString()}
        {order.confirmationNumber && (
          <> &middot; Confirmation: {order.confirmationNumber}</>
        )}
      </p>

      {/* Line items */}
      <div className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
        {lineItems.map((lineItem, lineItemIndex) => (
          // eslint-disable-next-line react/no-array-index-key
          <OrderLineRow key={lineItemIndex} lineItem={lineItem} />
        ))}
      </div>

      {/* Totals */}
      <div className="mt-6 flex justify-end">
        <dl className="w-full max-w-xs space-y-2 font-body text-sm">
          {((discountValue && discountValue.amount) || discountPercentage) && (
            <div className="flex items-center justify-between text-sage">
              <dt>Discount</dt>
              <dd>
                {discountPercentage ? (
                  <span>-{discountPercentage}% OFF</span>
                ) : (
                  discountValue && <Money data={discountValue!} />
                )}
              </dd>
            </div>
          )}
          <div className="flex items-center justify-between text-ink/70">
            <dt>Subtotal</dt>
            <dd>
              <Money data={order.subtotal!} />
            </dd>
          </div>
          <div className="flex items-center justify-between text-ink/70">
            <dt>Tax</dt>
            <dd>
              <Money data={order.totalTax!} />
            </dd>
          </div>
          <div className="flex items-center justify-between border-t border-ink/10 pt-2 font-medium text-ink">
            <dt>Total</dt>
            <dd>
              <Money data={order.totalPrice!} />
            </dd>
          </div>
        </dl>
      </div>

      {/* Shipping + status */}
      <div className="mt-12 grid grid-cols-1 gap-10 border-t border-ink/10 pt-10 sm:grid-cols-2">
        <div>
          <h3 className="font-body text-xs uppercase tracking-[0.2em] text-ink/50">
            Shipping address
          </h3>
          {order?.shippingAddress ? (
            <address className="mt-3 font-body text-sm not-italic leading-relaxed text-ink/80">
              <p>{order.shippingAddress.name}</p>
              {order.shippingAddress.formatted && (
                <p>{order.shippingAddress.formatted}</p>
              )}
              {order.shippingAddress.formattedArea && (
                <p>{order.shippingAddress.formattedArea}</p>
              )}
            </address>
          ) : (
            <p className="mt-3 font-body text-sm text-ink/50">
              No shipping address defined
            </p>
          )}
        </div>

        <div>
          <h3 className="font-body text-xs uppercase tracking-[0.2em] text-ink/50">
            Status
          </h3>
          <p className="mt-3 font-body text-sm text-ink/80">
            {fulfillmentStatus}
          </p>
        </div>
      </div>

      {order.statusPageUrl && (
        <a
          target="_blank"
          href={order.statusPageUrl}
          rel="noreferrer"
          className="mt-10 inline-block font-body text-sm text-amber underline decoration-amber/40 underline-offset-4 hover:text-gold"
        >
          View order status &rarr;
        </a>
      )}
    </div>
  );
}

function OrderLineRow({lineItem}: {lineItem: OrderLineItemFullFragment}) {
  return (
    <div className="flex items-center gap-4 py-5">
      {lineItem?.image && (
        <div className="h-20 w-20 shrink-0 overflow-hidden border border-ink/10 bg-parchment">
          <Image
            data={lineItem.image}
            width={96}
            height={96}
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="font-display text-base text-ink">{lineItem.title}</p>
        {lineItem.variantTitle && (
          <p className="mt-0.5 font-body text-xs text-ink/50">
            {lineItem.variantTitle}
          </p>
        )}
        <p className="mt-1 font-body text-xs text-ink/50">
          Qty {lineItem.quantity} &middot; <Money data={lineItem.price!} />{' '}
          each
        </p>
      </div>
      <div className="shrink-0 font-body text-sm text-ink">
        <Money data={lineItem.totalDiscount!} />
      </div>
    </div>
  );
}
