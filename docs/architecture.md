# SIFT Clean Production Spec

## Core Stack

- Next.js App Router
- Convex backend
- Clerk auth
- Stripe payments
- Sentry monitoring
- Finnhub market data
- OpenAI services

## Auth System

- `sign-up`
- `sign-in`
- `forgot-password`
- reset password flow through Clerk
- change password inside settings
- session management

## User System

- `/settings`
- `/billing`
- `/help`
- profile info
- connected email
- subscription status
- API usage visibility

## Stripe System

- Pro subscription
- optional Enterprise tier
- top-up credits
- invoices
- webhook sync into Convex

### Required Webhooks

- `checkout.session.completed`
- `customer.subscription.updated`
- `invoice.paid`
- `payment_failed`

## Monitoring System

- frontend errors
- backend errors
- API failures
- performance issues
- issue reporting path into Sentry and Convex

## DevOps Incident Agent

Input sources:

- Sentry events
- API logs
- performance metrics
- deployment events
- user complaints

Tasks:

1. Detect and classify incidents
2. Correlate signals across systems
3. Identify probable root cause
4. Estimate severity and blast radius
5. Suggest remediation
6. Detect deployment correlation
7. Match historical incidents

Output:

- strict JSON only
- escalate when confidence is below 70
- approval required for critical incidents
- prioritize auth and payment failures

## Security Rule

Never expose secret keys on the client.

Required flow:

- Frontend → Convex actions or protected server routes → external APIs
