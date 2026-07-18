import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/policies.$handle';
import {type Shop} from '@shopify/hydrogen/storefront-api-types';
import {LegalPageShell} from '~/components/LegalPageShell';

type SelectedPolicies = keyof Pick<
  Shop,
  'privacyPolicy' | 'shippingPolicy' | 'termsOfService' | 'refundPolicy' | 'subscriptionPolicy'
>;

export const meta: Route.MetaFunction = ({data}) => {
  return [{title: `AM Organics | ${data?.policy.title ?? ''}`}];
};

export async function loader({params, context}: Route.LoaderArgs) {
  if (!params.handle) {
    throw new Response('No handle was passed in', {status: 404});
  }

  const policyName = params.handle.replace(
    /-([a-z])/g,
    (_: unknown, m1: string) => m1.toUpperCase(),
  ) as SelectedPolicies;

  const data = await context.storefront.query(POLICY_CONTENT_QUERY, {
    variables: {
      privacyPolicy: false,
      shippingPolicy: false,
      termsOfService: false,
      refundPolicy: false,
      subscriptionPolicy: false,
      [policyName]: true,
      language: context.storefront.i18n?.language,
    },
    cache: context.storefront.CacheLong(),
  });

  const policy = data.shop?.[policyName];

  if (!policy) {
    throw new Response('Could not find the policy', {status: 404});
  }

  return {policy};
}

export default function Policy() {
  const {policy} = useLoaderData<typeof loader>();

  return (
    <>
      <div className="bg-parchment px-6 pt-8">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/policies"
            className="font-body text-xs uppercase tracking-[0.2em] text-amber/80 hover:text-amber"
          >
            &larr; Back to Policies
          </Link>
        </div>
      </div>
      <LegalPageShell title={policy.title}>
        <div dangerouslySetInnerHTML={{__html: policy.body}} />
      </LegalPageShell>
    </>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/Shop
// privacyPolicy/refundPolicy/shippingPolicy/termsOfService are `ShopPolicy`.
// subscriptionPolicy is the special `ShopPolicyWithDefault` type. A single
// fragment can't be spread into both object types in the same query, or the
// *entire* query fails validation (not just the subscriptionPolicy field) —
// which is why every /policies/:handle route was 404ing.
const POLICY_CONTENT_QUERY = `#graphql
  fragment Policy on ShopPolicy {
    body
    handle
    id
    title
    url
  }
  fragment PolicyWithDefault on ShopPolicyWithDefault {
    body
    handle
    id
    title
    url
  }
  query Policy(
    $country: CountryCode
    $language: LanguageCode
    $privacyPolicy: Boolean!
    $refundPolicy: Boolean!
    $shippingPolicy: Boolean!
    $termsOfService: Boolean!
    $subscriptionPolicy: Boolean!
  ) @inContext(language: $language, country: $country) {
    shop {
      privacyPolicy @include(if: $privacyPolicy) {
        ...Policy
      }
      shippingPolicy @include(if: $shippingPolicy) {
        ...Policy
      }
      termsOfService @include(if: $termsOfService) {
        ...Policy
      }
      refundPolicy @include(if: $refundPolicy) {
        ...Policy
      }
      subscriptionPolicy @include(if: $subscriptionPolicy) {
        ...PolicyWithDefault
      }
    }
  }
` as const;