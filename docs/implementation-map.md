# SIFT Implementation Map

## Routes

### Public

- `/`
- `/pricing`
- `/about`
- `/help`

### Auth

- `/sign-in`
- `/sign-up`
- `/forgot-password`

### User

- `/dashboard`
- `/screener`
- `/markets`
- `/moomoo`
- `/watchlist`
- `/portfolio`
- `/alerts`
- `/news`
- `/ai`
- `/stock/[ticker]`
- `/settings`
- `/billing`

### Pro

- `/ai-sentiment`
- `/dca`
- `/backtesting`
- `/bonds`

### Admin

- `/admin`
- `/admin/users`
- `/admin/transactions`
- `/admin/subscriptions`
- `/admin/logs`
- `/admin/analytics`
- `/admin/risk`

## Minimum Convex Tables

- `users`
- `subscriptions`
- `payments`
- `usageCredits`
- `usageLogs`
- `errors`
- `incidents`
- `watchlists`
- `portfolios`
- `alerts`
- `brokerConnections`
- `brokerOrders`
- `brokerSubscriptions`

## API Surface

- `app/api/market/quote`
- `app/api/ai`
- `app/api/moomoo/status`
- `app/api/moomoo/quote`
- `app/api/moomoo/order`
- `app/api/moomoo/subscribe`
- `app/api/stripe/webhook`
- `app/api/sentry/report`
- `app/api/incidents/analyze`

## Key Rules

- Clerk owns identity
- Convex stores app roles, plan state, usage, incidents, and operational records
- Stripe webhooks update subscriptions and payments
- Sentry feeds monitoring and incident analysis
- Finnhub and AI providers stay server-side only
- Moomoo goes through local OpenD only, never direct browser credentials
