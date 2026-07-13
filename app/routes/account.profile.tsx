import type {CustomerFragment} from 'customer-accountapi.generated';
import type {CustomerUpdateInput} from '@shopify/hydrogen/customer-account-api-types';
import {CUSTOMER_UPDATE_MUTATION} from '~/graphql/customer-account/CustomerUpdateMutation';
import {
  data,
  Form,
  useActionData,
  useNavigation,
  useOutletContext,
} from 'react-router';
import type {Route} from './+types/account.profile';
import {
  AccountFieldShell,
  AccountFieldError,
  AccountPrimaryButton,
  accountInputClasses,
} from '~/components/AccountFieldShell';

export type ActionResponse = {
  error: string | null;
  customer: CustomerFragment | null;
};

export const meta: Route.MetaFunction = () => {
  return [{title: 'AM Organics | Profile'}];
};

export async function loader({context}: Route.LoaderArgs) {
  await context.customerAccount.handleAuthStatus();

  return {};
}

export async function action({request, context}: Route.ActionArgs) {
  const {customerAccount} = context;

  if (request.method !== 'PUT') {
    return data({error: 'Method not allowed'}, {status: 405});
  }

  const form = await request.formData();

  try {
    const customer: CustomerUpdateInput = {};
    const validInputKeys = ['firstName', 'lastName'] as const;
    for (const [key, value] of form.entries()) {
      if (!validInputKeys.includes(key as any)) {
        continue;
      }
      if (typeof value === 'string' && value.length) {
        customer[key as (typeof validInputKeys)[number]] = value;
      }
    }

    const {data: mutationData, errors} = await customerAccount.mutate(
      CUSTOMER_UPDATE_MUTATION,
      {
        variables: {
          customer,
          language: customerAccount.i18n.language,
        },
      },
    );

    if (errors?.length) {
      throw new Error(errors[0].message);
    }

    if (!mutationData?.customerUpdate?.customer) {
      throw new Error('Customer profile update failed.');
    }

    return {
      error: null,
      customer: mutationData?.customerUpdate?.customer,
    };
  } catch (error: any) {
    return data(
      {error: error.message, customer: null},
      {
        status: 400,
      },
    );
  }
}

export default function AccountProfile() {
  const account = useOutletContext<{customer: CustomerFragment}>();
  const {state} = useNavigation();
  const action = useActionData<ActionResponse>();
  const customer = action?.customer ?? account?.customer;
  const isSubmitting = state !== 'idle';
  const justSaved = action?.customer && !action?.error;

  return (
    <div>
      <p className="font-body text-xs uppercase tracking-[0.25em] text-amber/70">
        Personal information
      </p>
      <h2 className="mt-3 font-display text-2xl text-ink md:text-3xl">
        My profile
      </h2>

      <Form method="PUT" className="mt-10 max-w-md space-y-7">
        <AccountFieldShell htmlFor="firstName" label="First name">
          <input
            id="firstName"
            name="firstName"
            type="text"
            autoComplete="given-name"
            placeholder="First name"
            aria-label="First name"
            defaultValue={customer.firstName ?? ''}
            minLength={2}
            className={accountInputClasses}
          />
        </AccountFieldShell>

        <AccountFieldShell htmlFor="lastName" label="Last name">
          <input
            id="lastName"
            name="lastName"
            type="text"
            autoComplete="family-name"
            placeholder="Last name"
            aria-label="Last name"
            defaultValue={customer.lastName ?? ''}
            minLength={2}
            className={accountInputClasses}
          />
        </AccountFieldShell>

        <AccountFieldError message={action?.error} />

        <div className="flex items-center gap-4 pt-2">
          <AccountPrimaryButton disabled={isSubmitting}>
            {isSubmitting ? 'Updating…' : 'Update'}
          </AccountPrimaryButton>
          {justSaved && (
            <span className="font-body text-xs text-sage">
              Saved.
            </span>
          )}
        </div>
      </Form>
    </div>
  );
}
