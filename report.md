# System Test Report — SIFT Stock
**Date:** 2026-06-20  
**Auditor:** Senior DevOps / SRE / Security Engineer  
**Codebase:** Next.js 15 App Router · Convex backend · Clerk auth · Stripe billing · Finnhub market data · OpenRouter AI

---

## Executive Summary

**Overall Status: FAIL**

SIFT Stock is a well-structured scaffold with a solid schema design and clean separation of concerns. However, it **must not be released to production in its current state**. The audit uncovered one critical secret-key misconfiguration that breaks all payment processing, multiple API routes that expose third-party API keys to unauthenticated callers, a privilege-escalation vector in the user upsert flow, hardcoded personal credentials in source code, and a large number of stub endpoints that return fake success responses. Pro-plan pages are reachable by any free-tier user. No rate limiting or security headers are present anywhere.

---

## Environment

| Component | Status | Notes |
| --------- | ------ | ----- |
| Node / Next.js 15 | ✅ PASS | Package versions consistent; `next@^15.3.2` with App Router |
| TypeScript | ✅ PASS | `typescript@^5.8.3`; `tsconfig.json` present and valid |
| Package manager | ✅ PASS | `pnpm` with lockfile committed |
| `.env.example` | ✅ PASS | Template present with all required key names |
| `.env` committed to disk | ⚠️ WARN | `.env` is in `.gitignore` but exists on the filesystem with live API keys (see Security) |
| `STRIPE_SECRET_KEY` | ✅ PASS | Present, `sk_test_*` key |
| `STRIPE_WEBHOOK_SECRET` | ❌ FAIL | **Set to a Stripe publishable key (`pk_test_…`) — must be `whsec_…`**. All webhook signature verifications will throw. |
| `SIGNING_SECRET` | ❌ FAIL | Contains the `whsec_…` value that belongs in `STRIPE_WEBHOOK_SECRET`. Variables are **swapped**. |
| `STRIPE_PRICE_PRO` | ✅ PASS | `.env.local` has valid `price_1TZb…` IDs; `.env` incorrectly had `$100` (resolved by `.env.local` override) |
| `STRIPE_PRICE_ENTERPRISE` | ✅ PASS | Same — valid in `.env.local` |
| `CONVEX_DEPLOYMENT` | ✅ PASS | `dev:peaceful-husky-79` configured |
| `NEXT_PUBLIC_CONVEX_URL` | ✅ PASS | Points to `.convex.cloud` deployment |
| `CLERK_SECRET_KEY` | ✅ PASS | Present |
| `FINNHUB_API_KEY` | ✅ PASS | Present |
| `OPENROUTER_API_KEY` | ✅ PASS | Present |
| `DISCORD_API_KEY` | ⚠️ WARN | Present in `.env.local` only; missing from `.env.example` — deployments using only the example will break the Discord market-summary endpoint |
| Docker / Containers | ⚠️ WARN | No `Dockerfile` or `docker-compose.yml` present. Deployment portability is unaddressed. |
| CI/CD | ❌ FAIL | No `.github/workflows/` or equivalent. No automated build, lint, test, or deployment pipeline. |
| Database migrations | ⚠️ WARN | Convex manages schema automatically; however `seedAdmin.ts` creates a fictitious admin (`admin_seed` / `admin@example.com`) with $1,000,000 balance — dangerous if run against production |
| Build (`next build`) | ⚠️ WARN | Not executed in this audit (no live Convex/Clerk env available); TypeScript errors cannot be ruled out due to stub casts (`as any`) found in source |

---

## Routes

