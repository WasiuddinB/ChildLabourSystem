# Build phases

Source of truth for scope is [BUILD.md](BUILD.md). This file tracks progress.

| # | Phase | BUILD.md days | Status |
|---|---|---|---|
| 1 | Foundation + auth (Next, shadcn, Supabase clients, login, nav, route guard) | 1–2 | **Done, verified** |
| 2 | Cases list: table, search, filter bar, CSV export | 3–4 | **Done, verified** |
| 3 | Case detail + add/edit form with children block | 5–6 | **Code done.** Waiting on your browser check (below) |
| 4 | `lib/aggregate.ts`, summary cards, charts 1–5 | 7–8 | Not started |
| 5 | District map, heat map (chart 6), captions, empty states, mobile check | 9–10 | Not started |
| 6 | Deploy, keepalive + backup workflows, restore test, `HANDOVER.md` | 11–13 | Not started |

## Phase 3: what to check in the browser

Run `npm run dev` and sign in. Steps 3–8 use a throwaway test case, so your real data is never edited.

1. **Cases**, click SL 1 (Liton Machineries): details, 2 children, fine shows *Unknown*. Open **Original spreadsheet text** (collapsed by default) and check it matches the spreadsheet.
2. **Add case**, leave everything blank, **Save case**: district, court and year are highlighted and the message names them.
3. Fill district, court, year (say 2026), establishment `TEST CASE - delete me`. Pick sector *Manufacturing*: the sub-sector list shows only manufacturing sub-sectors. Change the sector: the sub-sector resets.
4. **Add child** twice. Give one an age of `200`: you get an age error. Fix it, fill in names, **Save case**: you land on the detail page with both children.
5. **Cases** shows 84 cases; the test case has no SL number (shows a dash).
6. Open the test case, **Edit**: change status, remove one child, add another, save. The detail page shows the changes. Click **Add case** again: the form is empty.
7. Open the test case, **Delete**, confirm: you return to the list, which shows 83 again.
8. Open SL 77, **Edit**, then **Cancel** (no changes saved). The sub-sector shows *Hotel and Restaurant (other sector)*, see the data issue below.
9. Phone width: the form stacks to one column and the children table scrolls sideways.
10. **Sign out**, then sign back in.

Not in the form (kept as imported, never overwritten by saves): SL number, the original spreadsheet text, and the hazard note.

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
- SL 77 and 78 (Chattogram hotels): sector is *Services* but sub-sector is *Hotel and Restaurant*, which belongs to *Accommodation and Food Services*. The sector chart and the district x sector heat map will count them under Services. Fix with the Edit form: choose the sector first, then the sub-sector.
- SL 86: `outcome_note` is the truncated fragment `the owner/defendant)`.
- Guardian fields were mis-split for a few children: SL 16 (3 rows), 63, 64 have father and mother names run together; SL 85 and 87 have `(WRONG INFORMATION GIVEN)` as the guardian name; SL 46's first child name includes "13 years 7 months".
- `courts`, `sectors`, `sub_sectors` were inserted with explicit ids, so their id sequences still start at 1. Only matters if admin-editable lists are added later.

## Notes for later phases

- Next.js 16: `middleware.ts` is now `proxy.ts`; Cache Components is on, so anything that reads cookies or `params` must sit behind `<Suspense>`.
- Keepalive workflow (phase 6): send only the `apikey` header. A new-style `sb_publishable_` key is not a JWT and fails as a Bearer token.
