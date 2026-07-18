import {useState} from 'react';

export const FAQS = [
  {
    q: 'Is AM Organics Essential Herbal Hair Oil suitable for all hair types?',
    a: 'Yes. The formulation is designed for all hair types, all ages, and both men and women. It combines 14 natural ingredients that address growth, nourishment, scalp health, and shine, so it works whether your concern is hair fall, dryness, or dandruff.',
  },
  {
    q: 'Can children use this product?',
    a: 'Yes, the formula is gentle and safe for all ages. As with any product, do a patch test first and avoid contact with the eyes.',
  },
  {
    q: 'How often should I use the hair oil?',
    a: 'For best results, use it 2–3 times per week. Apply about 30 minutes before showering, or leave it in overnight for deeper conditioning, then wash with a mild shampoo.',
  },
  {
    q: 'How long until I see results?',
    a: 'Most customers notice reduced hair fall and improved shine within 2–3 weeks of regular use. Visible thickness and new growth typically take 6–8 weeks, applied 2–3 times per week. Results vary from person to person — consistency matters more than quantity.',
  },
  {
    q: 'Is the product really 100% natural?',
    a: 'Yes. Our formula uses 14 natural ingredients with no parabens, no mineral oil, and no artificial fragrances.',
  },
  {
    q: 'Are the ingredients listed on the bottle accurate?',
    a: 'Yes. We believe in full transparency — every one of the 14 ingredients is listed on the label and on our Ingredients page. No hidden fillers, no unlisted synthetics.',
  },
  {
    q: 'Should I do a patch test, and what if I have an allergic reaction?',
    a: 'We recommend a patch test before first use, especially if you have sensitive skin or known allergies to any listed botanical. If irritation or an allergic reaction occurs, stop use immediately, rinse thoroughly, and contact us with photos within 48 hours — we will offer a refund or replacement based on a case review.',
  },
  {
    q: 'How should I store the oil?',
    a: 'Store it in a cool, dry place away from direct sunlight. Once opened, use within 12 months. Do not refrigerate.',
  },
  {
    q: 'How long does delivery take?',
    a: 'Orders are processed within 1 working day and dispatched Monday to Saturday. Delivery typically takes 3–5 working days (about 4–6 working days total from order placement), depending on your city. You will receive SMS, email, and WhatsApp notifications with tracking details.',
  },
  {
    q: 'Do you offer Cash on Delivery (COD)?',
    a: 'Yes, Cash on Delivery is available nationwide across Pakistan with no extra charges. You pay when the courier delivers your order.',
  },
  {
    q: 'Do you offer free delivery?',
    a: 'Yes. Orders above Rs. 2,499 qualify for free delivery. Orders below that threshold have a flat Rs. 250 shipping fee.',
  },
  {
    q: 'Can I cancel or change my order after placing it?',
    a: 'Orders can be cancelled within 12 hours of placement by messaging us on WhatsApp or email. Once an order is dispatched to the courier, it cannot be cancelled, so please double-check your details before checkout.',
  },
  {
    q: 'What if my product arrives damaged or I receive the wrong item?',
    a: 'Contact us within 48 hours with clear photos and a short video. After verification, we will arrange a replacement or a full refund within 3–5 working days. See our Return Policy for the full process.',
  },
  {
    q: 'Do you ship outside Pakistan, or offer bulk and wholesale orders?',
    a: 'We currently ship only within Pakistan. For overseas inquiries or bulk and wholesale partnerships, message us on WhatsApp or email amorganicsmtn@gmail.com and we will share special pricing.',
  },
  {
    q: 'What discounts do you offer?',
    a: 'Save 5% when you buy 2 bottles with code SAVE5, and 15% when you buy 3 or more bottles with code SAVE15. Enter the code at checkout to apply your discount.',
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
