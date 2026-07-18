import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import {useId} from 'react';

type AsideType = 'search' | 'cart' | 'mobile' | 'closed';
type AsideContextValue = {
  type: AsideType;
  open: (mode: AsideType) => void;
  close: () => void;
};

/**
 * A side bar component with Overlay
 * @example
 * ```jsx
 * <Aside type="search" heading="SEARCH">
 *  <input type="search" />
 *  ...
 * </Aside>
 * ```
 */
export function Aside({
  children,
  heading,
  type,
}: {
  children?: React.ReactNode;
  type: AsideType;
  heading: React.ReactNode;
}) {
  const {type: activeType, close} = useAside();
  const expanded = type === activeType;
  const id = useId();
  useEffect(() => {
    const abortController = new AbortController();

    if (expanded) {
      document.addEventListener(
        'keydown',
        function handler(event: KeyboardEvent) {
          if (event.key === 'Escape') {
            close();
          }
        },
        {signal: abortController.signal},
      );
    }
    return () => abortController.abort();
  }, [close, expanded]);

  return (
    <div
      aria-modal
      role="dialog"
      aria-labelledby={id}
      className={`fixed inset-0 z-[100] transition-opacity duration-300 ${
        expanded
          ? 'pointer-events-auto opacity-100'
          : 'pointer-events-none opacity-0'
      }`}
    >
      {/* dimmed backdrop */}
      <button
        type="button"
        aria-label="Close"
        onClick={close}
        className="absolute inset-0 bg-ink/50"
      />

      {/* sliding panel */}
      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-sm flex-col border-l border-gold/30 bg-parchment shadow-2xl transition-transform duration-300 ${
          expanded ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <header className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
          {/* Rendered as a <p>, not a heading: these drawers are always in the
              DOM (open or not), so an <h3> here would inject "CART"/"SEARCH"/
              "MENU" into the page heading outline on every page and skip a
              level. aria-labelledby still labels the dialog via the id. */}
          <p
            id={id}
            className="font-display text-lg tracking-tight text-ink"
          >
            {heading}
          </p>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="text-2xl leading-none text-ink/50 transition-colors hover:text-amber"
          >
            &times;
          </button>
        </header>
        <main className="flex-1 overflow-y-auto px-6 py-6 font-body text-ink">
          {children}
        </main>
      </aside>
    </div>
  );
}

const AsideContext = createContext<AsideContextValue | null>(null);

Aside.Provider = function AsideProvider({children}: {children: ReactNode}) {
  const [type, setType] = useState<AsideType>('closed');

  useEffect(() => {
    if (type === 'closed') return;

    const {overflow} = document.body.style;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = overflow;
    };
  }, [type]);

  return (
    <AsideContext.Provider
      value={{type, open: setType, close: () => setType('closed')}}
    >
      {children}
    </AsideContext.Provider>
  );
};

export function useAside() {
  const aside = useContext(AsideContext);
  if (!aside) {
    throw new Error('useAside must be used within an AsideProvider');
  }
  return aside;
}