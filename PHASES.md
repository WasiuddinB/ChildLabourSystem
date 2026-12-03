# Build phases

Source of truth for scope is [BUILD.md](BUILD.md). This file tracks progress.

| # | Phase | BUILD.md days | Status |
|---|---|---|---|
| 1 | Foundation + auth (Next, shadcn, Supabase clients, login, nav, route guard) | 1–2 | **Done, verified** |
| 2 | Cases list: table, search, filter bar, CSV export | 3–4 | **Done, verified** |
| 3 | Case detail + add/edit form with children block | 5–6 | **Done, verified** |
| 4 | `lib/aggregate.ts`, summary cards, charts 1–5 (with captions and table views) | 7–8 | **Done, verified** |
| 5 | District map + clickable ranked list, heat map (chart 6), polish (empty states, mobile) | 9–10 | **Done, verified** |
| 6 | Deploy, keepalive + backup workflows, restore test, `HANDOVER.md` | 11–13 | **Code done.** Everything below is yours to do, in order |
| 7a | Mobile: 44px touch targets, link focus rings, age-chart label, "children" plural | – | **Code done**, needs a check on a real phone |
| 7b | Mobile: cases as cards, collapsible filters, detail children as cards, compact sticky nav | – | Next |
| 7c | Mobile: case form (paired fields, sticky save bar, safe-area) | – | Planned |
| 7d | Mobile: dashboard (top-8 lists with "Show all", narrower heat-map first column, chart labels) | – | Planned |
| 7e | Modern finish: radius/ring/type tokens, skeletons, one number formatter, empty states | – | Planned |

## Phase 7: mobile and a more modern feel

The design stays as it is: same colours, same desktop layout, same information. Changes that
only apply to touch screens use Tailwind's `pointer-coarse:` variant, so a mouse and trackpad
see exactly what they saw before (checked: inputs 32px, small buttons 28px, nav 49px on desktop).

**Off limits throughout:** the data layer (`use-*` hooks, `lib/filters.ts`, `lib/case-query.ts`,
`lib/save-case.ts`), `proxy.ts` and `lib/supabase/*`, `db/`, and the CSV export (`exportCsv` and
`exportColumns` in `components/cases-table.tsx`). Display-only helpers in `lib/format.ts` and the
caption/label strings in `lib/aggregate.ts` may change; the counting functions may not.

### 7a: what changed and what to check on a phone

Changed: `components/ui/{button,input,select,tabs,dialog}.tsx` (controls grow to 44px on touch;
the Chart/Table tabs keep their look but get a taller invisible hit area), the back link, the
"Original spreadsheet text" row and the "Fine amount unknown" row, `app/globals.css` (a visible
focus ring on plain links, `touch-action: manipulation`), the age band label "18 and over" →
"18+" (it was dropped from the chart at 360px), and "5 childs" → "5 children".

Measured on a built copy with made-up data, at 360/390/414px: undersized targets fell on every
screen (login 3 → 0; add/edit/detail/account down to just the four nav links); no horizontal
overflow anywhere. Still undersized on purpose, fixed in later phases: the nav links (7b), the
cases table links (7b), the map's small districts (the ranked list beside it is the touch path).

To check on a real phone: tap every button and dropdown in the add-case form, open a dropdown,
open the delete dialog, and look at the age chart. One known side effect until 7b: the header is
about 12px taller on phones, because Sign out is now 44px high.

## Phase 6: deploy and hand over

