# Vishal Enterprises — Amravati MIDC (Catalog + Admin)

Bilingual (EN / हिंदी / मराठी) public catalog with a server-rendered admin area backed by a persistent SQLite store. No framework, no hard-coded credentials.

```
server.js              Node stdlib HTTP server, routing, auth enforcement
src/db.js              SQLite schema + migrations (node:sqlite)
src/auth.js            scrypt passwords, sessions, CSRF, ADMIN_EMAIL allowlist
src/store.js           validation + CRUD for items/categories/settings/enquiries
src/admin.js           admin pages (plain HTML forms — works without JS)
js/app.js, index.html  public catalog (reads /api/public/*)
scripts/               migrate / seed / create-admin
tests/app.test.js      unauthorized access + CRUD + visibility tests
supabase/schema.sql    Postgres/Supabase alternative schema (docs/SUPABASE.md)
```

## Quick start

```bash
npm run migrate        # create data/app.db
npm run seed           # example products/services (safe to re-run; all editable)
node scripts/create-admin.js you@example.com "your-strong-password"
cp .env.example .env   # set ADMIN_EMAIL=you@example.com and a random SESSION_SECRET
npm start              # http://localhost:8000  ·  admin at /admin
npm test               # 11 tests: auth, authorization, CRUD, visibility, CSRF
```

Full walkthrough for non-technical setup: **[docs/SETUP.md](docs/SETUP.md)** · Admin usage guide: **[docs/ADMIN.md](docs/ADMIN.md)**

## Security model

- **Server-side authorization**: every `/admin/*` page and `/api/admin/*` request requires a valid session **and** an email matching `ADMIN_EMAIL` (comma-separated allowlist supported). Unset `ADMIN_EMAIL` → nobody can access (fail-closed). The admin URL is not a secret; the sign-in check is the protection.
- **No hard-coded credentials**: the admin password is chosen at `create-admin` time and stored scrypt-hashed; sessions are httpOnly cookies (12 h) with per-session CSRF tokens; login attempts are rate-limited.
- **Public data**: `/api/public/*` returns only `published AND NOT archived` items, categories, and settings.

## Contact details policy

The site shows **only** contact details entered in admin → *Business details*. Blank fields are hidden — no fake phone numbers, WhatsApp links, emails, certifications, or testimonials exist in the codebase. WhatsApp/email links render solely from verified admin-entered values.

## Logo placeholder

`assets/logo.svg` is a placeholder used as favicon + header/footer logo. Replace the file (same path) at any time — nothing else needs changing.

## Database

- Default: SQLite file (`DATABASE_PATH=./data/app.db`) — persistent, zero setup, WAL mode.
- Alternative: Postgres/Supabase via `supabase/schema.sql` + `docs/SUPABASE.md` (same tables; keep writes behind the server's `ADMIN_EMAIL` check).
