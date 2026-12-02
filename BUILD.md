# Child Labour Case Repository — Build Guide

Scratch to production, minimal build. One developer, evenings and weekends,
**about two weeks**.

What you get: a private login-only site holding the 83 cases from
`CL_Case_Repository_oct_revised.xlsx`, a form to add and edit cases, and a
dashboard of charts and a district map that update themselves as data
changes.

Files alongside this one:

| File | What it is |
|---|---|
| `0001_schema.sql` | Six tables + two views. Tested on Postgres 16. |
| `0002_data.sql` | **All 83 cases and 74 children, already parsed from the Excel.** Run it and you have the data. |

Those two files mean **you do not build an importer.** That was going to be
the longest part of the project; it is already done.

---

## 1. Scope

**In:**

- Email + password login. No public pages, no signup.
- Case list with search and filters.
- Add / edit / delete a case, with its children.
- Dashboard: summary cards, 6 charts, district map, all filterable.
- CSV export.
- The 83 existing cases, pre-loaded.

**Deliberately out** (from the longer PRD — all addable later without
rework):

| Cut | Why it is safe to cut |
|---|---|
| Per-user permission switches | Everyone who logs in is trusted. Roles can be added later behind the `profiles.is_admin` flag that already exists. |
| Bangla interface | Biggest cost in the PRD. The data is already English. Add `next-intl` later if needed. |
| Document uploads | Nothing to upload yet, and it is what would break the free tier. |
| Rehabilitation follow-up log | Only 12 of 83 cases have any rehabilitation text at all. One free-text field covers it today. |
| Recycle bin, audit log, quality flags, admin-editable lists | Several weeks of work for 2–3 trusted users. |
| Bulk import UI | `0002_data.sql` already loaded the data. Add CSV import when she actually has a second spreadsheet. |

Everything cut is additive. Nothing here has to be torn up to add them.

---

## 2. What is actually in the spreadsheet

Checked against the real file. Tell your friend these before she sees the
dashboard, because several will surprise her.

| | |
|---|---|
| Rows in `MAIN` | 90 |
| Placeholder rows | 7 (SL 8, 34, 49, 50, 53, 59, 69) — a district name and `0` in every other cell. **Excluded.** |
| Real cases | **83** |
| Children extracted | **74**, from 54 cells |
| Years | **2017–2026**, not 2023–2026 |
| Districts appearing | 18 of 64 |
| Courts | 14 after normalising 16 messy spellings |
| Sub-sectors | 17 after normalising 40 spellings |

**Five things worth telling her:**

1. **There are no girls in the data.** 72 male, 2 unknown, **0 female**. A
   gender chart will be a single bar. Either she knows this and it is real,
   or the gender column was filled in by assumption. Worth asking before you
   build a gender comparison.
2. **Only 7 of 83 cases are hazardous**, and 12 have no nature recorded. The
   general-vs-hazardous split is lopsided.
3. **29 cases have no child record at all** — including all 11 Chattogram
   cases. Child statistics therefore cover about two thirds of cases.
4. **Only 12 of 83 have any rehabilitation information.** The rehabilitation
   chart is mostly "no information", which is itself the finding.
5. **The bare court names resolve cleanly.** `1st Labour Court` and
   `2nd Labour Court` with no city are *all* Chattogram cases — so they are
   the 1st and 2nd Labour Courts of Chattogram, not Dhaka. Already mapped.
   Worth one confirmation from her.

Derived numbers that already work: **fine rate 68.3%** (28 of 41 disposed
cases carry a fine), **total fines BDT 314,000**, top districts Tangail 17 /
Feni 13 / Chattogram 11, top sub-sectors Bakery 17 / Motor Vehicle Repair 11
/ Hotel and Restaurant 9.

**Normalisations applied** — show her this list once for approval:
`CTG` → Chattogram · `Industry` → Manufacturing · `Commerce` → Trade and
Commerce · bakery spellings (4) → Bakery and Confectionery · restaurant
spellings (3) → Hotel and Restaurant · vehicle repair spellings (5) → Motor
Vehicle Repair · metal/welding spellings (4) → Metal Fabrication and Welding.
Every original cell is still stored in `stage_raw`, `raw_child` and
`raw_family`, so nothing is lost.

---

## 3. Stack

