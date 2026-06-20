# SIFT Stock

Production-oriented scaffold for an AI investment intelligence terminal built with:

- Next.js 15 App Router
- Tailwind CSS
- Clerk auth
- Convex backend
- Stripe billing
- Sentry monitoring
- Finnhub market data
- OpenRouter for OpenAI and Gemini models

## Current Status

This repo now includes live market search routes, live candle chart routes, AI quick prompts, Moomoo desk scaffolding, and Stripe Checkout flows for plan selection and deposits.

## Next Steps

1. Copy `.env.example` to `.env.local` and add your keys.
2. Add real Stripe price IDs for `STRIPE_PRICE_PRO` and `STRIPE_PRICE_ENTERPRISE`.
3. Start the app with `npm run dev` or your preferred package manager.
4. Wire Stripe webhooks to record deposits and subscription changes in Convex.

## Production Areas Included

- Premium marketing homepage
- Dashboard shell and route groups
- Portfolio, watchlist, alerts, settings, billing, help, AI, Moomoo desk, and admin surfaces
- Convex schema and function stubs for users, billing, usage, monitoring, and incidents
- Live market routes for search, quotes, and candle charts
- OpenRouter-backed AI quick prompt routes
- Stripe Checkout routes for plan selection and account deposits
- API route stubs for Moomoo OpenD, Stripe webhooks, Sentry issue intake, and incident analysis