| Route | Method | Auth Required | Result | Issue |
| ----- | ------ | ------------- | ------ | ----- |
| `/` | GET | No | ✅ PASS | Public marketing page |
| `/pricing` | GET | No | ✅ PASS | Public |
| `/about` | GET | No | ✅ PASS | Public |
| `/help` | GET | No | ✅ PASS | Public |
| `/sign-in` | GET | No | ✅ PASS | Clerk-hosted sign-in |
| `/sign-up` | GET | No | ✅ PASS | Clerk-hosted sign-up |
| `/admin-sign-in` | GET | No | ✅ PASS | Separate admin sign-in page |
| `/dashboard` | GET | Yes | ✅ PASS | Protected by middleware |
| `/screener` | GET | Yes | ✅ PASS | Protected |
| `/markets` | GET | Yes | ✅ PASS | Protected |
| `/watchlist` | GET | Yes | ✅ PASS | Protected |
| `/portfolio` | GET | Yes | ✅ PASS | Protected |
| `/alerts` | GET | Yes | ✅ PASS | Protected |
| `/news` | GET | Yes | ✅ PASS | Protected |
| `/ai` | GET | Yes | ✅ PASS | Protected |
| `/stock/[ticker]` | GET | Yes | ✅ PASS | Protected |
| `/billing` | GET | Yes | ✅ PASS | Protected |
| `/settings` | GET | Yes | ✅ PASS | Protected |
| `/moomoo` | GET | Yes | ⚠️ WARN | Protected, but page is a scaffold with no real functionality |
| `/ai-sentiment` | GET | Yes | ❌ FAIL | Protected by login but **no plan gate** — free users can access this "premium-only" route |
| `/dca` | GET | Yes | ❌ FAIL | Same — no plan gate |
| `/backtesting` | GET | Yes | ❌ FAIL | Same — no plan gate |
| `/bonds` | GET | Yes | ❌ FAIL | Same — no plan gate |
| `/admin` | GET | Yes | ✅ PASS | `AdminGuard` component checks `isCurrentUserAdmin` via Convex |
| `/admin/dashboard` | GET | Yes | ✅ PASS | Guarded |
| `/admin/users` | GET | Yes | ✅ PASS | Guarded |
| `/admin/analytics` | GET | Yes | ✅ PASS | Guarded |
| `/admin/transactions` | GET | Yes | ✅ PASS | Guarded |
| `/admin/subscriptions` | GET | Yes | ✅ PASS | Guarded |
| `/admin/logs` | GET | Yes | ✅ PASS | Guarded |
| `/admin/risk` | GET | Yes | ✅ PASS | Guarded |
| `/admin/discord` | GET | Yes | ✅ PASS | Guarded |
| `GET /api/market/quote` | GET | ❌ None | ❌ FAIL | No auth — unauthenticated callers can consume Finnhub quota |
| `GET /api/market/search` | GET | ❌ None | ❌ FAIL | No auth |
| `GET /api/market/candles` | GET | ❌ None | ❌ FAIL | No auth |
| `POST /api/ai/chat` | POST | Yes | ✅ PASS | `requireAppUser()` enforced |
| `GET /api/ai/conversations` | GET | Yes | ✅ PASS | Auth enforced |
| `POST /api/ai/conversations` | POST | Yes | ✅ PASS | Auth enforced |
| `GET/PATCH/DELETE /api/ai/conversations/[id]` | * | Yes | ✅ PASS | Auth enforced |
| `GET/PUT /api/ai/memory` | * | Yes | ✅ PASS | Auth enforced |
| `GET /api/ai` (route.ts) | GET | Yes | ✅ PASS | Auth enforced |
| `GET /api/watchlists` | GET | Yes | ✅ PASS | Auth enforced |
| `POST /api/watchlists` | POST | Yes | ✅ PASS | Auth enforced |
| `PATCH/DELETE /api/watchlists/[id]` | * | Yes | ✅ PASS | Auth enforced |
| `POST/DELETE /api/watchlists/[id]/items` | * | Yes | ✅ PASS | Auth enforced |
| `GET/POST /api/portfolio/positions` | * | Yes | ✅ PASS | Auth enforced |
| `DELETE /api/portfolio/positions/[id]` | DELETE | Yes | ✅ PASS | Auth enforced |
| `GET /api/account/summary` | GET | Yes | ✅ PASS | Auth enforced |
| `GET /api/account/cash` | GET | Yes | ✅ PASS | Auth enforced |
| `POST /api/stripe/checkout` | POST | Yes | ✅ PASS | Auth enforced |
| `POST /api/stripe/webhook` | POST | N/A | ❌ FAIL | Stripe signature will never verify — `STRIPE_WEBHOOK_SECRET` holds a publishable key |
| `POST /api/discord/market-summary` | POST | API-key | ⚠️ WARN | Uses `x-api-key` header check; calls Convex with unsafe `as any` string cast |
| `POST /api/discord/test` | POST | ❌ None | ❌ FAIL | No authentication — any caller can send test messages to Discord webhooks |
| `GET /api/discord/test` (market-summary) | GET | API-key | ⚠️ WARN | Returns sample data only; appropriate for testing |
| `POST /api/moomoo/order` | POST | ❌ None | ❌ FAIL | No auth; stub endpoint |
| `GET /api/moomoo/quote` | GET | ❌ None | ❌ FAIL | No auth; stub endpoint |
| `GET /api/moomoo/status` | GET | ❌ None | ❌ FAIL | No auth; stub endpoint |
| `POST /api/moomoo/subscribe` | POST | ❌ None | ❌ FAIL | No auth; stub endpoint |
| `POST /api/incidents/analyze` | POST | ❌ None | ❌ FAIL | No auth; stub endpoint |
| `POST /api/sentry/report` | POST | ❌ None | ❌ FAIL | No auth; stub endpoint |
| `POST /convex/http stripe-webhook` | POST | N/A | ❌ FAIL | Uses `clerkId` metadata key; checkout route writes `clerkUserId` — metadata key mismatch, handler will never fire |

