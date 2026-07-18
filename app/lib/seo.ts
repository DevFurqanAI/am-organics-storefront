/**
 * Central SEO helpers.
 *
 * Keeping title/description truncation, canonical URL building, and
 * Open Graph / Twitter card tags in one place means every route gets the
 * same behavior (and the same fixes) instead of re-implementing this
 * per-route and drifting out of sync.
 */

const SITE_NAME = 'AM Organics';
const DEFAULT_TITLE = 'AM Organics | Essential Herbal Hair Oil for Hair Fall, Growth & Dandruff';
const DEFAULT_DESCRIPTION =
  'AM Organics Essential Herbal Hair Oil blends 14 natural ingredients to reduce hair fall, boost growth, and calm dandruff. No fillers, no synthetics. Free delivery over Rs. 2,499, COD across Pakistan.';
const DEFAULT_OG_IMAGE = '/og-default.png';

// Truncate on a word boundary so titles/descriptions don't get cut mid-word
// in SERP snippets, which looks broken and can suppress click-through.
function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const sliced = text.slice(0, max);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${sliced.slice(0, lastSpace > 0 ? lastSpace : max)}…`;
}

export function seoTitle(pageTitle?: string | null): string {
  if (!pageTitle) return DEFAULT_TITLE;
  // Google typically renders ~60 chars; keep "AM Organics |" prefix counted.
  return truncate(`${pageTitle} | ${SITE_NAME}`, 60);
}

export function seoDescription(description?: string | null): string {
  const source = description?.trim() || DEFAULT_DESCRIPTION;
  // Google typically renders ~155-160 chars.
  return truncate(source, 155);
}

interface BuildMetaArgs {
  title?: string | null;
  description?: string | null;
  url: string;
  image?: string | null;
  type?: 'website' | 'product' | 'article';
  noIndex?: boolean;
}

/**
 * Returns a react-router meta array with title, description, canonical,
 * Open Graph, and Twitter Card tags. Spread this into a route's `meta`
 * return value.
 */
export function buildMeta({
  title,
  description,
  url,
  image,
  type = 'website',
  noIndex = false,
}: BuildMetaArgs) {
  const finalTitle = seoTitle(title);
  const finalDescription = seoDescription(description);

  // og:image / twitter:image MUST be absolute URLs — most social crawlers
  // (Facebook, WhatsApp, X, LinkedIn) silently drop relative image paths.
  // Shopify CDN product images are already absolute; local assets like
  // /og-default.png get prefixed with the current origin.
  let origin = '';
  try {
    origin = new URL(url).origin;
  } catch {
    origin = '';
  }
  const rawImage = image || DEFAULT_OG_IMAGE;
  const finalImage = /^https?:\/\//.test(rawImage)
    ? rawImage
    : `${origin}${rawImage}`;

  const tags: Array<Record<string, string>> = [
    {title: finalTitle},
    {name: 'description', content: finalDescription},
    {tagName: 'link', rel: 'canonical', href: url},
    {
      name: 'robots',
      content: noIndex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    },
    {property: 'og:site_name', content: SITE_NAME},
    {property: 'og:type', content: type},
    {property: 'og:title', content: finalTitle},
    {property: 'og:description', content: finalDescription},
    {property: 'og:url', content: url},
    {property: 'og:image', content: finalImage},
    {property: 'og:image:alt', content: finalTitle},
    {property: 'og:locale', content: 'en_PK'},
    {name: 'twitter:card', content: 'summary_large_image'},
    {name: 'twitter:title', content: finalTitle},
    {name: 'twitter:description', content: finalDescription},
    {name: 'twitter:image', content: finalImage},
    {name: 'twitter:image:alt', content: finalTitle},
  ];

  return tags;
}

/** Serializes a JSON-LD object into a react-router meta `script:ld+json` tag. */
export function ldJson(data: Record<string, unknown>) {
  return {
    'script:ld+json': data,
  };
}

export {SITE_NAME, DEFAULT_TITLE, DEFAULT_DESCRIPTION};
