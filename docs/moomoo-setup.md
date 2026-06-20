# Moomoo Integration Guide

## Official install flow

The official Moomoo guide says the AI skills install includes two core skills:

- `moomooapi`
- `install-moomoo-opend`

The official one-click flow is:

1. Download `https://openapi.moomoo.com/skills/opend-skills.zip`
2. Extract the package
3. Copy the `skills` contents into your AI tool's skills directory
4. Verify that `moomooapi` and `install-moomoo-opend` are available
5. Run the OpenD installer skill to install Moomoo OpenD and the Python SDK

Reference:

- [Moomoo AI Integration & OpenClaw](https://openapi.moomoo.com/moomoo-api-doc/en/intro/ai.html)

## What Moomoo actually uses

Moomoo does not work like Finnhub or OpenRouter where you mainly paste a cloud API key into your app.

Moomoo API depends on:

- OpenD running locally
- your Moomoo account logged into OpenD
- a local host and port for the gateway
- trading password confirmation for live trading

## App environment variables

Add these values to your local environment:

```env
MOOMOO_OPEND_HOST=127.0.0.1
MOOMOO_OPEND_PORT=11111
MOOMOO_OPEND_MARKET=US
MOOMOO_DEFAULT_TRD_ENV=SIMULATE
```

## Safe key handling

- Do not expose broker credentials in the frontend
- Do not put trading passwords into browser code
- Keep OpenD reachable only through protected server routes or Convex actions
- Default all order flows to `SIMULATE`

## SIFT integration points

- `/moomoo` for the UI desk
- `/api/moomoo/status` for gateway health
- `/api/moomoo/quote` for quote fetches
- `/api/moomoo/order` for protected order placement
- `/api/moomoo/subscribe` for realtime subscriptions

## Important note

This environment blocked direct shell download and global skill installation, so the app integration is prepared here but the external official skill package still needs to be installed in your agent environment with the steps above.
