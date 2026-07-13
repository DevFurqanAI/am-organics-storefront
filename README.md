# AM Organics — storefront

Headless storefront for AM Organics, built on Shopify Hydrogen (React Router 7) against the Shopify Storefront API.

## Stack

- [Hydrogen](https://shopify.dev/docs/storefronts/headless/hydrogen) 2026.4.3
- [React Router](https://reactrouter.com/) 7 (framework mode)
- Tailwind CSS 4
- TypeScript
- GraphQL codegen for the Storefront API

## Requirements

- Node.js `^22` or `^24`
- A `.env` file with your Shopify Storefront API credentials (see below) — **never commit this file**

## Environment variables

Create a `.env` file in the project root with:

```
PUBLIC_STORE_DOMAIN=
PUBLIC_STOREFRONT_API_TOKEN=
PUBLIC_STOREFRONT_ID=
SESSION_SECRET=
```

Values come from your Shopify admin under the **Headless** sales channel, or from a linked Hydrogen storefront if using Oxygen.

## Local development

Install dependencies:

```bash
npm install
```

Run the dev server:

```bash
npm run dev
```

The app runs at `http://localhost:3000` by default.

## Other scripts

| Command | What it does |
|---|---|
| `npm run build` | Production build |
| `npm run preview` | Runs the production build locally, closer to real deployed behavior than `dev` |
| `npm run lint` | Lints the codebase |
| `npm run typecheck` | Type-checks the project |
| `npm run codegen` | Regenerates GraphQL + route types after changing queries or routes |

## Project structure notes

- `app/routes/` — file-based routes (React Router 7 convention)
- `app/components/` — shared UI components, including cart (`CartMain`, `CartLineItem`, `CartSummary`), header/footer, and homepage sections (`Hero`, `Benefits`, `Results`, `Testimonials`, `HowToUse`, etc.)
- `app/lib/` — server context, session, search, and other non-UI logic
- `app/graphql/` — Storefront/Customer Account API queries and mutations

## Deployment

This project can be deployed to:

- **Shopify Oxygen** (requires a paid Shopify plan — Basic or above) — Shopify's first-party hosting, connected via the Hydrogen sales channel and GitHub
- Any Node/Cloudflare-Workers-compatible host (Vercel, Cloudflare Workers, Netlify) as an alternative, using the same Storefront API credentials from the Headless channel

See [Shopify's Hydrogen deployment docs](https://shopify.dev/docs/storefronts/headless/hydrogen/deployments) for details.