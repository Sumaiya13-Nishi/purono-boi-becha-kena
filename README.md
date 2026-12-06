# Purono Boi Becha-Kena (পুরনো বই বেচা-কেনা)

[![CI](https://github.com/Sumaiya13-Nishi/purono-boi-becha-kena/actions/workflows/ci.yml/badge.svg)](https://github.com/Sumaiya13-Nishi/purono-boi-becha-kena/actions/workflows/ci.yml) ![Next.js](https://img.shields.io/badge/Next.js-16-black) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6) ![License](https://img.shields.io/badge/license-MIT-green)

A marketplace for buying and selling **used books across Bangladesh**: university textbooks, SSC/HSC guides, BCS and admission prep, Bangla literature and more.

Built as a full-stack TypeScript app with Next.js (App Router), server actions, Drizzle ORM and SQLite/libSQL.

![Home page](docs/screenshots/home.png)

<p align="center">
  <img src="docs/screenshots/browse.png" width="49%" alt="Browse with filters" />
  <img src="docs/screenshots/listing.png" width="49%" alt="Listing detail" />
</p>
<p align="center">
  <img src="docs/screenshots/dashboard.png" width="49%" alt="Seller dashboard" />
  <img src="docs/screenshots/home-mobile.png" width="22%" alt="Mobile layout" />
</p>

## Features

- **Accounts** with Bangladeshi mobile number (or email) + password, signed cookie sessions
- **Create, edit, delete listings** with up to 4 photos, price in BDT, "negotiable" flag, condition and category
- **ISBN autofill** of title and author from the Open Library API
- **Search and filters**: text (title, author, ISBN, Bangla works too), category, condition, language, price range, **division and district** (all 8 divisions / 64 districts), sort, pagination
- **Buyer ↔ seller messaging** with per-listing conversations and unread badges
- **Wishlist**, **mark as sold**, seller dashboard
- Seller phone number is only revealed to signed-in users
- Generated book covers when a seller doesn't upload a photo
- Responsive, mobile-first UI with system fonts (no external font downloads, good Bangla fallback)

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Components, Server Actions), React 19 |
| Language | TypeScript (strict) |
| Database | SQLite via libSQL, [Drizzle ORM](https://orm.drizzle.team). Swap to hosted [Turso](https://turso.tech) with two env vars |
| Auth | Hand-rolled: bcrypt password hashes, JWT (`jose`) in an `httpOnly` cookie |
| Validation | Zod on every server action |
| Styling | Tailwind CSS 3 |
| CI | GitHub Actions (typecheck + build) |

## Getting started

Requires Node.js 20.9+.

```bash
git clone https://github.com/Sumaiya13-Nishi/purono-boi-becha-kena.git purono-boi-becha-kena
cd purono-boi-becha-kena
npm install

cp .env.example .env
# set a real secret:  openssl rand -base64 32   -> AUTH_SECRET

npm run setup     # creates the SQLite database and loads demo data
npm run dev       # http://localhost:3000
```

Demo login (from the seed script): phone `01711000001`, password `password123`. Two more users exist (`01811000002`, `01911000003`, same password).

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint` | Typecheck (`tsc --noEmit`) |
| `npm test` | End-to-end tests (Playwright) against a throwaway database |
| `npm run db:push` | Apply the Drizzle schema to the database |
| `npm run db:seed` | Reset and load demo users and listings |

## Testing

`npm test` builds the app against a temporary SQLite file (`test.db`), serves it, and runs 9 Playwright end-to-end tests covering registration, login and rate limiting, listing create/edit/sold/delete with photo upload (including fake-image rejection), search and filters (Bangla text, `%` escaping), messaging and unread badges, wishlist, and access control (outsiders cannot open threads or edit listings). First run: `npx playwright install chromium`. The same suite runs in GitHub Actions.

## Project structure

```
src/
  app/
    actions/        Server actions: auth, listings, messages (validation + authorization)
    books/          Browse, listing detail, edit
    messages/       Inbox and conversation pages
    sell/ dashboard/ login/ register/ safety/
    uploads/[file]  Route handler that serves uploaded images
    api/isbn        Open Library lookup
  components/       UI: header, cards, forms, location selects
  db/               Drizzle schema, client, seed script
  lib/              auth, storage, queries, constants (BD divisions/districts), rate limiting
```

## Design decisions

- **Classifieds first, payments later.** Buyers and sellers chat and settle payment and delivery themselves (cash on delivery, bKash/Nagad transfer, courier), which matches how second-hand book sales commonly work and keeps the first version free of payment-fraud and refund complexity. A payment gateway (SSLCommerz, aamarPay, bKash merchant API) and courier APIs (Pathao, Steadfast, RedX) are natural next steps.
- **Server-first.** Pages are server components that query the database directly; mutations are server actions. There is no separate REST API to keep in sync.
- **Bangladesh-specific details**: BD mobile number validation (`01[3-9]XXXXXXXX`), division → district hierarchy, BDT formatting, Bangla text support in data and search, and a safety-tips page covering advance-payment scams.
- **Forms survive errors.** React 19 resets a form after its action finishes, so server actions echo submitted values (never passwords or files) back with the error and the forms re-populate themselves.

## Security notes

- Passwords hashed with bcrypt; sessions are signed, `httpOnly`, `sameSite=lax`, `secure` in production
- Login attempts and messages are rate limited (in-memory; use Redis/Upstash if you run multiple instances)
- Same error for unknown user and wrong password (no account enumeration)
- Every mutation re-checks ownership on the server; message threads are only readable by the seller and that buyer
- Uploads are validated by file signature (not the client's MIME type or file name), capped at 3 MB, renamed to random UUIDs, and served through a strict filename allow-list (no path traversal)
- `next` redirect parameters are restricted to same-site relative paths
- SQL goes through Drizzle's parameterised queries; `LIKE` wildcards in search are escaped

## Deployment

Step-by-step guides: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

- **Docker:** `export AUTH_SECRET=$(openssl rand -base64 32) && docker compose up --build` serves the app on port 3000 with volumes for the database and uploads. (The Dockerfile was written but not built in the authoring environment, so check it on your machine.)
- **VPS / Railway / Fly.io / Render (with a persistent disk):** works as is. Mount a volume for `uploads/` and the SQLite file, or point `DATABASE_URL` at Turso.
- **Vercel / serverless:** the filesystem is ephemeral, so replace `src/lib/storage.ts` (`saveImages`, `deleteImage`) with an S3, Cloudinary or Supabase Storage implementation, use Turso for the database (`DATABASE_URL=libsql://…`, `DATABASE_AUTH_TOKEN=…`), and move the rate limiter to Redis.
- Always set a strong `AUTH_SECRET` in production.

## Roadmap

- [x] Playwright end-to-end tests. [ ] Unit tests for queries and validation
- [ ] Object storage for images, with resizing and WebP conversion
- [ ] Phone OTP verification (SMS gateway) and Google login
- [ ] Online payments and courier integration with order tracking
- [ ] Ratings and reviews, report/flag listing and an admin moderation page
- [ ] Bangla UI translation, email/SMS notifications for new messages
- [ ] Full-text search (SQLite FTS5 or Postgres)

## License

MIT, see [LICENSE](LICENSE).
