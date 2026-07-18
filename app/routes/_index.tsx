import {useLoaderData} from 'react-router';
import type {Route} from './+types/_index';
import {Hero} from '~/components/Hero';
import {Reveal} from '~/components/Reveal';
import {ProductTrustStrip} from '~/components/ProductTrustStrip';
import {Benefits} from '~/components/Benefits';
import {Results} from '~/components/Results';
import {HowToUse} from '~/components/HowToUse';
import {Testimonials} from '~/components/Testimonials';
import {HomeClosingCta} from '~/components/HomeClosingCta';
import {buildMeta} from '~/lib/seo';

export const meta: Route.MetaFunction = ({data}) => {
  const url = data?.canonicalUrl ?? '/';
  return [
    ...buildMeta({
      title: 'Essential Herbal Hair Oil for Hair Fall, Growth & Dandruff',
      description:
        'Reduce hair fall, boost growth, and calm dandruff with AM Organics Essential Herbal Hair Oil — 14 natural ingredients, no fillers, no synthetics. COD across Pakistan, free delivery over Rs. 2,499.',
      url,
      type: 'website',
    }),
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'AM Organics',
        url,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${url}/search?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    },
  ];
};

export async function loader(args: Route.LoaderArgs) {
  const url = new URL(args.request.url);
  return {
    isShopLinked: Boolean(args.context.env.PUBLIC_STORE_DOMAIN),
    canonicalUrl: `${url.origin}/`,
  };
}

export default function Homepage() {
  const data = useLoaderData<typeof loader>();
  return (
    <div className="home">
      {/* Promise */}
      <Hero />

      {/* Trust signals, right where hesitation peaks after the hero CTA */}
      <section className="bg-parchment px-6 py-10 md:py-14">
        <Reveal className="mx-auto max-w-7xl">
          <ProductTrustStrip />
        </Reveal>
      </section>

      {/* Why it works, before any results claim is made */}
      <Benefits />

      {/* Proof, now that the mechanism has been established */}
      <Results />

      {/* Hairline seam: Results and HowToUse share the same parchment
          background with nothing else between them, so without this divider
          the two sections merge into one oversized block on scroll. */}
      <div className="bg-parchment px-6">
        <hr className="mx-auto max-w-7xl border-t border-ink/10" />
      </div>

      {/* Practical: how to actually use it */}
      <HowToUse />

      {/* Social proof */}
      <Testimonials />

      {/* Hairline seam: Testimonials and HomeClosingCta share the same ink
          background with nothing else between them — same reasoning as above. */}
      <div className="bg-ink px-6">
        <hr className="mx-auto max-w-7xl border-t border-parchment/10" />
      </div>

      {/* Close */}
      <HomeClosingCta />
    </div>
  );
}