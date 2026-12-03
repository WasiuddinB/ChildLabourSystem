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
| 7b | Mobile: cases as cards, collapsible filters, detail children as cards, compact sticky nav | – | **Code done**, needs a check on a real phone |
| 7c | Mobile: case form (paired fields, pinned save bar, focus never hidden under the bars) | – | **Code done**, needs a check on a real phone |
| 7d | Mobile: dashboard (top-8 lists with "Show all", narrower heat-map first column, chart labels) | – | **Code done**, needs a check on a real phone |
| 7e | Modern finish: radius/ring/type tokens, skeletons, one number formatter, empty states | – | **Code done**, needs a check on a real phone and a desktop |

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
screen (login 3 → 0; add/edit/detail/account down to just the four nav links). Still undersized
on purpose: the map's small districts (the ranked list beside it is the touch path), and, from 7b,
the establishment links in the cases table on tablets (768px and up; phones get cards instead).

Correction, found while checking 7b: I wrote here that there was no horizontal overflow anywhere.
That was wrong for the dashboard, which could be dragged sideways by about 290px on a phone (my
measuring script compared against the wrong width on that one page). Cause and fix are under 7b.

To check on a real phone: tap every button and dropdown in the add-case form, open a dropdown,
open the delete dialog, and look at the age chart. The taller header this caused (two rows, about
101px) is gone again in 7b.

### 7b: what changed and what to check on a phone

Changed:
- **Cases list** (`components/case-card-list.tsx`, `components/cases-table.tsx`): below 768px each
  case is a card (establishment, SL · year · district, sub-sector, nature and status badges,
  children, fine). The whole card is one tap target. 20 cards at a time with "Show 20 more". From
  768px up the table is exactly as before. The court is not on the cards (it is long, and the
  detail page has it). The count line and **Export to CSV** still use every matching case, not the
  cards on screen; the export code was not touched.
- **Filters** (`components/filter-bar.tsx`), phones only: the six dropdowns fold behind one
  "Filters (n)" button, with a "Clear" button beside it when anything is set. The search box stays
  visible. Folding hides the dropdowns; it never resets them. Same on the dashboard.
- **Case detail** (`components/case-detail.tsx`): below 768px each child is a small card; a
  guardian phone that is a single number is a tap-to-call link (a field with two numbers or free
  text stays plain text). Long unbroken words now wrap instead of pushing the page wide.
- **Top bar** (`components/nav.tsx`, `components/ui/dropdown-menu.tsx`, `app/(app)/layout.tsx`):
  one row, 53px on touch, 49px with a mouse (unchanged). The brand name is hidden on phones, and
  Change password and Sign out move into an account menu (the person icon). The bar now **stays
  at the top while you scroll, on every screen size**. Sign out still reloads the whole page.
- **Dashboard sideways scroll** (`components/charts/district-sector-heatmap.tsx`, one word):
  the heat map's hidden "0" labels were positioned relative to the page instead of the scrolling
  table, so they stretched the whole page to 667px wide. The table's scroll box is now `relative`.

Measured on a built copy with made-up data, in Chrome with touch emulation at 360/390/414px:
header one row at 53px; no horizontal overflow on any screen; cards 20 then 40, and the filtered
count and CSV agree (83 rows with 20 cards shown, 22 rows for a 22-case district with 20 cards
shown); filters closed by default, open, pick a district, "Filters (1)", Clear; account menu opens,
closes on Escape with focus back on the icon, Change password and Sign out both work; detail,
account and cases pages have no target under 44px except the card links, whose tappable area is
the whole card (checked at three points on a card). At 768 and 1280px: table, filters and bar as
before (bar 49px on a mouse).

To check on a real phone: scroll the cases list and tap a card; open and close Filters and pick a
district; open the account menu and sign out; on a case with children, tap a phone number (it
should offer to call); on the dashboard, try to drag the page sideways (it should not move).

### 7c: what changed and what to check on a phone

Changed (`components/case-form.tsx`, `components/children-fields.tsx`, `components/form-fields.tsx`,
`app/globals.css`); nothing in how the form validates or saves:
- **Paired fields, phones only.** Case year and case number share a row, and so do nature and
  status. In each child, age and gender share a row, and so do relation and occupation. Everything
  else (district, court, names, sectors, dates, fine, notes) is full width, because those hold long
  text. The add-case form is 141px shorter (1973 → 1832px), and a case with three children is 597px
  shorter (3969 → 3372px).
