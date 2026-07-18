import {
  Link,
  useLoaderData,
  useNavigation,
  useSearchParams,
} from 'react-router';
import type {Route} from './+types/account.orders._index';
import {useRef} from 'react';
import {
  Money,
  getPaginationVariables,
  flattenConnection,
} from '@shopify/hydrogen';
import {
  buildOrderSearchQuery,
  parseOrderFilters,
  ORDER_FILTER_FIELDS,
  type OrderFilterParams,
} from '~/lib/orderFilters';
import {CUSTOMER_ORDERS_QUERY} from '~/graphql/customer-account/CustomerOrdersQuery';
import type {
  CustomerOrdersFragment,
  OrderItemFragment,
} from 'customer-accountapi.generated';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';

type OrdersLoaderData = {
  customer: CustomerOrdersFragment;
  filters: OrderFilterParams;
};

export const meta: Route.MetaFunction = () => {
  return [{title: 'AM Organics | Orders'}];
};

export async function loader({request, context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 20,
  });

  const url = new URL(request.url);
  const filters = parseOrderFilters(url.searchParams);
  const query = buildOrderSearchQuery(filters);

  const {data, errors} = await customerAccount.query(CUSTOMER_ORDERS_QUERY, {
    variables: {
      ...paginationVariables,
      query,
      language: customerAccount.i18n.language,
    },
  });

  if (errors?.length || !data?.customer) {
    throw Error('Customer orders not found');
  }

  return {customer: data.customer, filters};
}

export default function Orders() {
  const {customer, filters} = useLoaderData<OrdersLoaderData>();
  const {orders} = customer;

  return (
    <div>
      <p className="font-body text-xs uppercase tracking-[0.25em] text-amber/80">
        Order history
      </p>
      <h2 className="mt-3 font-display text-2xl text-ink md:text-3xl">
        Orders
      </h2>

      <div className="mt-8">
        <OrderSearchForm currentFilters={filters} />
      </div>

      <div className="mt-8">
        <OrdersTable orders={orders} filters={filters} />
      </div>
    </div>
  );
}

function OrdersTable({
  orders,
  filters,
}: {
  orders: CustomerOrdersFragment['orders'];
  filters: OrderFilterParams;
}) {
  const hasFilters = !!(filters.name || filters.confirmationNumber);

  return (
    <div aria-live="polite">
      {orders?.nodes.length ? (
        <PaginatedResourceSection
          connection={orders}
          resourcesClassName="divide-y divide-ink/10 border-y border-ink/10"
        >
          {({node: order}) => <OrderItem key={order.id} order={order} />}
        </PaginatedResourceSection>
      ) : (
        <EmptyOrders hasFilters={hasFilters} />
      )}
    </div>
  );
}

