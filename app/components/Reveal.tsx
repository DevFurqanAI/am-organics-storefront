import type {CSSProperties, ReactNode} from 'react';
import {useReveal} from '~/lib/useReveal';

/**
 * Wraps a block of content so it fades and rises into view when scrolled to.
 * A thin convenience layer over useReveal + the `.reveal` CSS class. Reduced
 * motion is respected in CSS, where `.reveal` collapses to no-op.
 */
export function Reveal({
  children,
  className = '',
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useReveal<HTMLDivElement>();

  return (
    <div ref={ref} className={`reveal ${className}`} style={style}>
      {children}
    </div>
  );
}
