stripe

stripe login
stripe listen --forward-to http://localhost:3000/api/stripe/webhooks
stripe trigger payment_intent.succeeded

gcloud auth application-default login --impersonate-service-account=payload-cms-local-dev@development-statrelay.iam.gserviceaccount.com


<h1 align="center">StatRelay</h1>
<p align="center">A stat dissemination platform for Discord bots.</p>

## Introduction

StatRelay lets Discord bot developers send statistics to a single endpoint, which are then relayed to configured bot listing sites. Users manage bots, connections, and billing from a Next.js dashboard; Payload CMS handles auth, data, and background relay jobs.

## Tech Stack

| Layer | Technology |
| --- | --- |
| App framework | [Next.js](https://nextjs.org/) 16 (App Router, standalone output) |
| CMS & API | [Payload CMS](https://payloadcms.com/) 3.x |
| Database | [MongoDB](https://www.mongodb.com/) via `@payloadcms/db-mongodb` |
| Authentication | Custom Payload OAuth plugin (Discord) |
| Payments | [Stripe](https://stripe.com/) via `@payloadcms/plugin-stripe` |
| Consent | [c15t](https://c15t.com/) |
| UI | [Tailwind CSS](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/) |
| Runtime / package manager | [Bun](https://bun.sh/) |

## Repository Layout

All application code lives in `site/`:

```
site/
├── src/app/          # Next.js routes (frontend dashboard, Payload admin, API)
├── src/payload/      # Payload collections, plugins, access control
├── src/lib/          # Shared server utilities (billing, relay jobs, auth tokens)
├── .env.example      # Required environment variables
└── vercel.json       # Vercel cron schedule for relay jobs
```

## Development

### Prerequisites

- [Bun](https://bun.sh/) ≥ 1.2.8
- MongoDB (local `mongod` or Atlas). For local dev with c15t consent transactions, run MongoDB as a replica set (`replSetName: rs0`).

### Setup

1. Clone the repository.
2. Copy `site/.env.example` to `site/.env` and fill in all required values (see comments in the example file).
3. Install dependencies and start the dev server:

   ```sh
   cd site
   bun install
   bun dev
   ```

4. Open [http://localhost:3000](http://localhost:3000). The Payload admin panel is at `/admin` (Discord OAuth login).

### Stripe webhooks (local)

Use the Stripe CLI to forward webhook events during development:

```sh
stripe listen --forward-to localhost:3000/api/stripe/webhooks
```

Copy the webhook signing secret printed by the CLI into `STRIPE_WEBHOOKS_ENDPOINT_SECRET` in `.env`, then restart the dev server.

## Deployment

### Vercel (primary)

The app is configured for Vercel with standalone Next.js output. Set all variables from `site/.env.example` in the Vercel project settings. `vercel.json` schedules `/api/cron/relay-jobs` every minute to drain Payload relay job queues; Vercel sends `Authorization: Bearer <CRON_SECRET>` automatically when `CRON_SECRET` is configured.

### Docker

A standalone Dockerfile is provided at `site/Dockerfile` for self-hosted deployments. Build from the `site/` directory after setting environment variables at runtime.

## Security Model (summary)

- **User auth:** Discord OAuth via a custom Payload plugin; collection access uses owner/admin checks (`isSelfOrAdmin`, `isBotOwner`).
- **Bot API auth:** Per-bot tokens hashed with HMAC-SHA256 and a server-side pepper (`BOT_TOKEN_PEPPER`); comparisons use `crypto.timingSafeEqual`.
- **Cron endpoint:** `/api/cron/relay-jobs` requires `Authorization: Bearer <CRON_SECRET>` (minimum 32 characters, validated at startup).
- **Stripe webhooks:** Signature verification via `@payloadcms/plugin-stripe` before handlers run.
- **HTTP headers:** Baseline security headers are set in `site/next.config.mjs` (frame options, content-type sniffing, referrer policy, permissions policy).

Generate secrets with:

```sh
openssl rand -hex 32
```
