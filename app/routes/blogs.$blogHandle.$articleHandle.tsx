import {useLoaderData} from 'react-router';
import type {Route} from './+types/blogs.$blogHandle.$articleHandle';
import {Image} from '@shopify/hydrogen';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {buildMeta} from '~/lib/seo';

export const meta: Route.MetaFunction = ({data}) => {
  if (!data?.article) return [];
  const {article, canonicalUrl} = data;

  return [
    ...buildMeta({
      title: article.seo?.title || article.title,
      description: article.seo?.description || undefined,
      url: canonicalUrl,
      image: article.image?.url,
      type: 'article',
    }),
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.title,
        image: article.image?.url ? [article.image.url] : undefined,
        datePublished: article.publishedAt,
        author: article.author?.name
          ? {'@type': 'Person', name: article.author.name}
          : undefined,
        publisher: {
          '@type': 'Organization',
          name: 'AM Organics',
        },
        mainEntityOfPage: canonicalUrl,
      },
    },
  ];
};

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, request, params}: Route.LoaderArgs) {
  const {blogHandle, articleHandle} = params;

  if (!articleHandle || !blogHandle) {
    throw new Response('Not found', {status: 404});
  }

  const [{blog}] = await Promise.all([
    context.storefront.query(ARTICLE_QUERY, {
      variables: {blogHandle, articleHandle},
      cache: context.storefront.CacheLong(),
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  if (!blog?.articleByHandle) {
    throw new Response(null, {status: 404});
  }

  redirectIfHandleIsLocalized(
    request,
    {
      handle: articleHandle,
      data: blog.articleByHandle,
    },
    {
      handle: blogHandle,
      data: blog,
    },
  );

  const article = blog.articleByHandle;
  const url = new URL(request.url);

  return {
    article,
    canonicalUrl: `${url.origin}/blogs/${blogHandle}/${articleHandle}`,
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  return {};
}

export default function Article() {
  const {article} = useLoaderData<typeof loader>();
  const {title, image, contentHtml, author} = article;

  const publishedDate = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(article.publishedAt));

  return (
    <article className="bg-parchment text-ink">
      <div className="mx-auto max-w-3xl px-6 py-16 md:py-24">
        <p className="font-body text-xs uppercase tracking-[0.25em] text-amber/80">
          The journal
        </p>
        <h1 className="mt-4 font-display text-3xl leading-[1.1] tracking-tight text-ink md:text-5xl">
          {title}
        </h1>
        <p className="mt-5 font-body text-sm text-ink/50">
          <time dateTime={article.publishedAt}>{publishedDate}</time>
          {author?.name && (
            <>
              {' '}
              &middot; <span>{author.name}</span>
            </>
          )}
        </p>

        {image && (
          <div className="mt-10 aspect-[3/2] w-full overflow-hidden border border-ink/10">
            <Image
              data={image}
              sizes="(min-width: 768px) 768px, 100vw"
              loading="eager"
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div
          dangerouslySetInnerHTML={{__html: contentHtml}}
          className="
            article-prose mt-10 font-body text-[15px] leading-relaxed text-ink/80
            [&_h2]:font-display [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:text-ink
            [&_h3]:font-display [&_h3]:mt-7 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:text-ink
            [&_p]:mb-4
            [&_ul]:mb-4 [&_ul]:!list-disc [&_ul]:!list-outside [&_ul]:pl-5 [&_ul]:space-y-1.5
            [&_ol]:mb-4 [&_ol]:!list-decimal [&_ol]:!list-outside [&_ol]:pl-5 [&_ol]:space-y-1.5
            [&_li]:pl-1 [&_li]:marker:text-amber
            [&_a]:text-amber [&_a]:underline [&_a]:decoration-amber/40 [&_a]:underline-offset-4 hover:[&_a]:text-gold
            [&_strong]:text-ink [&_strong]:font-semibold
            [&_img]:my-6 [&_img]:border [&_img]:border-ink/10
          "
        />
      </div>
    </article>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog#field-blog-articlebyhandle
const ARTICLE_QUERY = `#graphql
  query Article(
    $articleHandle: String!
    $blogHandle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(language: $language, country: $country) {
    blog(handle: $blogHandle) {
      handle
      articleByHandle(handle: $articleHandle) {
        handle
        title
        contentHtml
        publishedAt
        author: authorV2 {
          name
        }
        image {
          id
          altText
          url
          width
          height
        }
        seo {
          description
          title
        }
      }
    }
  }
` as const;
