import {useCallback, useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {Image} from '@shopify/hydrogen';
import type {ProductVariantFragment} from 'storefrontapi.generated';

type GalleryImage = NonNullable<ProductVariantFragment['image']>;

export function ProductGallery({
  selectedImage,
  images,
}: {
  selectedImage: ProductVariantFragment['image'];
  images: GalleryImage[];
}) {
  const gallery =
    images.length > 0 ? images : selectedImage ? [selectedImage] : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const activeThumbRef = useRef<HTMLButtonElement>(null);

  // Follow the selected variant's image when the variant changes.
  useEffect(() => {
    if (!selectedImage?.id) return;
    const idx = gallery.findIndex((img) => img.id === selectedImage.id);
    if (idx >= 0) setActiveIndex(idx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedImage?.id]);

  // When the active image changes from outside the carousel (thumbnail click
  // or variant change), scroll the mobile carousel to match.
  useEffect(() => {
    const track = mobileTrackRef.current;
    if (!track || track.clientWidth === 0) return;
    const target = activeIndex * track.clientWidth;
    if (Math.abs(track.scrollLeft - target) > 4) {
      track.scrollTo({left: target, behavior: 'smooth'});
    }
  }, [activeIndex]);

  // Keep the active thumbnail scrolled into view in the desktop rail.
  useEffect(() => {
    activeThumbRef.current?.scrollIntoView({block: 'nearest'});
  }, [activeIndex]);

  const goTo = useCallback(
    (i: number) => {
      const len = gallery.length;
      if (len === 0) return;
      setActiveIndex(((i % len) + len) % len);
    },
    [gallery.length],
  );

  if (gallery.length === 0) {
    return <div className="aspect-square w-full rounded-sm bg-ink/5" />;
  }

  const clampedActive = Math.min(activeIndex, gallery.length - 1);
  const active = gallery[clampedActive];
  const hasMultiple = gallery.length > 1;

  return (
    <div className="md:sticky md:top-24">
      {/* MOBILE: swipeable, snap-scrolling carousel */}
      <div className="md:hidden">
        <div
          ref={mobileTrackRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            if (el.clientWidth === 0) return;
            const i = Math.round(el.scrollLeft / el.clientWidth);
            if (i !== activeIndex) setActiveIndex(i);
          }}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-sm border border-ink/10 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {gallery.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => {
                setActiveIndex(i);
                setLightboxOpen(true);
              }}
              aria-label={`Open image ${i + 1} of ${gallery.length}`}
              className="relative aspect-square w-full shrink-0 snap-center bg-parchment"
            >
              <Image
                alt={img.altText || 'Product image'}
                aspectRatio="1/1"
                data={img}
                sizes="100vw"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
        {hasMultiple && (
          <div className="mt-3 flex items-center gap-3">
            <div className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-ink/15">
              <div
                className="absolute inset-y-0 rounded-full bg-gold transition-[left] duration-300 ease-out"
                style={{
                  width: `${100 / gallery.length}%`,
                  left: `${(clampedActive / gallery.length) * 100}%`,
                }}
              />
            </div>
            <span className="shrink-0 font-body text-xs tabular-nums text-ink/60">
              {clampedActive + 1} / {gallery.length}
            </span>
          </div>
        )}
      </div>

      {/* DESKTOP: vertical thumbnail rail + main image with hover-zoom */}
      <div className="hidden md:flex md:items-start md:gap-4">
        {hasMultiple && (
          <div className="flex max-h-[32rem] w-20 shrink-0 flex-col gap-3 overflow-y-auto pr-1 [scrollbar-width:thin]">
            {gallery.map((img, i) => (
              <button
                key={img.id}
                ref={i === clampedActive ? activeThumbRef : undefined}
                type="button"
                onClick={() => setActiveIndex(i)}
                aria-label={img.altText || `View image ${i + 1}`}
                aria-current={i === clampedActive}
                className={`aspect-square w-full shrink-0 overflow-hidden rounded-sm border transition-all duration-200 ${
                  i === clampedActive
                    ? 'border-gold shadow-[0_8px_20px_-8px_rgba(92,58,33,0.5)] ring-1 ring-gold/40'
                    : 'border-ink/15 opacity-70 hover:border-gold/50 hover:opacity-100'
                }`}
              >
                <Image
                  alt={img.altText || 'Product thumbnail'}
                  aspectRatio="1/1"
                  data={img}
                  sizes="80px"
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <ZoomImage image={active} onOpen={() => setLightboxOpen(true)} />
        </div>
      </div>

      {lightboxOpen && (
        <Lightbox
          images={gallery}
          index={clampedActive}
          onIndexChange={goTo}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}

/**
 * Desktop main image: hover magnifies and tracks the cursor; click opens the
 * fullscreen lightbox.
 */
function ZoomImage({
  image,
  onOpen,
}: {
  image: GalleryImage;
  onOpen: () => void;
}) {
  const [zoom, setZoom] = useState(false);
  const [pos, setPos] = useState({x: 50, y: 50});

  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => setZoom(true)}
      onMouseLeave={() => setZoom(false)}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setPos({
          x: ((e.clientX - r.left) / r.width) * 100,
          y: ((e.clientY - r.top) / r.height) * 100,
        });
      }}
      aria-label="Open image viewer"
      className="group relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-sm border border-ink/10 bg-parchment shadow-[0_30px_60px_-28px_rgba(92,58,33,0.4)]"
    >
      <Image
        alt={image.altText || 'Product image'}
        aspectRatio="1/1"
        data={image}
        key={image.id}
        sizes="(min-width: 45em) 50vw, 100vw"
        style={{transformOrigin: `${pos.x}% ${pos.y}%`}}
        className={`h-full w-full object-cover transition-transform duration-200 ease-out ${
          zoom ? 'scale-[2]' : 'scale-100'
        }`}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-ink/70 text-parchment opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M20 20l-3.5-3.5M11 8v6M8 11h6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
    </button>
  );
}

/**
 * Fullscreen image viewer: swipe or arrow through images, click to toggle a
 * zoom, Esc / backdrop click to close. Locks body scroll while open.
 */
function Lightbox({
  images,
  index,
  onIndexChange,
  onClose,
}: {
  images: GalleryImage[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}) {
  const [zoomed, setZoomed] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onIndexChange(index + 1);
      else if (e.key === 'ArrowLeft') onIndexChange(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [index, onIndexChange, onClose]);

  // Reset zoom whenever the image changes.
  useEffect(() => {
    setZoomed(false);
  }, [index]);

  const current = images[index];
  // Request a right-sized image from Shopify's CDN instead of the full-res
  // original, so the viewer opens quickly.
  const src = `${current.url}${current.url.includes('?') ? '&' : '?'}width=1600`;
  const hasMultiple = images.length > 1;
  const arrowClass =
    'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-parchment/10 text-2xl text-parchment backdrop-blur-sm transition-colors hover:bg-parchment/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold';

  const content = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Product image viewer"
      className="fixed inset-0 z-[200] flex items-center justify-center bg-ink/95 backdrop-blur-sm"
    >
      {/* Backdrop: click empty space to close */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close image viewer"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close image viewer"
        className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-parchment/10 text-xl text-parchment backdrop-blur-sm transition-colors hover:bg-parchment/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
      >
        &#10005;
      </button>

      {hasMultiple && (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => onIndexChange(index - 1)}
            className={`${arrowClass} left-3`}
          >
            &#8249;
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={() => onIndexChange(index + 1)}
            className={`${arrowClass} right-3`}
          >
            &#8250;
          </button>
        </>
      )}

      <button
        type="button"
        aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
        onClick={() => setZoomed((z) => !z)}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(dx) > 40) onIndexChange(index + (dx < 0 ? 1 : -1));
          touchStartX.current = null;
        }}
        className={`relative z-[1] flex max-h-full items-center justify-center p-6 sm:p-14 ${
          zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
        }`}
      >
        <img
          src={src}
          alt={current.altText || 'Product image'}
          draggable={false}
          className={`max-h-[85vh] max-w-full select-none rounded-sm object-contain transition-transform duration-300 ${
            zoomed ? 'scale-150' : ''
          }`}
        />
      </button>

      {hasMultiple && (
        <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 font-body text-xs tracking-wider text-parchment/70">
          {index + 1} / {images.length}
        </div>
      )}
    </div>
  );

  // Portal to <body> so the fixed overlay escapes the gallery's sticky
  // stacking context — otherwise the buy-box column paints on top of it.
  return typeof document === 'undefined'
    ? content
    : createPortal(content, document.body);
}
