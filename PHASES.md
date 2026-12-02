# Build phases

Source of truth for scope is [BUILD.md](BUILD.md). This file tracks progress.

| # | Phase | BUILD.md days | Status |
|---|---|---|---|
| 1 | Foundation + auth (Next, shadcn, Supabase clients, login, nav, route guard) | 1–2 | **Done, verified** |
| 2 | Cases list: table, search, filter bar, CSV export | 3–4 | **Done, verified** |
| 3 | Case detail + add/edit form with children block | 5–6 | **Done, verified** |
| 4 | `lib/aggregate.ts`, summary cards, charts 1–5 (with captions and table views) | 7–8 | **Code done.** Waiting on your browser check (below) |
| 5 | District map + ranked district list, heat map (chart 6), polish (empty states, mobile) | 9–10 | Not started |
| 6 | Deploy, keepalive + backup workflows, restore test, `HANDOVER.md` | 11–13 | Not started |

## Phase 4: what to check in the browser

Run `npm run dev`, sign in, open **Dashboard**. Nothing here edits data.

1. The six cards read: **83** total (17 with unknown status), **25** ongoing, **41** disposed, **68.3%** fine rate (28 of 41), **74** children (recorded for 54 of 83 cases), **314,000** total fines (across 28 cases). These are the numbers BUILD.md section 2 gives from the spreadsheet.
2. Five charts: cases per year (2017 to 2026), status and fine outcome by year, cases by district, cases by sub-sector, children by age group. Each has a one-sentence caption under its title.
3. Hover a chart: you get a tooltip with the number first. On the stacked chart it lists every segment and a total.
4. Click **Table** on any chart: the same numbers as a table. The district table lists all 18 districts (the chart shows the top 15).
5. Change a filter (for example District = **Tangail**): the cards, every chart and every caption update at once, and nothing reloads. Tangail should show 17 cases and "All 17 cases are in Tangail". Browser dev tools, Network tab: no requests fire when you change a filter.
6. Pick a filter that matches nothing (Year from = 2026 plus Status = Disposed plus District = Tangail): you see "No cases match these filters" and the fine rate shows a dash.
7. **Unknown** always shows as its own gray bar: "Unknown status" at the base of the stacked chart, "Not recorded" in the sub-sector list, "Unknown" age group.
8. Phone width: filters and cards sit in two columns, charts fit, district and sub-sector names sit above their bars.

Chart colors are CSS variables in `app/globals.css` (`--viz-*`), validated for color-blind safety. The app has no dark mode switch yet; the dark values are ready for when it does.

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
