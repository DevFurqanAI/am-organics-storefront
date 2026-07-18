import {useId} from 'react';

/**
 * Subtle film-grain / noise overlay that breaks up flat color fields and gives
 * the ink and parchment sections a tactile, printed quality. Rendered as an
 * inline SVG (not a CSS `data:` background) so it never trips the headless
 * Content-Security-Policy, matching the botanical SVGs already used in Hero.
 *
 * Place inside a `position: relative` section. Tune intensity with the
 * `className` prop, e.g. `opacity-[0.12] mix-blend-soft-light`. Purely
 * decorative, so it's aria-hidden and pointer-events-none.
 */
export function GrainOverlay({className = ''}: {className?: string}) {
  // Unique per instance so multiple overlays on one page don't share (and
  // collide on) a single filter id.
  const filterId = useId();

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      preserveAspectRatio="none"
    >
      <filter id={filterId}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.8"
          numOctaves="4"
          stitchTiles="stitch"
        />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${filterId})`} />
    </svg>
  );
}
