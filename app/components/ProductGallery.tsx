import {useState} from 'react';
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
  const gallery = images.length > 0 ? images : selectedImage ? [selectedImage] : [];
  const [activeId, setActiveId] = useState<string | undefined>(
    selectedImage?.id ?? undefined,
  );

  const active =
    gallery.find((img) => img.id === activeId) ?? selectedImage ?? gallery[0];

  if (!active) {
    return <div className="aspect-square w-full bg-ink/5" />;
  }

  return (
    <div className="md:sticky md:top-24">
      <div className="relative aspect-square w-full overflow-hidden border border-ink/10 bg-parchment">
        <Image
          alt={active.altText || 'Product image'}
          aspectRatio="1/1"
          data={active}
          key={active.id}
          sizes="(min-width: 45em) 50vw, 100vw"
          className="h-full w-full object-cover"
        />
      </div>

      {gallery.length > 1 && (
        <div className="mt-4 flex gap-3">
          {gallery.map((img) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveId(img.id ?? undefined)}
              aria-label={img.altText || 'View image'}
              className={`h-20 w-20 shrink-0 overflow-hidden border transition-colors ${
                active.id === img.id
                  ? 'border-gold'
                  : 'border-ink/15 hover:border-ink/40'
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
    </div>
  );
}