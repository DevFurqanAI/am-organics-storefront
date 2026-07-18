import type {ReactNode} from 'react';

/**
 * Shared shell for content-driven static pages (About, Shipping & Returns,
 * Terms & Conditions, Privacy Policy). Renders Shopify Page content (title +
 * body HTML from the Storefront API) inside our brand's typography system,
 * so editors can update copy in Shopify admin without touching this component.
 */
export function LegalPageShell({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-parchment text-ink">
      {/* faint botanical texture, matches Hero/Contact */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-[500px] w-[500px] opacity-[0.05]"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path
          d="M100 10C60 40 40 80 40 120C40 160 70 190 100 190C130 190 160 160 160 120C160 80 140 40 100 10Z"
          stroke="#0F1B0F"
          strokeWidth="1"
        />
        <path d="M100 10V190" stroke="#0F1B0F" strokeWidth="1" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-6 py-16 md:py-24">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[minmax(0,280px)_1px_minmax(0,1fr)]">
          {/* Sidebar */}
          <div className="md:sticky md:top-28 md:self-start">
            {eyebrow && (
              <p className="font-body text-xs uppercase tracking-[0.25em] text-amber/80">
                {eyebrow}
              </p>
            )}
            <h1 className="mt-4 font-display text-4xl leading-[1.05] tracking-tight text-ink md:text-5xl">
              {title}
            </h1>
            <div className="mt-6 h-px w-12 bg-gold" />
            <p className="mt-6 font-body text-sm leading-relaxed text-ink/50">
              Questions about this page? Reach us anytime on{' '}
              <a
                href="https://wa.me/923023534440"
                target="_blank"
                rel="noreferrer"
                className="text-amber underline decoration-amber/40 underline-offset-4 hover:text-gold"
              >
                WhatsApp
              </a>
              .
            </p>
          </div>

          {/* Divider (desktop only) */}
          <div className="hidden bg-ink/10 md:block" />

          {/* Content */}
          <div
            className="
              legal-prose font-body text-[15px] leading-relaxed text-ink/80
              [&_h3]:font-display [&_h3]:mt-7 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:text-ink
              [&_p]:mb-4
              [&_ul]:mb-4 [&_ul]:!list-disc [&_ul]:!list-outside [&_ul]:pl-5 [&_ul]:space-y-1.5
              [&_ol]:mb-4 [&_ol]:!list-decimal [&_ol]:!list-outside [&_ol]:pl-5 [&_ol]:space-y-1.5
              [&_li]:pl-1 [&_li]:marker:text-amber
              [&_a]:text-amber [&_a]:underline [&_a]:decoration-amber/40 [&_a]:underline-offset-4 hover:[&_a]:text-gold
              [&_strong]:text-ink [&_strong]:font-semibold
              [&_table]:w-full [&_table]:border-collapse [&_table]:my-6 [&_table]:text-sm
              [&_th]:border-b [&_th]:border-ink/15 [&_th]:py-2 [&_th]:text-left [&_th]:font-display [&_th]:font-normal
              [&_td]:border-b [&_td]:border-ink/10 [&_td]:py-2
            "
          >
            {/* Plain CSS for section numbering — Tailwind's arbitrary-value
                syntax doesn't reliably handle CSS counter()/content, so this
                is scoped here directly rather than as utility classes. */}
            <style>{`
              .legal-prose { counter-reset: section; }
              .legal-prose h2 {
                counter-increment: section;
                position: relative;
                font-family: var(--font-display);
                margin-top: 3rem;
                margin-bottom: 1rem;
                padding-left: 2.75rem;
                font-size: 1.5rem;
                color: var(--color-ink);
              }
              .legal-prose h2:first-child { margin-top: 0; }
              .legal-prose h2::before {
                content: counter(section, decimal-leading-zero);
                position: absolute;
                left: 0;
                top: 0.2rem;
                font-family: var(--font-body);
                font-size: 0.75rem;
                color: var(--color-gold);
                letter-spacing: 0.05em;
              }
            `}</style>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