- **Save bar pinned to the bottom of the screen on phones**: Save case (fills the row) and Cancel,
  both 44px tall, on a frosted bar. It sits in place under the last field when you reach the end,
  so it never covers anything. From 640px up it is the plain row it was.
- **"Guardian occupation" reads "Occupation" on phones.** The full label did not fit beside
  "Relation" at 360px and pushed its box out of line. From 640px up it is unchanged.
- **A field you tab or tap into no longer lands under the top bar or the save bar.** This also fixes
  something 7b introduced: the sticky top bar could hide a focused field on every screen. It is two
  lines in `globals.css` (scroll padding). Checked by putting a field half under each bar and
  focusing it: without the padding it stayed hidden, with it the page scrolls it clear.

Not done, on purpose: `viewport-fit=cover` (the "safe-area" item in the plan). Safari and Chrome
already keep the page, and so the pinned bar, above the iPhone home indicator and out from under the
notch. Switching it on would let the page run underneath those and would then need side padding
everywhere, and I cannot test an iPhone here. If the bar turns out to sit too low on your phone,
that is the thing to revisit.

Measured on a built copy with made-up data, in Chrome with touch emulation at 360/390/414px:
paired fields side by side with equal widths and aligned boxes (125–169px wide), no horizontal
overflow, no control under 44px, no input under 16px that can be focused, the bar 69px tall and
pinned at the bottom (and in place at the end of the page), the validation message clear of both
bars after a failed Save, and 14 presses of Tab through the form with nothing hidden. At 640, 768,
1024 and 1280px the position and size of every element on the add and edit pages is identical to
before (221 and 316 elements compared; the edit page just has two extra label spans per child).
The fake server cannot store data, so an actual save was not exercised; that code is untouched.

To check on a real phone: open Add case and scroll the whole form (the bar should stay put and not
sit too low or too high); open the district dropdown and the date pickers; tap into the last field
with the keyboard up (the bar will be hidden behind the keyboard, which is normal); add two children
and check the paired boxes line up; press Save with nothing filled in and check the message is
visible. Then make a real save of a test case and delete it.

### 7d: what changed and what to check on a phone

Changed (`components/charts/ranked-bar-list.tsx`, `district-sector-heatmap.tsx`, `chart-card.tsx`,
`cases-per-year-chart.tsx`, new `show-all-toggle.tsx`, plus one prop in `dashboard.tsx` and
`map/district-map-card.tsx`); no counting or filtering code was touched:
- **Long lists show their top 8 on phones, with a "Show all N districts" button** (and "Show top 8"
  to fold it again). This is the district list, the sub-sector list and the district-by-sector heat
  map. The two district views fold and unfold separately. Page height at 390px drops from 5037 to
  4123px (360px: 5131 → 4157; 414px: 5006 → 4112). From 640px up nothing is cut and the button is
  not drawn.
- **The district you picked never disappears from the list.** If you pick a district ranked below
  8th (from the map or the expanded list) and then fold the list, that row stays visible so you can
  tap it again to clear the filter. The heat map follows the district filter as before.
- **Heat-map first column is 96px on phones instead of 144px**, so at 390 and 414px three sector
  columns fit on screen at once instead of two (at 360px it is still two, with more of the third
  showing). The sideways scroll is unchanged.
- **Chart captions run the full width under the title on phones**, with the Chart/Table tabs beside
  the title, instead of being squeezed into the column left of the tabs (4 lines → 2).
- **The geoBoundaries credit link is a 44px target on touch** (it was 40px).
- **Cases-per-year: the last point's number moves below the dot when the line is falling into it.**
  The line used to run through the "10". This applies at every width, not only on phones, so it is
  the one visible desktop change in this phase (the label is 34px lower; nothing else moves).

Measured on a built copy with made-up data, in Chrome with touch emulation at 360/390/414px: no
horizontal overflow, all five x-axis years present with no overlaps, the three toggle buttons 44px
tall, folding and unfolding both lists and the heat map, picking a rank-18 district from the
expanded list and folding with it picked (9 rows, picked row visible), and un-picking (back to 8).
At 640, 768, 1024 and 1280px every element's position and size on the dashboard is identical to
before (about 980 elements compared per width), apart from the moved label above and three wrapper `div`s that are
exactly the size of what they wrap; page heights are identical.

Not changed, on purpose: the map's smallest districts are still under 44px to tap (the ranked list
beside the map is the touch path, as noted in 7a). The Chart/Table tab buttons are 33px tall but
have an invisible hit area that makes them 49px (from 7a). Whether the map and chart tap-tooltips
feel right needs a real phone.

