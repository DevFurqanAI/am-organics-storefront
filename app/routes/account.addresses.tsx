import type {CustomerAddressInput} from '@shopify/hydrogen/customer-account-api-types';
import type {
  AddressFragment,
  CustomerFragment,
} from 'customer-accountapi.generated';
import {
  data,
  Form,
  useActionData,
  useNavigation,
  useOutletContext,
  type Fetcher,
} from 'react-router';
import type {Route} from './+types/account.addresses';
import {
  UPDATE_ADDRESS_MUTATION,
  DELETE_ADDRESS_MUTATION,
  CREATE_ADDRESS_MUTATION,
} from '~/graphql/customer-account/CustomerAddressMutations';
import {
  AccountFieldShell,
  AccountFieldError,
  AccountPrimaryButton,
  AccountSecondaryButton,
  accountInputClasses,
} from '~/components/AccountFieldShell';

export type ActionResponse = {
  addressId?: string | null;
  createdAddress?: AddressFragment;
  defaultAddress?: string | null;
  deletedAddress?: string | null;
  error: Record<AddressFragment['id'], string> | null;
  updatedAddress?: AddressFragment;
};

export const meta: Route.MetaFunction = () => {
  return [{title: 'AM Organics | Addresses'}];
};

export async function loader({context}: Route.LoaderArgs) {
  await context.customerAccount.handleAuthStatus();

  return {};
}

export async function action({request, context}: Route.ActionArgs) {
  const {customerAccount} = context;

  try {
    const form = await request.formData();

    const addressId = form.has('addressId')
      ? String(form.get('addressId'))
      : null;
    if (!addressId) {
      throw new Error('You must provide an address id.');
    }

    // this will ensure redirecting to login never happen for mutatation
    const isLoggedIn = await customerAccount.isLoggedIn();
    if (!isLoggedIn) {
      return data(
        {error: {[addressId]: 'Unauthorized'}},
        {
          status: 401,
        },
      );
    }

    const defaultAddress = form.has('defaultAddress')
      ? String(form.get('defaultAddress')) === 'on'
      : false;
    const address: CustomerAddressInput = {};
    const keys: (keyof CustomerAddressInput)[] = [
      'address1',
      'address2',
      'city',
      'company',
      'territoryCode',
      'firstName',
      'lastName',
      'phoneNumber',
      'zoneCode',
      'zip',
    ];

    for (const key of keys) {
      const value = form.get(key);
      if (typeof value === 'string') {
        address[key] = value;
      }
    }

    switch (request.method) {
      case 'POST': {
        // handle new address creation
        try {
          const {data, errors} = await customerAccount.mutate(
            CREATE_ADDRESS_MUTATION,
            {
              variables: {
                address,
                defaultAddress,
                language: customerAccount.i18n.language,
              },
            },
          );

          if (errors?.length) {
            throw new Error(errors[0].message);
          }

          if (data?.customerAddressCreate?.userErrors?.length) {
            throw new Error(data?.customerAddressCreate?.userErrors[0].message);
          }

          if (!data?.customerAddressCreate?.customerAddress) {
            throw new Error('Customer address create failed.');
          }

          return {
            error: null,
            createdAddress: data?.customerAddressCreate?.customerAddress,
            defaultAddress,
          };
        } catch (error: unknown) {
          if (error instanceof Error) {
            return data(
              {error: {[addressId]: error.message}},
              {
                status: 400,
              },
            );
          }
          return data(
            {error: {[addressId]: error}},
            {
              status: 400,
            },
          );
        }
      }

      case 'PUT': {
        // handle address updates
        try {
          const {data, errors} = await customerAccount.mutate(
            UPDATE_ADDRESS_MUTATION,
            {
              variables: {
                address,
                addressId: decodeURIComponent(addressId),
                defaultAddress,
                language: customerAccount.i18n.language,
              },
            },
          );

          if (errors?.length) {
            throw new Error(errors[0].message);
          }

          if (data?.customerAddressUpdate?.userErrors?.length) {
            throw new Error(data?.customerAddressUpdate?.userErrors[0].message);
          }

          if (!data?.customerAddressUpdate?.customerAddress) {
            throw new Error('Customer address update failed.');
          }

          return {
            error: null,
            updatedAddress: address,
            defaultAddress,
          };
        } catch (error: unknown) {
          if (error instanceof Error) {
            return data(
              {error: {[addressId]: error.message}},
              {
                status: 400,
              },
            );
          }
          return data(
            {error: {[addressId]: error}},
            {
              status: 400,
            },
          );
        }
      }

      case 'DELETE': {
        // handles address deletion
        try {
          const {data, errors} = await customerAccount.mutate(
            DELETE_ADDRESS_MUTATION,
            {
              variables: {
                addressId: decodeURIComponent(addressId),
                language: customerAccount.i18n.language,
              },
            },
          );

          if (errors?.length) {
            throw new Error(errors[0].message);
          }

          if (data?.customerAddressDelete?.userErrors?.length) {
            throw new Error(data?.customerAddressDelete?.userErrors[0].message);
          }

          if (!data?.customerAddressDelete?.deletedAddressId) {
            throw new Error('Customer address delete failed.');
          }

          return {error: null, deletedAddress: addressId};
        } catch (error: unknown) {
          if (error instanceof Error) {
            return data(
              {error: {[addressId]: error.message}},
              {
                status: 400,
              },
            );
          }
          return data(
            {error: {[addressId]: error}},
            {
              status: 400,
            },
          );
        }
      }

      default: {
        return data(
          {error: {[addressId]: 'Method not allowed'}},
          {
            status: 405,
          },
        );
      }
    }
  } catch (error: unknown) {
    if (error instanceof Error) {
      return data(
        {error: error.message},
        {
          status: 400,
        },
      );
    }
    return data(
      {error},
      {
        status: 400,
      },
    );
  }
}

