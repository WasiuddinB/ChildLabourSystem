# Child Labour Case Repository

Private, login-only site for managing child labour cases: case list, add/edit form, dashboard and district map.

Next.js (App Router) · TypeScript · Tailwind + shadcn/ui · Supabase (Postgres + Auth) · Recharts · d3-geo.

- Plan and scope: [BUILD.md](BUILD.md)
- Progress and to-do: [PHASES.md](PHASES.md)
- For the people who use the site: [HANDOVER.md](HANDOVER.md)

## This repository is public. It must stay free of case data.

The code is public; the data is not. Nothing here may contain children's names, addresses,
phone numbers, or the names of people or businesses in a case, not even as an example in a
note or a test.

- `db/0002_data.sql` holds the real data. It is git-ignored and must never be committed.
- Run **`npm run check:privacy`** before every commit. It searches everything about to be
  committed for values from the data file, and fails if it finds one.
- No secrets live here either. The Supabase URL and anon key go in `.env.local` (git-ignored)
  and in the hosting provider's settings.
- Backups of the database are **not** made from this repository. They live in a separate
  private operations repository.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the two Supabase values
npm run dev                  # http://localhost:3000
```

Database setup lives in `db/`. After changing the database, `npm run types` regenerates `lib/types.ts`.

## Deploy

Vercel, importing this repository, with the two variables from `.env.example` set in the
project's Environment Variables. `package.json` pins Node 24 (`engines`). Step by step in
[PHASES.md](PHASES.md).
