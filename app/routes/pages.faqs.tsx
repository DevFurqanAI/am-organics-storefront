import type {Route} from './+types/pages.faqs';
import {LegalPageShell} from '~/components/LegalPageShell';
import {FaqAccordion} from '~/components/FaqAccordion';

export const meta: Route.MetaFunction = () => {
  return [{title: 'AM Organics | FAQs'}];
};

export default function FaqsPage() {
  return (
    <LegalPageShell eyebrow="Questions, answered" title="FAQs">
      <FaqAccordion />
    </LegalPageShell>
  );
}
