# Build phases

Source of truth for scope is [BUILD.md](BUILD.md). This file tracks progress.

| # | Phase | BUILD.md days | Status |
|---|---|---|---|
| 1 | Foundation + auth (Next, shadcn, Supabase clients, login, nav, route guard) | 1–2 | **Done, verified** |
| 2 | Cases list: table, search, filter bar, CSV export | 3–4 | **Done, verified** |
| 3 | Case detail + add/edit form with children block | 5–6 | **Done, verified** |
| 4 | `lib/aggregate.ts`, summary cards, charts 1–5 (with captions and table views) | 7–8 | **Done, verified** |
| 5 | District map + clickable ranked list, heat map (chart 6), polish (empty states, mobile) | 9–10 | **Code done.** Waiting on your browser check (below) |
| 6 | Deploy, keepalive + backup workflows, restore test, `HANDOVER.md` | 11–13 | Not started |

## Phase 5: what to check in the browser

Run `npm run dev`, sign in, open **Dashboard**. Nothing here edits data.

1. **Cases by district** is now a map with a ranked list beside it. It replaces the Phase 4 district bar chart (the list does the same job, shows all 18 districts, and is clickable). The map shows Bangladesh with **Tangail darkest**, Feni and Chattogram next, and the other 46 districts in plain gray. The caption reads "Tangail has the most cases (17 of 83). 18 of 64 districts have at least one case."
2. Hover a district on the map: its name and case count. Hover a gray one: "No cases". Names are the modern spellings (Chattogram, Barishal), not the map file's old ones.
3. **Click Tangail** on the map: the whole page filters to it (cards, charts, heat map, captions), the map outlines it, the list highlights it, and a line says "Showing Tangail only". The District dropdown at the top also says Tangail. Click it again: back to all 83.
4. Click a district in the **list** instead: same effect. Click a different district: it switches straight over.
5. Keyboard: press Tab until a district is outlined on the map, then Enter or Space.
6. **Cases by district and sector** at the bottom: districts down the side, sectors across, shaded by number of cases. Tangail and Manufacturing is darkest (10). Blank means none. Click **Table**: there is none on this card, because the heat map already is a table.
7. Under the map: credit line "Boundaries: ... geoBoundaries (CC BY 3.0 IGO)". Keep it.
8. Phone width: the map sits above the list, and the heat map scrolls sideways inside its card (it says so).
9. Make the filters match nothing: "No cases match these filters" with a Clear button. (An empty database instead says "There are no cases yet" with an Add button.)

## Boundary data (the map)

`public/data/bd-districts.geo.json` is built from the geoBoundaries "gbOpen" Bangladesh ADM2 file (64 districts). The underlying data is from the Bangladesh Bureau of Statistics and OCHA, via the Humanitarian Data Exchange, licensed **CC BY 3.0 IGO** (credit required, shown under the map). `scripts/build-districts-geojson.mjs` documents the exact source URL and rebuilds the file: it renames the shapes to match `districts.geo_key`, rounds coordinates, and fixes ring direction for d3. All 64 shapes were checked against the 64 `geo_key` values in the database. If a district ever fails to match, the map card says how many cases it could not place instead of leaving it blank.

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
