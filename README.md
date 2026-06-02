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

### GCS (optional, local dev)

By default, omit `GCS_BUCKET` in `site/.env` and Payload stores uploads under `site/media/`.

To use a real bucket from your machine (without Vercel workload identity or service account keys), set only `GCS_BUCKET` and `GCS_PROJECT_ID` in `.env` — do **not** set the `GCP_*` workload identity vars locally (those are for Vercel). Authenticate with Application Default Credentials:

```sh
gcloud auth application-default login
gcloud config set project YOUR_PROJECT_ID
```

Your Google account needs permission on the bucket (for example Storage Object Admin). Then run `bun dev` as usual. Client-side GCS uploads are disabled locally (they need Vercel OIDC or a service account key to sign URLs). Do not add `allUsers` as Storage Object Viewer if your org enforces domain-restricted sharing — use the private-bucket + Payload URL flow above instead.

To mirror production auth (Vercel OIDC + workload identity), use `vercel dev` in `site/` with env pulled from the Vercel project instead of `bun dev`.

## Deployment

### Vercel (primary)

The app is configured for Vercel with standalone Next.js output. Set all variables from `site/.env.example` in the Vercel project settings.

**Relay job queues (cost-conscious):** When a bot POSTs stats, Payload queues per-integration jobs (`relay-{integrationId}`) and `waitUntil` runs them immediately after the response — no cron wait for normal traffic.

**Draining retries (pick one):**
- **Free on Hobby:** Schedule an external ping to `GET /api/cron/relay-jobs` every 5 minutes (e.g. [cron-job.org](https://cron-job.org)) with header `Authorization: Bearer <CRON_SECRET>`. This avoids Vercel Pro cron charges entirely.
- **Vercel Pro ($20/seat/mo):** Add to `vercel.json`: `"crons": [{ "path": "/api/cron/relay-jobs", "schedule": "*/5 * * * *" }]`. Required for commercial use anyway (Stripe billing).

**Plan note:** Hobby prohibits commercial use and limits Vercel cron to once/day. Use MongoDB Atlas **M0 (free)** for low-traffic starts.

### Connection icons (GCS)

Integration logos use Payload `media` with the official [`@payloadcms/storage-gcs`](https://github.com/payloadcms/payload/tree/main/packages/storage-gcs) plugin when `GCS_BUCKET` is set. Files are stored under the `connection-icons/` prefix in a **private** bucket. Browsers load images via Payload (`/api/media/file/...`), which streams from GCS using your Vercel SA or local ADC — you do **not** need `allUsers` on the bucket (and many orgs block that via **Domain Restricted Sharing**). Grant **Storage Object Admin** on the bucket to your Vercel service account(s). For workload identity, the Vercel principal also needs **Workload Identity User** and **Service Account Token Creator** on that SA (`getAccessToken` for GCS API calls). Uploads are server-side (no bucket CORS required). Without `GCS_BUCKET`, uploads fall back to local `site/media/` (dev only).

On Vercel, GCS auth uses workload identity (`GCP_PROJECT_NUMBER`, `GCP_SERVICE_ACCOUNT_EMAIL`, pool/provider IDs) — see `site/.env.example`. Do not use `GCS_CREDENTIALS` (service account keys) if your org blocks key creation. For local bucket access, see [GCS (optional, local dev)](#gcs-optional-local-dev) above.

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