Next.js (App Router) + TypeScript · Tailwind + shadcn/ui · Supabase
(Postgres + Auth) · Recharts · `d3-geo` for the map · Vercel.

No ORM — the Supabase client is enough at this size. No state library —
React state is enough.

---

## 4. Setup

```bash
npx create-next-app@latest clr --typescript --tailwind --app --eslint
cd clr
npx shadcn@latest init
npx shadcn@latest add button input select table card dialog badge tabs label textarea
npm install --save-exact @supabase/supabase-js @supabase/ssr recharts d3-geo d3-scale
npm install --save-exact -D @types/d3-geo @types/d3-scale
```

Pin everything (`--save-exact`). Do not add Dependabot. A pinned app keeps
building for years.

**Supabase:** new project, region **Singapore**. Then:

1. SQL Editor → paste and run `0001_schema.sql`.
2. SQL Editor → paste and run `0002_data.sql`. You now have 83 cases.
3. Authentication → Providers → Email: **turn off "Enable sign-ups"**.
4. Authentication → Users → Add user, for each of the 2–3 people.
5. Make yourself admin:
   `update profiles set is_admin = true where id = (select id from auth.users where email = 'you@example.com');`

`.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

Never put the service-role key in this file.

---

## 5. Database

`0001_schema.sql` creates:

```
profiles      id, full_name, is_admin
districts     64 rows, with geo_key for the map
courts        14 rows, each linked to a district
sectors       6 rows
sub_sectors   17 rows
cases         83 rows — the main table
children      74 rows — name, age, gender, address + guardian fields inline
```

Guardian details sit **on the child row**, not in a separate table. The data
has one guardian per child; a join table would buy nothing.

Two views to read from: **`v_cases`** (everything joined and named — use this
for the list and the dashboard) and **`v_children`** (children with their
case's year, district, nature).

`children.age_group` is a **generated column** — `under_12`, `12_14`,
`15_17`, `18_plus`, `unknown`. Never type it; it is computed from `age`.

RLS is simple: anyone signed in can read and write; `anon` has no policy
anywhere, so nothing is reachable without a login.

Three raw columns keep the original spreadsheet text: `cases.stage_raw`,
`children.raw_child`, `children.raw_family`. Show them on the case detail
page in a collapsed "original text" block. They are how she checks anything
that looks wrong.

---

## 6. Auth

Three files. These are the fiddly ones, so here they are in full.

`lib/supabase/client.ts`

```ts
import { createBrowserClient } from '@supabase/ssr'
export const createClient = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
```

`lib/supabase/server.ts`

```ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (list) => {
          try { list.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)) } catch {}
        },
      },
    }
  )
}
```

`middleware.ts` — guards every route, and blocks search engines.

```ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          list.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options))
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const isLogin = request.nextUrl.pathname.startsWith('/login')

  if (!user && !isLogin) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  if (user && isLogin) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
```

Add `app/robots.ts` returning `{ rules: { userAgent: '*', disallow: '/' } }`.

The login page is a form calling
`supabase.auth.signInWithPassword({ email, password })`, then
`router.refresh()`. Sign-ups are off, so there is no register page.

---

## 7. File structure

```
app/
  login/page.tsx
  layout.tsx
  page.tsx                 # dashboard
  cases/page.tsx           # list
  cases/new/page.tsx
  cases/[id]/page.tsx      # detail + edit