export default function Addresses() {
  const {customer} = useOutletContext<{customer: CustomerFragment}>();
  const {defaultAddress, addresses} = customer;

  return (
    <div>
      <p className="font-body text-xs uppercase tracking-[0.25em] text-amber/70">
        Shipping details
      </p>
      <h2 className="mt-3 font-display text-2xl text-ink md:text-3xl">
        Addresses
      </h2>

      <div className="mt-10">
        <h3 className="font-display text-lg text-ink">Add a new address</h3>
        <div className="mt-5 border border-ink/10 p-6 md:p-8">
          <NewAddressForm key={addresses.nodes.length} />
        </div>
      </div>

      <div className="mt-14">
        <h3 className="font-display text-lg text-ink">Saved addresses</h3>
        {!addresses.nodes.length ? (
          <p className="mt-4 font-body text-sm text-ink/50">
            You have no addresses saved.
          </p>
        ) : (
          <ExistingAddresses
            addresses={addresses}
            defaultAddress={defaultAddress}
          />
        )}
      </div>
    </div>
  );
}

function NewAddressForm() {
  const newAddress = {
    address1: '',
    address2: '',
    city: '',
    company: '',
    territoryCode: '',
    firstName: '',
    id: 'new',
    lastName: '',
    phoneNumber: '',
    zoneCode: '',
    zip: '',
  } as CustomerAddressInput;

  return (
    <AddressForm
      addressId={'NEW_ADDRESS_ID'}
      address={newAddress}
      defaultAddress={null}
    >
      {({stateForMethod}) => (
        <div className="mt-2">
          <AccountPrimaryButton
            disabled={stateForMethod('POST') !== 'idle'}
            formMethod="POST"
          >
            {stateForMethod('POST') !== 'idle' ? 'Creating…' : 'Create address'}
          </AccountPrimaryButton>
        </div>
      )}
    </AddressForm>
  );
}

function ExistingAddresses({
  addresses,
  defaultAddress,
}: Pick<CustomerFragment, 'addresses' | 'defaultAddress'>) {
  return (
    <div className="mt-5 divide-y divide-ink/10 border-y border-ink/10">
      {addresses.nodes.map((address) => (
        <div key={address.id} className="py-8 first:pt-6">
          <AddressForm
            addressId={address.id}
            address={address}
            defaultAddress={defaultAddress}
          >
            {({stateForMethod}) => (
              <div className="mt-2 flex items-center gap-6">
                <AccountPrimaryButton
                  disabled={stateForMethod('PUT') !== 'idle'}
                  formMethod="PUT"
                >
                  {stateForMethod('PUT') !== 'idle' ? 'Saving…' : 'Save'}
                </AccountPrimaryButton>
                <AccountSecondaryButton
                  disabled={stateForMethod('DELETE') !== 'idle'}
                  formMethod="DELETE"
                >
                  {stateForMethod('DELETE') !== 'idle' ? 'Deleting…' : 'Delete'}
                </AccountSecondaryButton>
              </div>
            )}
          </AddressForm>
        </div>
      ))}
    </div>
  );
}