The repo stays **public** (Vercel's free plan needs that for your setup). That is safe as long as
the data and the backups stay out of it, which is what the steps below arrange.

### A. Tidy the code repo, then commit and push

1. Stop tracking the Supabase CLI's scratch folder (it was committed by accident; it is now ignored):
   `git rm -r --cached supabase/.temp`
2. `npm run check:privacy`. It must print **Clean**.
3. Commit and push.

### B. A decision about the git history (not urgent)

Two of my earlier checklist edits used real example values from the data: a labour inspector's
name fragment (in the Phase 2 commit) and a workshop's name (in the Phase 3 commit). Both are
gone from the current files but still readable in the public history. No children's data, phone
numbers or secrets are in it (checked, every commit). Your options:

- **Leave it.** The exposure is a business name and an inspector's name next to "SL 1".
- **Rewrite history and force-push** to remove them. Possible, but it changes every commit id,
  breaks other people's clones, and GitHub may keep the old commits viewable by direct link for a
  while. Worth it only if naming that business or person publicly is a real problem for you.

### C. The private operations repo (backups and keep-alive)

The folder `e:\WasiB\clr-ops` is ready to push. Its README lists everything.

1. On GitHub: **New repository**, name `clr-ops`, **Private**, no README, no .gitignore.
2. In PowerShell:
   ```
   cd e:\WasiB\clr-ops
   git init -b main
   git add -A
   git commit -m "Operations: keepalive, backup, restore test"
   git remote add origin https://github.com/<your-username>/clr-ops.git
   git push -u origin main
   ```
3. In that repo, Settings, Secrets and variables, Actions: add `SUPABASE_URL`, `SUPABASE_ANON_KEY`,
   `SUPABASE_DB_URL` (Supabase, Connect, **Session pooler** URI) and `BACKUP_PASSPHRASE`
   (`openssl rand -base64 36` in Git Bash). **Save the passphrase in your password manager now.**
4. Actions tab: run **keepalive**, then **backup**, then **restore-test**, each with *Run workflow*.
   All three should go green. The restore-test summary should say 64 districts and your case
   count, and end with `RESTORE TEST PASSED`.

I could not run these workflows myself, so the first run is their real test. If one fails, open
the run, copy the red step's text and send it to me.

### D. Deploy on Vercel

1. vercel.com, sign in with GitHub, **Add New, Project**, import this repository.
2. Framework: Next.js (detected). Leave the build settings alone.
3. **Environment Variables**: add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (the same two values as in `.env.local`), for Production, Preview and Development.
4. **Deploy**. `package.json` asks for Node 24. If Vercel says that version is not available,
   pick the newest one it offers under Project Settings, Build and Deployment, Node.js Version,
   and change `engines` in `package.json` to match.
5. Supabase, Authentication, URL Configuration: set **Site URL** to the Vercel address.
6. Check on the live site:
   - Logged out, `/` and `/cases` send you to the login page.
   - Sign in: the dashboard shows 83 cases, and the map draws.
   - **Change password** works (try it on a test account).
   - Add a case, then delete it.

Vercel's free plan is for non-commercial use and has one member per account. Check that its
terms fit this project.

### E. Hand over (BUILD.md section 13)

1. Fill in the `<<...>>` blanks in `HANDOVER.md` (site address, who looks after it) and commit.
2. Create her account: Supabase, Authentication, Users, **Add user**, tick *Auto Confirm*. She
   changes the password at first login.
3. So nothing depends on you: invite her as **Owner** in the Supabase organization; transfer or
   share the two GitHub repos; keep a copy of `BACKUP_PASSPHRASE` with her as well. Vercel's free
   plan cannot add a second member, so either keep the deployment under your account, or have
   her import the repo into her own Vercel account (and then delete yours).
4. Tell her plainly: it needs about ten minutes of attention a year.

## Boundary data (the map)

`public/data/bd-districts.geo.json` is built from the geoBoundaries "gbOpen" Bangladesh ADM2 file (64 districts). The underlying data is from the Bangladesh Bureau of Statistics and OCHA, via the Humanitarian Data Exchange, licensed **CC BY 3.0 IGO** (credit required, shown under the map). `scripts/build-districts-geojson.mjs` documents the exact source URL and rebuilds the file: it renames the shapes to match `districts.geo_key`, rounds coordinates, and fixes ring direction for d3. All 64 shapes were checked against the 64 `geo_key` values in the database. If a district ever fails to match, the map card says how many cases it could not place instead of leaving it blank.

Chart colors are CSS variables in `app/globals.css` (`--viz-*`), validated for color-blind safety. The app has no dark mode switch yet; the dark values are ready for when it does.

## Phase 1: what you do (Supabase side) — done

1. ~~Make the GitHub repo private.~~ Decision: it stays public, so keep real data out of it (see Phase 6, and `npm run check:privacy`).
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
