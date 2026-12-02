# Child Labour Case Repository

Private, login-only site for managing child labour cases: case list, add/edit form, dashboard and district map.

Next.js (App Router) · TypeScript · Tailwind + shadcn/ui · Supabase (Postgres + Auth) · Recharts · d3-geo.

- Plan and scope: [BUILD.md](BUILD.md)
- Progress and to-do: [PHASES.md](PHASES.md)

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the two Supabase values
npm run dev                  # http://localhost:3000
```

Database setup lives in `db/`. `db/0002_data.sql` holds real case data (children's names, addresses, phone numbers). It is git-ignored on purpose and must never be committed.