To check on a real phone: open the dashboard; tap "Show all 18 districts" under the map list, then
"Show top 8"; tap a district low in the expanded list, fold the list and check the picked district
is still shown and tapping it clears the filter; do the same under the heat map and the sub-sector
list; swipe the heat map sideways; tap a bar, a map district and the line chart's points and check
the tooltip is readable and not cut off at the screen edge.

### 7e: what changed and what to check

Changed (no data layer, auth, CSV or counting code touched):
- **One number formatter** (`lib/format.ts`: `formatCount`, `formatBdt`, and `EMPTY_MARK` for the
  "—" shown when a value is missing). It replaces the ten hard-coded `toLocaleString('en-US')`
  calls, the count lines and the numbers inside the chart captions (years are never grouped).
  You chose to keep **775,000**; if amounts should ever read 7,75,000, change `MONEY` in
  `lib/format.ts` to `'en-IN'` and nothing else. The CSV export still writes raw numbers.
- **One look for a boxed surface** (`panel` in `app/globals.css`: 14px corners, a 1px ring, no
  border): summary tiles, case cards, a child's card on the case page, the "Original spreadsheet
  text" box, the child boxes in the form, the cases table frame, and the empty/error boxes. They
  match `<Card>` exactly. Because a ring sits outside the box where a border sat inside it, each of
  these is 2px shorter than before. The chart and map tooltips use the same ring.
- **Type**: every page title is the same `PageHeader`/`PageTitle` (slightly tighter letter spacing),
  and numbers use tabular digits (summary tiles, the bars' values, the Children and Fine columns)
  so columns line up. The scale is written down in `components/page-header.tsx`.
- **Loading skeletons** instead of "Loading…" text, for the dashboard, the cases list, the case
  page, the form and the map. Sized from the real screens, so the filter bar, count line, tiles
  and first cards land where the real ones appear. A screen reader hears "Loading the dashboard…",
  and the grey blocks do not pulse when the device asks for reduced motion.
- **Empty, error and not-found states** share one component each: an icon, one sentence and the
  obvious next step. A failed load now offers **Try again** (it reloads the page). The cases page
  says "There are no cases yet" with an Add button when there are none at all, and "No cases match
  these filters" with Clear filters when a filter finds nothing.
- **Delete case** (the confirm button in the dialog) is solid red, so it cannot be mistaken for the
  soft "Delete" that opened it.
- **A styling bug, found on the way:** links drawn as outline buttons lost their border (a class
  conflict that real `<Button>`s avoid). "Edit" on the case page and "Cancel" in the form were
  affected, and so was the new "Back to cases" button. They now have the same hairline outline as
  "Export to CSV".

Not done, on purpose: theme colour for the browser bar, switching off the tap flash, labelling
every point on the line chart, stacked totals, a password show/hide button, and dark mode (nothing
switches it on, and I would skip it). Say if you want any of them.

Measured on a built copy with made-up data (Chrome, touch emulation at 360/390/414px, and a mouse
at 768/1024/1280px):
- The words on all six pages are identical before and after, at four widths (24 page-and-width
  pairs), so no number or label changed.
- Add case and Change password: no element moved at any width. Elsewhere things shift by a few
  pixels (up to 10) because of the ring. The cases table's columns re-flow by up to about 17px at
  1280px, since digits are now tabular; page heights change by −2px (a row of boxes) to −40px (20
  case cards on a phone).
- Every boxed surface on every page has the same corner and ring. No sideways overflow at
  360/390/414px on any of the six screens. No undersized target beyond the ones noted in 7a/7d.
- Loading, a failed load and "Try again" (recovers), an empty database, a search with no match
  (Clear filters restores all 83), and a missing case (Back to cases goes to /cases) were each
  exercised against a fake server that can be slowed, broken or emptied. The new buttons are 44px
  on touch.
- At exactly 768 to 779px wide, the child table on the case page needs about 680px and has 673px.
  That overflow was already there. Chrome used to hide its scrollbar until the window was resized
  (I reproduced this on a bare test page); now that the loading skeleton makes the page tall from
  the start, the scrollbar shows at once, 15px tall. iPad Safari does not draw such a bar.

To check: open the dashboard and the cases list on a throttled connection (Chrome dev tools, "Slow
4G") and watch the grey layout turn into the real one; turn on airplane mode, reload, and press
Try again after switching it off; look at an outline "Edit" and "Cancel"; delete a test case and
check the red button; and check the "Total fines" figure still reads as before.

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
