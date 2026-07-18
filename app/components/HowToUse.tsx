import {Reveal} from '~/components/Reveal';

const STEPS = [
  {
    title: 'Measure',
    detail: 'Take a small amount of oil into your palm.',
  },
  {
    title: 'Massage',
    detail: 'Work gently into the scalp using circular motions.',
  },
  {
    title: 'Apply',
    detail: 'Continue from roots to ends until fully coated.',
  },
  {
    title: 'Let it sit',
    detail: 'Leave for 2–4 hours, or overnight for best results.',
  },
  {
    title: 'Rinse',
    detail: 'Wash out with a mild shampoo.',
  },
];

export function HowToUse() {
  return (
    <section className="bg-parchment py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="font-body text-xs uppercase tracking-[0.25em] text-amber/80">
              The ritual
            </p>
            <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight text-ink md:text-5xl">
              How to use
            </h2>
          </div>
          <p className="max-w-xs font-body text-sm text-ink/60 md:text-right">
            Use 2&ndash;3 times a week for best results. Suitable for all hair
            types, for men &amp; women.
          </p>
        </Reveal>

        {/* Desktop: horizontal timeline */}
        <Reveal
          className="mt-16 hidden md:block"
          style={{transitionDelay: '120ms'}}
        >
          <div className="relative">
            <div className="absolute left-0 right-0 top-4 h-px bg-ink/15" />
            <div className="grid grid-cols-5 gap-6">
              {STEPS.map((step, i) => (
                <div key={step.title} className="relative">
                  <div className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-gold bg-parchment font-body text-xs text-amber">
                    {i + 1}
                  </div>
                  <h3 className="mt-5 font-display text-xl text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 font-body text-sm leading-relaxed text-ink/60">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Mobile: vertical timeline */}
        <div className="relative mt-12 md:hidden">
          <div className="absolute bottom-4 left-4 top-4 w-px bg-ink/15" />
            <div className="space-y-8">
              {STEPS.map((step, i) => (
                <div key={step.title} className="relative flex gap-4">
                    <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold bg-parchment font-body text-xs text-amber">
                    {i + 1}
                    </div>
                    <div className="pb-2">
                    <h3 className="font-display text-xl text-ink">{step.title}</h3>
                    <p className="mt-1 font-body text-sm leading-relaxed text-ink/60">
                        {step.detail}
                    </p>
                    </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}
