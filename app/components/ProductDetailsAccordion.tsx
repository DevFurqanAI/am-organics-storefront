import {useState} from 'react';
import {Link} from 'react-router';

const HOW_TO_USE_STEPS = [
  'Take a small amount of oil into your palm.',
  'Work gently into the scalp using circular motions.',
  'Continue from roots to ends until fully coated.',
  'Leave for 2\u20134 hours, or overnight for best results.',
  'Wash out with a mild shampoo.',
];

export function ProductDetailsAccordion({
  descriptionHtml,
}: {
  descriptionHtml: string;
}) {
  const sections = [
    {
      title: 'Description',
      content: (
        <div
          className="max-w-2xl font-body text-[15px] leading-relaxed text-ink/70 [&_p]:mb-3"
          dangerouslySetInnerHTML={{__html: descriptionHtml}}
        />
      ),
    },
    {
      title: 'How to use',
      content: (
        <ol className="max-w-2xl space-y-2 font-body text-[15px] leading-relaxed text-ink/70">
          {HOW_TO_USE_STEPS.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="font-body text-xs text-amber/60">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      ),
    },
    {
      title: 'Ingredients',
      content: (
        <p className="max-w-2xl font-body text-[15px] leading-relaxed text-ink/70">
          Fourteen botanicals, cold-pressed and blended by hand &mdash; no
          fillers, no synthetics. See the{' '}
          <Link
            to="/pages/ingredients"
            prefetch="intent"
            className="text-amber underline decoration-amber/40 underline-offset-4 hover:text-ink"
          >
            full ingredients list
          </Link>
          .
        </p>
      ),
    },
    {
      title: 'Shipping & returns',
      content: (
        <p className="max-w-2xl font-body text-[15px] leading-relaxed text-ink/70">
          Cash on Delivery available nationwide. Orders dispatch within 1
          working day; delivery typically takes 4&ndash;6 working days. See
          our{' '}
          <Link
            to="/policies/shipping-policy"
            prefetch="intent"
            className="text-amber underline decoration-amber/40 underline-offset-4 hover:text-ink"
          >
            Shipping Policy
          </Link>{' '}
          and{' '}
          <Link
            to="/policies/refund-policy"
            prefetch="intent"
            className="text-amber underline decoration-amber/40 underline-offset-4 hover:text-ink"
          >
            Refund Policy
          </Link>{' '}
          for full details.
        </p>
      ),
    },
  ];

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mt-2 divide-y divide-ink/10 border-b border-ink/10">
      {sections.map((section, i) => {
        const isOpen = openIndex === i;
        return (
          <div key={section.title}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 py-5 text-left font-display text-lg text-ink transition-colors hover:text-amber"
            >
              <span>{section.title}</span>
              <span
                aria-hidden="true"
                className={`flex-shrink-0 font-body text-xl text-gold transition-transform duration-300 ${
                  isOpen ? 'rotate-45' : ''
                }`}
              >
                +
              </span>
              <span className="sr-only">{isOpen ? ' (collapse section)' : ' (expand section)'}</span>
            </button>
            <div
              className={`grid overflow-hidden transition-all duration-300 ease-out ${
                isOpen
                  ? 'grid-rows-[1fr] pb-6 opacity-100'
                  : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">{section.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}