/// <reference types="vite/client" />
/// <reference types="react-router" />
/// <reference types="@shopify/oxygen-workers-types" />
/// <reference types="@shopify/hydrogen/react-router-types" />

// Enhance TypeScript's built-in typings.
import '@total-typescript/ts-reset';

declare global {
  interface Env {
    /**
     * Dev Dashboard app credentials (scope: write_customers), used server-side
     * by the /newsletter route. Exchanged via the client credentials grant for
     * a short-lived (~24h) Admin API access token to subscribe emails to the
     * Shopify customer list with marketing consent. Never exposed to the client.
     *
     * PRIVATE_ADMIN_API_SHOP is the store's *.myshopify.com domain — the Admin
     * API and its OAuth endpoint are only served there, not on the custom domain.
     */
    PRIVATE_ADMIN_API_SHOP: string;
    PRIVATE_ADMIN_API_CLIENT_ID: string;
    PRIVATE_ADMIN_API_CLIENT_SECRET: string;
  }
}