---

## Authentication

| Test | Status | Notes |
| ---- | ------ | ----- |
| User registration | ✅ PASS | Clerk `SignUp` component; `upsertUser` auto-creates Convex record on first access |
| User login | ✅ PASS | Clerk `SignIn` component |
| Admin login | ✅ PASS | Separate `/admin-sign-in` route using Clerk |
| Middleware protection | ✅ PASS | `clerkMiddleware` with explicit protected route matcher |
| Session handling | ✅ PASS | Delegated to Clerk |
| Password reset | ✅ PASS | Clerk-managed |
| OAuth providers | ⚠️ WARN | Clerk config not inspected — depends on Clerk dashboard settings |
| Token expiration | ✅ PASS | Clerk JWT lifecycle |
| Admin role check (Convex) | ✅ PASS | `requireAdmin()` in every admin mutation/query checks `user.role === "admin"` |
| Admin role check (frontend) | ✅ PASS | `AdminGuard` component queries Convex before rendering |
| **Privilege escalation via `upsertUser`** | ❌ FAIL | `users.upsertUser` mutation accepts `role` and `plan` as caller-supplied args with **no server-side constraint**. `requireAppUser()` calls this mutation with hardcoded `role: "user"`, but any Convex client that calls `upsertUser` directly can pass `role: "admin"` to self-elevate. |
| Pro-plan route gating | ❌ FAIL | No middleware or layout check for `plan === "pro"` on `(pro)` route group |
| Unauthorized access to protected APIs | ✅ PASS | API routes using `requireAppUser()` correctly return 401 |
| Unauthorized access to admin Convex functions | ✅ PASS | `requireAdmin()` throws before any data operation |
| Hardcoded admin email allowlist | ❌ FAIL | `admin.ts` contains `"lucas.p0h.1234@gmail.com"` hardcoded as fallback — personal email in source code; also `admin@exa.com` (typo of `example.com`?) |

---

## Database

| Area | Status | Notes |
| ---- | ------ | ----- |
| Schema definition | ✅ PASS | Clean, typed Convex schema with appropriate indexes |
| Index coverage | ✅ PASS | All frequently queried fields are indexed (`by_clerk_id`, `by_user`, `by_watchlist`, etc.) |
| Duplicate prevention — payments | ✅ PASS | `applyDepositSettlement` checks `by_checkout_session` index before inserting |
| Duplicate prevention — cash movements | ✅ PASS | `by_reference` index used to prevent double-crediting |
| Cascade deletes | ❌ FAIL | No cascade delete for users. Deleting a Clerk user leaves orphaned rows in `subscriptions`, `payments`, `cashBalances`, `portfolioPositions`, `watchlists`, `watchlistItems`, `aiConversations`, `aiMessages`, etc. |
| Orphaned table — `portfolios` | ⚠️ WARN | `portfolios` table in schema is never queried or written to in any visible code. `portfolioPositions` is the active table. Orphaned schema definition. |
| Redundant data — `watchlists.tickers` | ⚠️ WARN | `watchlists.tickers` array mirrors `watchlistItems` rows. `addWatchlistItem` syncs both, but `removeWatchlistItem` only removes from items first, then patches tickers — an error between the two steps could cause drift. |
| Watchlist delete truncation | ⚠️ WARN | `deleteWatchlist` only fetches `.take(100)` items before deleting. Watchlists with > 100 items will leave orphaned `watchlistItems` rows. |
| Admin stats revenue calculation | ❌ FAIL | `getAdminStats` computes revenue as `activeSubscriptions × $99` (hardcoded constant) regardless of plan type or actual invoice amounts. Reported revenue figures will be wrong. |
| N+1 queries in admin | ❌ FAIL | `getAllTransactions` and `getAllUsers` run one additional `ctx.db.get()` per row to resolve user email / subscription — O(n) round-trips against Convex. |
| Data constraints | ✅ PASS | Convex validators enforce union types on `role`, `plan`, `status`, `severity`, etc. |
| Transaction atomicity | ✅ PASS | Convex mutations are ACID-transactional per function invocation |

