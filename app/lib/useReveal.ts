import {useEffect, useRef} from 'react';

/**
 * Reveal-on-scroll via IntersectionObserver. Returns a ref to attach to the
 * element that carries the `.reveal` class (see tailwind.css); when the element
 * scrolls into view the `.is-visible` class is added once and the observer
 * stops watching it.
 *
 * Fails open: if IntersectionObserver isn't available (very old browsers, some
 * SSR-hydration edge cases) the element is shown immediately, so content is
 * never trapped in the hidden pre-reveal state.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-visible');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      {threshold: 0.15, rootMargin: '0px 0px -10% 0px'},
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return ref;
}
