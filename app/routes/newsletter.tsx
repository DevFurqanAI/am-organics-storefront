import {data, redirect} from 'react-router';
import type {Route} from './+types/newsletter';
import {isHoneypotFilled, isRateLimited} from '~/lib/abuse';

// Resource route: handles the footer newsletter signup. It creates a Shopify
// customer with email marketing consent via the Admin API (the Storefront API
// can't set marketing consent), so subscribers show up in the Shopify customer
// list and can be emailed with Shopify Email.
//
// Auth uses the client credentials grant: the Dev Dashboard app's client ID +
// secret are exchanged for a short-lived (~24h) Admin API access token, which
// is cached in the Oxygen cache so we don't re-request it on every signup.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ADMIN_API_VERSION = '2025-01';
const TOKEN_CACHE_KEY = 'https://newsletter.internal/admin-access-token';
const MAX_EMAIL_LENGTH = 254; // RFC 5321 max; guards against oversized payloads
const RATE_LIMIT_SECONDS = 20; // per-IP cooldown between signups

// `already` distinguishes "you're already subscribed" from a fresh signup so the
// UI can tell the user which happened.
type SubscribeResult = {ok: boolean; message: string; already?: boolean};

// A bare GET has no UI — bounce to the homepage.
export async function loader() {
  throw redirect('/');
}

/**
 * Returns an Admin API access token, exchanging the app's client credentials
 * for one when the cached token is missing/expired. Returns null if the app
 * isn't configured or Shopify rejects the exchange.
 */
async function getAdminAccessToken(env: Env): Promise<string | null> {
  const shop = env.PRIVATE_ADMIN_API_SHOP;
  const clientId = env.PRIVATE_ADMIN_API_CLIENT_ID;
  const clientSecret = env.PRIVATE_ADMIN_API_CLIENT_SECRET;
  if (!shop || !clientId || !clientSecret) return null;

  const cache = await caches.open('hydrogen');
  const cacheKey = new Request(TOKEN_CACHE_KEY);

  const cached = await cache.match(cacheKey);
  if (cached) {
    const token = await cached.text();
    if (token) return token;
  }

  const res = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  if (!res.ok) {
    console.error(
      'Newsletter: client-credentials token exchange failed',
      res.status,
      await res.text(),
    );
    return null;
  }

  const json = (await res.json()) as {access_token?: string; expires_in?: number};
  if (!json.access_token) return null;

  // Cache a few minutes before the real expiry so we never use a stale token.
  const maxAge = Math.max(60, (json.expires_in ?? 86399) - 300);
  await cache.put(
    cacheKey,
    new Response(json.access_token, {
      headers: {'Cache-Control': `max-age=${maxAge}`},
    }),
  );

  return json.access_token;
}

export async function action({request, context}: Route.ActionArgs) {
  const formData = await request.formData();

  // Honeypot: a bot filled the hidden field. Respond with a normal-looking
  // success so it can't tell it was caught, but do nothing.
  if (isHoneypotFilled(formData)) {
    return data<SubscribeResult>({
      ok: true,
      message: 'You’re subscribed — welcome to AM Organics.',
    });
  }

  const email = String(formData.get('email') || '')
    .trim()
    .toLowerCase();

  if (!email || email.length > MAX_EMAIL_LENGTH || !EMAIL_RE.test(email)) {
    return data<SubscribeResult>(
      {ok: false, message: 'Please enter a valid email address.'},
      {status: 400},
    );
  }

  if (
    await isRateLimited(request, {
      bucket: 'newsletter',
      windowSeconds: RATE_LIMIT_SECONDS,
    })
  ) {
    return data<SubscribeResult>(
      {ok: false, message: 'Please wait a moment before trying again.'},
      {status: 429},
    );
  }

  const token = await getAdminAccessToken(context.env);
  if (!token) {
    console.error('Newsletter: could not obtain an Admin API access token');
    return data<SubscribeResult>(
      {ok: false, message: 'Sign-up is temporarily unavailable. Please try again later.'},
      {status: 500},
    );
  }

  const shop = context.env.PRIVATE_ADMIN_API_SHOP;

  const CUSTOMER_CREATE = `#graphql
    mutation NewsletterSubscribe($input: CustomerInput!) {
      customerCreate(input: $input) {
        customer { id }
        userErrors { field message }
      }
    }
  `;

  try {
    const response = await fetch(
      `https://${shop}/admin/api/${ADMIN_API_VERSION}/graphql.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': token,
        },
        body: JSON.stringify({
          query: CUSTOMER_CREATE,
          variables: {
            input: {
              email,
              emailMarketingConsent: {
                marketingState: 'SUBSCRIBED',
                marketingOptInLevel: 'SINGLE_OPT_IN',
              },
            },
          },
        }),
      },
    );

    const json = (await response.json()) as {
      data?: {
        customerCreate?: {
          customer?: {id: string} | null;
          userErrors?: Array<{field?: string[]; message: string}>;
        };
      };
    };

    const result = json?.data?.customerCreate;
    const userErrors = result?.userErrors ?? [];

    if (userErrors.length) {
      // Already a customer — report it distinctly (not an error, not a fresh
      // signup) so the UI can say "you're already subscribed".
      if (userErrors.some((e) => /taken|already/i.test(e.message))) {
        return data<SubscribeResult>({
          ok: true,
          already: true,
          message: 'This email is already subscribed — you’re all set.',
        });
      }
      return data<SubscribeResult>(
        {ok: false, message: userErrors[0].message},
        {status: 400},
      );
    }

    if (!result?.customer) {
      return data<SubscribeResult>(
        {ok: false, message: 'Something went wrong. Please try again.'},
        {status: 502},
      );
    }

    return data<SubscribeResult>({
      ok: true,
      message: 'You’re subscribed — welcome to AM Organics.',
    });
  } catch (error) {
    console.error('Newsletter subscribe failed', error);
    return data<SubscribeResult>(
      {ok: false, message: 'Something went wrong. Please try again.'},
      {status: 500},
    );
  }
}