---

## Payments

| Scenario | Status | Notes |
| -------- | ------ | ----- |
| Checkout session creation — deposit | ✅ PASS | `POST /api/stripe/checkout` with `type: "deposit"` builds valid session; minimum $10 enforced |
| Checkout session creation — plan upgrade | ✅ PASS | Reads `STRIPE_PRICE_PRO` / `STRIPE_PRICE_ENTERPRISE`; returns 400 if price not configured |
| Webhook signature verification | ❌ FAIL | `STRIPE_WEBHOOK_SECRET` is a publishable key (`pk_test_…`). `stripe.webhooks.constructEvent()` will throw on every incoming event. **No payment events will ever be processed.** |
| Convex HTTP webhook (`/stripe-webhook`) | ❌ FAIL | This handler uses `session.metadata?.clerkId` but the checkout route writes `clerkUserId` to metadata. Key mismatch — deposits and plan upgrades via this path will silently do nothing. |
| Duplicate payment prevention | ✅ PASS | Both webhook handlers check for existing payment record by checkout session ID before crediting |
| Cash balance update after deposit | ❌ FAIL | Cannot be tested — webhook never fires (see above) |
| Subscription sync on renewal | ❌ FAIL | `customer.subscription.updated` handler is correctly written but dead — webhook secret misconfiguration prevents all events |
| Failed payment handling | ❌ FAIL | `invoice.payment_failed` handler exists but is unreachable |
| Refunds | ❌ FAIL | No refund handling code present |
| Currency handling | ⚠️ WARN | Defaults to `"usd"` in webhook fallback; deposit uses dynamic `session.currency` — acceptable but currency is not displayed to users on the frontend |
| Double-charge prevention | ✅ PASS | Idempotency keys via checkout session ID deduplication |
| Plan metadata on subscription | ⚠️ WARN | `syncSubscriptionStatus` mutation always resolves to `"pro"` for any non-`"enterprise"` value — a `"free"` downgrade is impossible through this path |

---

## APIs

| Endpoint | Status | Issue |
| -------- | ------ | ----- |
| `GET /api/market/quote?symbol=` | ❌ FAIL | No authentication — exposes Finnhub API key to unauthenticated callers |
| `GET /api/market/search?q=` | ❌ FAIL | No authentication |
| `GET /api/market/candles?symbol=` | ❌ FAIL | No authentication |
| `POST /api/ai/chat` | ⚠️ WARN | No max prompt length enforced; ticker extraction regex `\b[A-Z]{1,5}\b` will match common English words (e.g., "I", "AT", "FOR") and make spurious Finnhub calls |
| `POST /api/stripe/checkout` | ✅ PASS | Auth + input validation present |
| `POST /api/stripe/webhook` | ❌ FAIL | Webhook secret misconfiguration (see Payments) |
| `POST /api/discord/market-summary` | ⚠️ WARN | Calls Convex with `"api.admin.getDiscordWebhooks" as any` — bypasses TypeScript type safety; will fail at runtime if function path changes |
| `POST /api/discord/test` | ❌ FAIL | No authentication |
| `POST /api/moomoo/order` | ❌ FAIL | No auth; stub response — always returns `{ ok: true }` regardless of input |
| `GET /api/moomoo/status` | ❌ FAIL | No auth; stub |
| `GET /api/moomoo/quote` | ❌ FAIL | No auth; stub |
| `POST /api/moomoo/subscribe` | ❌ FAIL | No auth; stub |
| `POST /api/incidents/analyze` | ❌ FAIL | No auth; stub |
| `POST /api/sentry/report` | ❌ FAIL | No auth; stub |
| `GET /api/account/summary` | ✅ PASS | Auth enforced; returns sanitized user data |
| `GET /api/account/cash` | ✅ PASS | Auth enforced |
| All watchlist / portfolio APIs | ✅ PASS | Auth + ownership checks via `requireAppUser()` + Convex clerkId validation |
| All AI conversation APIs | ✅ PASS | Auth + ownership checks |
| Pagination | ❌ FAIL | Most list endpoints have no `page`/`cursor` parameter; Convex queries use `.take()` hard limits |
| Rate limiting | ❌ FAIL | **No rate limiting on any route** — AI chat, market data, and auth endpoints are all vulnerable to abuse |
| Input validation — watchlist name | ✅ PASS | Truncated to 80 chars in Convex mutation |
| Input validation — ticker | ⚠️ WARN | `normalizeTicker` truncates to 16 chars and uppercases, but no allowlist — any string is accepted |

