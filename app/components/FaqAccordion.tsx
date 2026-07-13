import {useState} from 'react';

const FAQS = [
  {
    q: 'Is AM Organics Essential Herbal Hair Oil suitable for all hair types?',
    a: 'Yes. The formulation is designed for all hair types, all ages, and all genders. It combines 14 natural ingredients that address growth, nourishment, scalp health, and shine, so it works whether your concern is hair fall, dryness, or dandruff.',
  },
  {
    q: 'How long until I see results?',
    a: 'Most customers notice visible improvement after 6–8 weeks of regular use, applied 2–3 times per week. Hair growth and repair are gradual processes — consistency matters more than quantity.',
  },
  {
    q: 'Do you offer Cash on Delivery (COD)?',
    a: 'Yes, Cash on Delivery is available nationwide across Pakistan with no extra charges. You pay when the courier delivers your order.',
  },
  {
    q: 'How long does delivery take?',
    a: 'Orders are processed within 1 working day and dispatched Monday to Saturday. Total delivery time is typically 4–6 working days from order placement, depending on your city.',
  },
  {
    q: 'Is the free delivery threshold real, or does it depend on order value?',
    a: 'Orders above Rs. 2,499 qualify for free delivery. Orders below that threshold have a flat Rs. 250 shipping fee.',
  },
  {
    q: 'Can I cancel or change my order after placing it?',
    a: 'Orders can be cancelled within 12 hours of placement by messaging us on WhatsApp or email. Once an order is dispatched to the courier, it cannot be cancelled, so please double-check your details before checkout.',
  },
  {
    q: 'What if my product arrives damaged or I receive the wrong item?',
    a: 'Contact us immediately via WhatsApp with a photo of the product. See our Shipping & Returns page for the full return process.',
  },
  {
    q: 'Are the ingredients listed on the bottle accurate?',
    a: 'Yes. We believe in full transparency — every one of the 14 ingredients is listed on the label and on our Ingredients page. No hidden fillers, no unlisted synthetics.',
  },
  {
    q: 'Is the oil tested for allergic reactions?',
    a: 'We recommend a patch test before first use, especially if you have sensitive skin or known allergies to any listed botanical ingredient. Discontinue use if irritation occurs.',
  },
  {
    q: 'Do you ship outside Pakistan?',
    a: 'Not currently — we only ship within Pakistan for now. For bulk or overseas inquiries, reach out to us directly and we\u2019ll see what we can do.',
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-ink/10 border-y border-ink/10">
      {FAQS.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 py-5 text-left font-display text-lg text-ink transition-colors hover:text-amber md:text-xl"
            >
              <span>{item.q}</span>
              <span
                aria-hidden="true"
                className={`flex-shrink-0 font-body text-xl text-gold transition-transform duration-300 ${
                  isOpen ? 'rotate-45' : ''
                }`}
              >
                +
              </span>
              <span className="sr-only">{isOpen ? ' (collapse answer)' : ' (expand answer)'}</span>
            </button>
            <div
              className={`grid overflow-hidden transition-all duration-300 ease-out ${
                isOpen ? 'grid-rows-[1fr] pb-6 opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p className="max-w-2xl font-body text-[15px] leading-relaxed text-ink/70">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}