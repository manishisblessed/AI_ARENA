# AI Arena

Compare AI model responses side-by-side. Includes authentication, workspaces, **6 AI providers**, metrics dashboard, filterable history, and real-time SSE streaming.

## Tech Stack

- Next.js 16 (App Router)
- TypeScript, Tailwind CSS, shadcn-style UI
- Prisma + PostgreSQL
- NextAuth (Google + email/password)
- TanStack Query, Zustand, Framer Motion

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Set `DATABASE_URL`, `AUTH_SECRET`, and API keys for the providers you want to use (see `.env.example`).

Generate `AUTH_SECRET`:

```bash
openssl rand -base64 32
```

### 3. Database

```bash
npm run db:push
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

### Core (Phase 1)
- User registration (email/password) with default workspace
- Google OAuth (when configured)
- Workspace CRUD and RBAC
- Parallel SSE streaming per model
- Dark-mode UI with sidebar layout

### Phase 2
- **4 AI providers:** OpenAI, Anthropic, Google Gemini, xAI Grok
- **Metrics dashboard:** total cost, tokens, avg response time, top model, provider breakdown
- **History:** search, filter by provider/model/date, pagination
- **Comparison metrics bar:** live token/cost/latency summary
- **Provider-grouped model selector** with icons

### Phase 6
- **Premium landing:** hero mockup, logo cloud, features, live demo, pricing, FAQ, CTA, footer
- **Mobile app shell:** slide-out navigation on small screens
- **Swipeable comparisons:** horizontal scroll-snap columns on mobile
- **Empty states:** history, workspaces, analytics, settings, dashboard onboarding
- **Shimmer skeletons** and responsive page padding across app routes
- **Docker:** `docker/Dockerfile` (web) and `docker/Dockerfile.worker` (export worker)

### Phase 5
- **Exports:** Markdown, PDF, DOCX (Pro/Agency) with prompt, responses, winner & metrics
- **BullMQ + Redis:** optional async export queue (`npm run worker`)
- **Audit logs:** comparison, export, judge, share events + Settings page
- **Rate limiting:** per-user API limits (Redis or in-memory fallback)
- **Sentry:** error tracking & performance monitoring (optional)

### Phase 4
- **Stripe billing:** Free, Pro ($29), Agency ($99) plans
- **Usage limits:** 20 prompts/day & 3 models on Free; unlimited on Pro+
- **Plan enforcement:** comparisons, AI Judge, analytics gated by plan
- **Analytics dashboard:** interactive charts (Pro+), overview for all
- **Billing page:** checkout, customer portal, plan badge in sidebar

### Phase 3
- **AI Judge:** scores responses, picks winner with reasoning & leaderboard
- **Diff engine:** semantic paragraph alignment + char-level diff, side-by-side view
- **Manual winner:** crown any completed response as your pick
- **Public sharing:** `/compare/shared/[token]` read-only links

## Project Structure

```
src/
├── app/              # Routes & API
├── components/       # UI components
├── config/           # Models & provider metadata
├── hooks/            # Client hooks (SSE)
├── lib/              # Auth, DB, validations
├── server/           # Providers, repositories, services
└── stores/           # Zustand state
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register user |
| GET/POST | `/api/workspaces` | List/create workspaces |
| POST | `/api/comparisons` | Create comparison |
| GET | `/api/comparisons/[id]` | Get comparison |
| GET | `/api/comparisons/[id]/stream` | SSE stream |
| GET | `/api/history?workspaceId=&search=&provider=&model=&page=` | Filtered history |
| GET | `/api/metrics?workspaceId=` | Workspace usage metrics |
| POST/GET | `/api/comparisons/[id]/judge` | Run or get AI judgement |
| GET | `/api/comparisons/[id]/diff?leftResponseId=&rightResponseId=` | Semantic diff |
| POST | `/api/comparisons/[id]/winner` | Set manual winner |
| POST/DELETE | `/api/comparisons/[id]/share` | Create/revoke share link |
| GET | `/api/comparisons/shared/[shareToken]` | Public read-only comparison |
| GET | `/api/billing/subscription` | Current plan & usage |
| POST | `/api/billing/checkout` | Stripe Checkout (`{ plan: "PRO" \| "AGENCY" }`) |
| POST | `/api/billing/portal` | Stripe Customer Portal |
| POST | `/api/webhooks/stripe` | Stripe webhook handler |
| GET | `/api/analytics?workspaceId=` | Analytics dashboard data |
| POST | `/api/comparisons/[id]/export` | Export comparison (`{ format, async? }`) |
| GET | `/api/exports/[jobId]` | Download or poll export job |
| GET | `/api/audit` | User audit log |