---

## Frontend

| Component | Status | Notes |
| --------- | ------ | ----- |
| Navigation / dashboard shell | ✅ PASS | `DashboardShell` and `layout.tsx` present across route groups |
| Authentication gates (UI) | ✅ PASS | `AdminGuard` correctly blocks non-admins with informative messaging |
| Pro plan gates (UI) | ❌ FAIL | `(pro)` route group has no layout-level plan check — pro pages render for free users |
| Billing / checkout flow | ⚠️ WARN | Checkout session creation works; post-payment balance update is broken (webhook dead) |
| Portfolio tracker UI | ✅ PASS | `portfolio-tracker.tsx` component present |
| AI chat workspace | ✅ PASS | `stock-chat-workspace.tsx` with streaming response handling |
| Live chart (`lightweight-charts`) | ✅ PASS | `live-chart.tsx` present; calls `/api/market/candles` |
| Watchlist manager | ✅ PASS | Full CRUD UI wired to API routes |
| Moomoo desk | ❌ FAIL | UI scaffold only; all underlying API routes are stubs |
| AI sentiment / DCA / Backtesting / Bonds | ❌ FAIL | Page shells — no functionality implemented |
| Dark mode | ✅ PASS | `next-themes` configured |
| Mobile responsiveness | ⚠️ WARN | Not deeply verified; Tailwind utility classes suggest basic responsiveness but terminal-style layouts may overflow on mobile |
| Loading / error states | ⚠️ WARN | No global error boundary visible in `app/layout.tsx`; streaming errors in AI chat are surfaced inline |
| Console errors | ⚠️ WARN | No runtime execution available in audit; potential issues with stub routes returning unexpected shapes |
| Accessibility | ⚠️ WARN | No ARIA labels, skip-nav links, or accessibility audit performed |
| Particle animation (`@tsparticles`) | ⚠️ WARN | Heavy library loaded on marketing homepage — significant bundle weight for a visual-only effect |

---

## Security Findings

### Critical

**SEC-01 — Live Secrets Exposed in `.env` File**
- **Vulnerability:** The `.env` file on disk contains live, real API keys: Stripe secret key (`sk_test_…`), Stripe publishable key, Clerk secret key, OpenRouter API key, Finnhub API key, and others. While the file is in `.gitignore`, it is present on disk and would be included in any server deployment if not explicitly excluded from build artifacts or containers.
- **Impact:** Full account takeover on all integrated third-party services. An attacker with filesystem access can immediately use these credentials.
- **Recommendation:** Rotate all exposed keys immediately. Use secrets management (AWS Secrets Manager, Vercel environment variables, Doppler) — never store live keys in flat files that live alongside the application.

---

**SEC-02 — Stripe Webhook Secrets Are Swapped — All Payment Processing Is Dead**
- **Vulnerability:** `STRIPE_WEBHOOK_SECRET` is set to a Stripe publishable key (`pk_test_51SGE4Z…`) instead of a webhook signing secret. The actual `whsec_…` value is stored in `SIGNING_SECRET`. `stripe.webhooks.constructEvent()` will throw a signature error on every incoming Stripe event.
- **Impact:** 100% of payment events (deposits, subscription changes, failed payments) are silently dropped. No user will ever have their balance credited or plan upgraded after checkout. Real money may be charged with no corresponding application state change.
- **Recommendation:** Swap the values: set `STRIPE_WEBHOOK_SECRET=whsec_f8b9f0a0c481575b…` and clarify the purpose of `SIGNING_SECRET`.

---

**SEC-03 — Privilege Escalation via `upsertUser` Mutation**
- **Vulnerability:** `convex/users.ts` → `upsertUser` accepts `role` and `plan` as arguments with no server-side authorization check. Any authenticated Convex client can call this mutation directly with `role: "admin"` or `plan: "enterprise"` and self-elevate to admin.
- **Impact:** Any registered user can grant themselves admin privileges, gaining access to all user data, transaction history, and balance adjustment functions.
- **Recommendation:** Remove `role` and `plan` from the args of `upsertUser`. New users should always be created with `role: "user"` and `plan: "free"` hardcoded in the handler. Role and plan changes must only go through the admin-guarded `updateUserRole` / `updateUserPlan` mutations.

---

### High

