stripe

stripe login
stripe listen --forward-to http://localhost:3000/api/stripe/webhooks
stripe trigger payment_intent.succeeded

gcloud auth application-default login --impersonate-service-account=payload-cms-local-dev@development-statrelay.iam.gserviceaccount.com


<h1 align="center">StatRelay</h1>
<p align="center">A stat dissemination platform for Discord bots.</p>

## Introduction

StatRelay is a platform that allows Discord bot developers to easily disseminate their bot's statistics to various bot listing websites. This is done by providing a single endpoint for bot developers to send their statistics to, which is then relayed to the bot listing websites.

## Tech Stack

### Frontend

- [Next.js](https://nextjs.org/) – framework
- [Shacdn/ui](https://ui.shadcn.com/) – component templates
- [Typescript](https://www.typescriptlang.org/) – language
- [Tailwind CSS](https://tailwindcss.com/) – styling
- [NextAuth.js](https://next-auth.js.org/) – authentication
- [Bun](https://bun.sh/) – Runtime

### Backend

- [Postgis](https://postgis.net/) – database
- [Directus](https://directus.io/) – headless CMS
- [Typescript](https://www.typescriptlang.org/) – language
- [Redis](https://redis.io/) – caching
- [Stripe](https://stripe.com/) – payment processing
- [Bun](https://bun.sh/) – runtime
- [Docker](https://www.docker.com/) – containerization

## Deployment

### Prerequisites

1. Install the following tools:
   - [Docker](https://www.docker.com/)
   - [Docker Compose](https://docs.docker.com/compose/)
1. If running on Windows, volumes for database and directus images need to be mounted to named volumes. This is a limitation of Docker on Windows.

### Development

1. Clone the repository.
1. Rename `.env.example` to `.env` and fill in the necessary environment variables.
1. Run `docker compose up` to start the services.
1. Set the permissions for the `directus` directory by running:
   ```sh
   docker compose exec --user root directus chown -R node:node /directus
   ```

### Production

<!-- TODO: Create a release of package with ci pipeline -->

1. Get the most up-to-date docker-compose.yml from the releases page.
2. Rename `.env.example` to `.env` and fill in the necessary environment variables.
3. Run `docker compose up -d` to start the services.