components/
  nav.tsx
  filter-bar.tsx
  charts/*.tsx
  map/bangladesh-map.tsx
  case-form.tsx
lib/
  supabase/{client,server}.ts
  types.ts                 # generated from the DB
  aggregate.ts             # pure functions: rows + filters -> chart data
  csv.ts                   # export
public/data/bd-districts.geo.json
middleware.ts
```

Generate `lib/types.ts` once:

```bash
npx supabase gen types typescript --project-id <id> > lib/types.ts
```

Four nav items: **Dashboard · Cases · Add case · Sign out**.

---

## 8. Dashboard

Fetch `v_cases` and `v_children` **once** on load into React state. 83 rows
is nothing. Every chart is a pure function of `(rows, filters)` in
`lib/aggregate.ts`. Filters are client state — changing one must never hit
the network.

Filter bar across the top: **year range · district · sector · nature ·
status**. One state object, passed to everything.

**Summary cards:** total cases · ongoing · disposed · fine rate · total
children · total fines (BDT).

**Six charts**, chosen for what this data actually supports:

| # | Chart | Type | Source |
|---|---|---|---|
| 1 | Cases per year | line | `v_cases` |
| 2 | Cases by district (top 15) | horizontal bar | `v_cases` |
| 3 | Cases by sub-sector | horizontal bar | `v_cases` |
| 4 | Children by age group | bar, fixed order under_12 → unknown | `v_children` |
| 5 | Case status + fine outcome | stacked bar by year | `v_cases` |
| 6 | District × sector | heat map (plain table, coloured cells) | `v_cases` |

A gender chart is in the PRD but the data is 72 male / 2 unknown / 0 female.
Build it only after she confirms that is real.

**Every chart gets a one-line caption generated from the data**, e.g.
*"Tangail has the most cases (17 of 83). Bakery and confectionery is the
most common sub-sector."* That sentence is what makes the dashboard readable
by someone with no legal background — more than the chart itself.

**Always show "unknown" as its own bar.** 17 cases have unknown status and
12 unknown nature. Hiding them makes the percentages wrong.

### The map

Get a Bangladesh district GeoJSON, simplify it with `mapshaper` to ~200 KB,
commit it to `public/data/bd-districts.geo.json`. No tile provider — this is
an SVG drawn from the file.

Match features to districts on `districts.geo_key`, which is already seeded
with the older spellings most GeoJSONs carry (Barisal, Chittagong, Comilla,
Jessore, Bogra, Nawabganj, Netrakona, Maulvibazar). Verify first:

```bash
node -e "const g=require('./public/data/bd-districts.geo.json'); \
  console.log(g.features.length, g.features.map(f=>f.properties)[0])"
```

Mismatched keys render as blank districts with no error, so check this
before you trust the map.

```tsx
import { geoMercator, geoPath } from 'd3-geo'
import { scaleQuantize } from 'd3-scale'

const projection = geoMercator().fitSize([width, height], geo)
const path = geoPath(projection)
const color = scaleQuantize<string>()
  .domain([0, max])
  .range(['#eef2ff','#c7d2fe','#a5b4fc','#818cf8','#4f46e5','#3730a3'])
// geo.features.map(f => <path d={path(f)!} fill={color(countFor(f))} … />)
```

About 80 lines with tooltip and click-to-filter. Put a ranked district list
beside it — 46 of 64 districts have no cases, so the map alone is mostly
empty, and the list carries the information.

---

## 9. Cases

**List** — read `v_cases`. Columns: SL, year, district, court,
establishment, sub-sector, nature, status, children, fine. Text search
across establishment / complainant / accused. Same filter bar as the
dashboard. "Export to CSV" writes the filtered rows.

**Detail** — case fields, the children table with guardian details, and a
collapsed **"Original spreadsheet text"** block showing `stage_raw`,
`raw_child` and `raw_family`. That block is how she verifies anything that
looks off, and it is why the migration is trustworthy.

**Form** — one page, two sections.

*Case:* district · court · year · case number · complainant · accused ·
establishment · sector → sub-sector (dependent) · date of notice · nature ·
status · disposal date · fine amount · outcome note · rehabilitation note.

*Children:* a repeatable block — name · age · gender · address · guardian
name · relation · occupation · phone. Add and remove rows.

Make every field optional except district, court and year. The existing data
has gaps everywhere; a form that refuses to save will just push her back to
Excel. Show "Unknown" as an explicit option in each dropdown rather than
leaving it blank.

Sector and sub-sector are dependent dropdowns — filter `sub_sectors` on the
chosen `sector_id`.

---

## 10. Deploy

```bash
git init && git add -A && git commit -m "initial"
gh repo create clr --private --source=. --push
```

Vercel → Import the repo → add `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_ANON_KEY` → deploy. Every push to `main` redeploys.

Add `.nvmrc` with the current Node LTS and set the matching version in
Vercel's project settings.

---

## 11. Two things that keep it alive

**Supabase free projects pause after 7 days of inactivity.** With two or
three users that will happen. `.github/workflows/keepalive.yml`:

```yaml
name: keepalive
on:
  schedule: [{ cron: '0 3 */3 * *' }]
  workflow_dispatch:
jobs:
  ping:
    runs-on: ubuntu-latest
    steps:
      - run: |
          curl -sS -f \
            -H "apikey: ${{ secrets.SUPABASE_ANON_KEY }}" \
            -H "Authorization: Bearer ${{ secrets.SUPABASE_ANON_KEY }}" \
            "${{ secrets.SUPABASE_URL }}/rest/v1/districts?select=id&limit=1" -o /dev/null
```

**Free tier has no automatic backups.** `.github/workflows/backup.yml`:

```yaml
name: backup
on:
  schedule: [{ cron: '0 2 * * 0' }]
  workflow_dispatch:
jobs:
  dump:
    runs-on: ubuntu-latest
    permissions: { contents: write }
    steps:
      - uses: actions/checkout@v4
      - run: |
          curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc \
            | sudo gpg --dearmor -o /etc/apt/trusted.gpg.d/pgdg.gpg
          echo "deb http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" \
            | sudo tee /etc/apt/sources.list.d/pgdg.list
          sudo apt-get update -qq && sudo apt-get install -y postgresql-client-17
      - env:
          PGURL: ${{ secrets.SUPABASE_DB_URL }}
          PASSPHRASE: ${{ secrets.BACKUP_PASSPHRASE }}
        run: |
          mkdir -p backups
          pg_dump "$PGURL" --no-owner --no-privileges -Fc \
            | gpg --batch --yes --symmetric --cipher-algo AES256 \
                  --passphrase "$PASSPHRASE" \
                  -o "backups/db-$(date -u +%Y-%m-%d).dump.gpg"
          ls -1t backups/*.gpg | tail -n +13 | xargs -r rm --
      - run: |
          git config user.name backup-bot
          git config user.email backup-bot@users.noreply.github.com
          git add backups && git commit -m "backup $(date -u +%F)" || exit 0
          git push
```

Secrets: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_DB_URL` (the
**session pooler** URI), `BACKUP_PASSPHRASE` (32+ random characters, also in
a password manager).

**These two protect each other.** GitHub disables scheduled workflows on a
repo with no commit activity for 60 days — the weekly backup commit is what
keeps the keepalive schedule alive. Do not delete one and keep the other.

Test a restore once before you hand over:

```bash
gpg --decrypt backups/db-YYYY-MM-DD.dump.gpg > r.dump
pg_restore --no-owner --no-privileges -d "$TEST_DB_URL" r.dump
```

---

## 12. Order of work

| Day | Work | Done when |
|---|---|---|
| 1 | Next.js, shadcn, Supabase project, run both SQL files | 83 rows visible in the Supabase table editor |
| 2 | The three auth files, login page, nav shell | You cannot reach any page logged out |
| 3–4 | Cases list: table, search, filter bar, CSV export | You can find any of the 83 cases |
| 5–6 | Case detail + the add/edit form with the children block | You can add a case and edit an existing one |
| 7–8 | `lib/aggregate.ts`, summary cards, charts 1–5 | Changing a filter redraws everything, no network call |
| 9 | The map + district list + chart 6 | Clicking a district filters the app |
| 10 | Captions, empty states, tidy, mobile check | Readable on a phone |
| 11 | Deploy to Vercel, the two workflows, restore test | Backup file appears in the repo |
| 12 | Walk her through it, create her account | She can log in and add a case unaided |

Build the cases pages before the dashboard. Working with real records tells
you what the charts should say; doing it the other way round means guessing.

---

## 13. Hand over

Write a short `HANDOVER.md` covering: the URL and how to log in; how to add
a case; how to export to CSV; where the backups are and what the passphrase
is for; and "if the site shows a build error, it's probably a Node version
bump — message me."

Create her Supabase account in her own name, and add her as owner on the
Vercel and GitHub projects, so nothing depends on you staying reachable.

Tell her plainly: this needs about ten minutes of attention a year, usually
a hosting provider retiring an old version of something. Not zero — but
close.

---

## 14. Confirm with her

1. **Zero female children in 83 cases** — is that real, or was the gender
   column assumed?
2. **The bare "1st / 2nd Labour Court" rows are all Chattogram.** Mapped
   that way; confirm.
3. **29 cases have no child details**, including all 11 Chattogram ones —
   is that missing data she wants to fill, or genuinely unavailable?
4. **The sub-sector normalisation** (40 spellings → 17) — one look to
   approve.
5. **Years run 2017–2026**, wider than the 2023–2026 she described.