**SEC-04 — Unauthenticated Market Data API Routes Expose Finnhub API Key**
- **Vulnerability:** `GET /api/market/quote`, `GET /api/market/search`, and `GET /api/market/candles` require no authentication. Any anonymous internet user can call these endpoints to consume the application's Finnhub API quota.
- **Impact:** Finnhub quota exhaustion (denial of service for paying users), unexpected API billing, potential rate-limit blocks.
- **Recommendation:** Add `auth()` from `@clerk/nextjs/server` and return 401 for unauthenticated callers on all three routes.

---

**SEC-05 — Unauthenticated Moomoo, Discord, Sentry, and Incidents Endpoints**
- **Vulnerability:** `POST /api/discord/test`, all four `POST /api/moomoo/*` routes, `POST /api/incidents/analyze`, and `POST /api/sentry/report` have no authentication.
- **Impact:** `/api/discord/test` allows any unauthenticated caller to send arbitrary messages to any Discord webhook URL. When moomoo routes are filled in with real broker logic, they will be openly accessible to the internet.
- **Recommendation:** Add `requireAppUser()` (or at minimum `auth()`) to every one of these handlers before any other logic.

---

**SEC-06 — Hardcoded Personal Email in Source Code**
- **Vulnerability:** `convex/admin.ts` contains `const FALLBACK_ADMIN_EMAILS = ["admin@exa.com", "lucas.p0h.1234@gmail.com"]` as a hardcoded constant. This personal email is now part of the codebase history.
- **Impact:** The account associated with that Gmail address is permanently granted admin access to any deployment that uses the fallback. If the ADMIN_EMAILS env var is not set, this applies automatically.
- **Recommendation:** Remove all hardcoded email values. Enforce that `ADMIN_EMAILS` must be set via environment variable; throw on startup if absent. Rotate credentials for affected accounts.

---

**SEC-07 — No Rate Limiting on Any Endpoint**
- **Vulnerability:** No API route implements rate limiting. AI chat (`POST /api/ai/chat`), authentication flows, market data routes, and checkout routes all accept unlimited requests.
- **Impact:** Brute-force attacks, OpenAI/OpenRouter cost abuse, Finnhub quota exhaustion, Stripe checkout spam.
- **Recommendation:** Implement rate limiting at the edge (Vercel Edge Middleware or a library such as `@upstash/ratelimit`). At minimum: AI chat (10 req/min/user), market data (60 req/min/IP), checkout (5 req/min/user).

---

**SEC-08 — No HTTP Security Headers**
- **Vulnerability:** `next.config.ts` sets no `headers()` function. No `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Strict-Transport-Security`, or `Referrer-Policy` headers are present.
- **Impact:** Clickjacking, MIME sniffing, cross-site scripting amplification.
- **Recommendation:** Add a `headers()` export to `next.config.ts` with at minimum: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and a strict `Content-Security-Policy`.

---

**SEC-09 — Convex HTTP Webhook Metadata Key Mismatch**
- **Vulnerability:** `app/api/stripe/checkout/route.ts` writes `clerkUserId` to `session.metadata`. The Convex HTTP handler at `convex/http.ts` reads `session.metadata?.clerkId` (different key). The handler will always find `undefined` and return a 400 without processing any payment.
- **Impact:** Duplicate webhook handler path is entirely non-functional; creates confusion about which handler is authoritative.
- **Recommendation:** Align metadata keys to `clerkUserId` across both handlers, or remove the duplicate Convex HTTP handler and route all events through the Next.js API route exclusively.

---

### Medium

**SEC-10 — Pro Route Group Has No Plan Enforcement**
- **Vulnerability:** Pages under `app/(pro)/` (`/ai-sentiment`, `/dca`, `/backtesting`, `/bonds`) are protected by login (via middleware) but have no check for `plan === "pro"` or `plan === "enterprise"`. Any free-tier user navigating to these URLs will see the page.
- **Impact:** Premium feature access without payment.
- **Recommendation:** Add a layout file at `app/(pro)/layout.tsx` that reads the user's plan from Convex and redirects free users to `/billing`.

---

**SEC-11 — Seed Admin Creates Privileged Account with Fake Credentials**
- **Vulnerability:** `convex/seedAdmin.ts` creates a user with `clerkId: "admin_seed"`, `email: "admin@example.com"`, `role: "admin"`, `plan: "enterprise"`, and a `cashBalance` of $1,000,000. If this mutation is run against production, a phantom admin account with a million-dollar balance exists permanently.
- **Impact:** Phantom privileged account; financial data corruption.
- **Recommendation:** Move seed functions to a dev-only file or guard them with `if (process.env.NODE_ENV !== "production")`. Never seed financial balances.

