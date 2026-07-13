import {useEffect, useRef, useState} from 'react';
import {useNavigation} from 'react-router';

const SHOW_DELAY_MS = 120;
const MIN_VISIBLE_MS = 200;

export function TopLoadingBar() {
  const navigation = useNavigation();
  const isNavigating = navigation.state !== 'idle';

  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  // Mirrors `visible` but read inside the effect instead of the state
  // value itself, so the effect only needs to depend on `isNavigating`.
  const visibleRef = useRef(false);

  const showTimeout = useRef<ReturnType<typeof setTimeout>>();
  const hideTimeout = useRef<ReturnType<typeof setTimeout>>();
  const shownAt = useRef<number | null>(null);

  useEffect(() => {
    if (isNavigating) {
      clearTimeout(hideTimeout.current);

      showTimeout.current = setTimeout(() => {
        setProgress(0);
        setVisible(true);
        visibleRef.current = true;
        shownAt.current = Date.now();
        requestAnimationFrame(() => {
          requestAnimationFrame(() => setProgress(80));
        });
      }, SHOW_DELAY_MS);

      return () => clearTimeout(showTimeout.current);
    }

    clearTimeout(showTimeout.current);

    if (visibleRef.current) {
      setProgress(100);
      const elapsed = shownAt.current ? Date.now() - shownAt.current : MIN_VISIBLE_MS;
      const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed);

      hideTimeout.current = setTimeout(() => {
        setVisible(false);
        visibleRef.current = false;
        setProgress(0);
        shownAt.current = null;
      }, remaining + 200);
    }

    return () => clearTimeout(hideTimeout.current);
  }, [isNavigating]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 z-[200] h-[3px] transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className="h-full bg-gradient-to-r from-amber via-gold to-amber shadow-[0_0_8px_2px_rgba(201,164,76,0.6)] transition-[width] duration-300 ease-out"
        style={{width: `${progress}%`}}
      />
    </div>
  );
}