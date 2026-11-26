# Job Board API

NestJS backend for a Gulf-focused job board: employers post jobs, candidates apply with a resume, live notifications over Socket.io, Stripe featured listings.

## Stack

- NestJS 12, TypeScript, MongoDB / Mongoose
- Redis (OTP + JWT blacklist)
- JWT auth, Google OAuth, S3 uploads
- Socket.io namespace `/notifications`
- Stripe Checkout for featured jobs

## Run locally

```bash
cp .env.example .env.dev
# fill in values — never commit secrets
npm install
docker compose up -d mongodb redis
npm run start:dev
```

API prefix is `/api`. Default port is `3000` (Compose maps the API container to `3002`).

```bash
docker compose up --build
```

## Featured listings

1. Employer publishes a job (`PATCH /api/jobs/:id/publish`).
2. `POST /api/jobs/:id/feature` (or `POST /api/stripe/checkout-session`) returns a Stripe Checkout URL.
3. Stripe webhook `POST /api/stripe/webhook` sets `featuredUntil` (30 days, extended if already featured).
4. `GET /api/jobs` sorts currently featured jobs first.

Forward webhooks locally with Stripe CLI:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

## Smoke

```bash
# health
curl -s http://localhost:3000/api/health

# signup (employer)
curl -s -X POST http://localhost:3000/api/auth/signup \
  -H 'Content-Type: application/json' \
  -d '{"userName":"acme","email":"employer@example.com","password":"password1","role":"employer"}'

# login
curl -s -X POST http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"employer@example.com","password":"password1"}'

# public job list (no token)
curl -s http://localhost:3000/api/jobs
```

Confirm email before login if OTP is enabled. Socket.io: `io('http://localhost:3000/notifications', { auth: { token: access_token } })`.

## Env

Copy names from `.env.example`. Do not put real keys in that file.
