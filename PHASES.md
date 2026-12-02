# Build phases

Source of truth for scope is [BUILD.md](BUILD.md). This file tracks progress.

| # | Phase | BUILD.md days | Status |
|---|---|---|---|
| 1 | Foundation + auth (Next, shadcn, Supabase clients, login, nav, route guard) | 1–2 | **Done, verified** |
| 2 | Cases list: table, search, filter bar, CSV export | 3–4 | **Code done.** Waiting on your browser check (below) |
| 3 | Case detail + add/edit form with children block | 5–6 | Not started |
| 4 | `lib/aggregate.ts`, summary cards, charts 1–5 | 7–8 | Not started |
| 5 | District map, heat map (chart 6), captions, empty states, mobile check | 9–10 | Not started |
| 6 | Deploy, keepalive + backup workflows, restore test, `HANDOVER.md` | 11–13 | Not started |

## Phase 2: what to check in the browser

Run `npm run dev`, sign in, open **Cases**.

1. The table shows **83 cases**, "Showing 83 of 83 cases".
2. Search `bakery` narrows the list. Search `ARZINA` (a complainant, upper case) finds SL 1.
3. District = **Tangail** gives 17 cases. Year from 2023 + nature = Hazardous gives a short list. **Clear filters** resets everything.
4. Sector dropdown has a **Not recorded** option (SL 63 and 72 have no sector).
5. Pick something that matches nothing: you see "No cases match these filters".
6. **Export to CSV** with a filter on, open the file in Excel: only the filtered rows, one row per case, multi-line establishment names stay in one cell.
7. Clicking an establishment opens a placeholder page (the real detail page is phase 3).
8. Resize to phone width: filters stack, the table scrolls sideways.

## Phase 1: what you do (Supabase side) — done

1. **Make the GitHub repo private** (Settings, General, Danger Zone, Change visibility). It was public when checked.
2. supabase.com: **New project**, region **Singapore**. Save the DB password in a password manager.
3. SQL Editor: paste and run `db/0001_schema.sql`, then `db/0002_data.sql`. Table Editor should show 83 rows in `cases`.
4. Authentication, Providers, Email: **turn off new-user sign-ups**.
5. Authentication, Users, **Add user** (tick auto-confirm) for each of the 2–3 people.
6. Make yourself admin (SQL Editor):
   `update profiles set is_admin = true where id = (select id from auth.users where email = 'you@example.com');`
7. `Copy-Item .env.example .env.local`, then paste the **Project URL** and **anon / publishable key** (Project Settings, API).
8. `npm run dev`, open http://localhost:3000, sign in. The dashboard should say **"Connected. 83 cases and 74 children"**.
9. `npx supabase login` (once), then `npm run types` to create `lib/types.ts`.

## Data issues spotted in `0002_data.sql`

Nothing is lost (original text is kept in the `*_raw` columns), but worth a look with the end user:

- SL 87: notice date is `2035-09-03`, probably 2025.
- SL 73: notice date `2016-02-28` on a 2026 case, probably 2026.
- SL 64: status is *ongoing* but `disposal_date` holds the next hearing date (2026-11-15).
- SL 86: `outcome_note` is the truncated fragment `the owner/defendant)`.
- Guardian fields were mis-split for a few children: SL 16 (3 rows), 63, 64 have father and mother names run together; SL 85 and 87 have `(WRONG INFORMATION GIVEN)` as the guardian name; SL 46's first child name includes "13 years 7 months".
- `courts`, `sectors`, `sub_sectors` were inserted with explicit ids, so their id sequences still start at 1. Only matters if admin-editable lists are added later.

## Notes for later phases

- Next.js 16: `middleware.ts` is now `proxy.ts`; Cache Components is on, so anything that reads cookies or `params` must sit behind `<Suspense>`.
- Keepalive workflow (phase 6): send only the `apikey` header. A new-style `sb_publishable_` key is not a JWT and fails as a Bearer token.
