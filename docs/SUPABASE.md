# Postgres / Supabase (optional alternative backend)

The app ships with a built-in SQLite store (`data/app.db`, zero setup, persistent file).
If you prefer Postgres/Supabase, the identical schema is in `supabase/schema.sql`:

1. Create a Supabase project, open SQL Editor, run `supabase/schema.sql`.
2. Keep Row Level Security ON (the file enables it). Public reads are limited to published items; writes have no public policy.
3. Implement a Postgres store behind the same functions in `src/store.js` (listItems, createItem, …) using `DATABASE_URL` / `SUPABASE_URL` from `.env.example`, and keep the service-role key **only on the server** — never in browser code.
4. Keep the same authorization rule: server checks the signed-in email against `ADMIN_EMAIL` before any write.

The SQLite path needs none of this and is fully tested (`npm test`). Migrate only when you outgrow a single file database.