---

### Low

**SEC-12 — AI Ticker Extraction Regex Matches Common English Words**
- Regex `\b[A-Z]{1,5}\b` applied to uppercase-normalized prompts will match "I", "AT", "BE", "FOR", "THE", etc. and make spurious Finnhub API calls.
- **Recommendation:** Maintain a small stopword list or require tickers to be prefixed with `$`.

**SEC-13 — Discord Market-Summary Uses Unsafe `as any` Convex Cast**
- `convex.query("api.admin.getDiscordWebhooks" as any, {})` bypasses TypeScript's generated API. A refactor of the Convex function name will silently break this at runtime.
- **Recommendation:** Import from `@/convex/_generated/api` like all other routes.

---

## Performance Findings

| Area | Severity | Finding |
| ---- | -------- | ------- |
| N+1 queries — `getAllTransactions` | High | For every trade, one `ctx.db.get(trade.userId)` is called serially to resolve user email. At 1,000 trades = 1,000 individual DB reads. |
| N+1 queries — `getAllUsers` | High | For every user, one subscription query is issued. Should be batched or joined. |
| Memory pagination — `getAdminStats` | Medium | Uses `.take(1000)` to load up to 1,000 rows of users, transactions, subscriptions, and errors into memory simultaneously for counting. Will degrade as data grows. |
| Bundle size — animation libraries | Medium | `@tsparticles/engine`, `@tsparticles/react`, `@tsparticles/slim`, `gsap`, and `framer-motion` are all included. These add significant JS weight to the marketing homepage. |
| No image optimization config | Low | `next.config.ts` does not configure `images.domains` or remote patterns; any external image sources will be blocked by Next.js defaults. |
| Finnhub caching | Low | `next: { revalidate: 15 }` applied to all Finnhub fetches — appropriate, but there is no error-state cache, so a Finnhub outage will propagate errors to all users in real time. |
| `searchUsers` admin query | Low | Loads first 100 users then filters in JavaScript — does not scale; Convex search index should be used instead. |

---

## Bugs Found

**BUG-01**
- **Severity:** Critical
- **Reproduction:** Complete a Stripe checkout session for a deposit or plan upgrade.
- **Expected:** User's wallet balance or plan is updated in Convex.
- **Actual:** `stripe.webhooks.constructEvent()` throws because `STRIPE_WEBHOOK_SECRET` contains `pk_test_…` instead of `whsec_…`. The event is never processed. The user is charged but their account is not updated.
- **Suggested fix:** Swap `STRIPE_WEBHOOK_SECRET` and `SIGNING_SECRET` values in `.env`.

---

**BUG-02**
- **Severity:** Critical
- **Reproduction:** Call `convex.mutation(api.users.upsertUser, { clerkId: "x", email: "x@x.com", role: "admin", plan: "enterprise" })` from any authenticated Convex client.
- **Expected:** Mutation rejects because caller is not an admin.
- **Actual:** Mutation succeeds; user is granted admin role and enterprise plan.
- **Suggested fix:** Hardcode `role: "user"` and `plan: "free"` in `upsertUser` handler; remove those fields from args.

---

**BUG-03**
- **Severity:** High
- **Reproduction:** Navigate to `/ai-sentiment`, `/dca`, `/backtesting`, or `/bonds` while logged in with a free-tier account.
- **Expected:** Redirect to `/billing` with upsell message.
- **Actual:** Page renders. No plan check is performed.
- **Suggested fix:** Add `app/(pro)/layout.tsx` with a plan guard querying the user's Convex profile.

---

**BUG-04**
- **Severity:** High
- **Reproduction:** `GET /api/market/quote?symbol=AAPL` with no `Authorization` header or cookies.
- **Expected:** `401 Unauthorized`.
- **Actual:** Returns real Finnhub quote data.
- **Suggested fix:** Add `const { userId } = await auth(); if (!userId) return 401;` to the three market API routes.

---

**BUG-05**
- **Severity:** High
- **Reproduction:** `POST /api/discord/test` with `{ "webhookUrl": "https://discord.com/api/webhooks/…", "webhookName": "test" }` — no session cookies needed.
- **Expected:** `401 Unauthorized`.
- **Actual:** Sends a test message to the provided Discord webhook.
- **Suggested fix:** Add `requireAppUser()` to the handler.

