// TODO: Replace placeholder entries below with real customer reviews once
// available (e.g. via Shopify Product Reviews app, Judge.me, or manually
// added quotes with customer permission). Do not ship placeholder text as
// if it were real customer feedback.
const PLACEHOLDER_TESTIMONIALS = [
  {
    quote: 'Customer review will appear here once available.',
    location: 'City, Pakistan',
  },
  {
    quote: 'Customer review will appear here once available.',
    location: 'City, Pakistan',
  },
  {
    quote: 'Customer review will appear here once available.',
    location: 'City, Pakistan',
  },
];

export function Testimonials() {
  return (
    <section className="bg-ink py-20 text-parchment md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-xl text-center">
          <p className="font-body text-xs uppercase tracking-[0.25em] text-gold/70">
            Field notes
          </p>
          <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight md:text-5xl">
            What customers say
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden bg-parchment/10 md:grid-cols-3">
          {PLACEHOLDER_TESTIMONIALS.map((t) => (
            <div key={t.quote} className="bg-ink p-8">
              <p className="font-display text-lg italic leading-relaxed text-parchment/80">
                &ldquo;{t.quote}&rdquo;
              </p>
              <p className="mt-6 font-body text-xs uppercase tracking-wider text-gold/60">
                {t.location}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center font-body text-xs text-parchment/55">
          Reviews coming soon &mdash; be one of our first verified customers.
        </p>
      </div>
    </section>
  );
}