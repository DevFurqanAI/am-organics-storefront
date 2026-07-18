import {Link} from 'react-router';
import {GrainOverlay} from '~/components/GrainOverlay';
import {Reveal} from '~/components/Reveal';

export function HomeClosingCta() {
  return (
    <section className="relative overflow-hidden bg-ink py-20 text-parchment md:py-28">
      <GrainOverlay className="opacity-[0.13] mix-blend-soft-light" />
      <Reveal className="relative mx-auto flex max-w-7xl flex-col items-start gap-8 px-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <p className="font-body text-xs uppercase tracking-[0.25em] text-gold/70">
            Ready when you are
          </p>
          <h2 className="mt-4 font-display text-3xl leading-tight tracking-tight md:text-4xl">
            Fourteen botanicals. One bottle. Zero fillers.
          </h2>
          <p className="mt-4 font-body text-sm leading-relaxed text-parchment/60">
            Cash on Delivery nationwide, dispatched within 1 working day.
          </p>
        </div>
        <Link
          to="/collections/all"
          prefetch="intent"
          className="inline-flex flex-shrink-0 items-center gap-2 rounded-sm bg-gold px-8 py-4 font-body text-sm font-medium uppercase tracking-[0.15em] text-ink shadow-[0_14px_32px_-14px_rgba(201,164,76,0.6)] transition-all duration-200 hover:bg-parchment hover:shadow-[0_18px_40px_-14px_rgba(201,164,76,0.75)] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          Shop the oil
        </Link>
      </Reveal>
    </section>
  );
}