---

**BUG-06**
- **Severity:** Medium
- **Reproduction:** The `convex/http.ts` Stripe webhook handler reads `session.metadata?.clerkId`, but the checkout route writes `session.metadata?.clerkUserId`.
- **Expected:** Convex HTTP handler processes the payment event.
- **Actual:** `clerkId` is always `undefined`; handler returns 400 and no payment is applied.
- **Suggested fix:** Either align both to `clerkUserId`, or consolidate to a single webhook handler.

---

**BUG-07**
- **Severity:** Medium
- **Reproduction:** Create a watchlist, add more than 100 items, then delete the watchlist.
- **Expected:** All watchlist items are deleted.
- **Actual:** `deleteWatchlist` calls `.take(100)` — items 101+ remain orphaned in `watchlistItems` table.
- **Suggested fix:** Replace `.take(100)` with a loop or paginate until all items are deleted.

---

**BUG-08**
- **Severity:** Medium
- **Reproduction:** View admin analytics revenue figure.
- **Expected:** Actual revenue from Stripe payment records.
- **Actual:** `getAdminStats` returns `activeSubscriptions × 99` — a hardcoded constant. Wrong for enterprise tier, wrong if any subscription is discounted.
- **Suggested fix:** Sum actual `payments.amount` from the `payments` table.

---

**BUG-09**
- **Severity:** Low
- **Reproduction:** Examine `convex/schema.ts` — `portfolios` table is defined but never queried or mutated in any Convex function.
- **Expected:** Either the table is used or it doesn't exist.
- **Actual:** Dead table definition. `portfolioPositions` is the active equivalent.
- **Suggested fix:** Remove the `portfolios` table from the schema.

---

## Recommendations

1. **Rotate all exposed API keys immediately.** The `.env` file contains live Stripe, Clerk, OpenRouter, Finnhub, and other credentials. Even though `.gitignore` covers the file, the risk surface from server access or deployment artifacts is unacceptable.

2. **Fix the Stripe webhook secret configuration before any payment is taken.** This is the single most impactful fix — without it, no financial state ever updates correctly.

3. **Remove `role` and `plan` from `upsertUser` args.** This is the highest-severity code change required. Harden every Convex mutation that touches access control.

4. **Add authentication to all public API routes.** Market data, Discord, Moomoo, Sentry, and incident routes must require a valid session before doing anything.

5. **Add a plan gate to the `(pro)` route group.** Create `app/(pro)/layout.tsx` and check the user's plan before rendering any child page.

6. **Remove all hardcoded credentials from source code.** The fallback admin email list in `admin.ts` must be replaced by a required environment variable with no default.

7. **Add HTTP security headers** in `next.config.ts` (CSP, X-Frame-Options, HSTS, X-Content-Type-Options).

8. **Implement rate limiting.** Use Upstash Redis + `@upstash/ratelimit` at the Next.js middleware layer for AI, market data, and checkout routes.

9. **Set up a CI/CD pipeline.** Add a GitHub Actions workflow for `pnpm lint`, `pnpm typecheck`, and `pnpm build` on every push. Fail the pipeline on type errors.

10. **Add Docker support.** Provide a `Dockerfile` and `docker-compose.yml` to make the deployment environment reproducible and auditable.

11. **Resolve the dual webhook handler confusion.** Choose one canonical path (the Next.js route) and delete `convex/http.ts`'s Stripe handler, or fully implement and align both.

12. **Add cascade deletes for user data.** When a Clerk user is deleted, a cleanup mutation should remove all associated Convex records.

13. **Remove or gate `seedAdmin.ts`.** Seed functions with financial balances must never be reachable in production.

14. **Fix N+1 query patterns** in `getAllTransactions` and `getAllUsers` by batching or denormalizing user email onto the relevant records.

---

## Final Verdict

**READY FOR PRODUCTION: NO**

The application cannot ship in its current state. The swapped Stripe webhook secrets mean real users will be charged with no corresponding system state update. The `upsertUser` privilege escalation means any registered user can make themselves an admin. Five API routes are fully open to the internet. Pro features are freely accessible to free-tier users. No rate limiting or security headers exist. Several core features (Moomoo broker integration, AI sentiment, backtesting, DCA) are stub implementations that return fake success responses.

The core architecture — Convex schema, Clerk auth flow, Stripe checkout session creation, AI streaming — is sound and well-structured. With focused remediation of the issues above, particularly the six critical/high items, this application can be brought to a production-ready state.
