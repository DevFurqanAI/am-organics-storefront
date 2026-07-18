import {useLoaderData, Link} from 'react-router';
import type {Route} from './+types/policies._index';
import type {PoliciesQuery} from 'storefrontapi.generated';

// Structural type shared by both the `PolicyItem` (ShopPolicy) and
// `PolicyItemWithDefault` (ShopPolicyWithDefault) fragments — id/title/handle
// are identical on both, only the underlying __typename differs, so we type
// against the shape we actually render rather than either generated fragment.
type PolicyListItem = {id: string; title: string; handle: string};

export async function loader({context}: Route.LoaderArgs) {
  const data: PoliciesQuery = await context.storefront.query(POLICIES_QUERY, {
    cache: context.storefront.CacheLong(),
  });

  const shopPolicies = data.shop;
  const policies: PolicyListItem[] = [
    shopPolicies?.privacyPolicy,
    shopPolicies?.shippingPolicy,
    shopPolicies?.termsOfService,
    shopPolicies?.refundPolicy,
    shopPolicies?.subscriptionPolicy,
  ].filter((policy): policy is PolicyListItem => policy != null);

  if (!policies.length) {
    throw new Response('No policies found', {status: 404});
  }

  return {policies};
}

export default function Policies() {
  const {policies} = useLoaderData<typeof loader>();

  return (
    <section className="bg-parchment py-16 text-ink md:py-24">
      <div className="mx-auto max-w-3xl px-6">
        <p className="font-body text-xs uppercase tracking-[0.25em] text-amber/80">
          Legal
        </p>
        <h1 className="mt-4 font-display text-4xl leading-tight tracking-tight text-ink md:text-5xl">
          Policies
        </h1>

        <div className="mt-12 divide-y divide-ink/10 border-y border-ink/10">
          {policies.map((policy) => (
            <Link
              key={policy.id}
              to={`/policies/${policy.handle}`}
              className="group flex items-center justify-between py-5 font-body text-lg text-ink transition-colors hover:text-amber"
            >
              <span>{policy.title}</span>
              <span
                aria-hidden="true"
                className="text-gold transition-transform group-hover:translate-x-1"
              >
                &rarr;
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

const POLICIES_QUERY = `#graphql
  fragment PolicyItem on ShopPolicy {
    id
    title
    handle
  }
  fragment PolicyItemWithDefault on ShopPolicyWithDefault {
    id
    title
    handle
  }
  query Policies ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    shop {
      privacyPolicy {
        ...PolicyItem
      }
      shippingPolicy {
        ...PolicyItem
      }
      termsOfService {
        ...PolicyItem
      }
      refundPolicy {
        ...PolicyItem
      }
      subscriptionPolicy {
        ...PolicyItemWithDefault
      }
    }
  }
` as const;