function EmptyOrders({hasFilters = false}: {hasFilters?: boolean}) {
  if (hasFilters) {
    return (
      <div className="border-y border-ink/10 py-10">
        <p className="font-body text-sm text-ink/60">
          No orders found matching your search.
        </p>
        <Link
          to="/account/orders"
          className="mt-3 inline-block rounded-sm font-body text-sm text-amber underline decoration-amber/40 underline-offset-4 hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          Clear filters &rarr;
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 border-y border-ink/10 py-14 text-center">
      <span
        aria-hidden="true"
        className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 text-gold"
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 8l8-4 8 4v8l-8 4-8-4V8Z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M4 8l8 4 8-4M12 12v8"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <div>
        <p className="font-display text-xl text-ink">No orders yet</p>
        <p className="mt-2 font-body text-sm text-ink/60">
          When you place an order, it&rsquo;ll show up here.
        </p>
      </div>
      <Link
        to="/collections/all"
        className="rounded-sm bg-gold px-7 py-3 font-body text-sm font-medium uppercase tracking-[0.15em] text-ink shadow-[0_14px_32px_-14px_rgba(201,164,76,0.6)] transition-all duration-200 hover:bg-ink hover:text-parchment hover:shadow-none active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        Start shopping
      </Link>
    </div>
  );
}

function OrderSearchForm({
  currentFilters,
}: {
  currentFilters: OrderFilterParams;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const isSearching =
    navigation.state !== 'idle' &&
    navigation.location?.pathname?.includes('orders');
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams();

    const name = formData.get(ORDER_FILTER_FIELDS.NAME)?.toString().trim();
    const confirmationNumber = formData
      .get(ORDER_FILTER_FIELDS.CONFIRMATION_NUMBER)
      ?.toString()
      .trim();

    if (name) params.set(ORDER_FILTER_FIELDS.NAME, name);
    if (confirmationNumber)
      params.set(ORDER_FILTER_FIELDS.CONFIRMATION_NUMBER, confirmationNumber);

    setSearchParams(params);
  };

  const hasFilters = currentFilters.name || currentFilters.confirmationNumber;

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      aria-label="Search orders"
    >
      <fieldset className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <legend className="sr-only">Filter orders</legend>

        <div className="flex flex-1 flex-col gap-4 sm:flex-row">
          <div className="flex-1 border-b border-ink/15 transition-colors focus-within:border-gold">
            <label
              htmlFor="order-search-name"
              className="font-body text-xs uppercase tracking-[0.2em] text-ink/50"
            >
              Order #
            </label>
            <input
              id="order-search-name"
              type="search"
              name={ORDER_FILTER_FIELDS.NAME}
              placeholder="e.g. 1024"
              aria-label="Order number"
              defaultValue={currentFilters.name || ''}
              className="block w-full bg-transparent py-2 font-body text-[15px] text-ink placeholder:text-ink/30 outline-none"
            />
          </div>
          <div className="flex-1 border-b border-ink/15 transition-colors focus-within:border-gold">
            <label
              htmlFor="order-search-confirmation"
              className="font-body text-xs uppercase tracking-[0.2em] text-ink/50"
            >
              Confirmation #
            </label>
            <input
              id="order-search-confirmation"
              type="search"
              name={ORDER_FILTER_FIELDS.CONFIRMATION_NUMBER}
              placeholder="e.g. AB1234"
              aria-label="Confirmation number"
              defaultValue={currentFilters.confirmationNumber || ''}
              className="block w-full bg-transparent py-2 font-body text-[15px] text-ink placeholder:text-ink/30 outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-5 pb-0.5">
          <button
            type="submit"
            disabled={isSearching}
            className="font-body text-sm font-medium uppercase tracking-[0.15em] text-ink transition-colors hover:text-amber disabled:opacity-40"
          >
            {isSearching ? 'Searching…' : 'Search'}
          </button>
          {hasFilters && (
            <button
              type="button"
              disabled={isSearching}
              onClick={() => {
                setSearchParams(new URLSearchParams());
                formRef.current?.reset();
              }}
              className="font-body text-sm text-ink/50 underline decoration-ink/20 underline-offset-4 transition-colors hover:text-amber disabled:opacity-40"
            >
              Clear
            </button>
          )}
        </div>
      </fieldset>
    </form>
  );
}

function OrderItem({order}: {order: OrderItemFragment}) {
  const fulfillmentStatus = flattenConnection(order.fulfillments)[0]?.status;
  return (
    <div className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <Link
          to={`/account/orders/${btoa(order.id)}`}
          className="font-display text-lg text-ink transition-colors hover:text-amber"
        >
          Order #{order.number}
        </Link>
        <p className="mt-1 font-body text-xs uppercase tracking-wider text-ink/40">
          {new Date(order.processedAt).toDateString()}
        </p>
        {order.confirmationNumber && (
          <p className="mt-0.5 font-body text-xs text-ink/40">
            Confirmation: {order.confirmationNumber}
          </p>
        )}
      </div>

      <div className="flex items-center gap-6 sm:text-right">
        <div>
          <p className="font-body text-xs uppercase tracking-wider text-ink/40">
            {order.financialStatus}
            {fulfillmentStatus ? ` · ${fulfillmentStatus}` : ''}
          </p>
          <p className="mt-1 font-body text-sm text-ink">
            <Money data={order.totalPrice} />
          </p>
        </div>
        <Link
          to={`/account/orders/${btoa(order.id)}`}
          className="shrink-0 font-body text-xs uppercase tracking-[0.15em] text-amber transition-colors hover:text-gold"
        >
          View &rarr;
        </Link>
      </div>
    </div>
  );
}
