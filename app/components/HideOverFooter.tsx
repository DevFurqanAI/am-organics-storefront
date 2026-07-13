import {useEffect, useRef, useState} from 'react';

/**
 * Wraps a fixed-position element (e.g. a mobile sticky add-to-cart bar) and
 * hides it once the page's <footer> scrolls into view, so it doesn't sit on
 * top of footer content. Fixed elements ignore normal document flow, so this
 * can't be solved with CSS alone — it needs to observe the footer directly.
 */
export function HideOverFooter({children}: {children: React.ReactNode}) {
  const [hidden, setHidden] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer) return;

    const observer = new IntersectionObserver(
      ([entry]) => setHidden(entry.isIntersecting),
      {rootMargin: '0px'},
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={wrapperRef}
      className={hidden ? 'pointer-events-none opacity-0' : 'opacity-100'}
      style={{transition: 'opacity 150ms ease'}}
    >
      {children}
    </div>
  );
}