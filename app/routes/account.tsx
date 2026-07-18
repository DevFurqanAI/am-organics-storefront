import {
  data as remixData,
  Form,
  NavLink,
  Outlet,
  useLoaderData,
} from 'react-router';
import type {Route} from './+types/account';
import {CUSTOMER_DETAILS_QUERY} from '~/graphql/customer-account/CustomerDetailsQuery';

export function shouldRevalidate() {
  return true;
}

export async function loader({context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  const {data, errors} = await customerAccount.query(CUSTOMER_DETAILS_QUERY, {
    variables: {
      language: customerAccount.i18n.language,
    },
  });

  if (errors?.length || !data?.customer) {
    throw new Error('Customer not found');
  }

  return remixData(
    {customer: data.customer},
    {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    },
  );
}

export default function AccountLayout() {
  const {customer} = useLoaderData<typeof loader>();

  const heading = customer
    ? customer.firstName
      ? `Welcome, ${customer.firstName}`
      : `Welcome to your account`
    : 'Account';

  return (
    <section className="relative overflow-hidden bg-parchment text-ink">
      {/* faint botanical texture, matches Hero/LegalPageShell */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-[500px] w-[500px] opacity-[0.05]"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path
          d="M100 10C60 40 40 80 40 120C40 160 70 190 100 190C130 190 160 160 160 120C160 80 140 40 100 10Z"
          stroke="#0F1B0F"
          strokeWidth="1"
        />
        <path d="M100 10V190" stroke="#0F1B0F" strokeWidth="1" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-6 py-16 md:py-24">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[minmax(0,240px)_1px_minmax(0,1fr)]">
          {/* Sidebar */}
          <div className="md:sticky md:top-28 md:self-start">
            <p className="font-body text-xs uppercase tracking-[0.25em] text-amber/80">
              Account
            </p>
            <h1 className="mt-4 font-display text-3xl leading-[1.1] tracking-tight text-ink md:text-4xl">
              {heading}
            </h1>
            <div className="mt-6 h-px w-12 bg-gold" />

            <AccountMenu />
          </div>

          {/* Divider (desktop only) */}
          <div className="hidden bg-ink/10 md:block" />

          {/* Content */}
          <div className="min-w-0">
            <Outlet context={{customer}} />
          </div>
        </div>
      </div>
    </section>
  );
}

function AccountMenu() {
  const linkClass = ({isActive}: {isActive: boolean}) =>
    `block border-b border-ink/10 py-3 font-body text-sm transition-colors first:pt-0 hover:text-amber ${
      isActive ? 'text-ink font-medium' : 'text-ink/60'
    }`;

  return (
    <nav className="mt-8 flex flex-col" role="navigation">
      <NavLink to="/account/orders" className={linkClass}>
        Orders
      </NavLink>
      <NavLink to="/account/profile" className={linkClass}>
        Profile
      </NavLink>
      <NavLink to="/account/addresses" className={linkClass}>
        Addresses
      </NavLink>
      <Logout />
    </nav>
  );
}

function Logout() {
  return (
    <Form method="POST" action="/account/logout" className="pt-3">
      <button
        type="submit"
        className="font-body text-sm text-ink/60 transition-colors hover:text-amber"
      >
        Sign out
      </button>
    </Form>
  );
}
