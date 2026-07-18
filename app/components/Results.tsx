import {Reveal} from '~/components/Reveal';

const RESULTS = [
  {
    label: 'Scalp Health',
    from: 'Dry, flaky, irritated',
    to: 'Nourished, balanced, calm',
    why: 'Sesame oil and poppy seeds soothe the scalp with regular massage.',
  },
  {
    label: 'Thickness & Hair Fall',
    from: 'Thinning, sparse, shedding',
    to: 'Fuller, stronger, less shedding',
    why: 'Rosemary and onion oil stimulate circulation at the follicle.',
  },
  {
    label: 'Shine & Softness',
    from: 'Dull, brittle, frizzy',
    to: 'Glossy, soft, smooth',
    why: 'Pomegranate oil and glycerin seal the cuticle to lock in moisture.',
  },
];

export function Results() {
  return (
    <section className="bg-parchment py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal className="max-w-xl">
          <p className="font-body text-xs uppercase tracking-[0.25em] text-amber/80">
            What to expect
          </p>
          <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight text-ink md:text-5xl">
            What consistent use looks like
          </h2>
        </Reveal>

        <Reveal
          className="mt-16 grid grid-cols-1 gap-px overflow-hidden bg-ink/10 md:grid-cols-3"
          style={{transitionDelay: '120ms'}}
        >
          {RESULTS.map((item, i) => (
            <div key={item.label} className="bg-parchment p-8 md:p-10">
              <span className="font-body text-xs tabular-nums text-amber/60">
                {String(i + 1).padStart(2, '0')}
              </span>

              <h3 className="mt-4 font-display text-2xl text-ink">{item.label}</h3>

              {/* before -> after, typographic only — no fabricated visual evidence */}
              <div className="mt-6 flex items-center gap-3 font-body text-sm text-ink/60">
                <span>{item.from}</span>
                <svg
                  aria-hidden="true"
                  width="20"
                  height="14"
                  viewBox="0 0 20 14"
                  fill="none"
                  className="shrink-0 text-amber/50"
                >
                  <path
                    d="M0 7H18M18 7L12 1M18 7L12 13"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                </svg>
                <span className="font-medium text-ink">{item.to}</span>
              </div>

              <p className="mt-6 font-body text-sm leading-relaxed text-ink/75">
                {item.why}
              </p>
            </div>
          ))}
        </Reveal>

        <p className="mt-8 max-w-2xl font-body text-xs text-ink/60">
          Based on the known effects of the formulation&rsquo;s active ingredients.
          Individual results vary; consistency (2&ndash;3 applications a week)
          matters more than quantity. We&rsquo;ll publish real customer results
          here as verified reviews come in.
        </p>
      </div>
    </section>
  );
}
