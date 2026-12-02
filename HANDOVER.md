# Child Labour Case Repository: handover

A private website for recording and reviewing child labour cases. It holds the cases
from the original spreadsheet and everything added since. You can add and edit cases,
see them on a dashboard with charts and a map, and export them to Excel.

| | |
|---|---|
| **Website** | https://child-labour-system.vercel.app/login` |
| **Your login** | Your email address and the password you were given. Change it the first time (below). |
| **Ready User for you** | Email - sihon.sultana@gmail.com, Password - admin@1234 |
| **Looked after by** | Wasi Uddin - wasiuddinbhuyian71@gmail.com |

Only people with a login can see anything. The site does not appear in search engines.

## Signing in

Open the website address and enter your email and password. **Sign out** (top right) when you
are done, especially on a shared computer.

**Change your password the first time.** Click **Change password** (top right), type a new one
twice (at least 10 characters; a few words in a row works well) and save. If it says you need to
sign in again first, sign out, sign back in, and try once more.

If you forget your password, ask the person who looks after the site to reset it.

## Adding a case

1. Click **Add case**.
2. Fill in what you know. Only **district**, **court** and **year** are required. For anything you
   do not know, leave it blank or choose **Unknown**. Please do not guess.
3. Under **Children**, click **Add child** for each child named in the case file. A row left
   completely empty is not saved.
4. Click **Save case**. You land on the case's page.

New cases do not get an SL number (that was the spreadsheet's own numbering).

## Finding, changing and deleting a case

- **Cases** lists everything. Type in the search box (it looks at the establishment, complainant
  and accused) and use the filters. Click an establishment name to open the case.
- On a case's page, **Edit** opens the same form, filled in. **Delete** asks you to confirm and
  cannot be undone.
- The grey **Original spreadsheet text** box at the bottom of an imported case shows exactly what
  the spreadsheet said. Use it to check anything that looks wrong.

## Exporting to Excel

On **Cases**, set the search and filters to the cases you want, then click **Export to CSV**. The
file contains exactly the cases shown and opens in Excel.

## The dashboard

The cards and charts always describe the cases you have selected with the filters at the top
(year, district, sector, nature, status). Clicking a district on the map, or in the list beside
it, filters everything to that district; click it again to go back. Every chart has a **Table**
tab with the same numbers.

Two things to keep in mind when reading it:

- **"Unknown" is shown on purpose**, never hidden. It means the information was not recorded.
- **Child figures only cover cases that have child details.** Under the Children card it says
  how many cases that is.

## Backups

Every Sunday the whole database is copied, locked with a passphrase, and saved in a private
place on GitHub. The last 12 are kept (about three months). The passphrase is kept in a password
manager by **Wasi**. **Without it the backups cannot be opened, and nobody can recover
it**, so make sure at least two people have it.

A backup is only worth having if it can be restored. **Wasi** can check that at any
time by running **restore-test**.

## If something goes wrong

- **The site will not load, or shows an error.** Message **Wasi**. The usual cause is
  that the hosting company has retired an old version of something the site is built on, which is
  quick to fix.
- **You cannot sign in.** Check the email address, and try again carefully. If it still fails,
  ask for a password reset.
- **Something looks wrong in a case.** Open the case and read **Original spreadsheet text**, then
  fix it with **Edit**.

## Looking after it

This needs about ten minutes of attention a year, usually when a hosting provider retires an old
version of something. It is not zero, but it is close.

---

### For whoever looks after the site

- Accounts: Supabase, Authentication, Users. **Add user**, tick *Auto Confirm*, and give a
  temporary password. A person's profile is created automatically; to make someone an admin run
  `update profiles set is_admin = true where id = (select id from auth.users where email = '...');`
- Resetting a forgotten password: delete the user and add them again with the same email.
  (Their profile is re-created, so re-apply admin if they had it. No cases are lost.)
- The website's code is in a public repository. It contains no case data and no passwords.
  Before committing anything, run `npm run check:privacy`.
- Sign-ups are switched off in Supabase, so no one can create their own account. Keep it that way.
- The weekly backup, the keep-awake ping and the restore test live in a **separate private**
  repository. Its README lists the four secrets and how to restore.
