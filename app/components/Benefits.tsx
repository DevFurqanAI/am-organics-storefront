import {GrainOverlay} from '~/components/GrainOverlay';
import {Reveal} from '~/components/Reveal';

const BENEFITS = [
  {
    label: 'Promotes Hair Growth',
    description: 'Rosemary and onion oil stimulate circulation at the follicle.',
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7">
        <path
          d="M16 28V14M16 14C16 9 12 6 8 6C8 11 11 14 16 14ZM16 14C16 9 20 6 24 6C24 11 21 14 16 14Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: 'Reduces Hair Fall & Breakage',
    description: 'Amla and castor strengthen strands from root to tip.',
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7">
        <path
          d="M16 5C16 5 10 14 10 20C10 23.3 12.7 26 16 26C19.3 26 22 23.3 22 20C22 14 16 5 16 5Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M13 19L16 22L20 16"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: 'Improves Hair Thickness',
    description: 'Sesame and coconut oil penetrate the shaft to build density.',
    icon: (
        <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7">
        <path d="M9 5V27" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
        <path d="M15 5V27" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M21 5V27" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
    ),
  },
  {
    label: 'Adds Natural Shine',
    description: 'Pomegranate and glycerin seal the cuticle for lasting luster.',
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7">
        <path
          d="M16 5L18 13L26 15L18 17L16 25L14 17L6 15L14 13L16 5Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: 'Nourishes Scalp',
    description: 'Sesame oil and poppy seeds soothe the scalp and reduce dandruff.',
    icon: (
        <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7">
        <path
            d="M16 6C16 6 9 15 9 20C9 24 12.1 27 16 27C19.9 27 23 24 23 20C23 15 16 6 16 6Z"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
        />
        <circle cx="16" cy="20" r="2" stroke="currentColor" strokeWidth="1.2" />
        </svg>
    ),
  },
];

export function Benefits() {
  return (
    <section className="relative overflow-hidden bg-ink py-20 text-parchment md:py-28">
      <GrainOverlay className="opacity-[0.13] mix-blend-soft-light" />
      <div className="relative mx-auto max-w-7xl px-6">
        <Reveal className="max-w-xl">
          <p className="font-body text-xs uppercase tracking-[0.25em] text-gold/70">
            The formulation
          </p>
          <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight md:text-5xl">
            Five reasons it works
          </h2>
        </Reveal>

        <Reveal
          className="mt-14 divide-y divide-parchment/10 border-y border-parchment/10"
          style={{transitionDelay: '120ms'}}
        >
          {BENEFITS.map((benefit, i) => (
            <div
              key={benefit.label}
              className="grid grid-cols-1 items-center gap-4 py-7 md:grid-cols-[3rem_1fr_2fr] md:gap-8"
            >
              <span className="font-body text-xs tabular-nums text-gold/70">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-4">
                <span className="text-gold">{benefit.icon}</span>
                <h3 className="font-display text-xl text-parchment md:text-2xl">
                  {benefit.label}
                </h3>
              </div>
              <p className="font-body text-sm leading-relaxed text-parchment/60 md:text-right">
                {benefit.description}
              </p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