export function AddressForm({
  addressId,
  address,
  defaultAddress,
  children,
}: {
  addressId: AddressFragment['id'];
  address: CustomerAddressInput;
  defaultAddress: CustomerFragment['defaultAddress'];
  children: (props: {
    stateForMethod: (method: 'PUT' | 'POST' | 'DELETE') => Fetcher['state'];
  }) => React.ReactNode;
}) {
  const {state, formMethod} = useNavigation();
  const action = useActionData<ActionResponse>();
  const error = action?.error?.[addressId];
  const isDefaultAddress = defaultAddress?.id === addressId;
  return (
    <Form id={addressId}>
      <input type="hidden" name="addressId" defaultValue={addressId} />
      <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2">
        <AccountFieldShell htmlFor={`${addressId}-firstName`} label="First name" required>
          <input
            aria-label="First name"
            autoComplete="given-name"
            defaultValue={address?.firstName ?? ''}
            id={`${addressId}-firstName`}
            name="firstName"
            placeholder="First name"
            required
            type="text"
            className={accountInputClasses}
          />
        </AccountFieldShell>

        <AccountFieldShell htmlFor={`${addressId}-lastName`} label="Last name" required>
          <input
            aria-label="Last name"
            autoComplete="family-name"
            defaultValue={address?.lastName ?? ''}
            id={`${addressId}-lastName`}
            name="lastName"
            placeholder="Last name"
            required
            type="text"
            className={accountInputClasses}
          />
        </AccountFieldShell>

        <AccountFieldShell htmlFor={`${addressId}-company`} label="Company">
          <input
            aria-label="Company"
            autoComplete="organization"
            defaultValue={address?.company ?? ''}
            id={`${addressId}-company`}
            name="company"
            placeholder="Company"
            type="text"
            className={accountInputClasses}
          />
        </AccountFieldShell>

        <AccountFieldShell htmlFor={`${addressId}-phoneNumber`} label="Phone">
          <input
            aria-label="Phone Number"
            autoComplete="tel"
            defaultValue={address?.phoneNumber ?? ''}
            id={`${addressId}-phoneNumber`}
            name="phoneNumber"
            placeholder="+16135551111"
            pattern="^\+?[1-9]\d{3,14}$"
            type="tel"
            className={accountInputClasses}
          />
        </AccountFieldShell>

        <div className="sm:col-span-2">
          <AccountFieldShell htmlFor={`${addressId}-address1`} label="Address line 1" required>
            <input
              aria-label="Address line 1"
              autoComplete="address-line1"
              defaultValue={address?.address1 ?? ''}
              id={`${addressId}-address1`}
              name="address1"
              placeholder="Address line 1"
              required
              type="text"
              className={accountInputClasses}
            />
          </AccountFieldShell>
        </div>

        <div className="sm:col-span-2">
          <AccountFieldShell htmlFor={`${addressId}-address2`} label="Address line 2">
            <input
              aria-label="Address line 2"
              autoComplete="address-line2"
              defaultValue={address?.address2 ?? ''}
              id={`${addressId}-address2`}
              name="address2"
              placeholder="Address line 2"
              type="text"
              className={accountInputClasses}
            />
          </AccountFieldShell>
        </div>

        <AccountFieldShell htmlFor={`${addressId}-city`} label="City" required>
          <input
            aria-label="City"
            autoComplete="address-level2"
            defaultValue={address?.city ?? ''}
            id={`${addressId}-city`}
            name="city"
            placeholder="City"
            required
            type="text"
            className={accountInputClasses}
          />
        </AccountFieldShell>

        <AccountFieldShell htmlFor={`${addressId}-zoneCode`} label="State / Province" required>
          <input
            aria-label="State/Province"
            autoComplete="address-level1"
            defaultValue={address?.zoneCode ?? ''}
            id={`${addressId}-zoneCode`}
            name="zoneCode"
            placeholder="State / Province"
            required
            type="text"
            className={accountInputClasses}
          />
        </AccountFieldShell>

        <AccountFieldShell htmlFor={`${addressId}-zip`} label="Zip / Postal code" required>
          <input
            aria-label="Zip"
            autoComplete="postal-code"
            defaultValue={address?.zip ?? ''}
            id={`${addressId}-zip`}
            name="zip"
            placeholder="Zip / Postal Code"
            required
            type="text"
            className={accountInputClasses}
          />
        </AccountFieldShell>

        <AccountFieldShell htmlFor={`${addressId}-territoryCode`} label="Country code" required>
          <input
            aria-label="Country code"
            autoComplete="country"
            defaultValue={address?.territoryCode ?? ''}
            id={`${addressId}-territoryCode`}
            name="territoryCode"
            placeholder="Country"
            required
            type="text"
            maxLength={2}
            className={accountInputClasses}
          />
        </AccountFieldShell>
      </div>

      <label
        htmlFor={`${addressId}-defaultAddress`}
        className="mt-6 flex w-fit items-center gap-2.5 font-body text-sm text-ink/70"
      >
        <input
          defaultChecked={isDefaultAddress}
          id={`${addressId}-defaultAddress`}
          name="defaultAddress"
          type="checkbox"
          className="h-4 w-4 border-ink/30 accent-gold"
        />
        Set as default address
      </label>

      <AccountFieldError message={error} />

      {children({
        stateForMethod: (method) => (formMethod === method ? state : 'idle'),
      })}
    </Form>
  );
}