### Admin console (`/admin`)

Platform admins (`User.platformRole = ADMIN`) get a separate admin dashboard:

- **Users** — search, suspend, promote admins, override subscription plan
- **AI usage** — platform cost/tokens, provider breakdown, top users by spend
- **Audit log** — global security and product events
- **API logs** — REST request history and rate-limit stats
- **Providers** — which AI API keys are configured in env
- **Platform ops** — feature flags (maintenance, signups), broadcast announcements

Promote your account after migrating:

```bash
npm run db:migrate
npm run admin:promote -- your@email.com
```

Re-login so your JWT picks up the admin role.

### Background worker

```bash
# Start Redis (optional)
docker compose up -d redis

# Run export worker
npm run worker
```

## Deployment (Vercel + GitHub)

### 1. Push to GitHub

```bash
git remote add origin https://github.com/manishisblessed/AI_ARENA.git
git branch -M main
git add .
git commit -m "feat: AI Arena web app, API, and Expo mobile client"
git push -u origin main
```

### 2. Connect Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import `manishisblessed/AI_ARENA`
2. Framework: **Next.js** (auto-detected)
3. Root directory: **`/`** (repo root — not `mobile/`)
4. Add environment variables from `.env.example`:

| Variable | Required | Notes |
|----------|----------|-------|
| `DATABASE_URL` | Yes | Neon/Supabase pooled connection string |
| `DIRECT_URL` | Yes | Direct (non-pooled) URL for Prisma migrations |
| `AUTH_SECRET` | Yes | `openssl rand -base64 32` — also signs mobile JWTs |
| `AUTH_TRUST_HOST` | Yes | `true` on Vercel |
| `AUTH_URL` | Yes | `https://your-app.vercel.app` |
| `NEXT_PUBLIC_APP_URL` | Yes | Same as `AUTH_URL` |
| `OPENAI_API_KEY` | At least one | Plus any other providers you enable |
| `REDIS_URL` | Optional | Async exports need Redis + separate worker |
| Stripe / Sentry | Optional | As needed |

5. Deploy. The build runs `prisma migrate deploy` automatically.

### 3. Mobile app (production API)

After Vercel gives you a URL (e.g. `https://ai-arena.vercel.app`):

1. Edit `mobile/eas.json` — replace `YOUR_VERCEL_DOMAIN` with your real domain
2. Rebuild the APK:

```bash
cd mobile
npx eas-cli build -p android --profile preview
```

Or set `EXPO_PUBLIC_API_URL` in the [EAS Environment Variables](https://expo.dev) dashboard instead of hardcoding in `eas.json`.

### Architecture notes

- **Web + API** run on Vercel (Next.js serverless). Mobile hits the same `/api/*` routes with Bearer JWT auth.
- **PostgreSQL** must be hosted (Neon recommended — free tier works).
- **Redis + worker** (`npm run worker`) are optional; without them, async PDF/DOCX exports fall back to sync or are unavailable. Comparisons and SSE streaming work without Redis.
- **SSE timeouts:** stream routes use `maxDuration: 300` (requires Vercel Pro for >60s; Hobby caps at 60s).
