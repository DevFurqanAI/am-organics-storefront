import type {Route} from './+types/pages.faqs';
import {LegalPageShell} from '~/components/LegalPageShell';
import {FaqAccordion, FAQS} from '~/components/FaqAccordion';
import {buildMeta} from '~/lib/seo';

export const meta: Route.MetaFunction = ({data}) => {
  const url = data?.canonicalUrl ?? '/pages/faqs';
  return [
    ...buildMeta({
      title: 'FAQs — Shipping, COD, Results & Ingredients',
      description:
        'Answers on delivery times, Cash on Delivery, how long AM Organics Essential Herbal Hair Oil takes to work, ingredients, and returns.',
      url,
    }),
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    },
  ];
};

export function loader({request}: Route.LoaderArgs) {
  const url = new URL(request.url);
  return {canonicalUrl: `${url.origin}/pages/faqs`};
}

export default function FaqsPage() {
  return (
    <LegalPageShell eyebrow="Questions, answered" title="FAQs">
      <FaqAccordion />
    </LegalPageShell>
  );
}
