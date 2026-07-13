const STATS = [
  {value: '14', label: 'Botanicals'},
  {value: '0', label: 'Synthetics'},
  {value: '100%', label: 'Cold-pressed'},
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink text-parchment">
      {/* faint botanical line texture, background layer */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-[500px] w-[500px] opacity-[0.07]"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path
          d="M100 10C60 40 40 80 40 120C40 160 70 190 100 190C130 190 160 160 160 120C160 80 140 40 100 10Z"
          stroke="#F7F3E8"
          strokeWidth="1"
        />
        <path d="M100 10V190" stroke="#F7F3E8" strokeWidth="1" />
      </svg>

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 py-20 md:grid-cols-12 md:py-28">
        {/* Text column */}
        <div className="order-2 md:order-1 md:col-span-7">
          <p className="animate-rise font-body text-xs uppercase tracking-[0.25em] text-gold/90">
            Est. Multan &middot; Small-batch herbal formulation
          </p>

          <h1
            className="animate-rise mt-5 font-display text-5xl leading-[1.05] tracking-tight text-parchment sm:text-6xl md:text-7xl"
            style={{animationDelay: '0.08s'}}
          >
            Hair wellness,
            <br />
            <span className="italic text-gold">rooted</span> in nature.
          </h1>

          <p
            className="animate-rise mt-6 max-w-md font-body text-base leading-relaxed text-parchment/75 md:text-lg"
            style={{animationDelay: '0.16s'}}
          >
            Fourteen botanicals, cold-pressed and blended by hand — crafted to
            nourish roots, reduce hair fall, and restore natural shine.
            No fillers. No shortcuts.
          </p>

          <div
            className="animate-rise mt-9 flex items-center justify-start gap-6"
            style={{animationDelay: '0.24s'}}
          >
            <a
              href="/collections/all"
              className="inline-flex items-center gap-2 rounded-sm bg-gold px-7 py-3.5 font-body text-sm font-medium text-ink transition-colors hover:bg-parchment focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              Shop the oil
            </a>
            <a
              href="/pages/ingredients"
              className="rounded-sm font-body text-sm text-parchment/80 underline decoration-gold/40 underline-offset-4 transition-colors hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              See all 14 ingredients
            </a>
          </div>

          {/* Quick stat line — deliberately doesn't repeat the ingredient
              names IngredientsCatalog already lists in full further down the
              funnel; this teases the formulation's character instead. */}
          <div
            className="animate-rise mt-14 border-t border-parchment/15 pt-6"
            style={{animationDelay: '0.32s'}}
          >
            <ul className="flex flex-wrap gap-x-8 gap-y-3">
              {STATS.map((stat) => (
                <li key={stat.label} className="flex items-baseline gap-2">
                  <span className="font-display text-2xl text-gold">
                    {stat.value}
                  </span>
                  <span className="font-body text-xs uppercase tracking-wider text-parchment/60">
                    {stat.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Image column */}
        <div className="order-1 md:order-2 md:col-span-5">
          {/* Extra mobile-only CTA, placed above the image so customers
              can jump straight to the shop without scrolling or opening
              the collapsed mobile header/menu. The original button below,
              in the text column, is left in place as-is for all screens. */}
          <a
            href="/collections/all"
            className="animate-rise mb-5 inline-flex items-center gap-2 rounded-sm bg-gold px-7 py-3.5 font-body text-sm font-medium text-ink transition-colors hover:bg-parchment focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold md:hidden"
          >
            Shop the oil
          </a>
          <div className="relative mx-auto aspect-[3/4] w-full max-w-sm">
            <div className="absolute inset-0 -rotate-2 bg-gradient-to-b from-gold/40 via-amber/30 to-ink" />
            <div className="absolute inset-3 overflow-hidden border border-gold/40">
              <img
                src="/hero-bottle.png"
                alt="AM Organics Essential Herbal Hair Oil bottle in golden oil"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}