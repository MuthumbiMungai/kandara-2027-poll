# Kandara 2027 — Public Opinion Poll

A simple, mobile-first web poll built with Next.js, TypeScript, Tailwind CSS and Vercel Postgres.

Measures informal public party preference for the 2027 Kandara MP election. **Not an official election poll.**

---

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS
- Postgres via [Neon](https://neon.com) (`@neondatabase/serverless`) — installed through the Vercel Marketplace. Vercel's own "Vercel Postgres" product and the `@vercel/postgres` package are both deprecated/sunset; Neon is the direct, currently-maintained replacement and is what Vercel itself now redirects to.
- Vercel serverless API routes

---

## 1. Local setup

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:
- `ADMIN_PASSWORD` — password for `/admin`
- `VOTER_HASH_SALT` — any random string (used to hash IP + user-agent, never stores raw personal data)
- `DATABASE_URL` — see step 2

```bash
npm run dev
```

Visit `http://localhost:3000`.

---

## 2. Create the Vercel project & database

1. Push this repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. In the new project, go to **Storage → Marketplace Database Providers → Neon** and create a database. (Vercel's old built-in "Postgres" product is discontinued; Neon via the Marketplace is the current path and is what Vercel itself now points to.)
4. Once created and connected to your project, Vercel automatically injects `DATABASE_URL` into your project (Production, Preview, and Development).
5. Pull those vars locally if you want to develop against the real DB:
   ```bash
   vercel env pull .env.local
   ```

---

## 3. Set required environment variables

In **Project Settings → Environment Variables**, add (Production + Preview):

| Variable | Description |
|---|---|
| `ADMIN_PASSWORD` | Password to access `/admin` |
| `VOTER_HASH_SALT` | Random string, used to hash voter fingerprints |
| `NEXT_PUBLIC_SITE_URL` | Your deployed URL, e.g. `https://kandara2027.vercel.app` |

`DATABASE_URL` is added automatically when you connect the Neon database (step 2).

**Never commit real secrets to `.env` — only `.env.example` is tracked in git.**

---

## 4. Run the database migration

This creates the `polls`, `poll_options`, `votes`, and `rate_limit_log` tables, and seeds the initial 7-option Kandara poll. It is idempotent — safe to run multiple times.

Locally (with `.env.local` pointing at your Vercel Postgres instance):

```bash
npm run migrate
```

Or run it once via the Vercel CLI against production:

```bash
vercel env pull .env.local
npm run migrate
```

---

## 5. Deploy

```bash
git push
```

Vercel auto-deploys on push if the GitHub integration is connected. Or manually:

```bash
npm run build
vercel --prod
```

---

## 6. Access the admin dashboard

Visit `https://your-domain.vercel.app/admin` and log in with `ADMIN_PASSWORD`.

From there you can:
- View total votes, current winner, rankings, percentages
- View voting activity over time
- Export all votes as CSV
- Reset the poll (clears all votes — asks for confirmation)

---

## How duplicate votes are prevented

- **Client-side:** a `localStorage` flag hides the voting form after a vote and shows results instead.
- **Server-side (authoritative):** each vote is tied to a SHA-256 hash of the requester's IP + User-Agent + a secret salt. A unique database index on `(poll_id, voter_hash)` blocks a second vote from being recorded even if `localStorage` is cleared. Raw IPs and user agents are never stored — only the one-way hash.
- **Rate limiting:** max 5 vote attempts per 10 minutes per IP, and max 8 admin login attempts per 15 minutes per IP.
- **Server-side validation:** the submitted `optionId` is always checked against the database to confirm it belongs to the active poll before being recorded — the frontend's vote data is never trusted directly.

This is a **basic online opinion poll**. It cannot cryptographically guarantee one person = one vote (e.g. someone using multiple devices or clearing cookies + using a different network could vote more than once). This limitation is disclosed on the poll page itself.

---

## Adding more polls later

The schema already supports multiple polls. To add another (e.g. `kandara-mp-candidate`):

1. Insert a new row into `polls` (via a migration or admin tool) with a new `slug`.
2. Insert its options into `poll_options`.
3. Create a route at `/poll/[slug]` (a starter page is scaffolded at `app/poll/[slug]/page.tsx`) or link directly using `PollCard` with the new slug.

No schema changes are required — `votes` and `poll_options` already key off `poll_id`.

---

## Project structure

```
/app
  /api/vote            → POST vote endpoint
  /api/results         → GET live results
  /api/admin/login      → admin auth (sets httpOnly cookie)
  /api/admin/reset       → reset poll votes (admin only)
  /api/admin/export      → CSV export (admin only)
  /admin                → protected dashboard
  /poll/[slug]           → generic poll route (future polls)
  page.tsx               → homepage (default Kandara poll)
  layout.tsx              → root layout + Open Graph metadata
  globals.css              → design tokens & styles
/components
  Header.tsx, PollCard.tsx, ResultsChart.tsx, ShareButtons.tsx,
  AdminLogin.tsx, AdminDashboard.tsx
/lib
  db.ts        → all database queries
  security.ts  → hashing, rate limiting, admin auth
  schema.sql   → full DB schema + seed data
/scripts
  migrate.js   → runs schema.sql against Postgres
```

---

## Political neutrality

- No party is pre-selected or given a display advantage — options are shown in a fixed, neutral order.
- Percentages and counts are always computed live from the `votes` table — never hard-coded or manually adjusted.
- The admin panel cannot inject fake votes; it can only reset (delete) all votes or toggle the poll active/inactive.
- The poll is clearly labeled everywhere as an **informal, unofficial** opinion poll.
