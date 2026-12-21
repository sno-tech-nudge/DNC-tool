# Digital Naukri Challenge

A jury scoring tool with an admin view, built from the Challenge-tool with the same functionality, styled with The/Nudge design system. Jurors read about each organisation, score it against six criteria, and give a yes or no verdict with a comment. Admins see every score side by side in the admin view, feed in the M&E score, and record the final verdict.

Stack: Next.js 14 (App Router), TypeScript, Prisma, **Postgres**, Node 24. Hosted on Vercel.

## What each role sees

**Jury** (`/jury`)

- **Organisations list**: every organisation in **slot order** (earliest slot first; organisations without a slot come last, alphabetically), with its slot, your own status and your score out of 40. A juror only ever sees their own scores.
- **Organisation page**:
  - *organisation details*: a contents bar that sticks under the header, then organisation brief and "the solution" (with the website), geographical coverage, women foodpreneurs covered, markets (with a revenue table), partnerships, scalability plan and SWOT.
  - A button, **click to view the org fact sheet (by M&E partner)**, opens that organisation's PDF in a new tab.
  - *internal remarks*: questions the team could ask about the organisation's current model ("to probe").
  - A **scoring guide** card (opens the rubric, the scale and the questions behind each criterion; jurors have no scoring guide button in the top bar, admins do) and the **start review** form: six criteria, each scored out of 10 in half points, with a live total out of 40.
  - A private **your notes** box under internal remarks. Only that juror can read their notes; they save automatically.
  - **Drafts**: anything typed on the review form (scores, remarks, verdict, comment) is saved automatically a moment after typing stops, and is restored when the juror comes back, on any device. It is not a submission: it is replaced when they submit and deleted when they submit or clear. Drafts follow the slot rules, so nothing is saved while scoring is closed.
  - **Submitted reviews are read-only.** A juror can **download my scores (pdf)** at any time (and from the thank-you box right after submitting): a PDF with every question and its weightage, their score and remarks for each, the total, their verdict and their comment. To change a review they press **rescore**, edit, and submit again (at any time once scoring has opened, including after the slot has ended). **The admin is told every time** (see below). Submitting a rescore with nothing changed is not counted. **Cancel rescore** goes back to the submitted scores.
  - A full-width **final verdict** section at the end: yes or no, plus a required comment. Submitting shows a summary to confirm (the buttons read "yes" then "no"), then a "THANK YOU" dialog. The juror chooses when to go back (nothing redirects automatically).
- The previous and next buttons follow the same slot order. They stay locked until the juror has submitted their scores for the organisation, except while the organisation's slot has not opened yet (scoring is blocked then, so there is nothing to submit).
- Scrolling the mouse wheel over a score box never changes the score.

**Admin** (`/admin`)

- **Admin view**: every organisation with the M&E score (out of 60), the jury score (out of 40), the final score (out of 100) and the admin verdict.
- **Score card** per organisation: the same details and fact sheet button as jurors, internal remarks plus each juror's comment ("jury comments"), then on the right: the **M&E score and reasoning** form, **scores by juror** (a table of every juror's scores per criterion, with a small **i** beside a score opening that juror's remark, and each juror's yes or no), and a **final score** row reading M&E / 60 | scores by juror / 40 | final score / 100. Below both columns sits the admin's own **final verdict** with rationale, which feeds the admin view.
- **Rescores**: when a juror rescores, the admin sees a **rescored** notice at the top of that organisation's score card (who, when, and the total before and after), a tag on that juror's column and on the organisation in the admin view, a **rescored recently** list on the admin home (last 7 days), and a "review rescored" entry in the activity log.
- **Jury view** (admin header, `/admin/jury-view`): the jurors' organisation list and organisation pages exactly as a juror with nothing scored yet sees them, for checking layout, wording and design changes. It is a preview: the review form, verdict and notes are read-only and never save, and the jury actions refuse admins on the server as well. Jurors' pages and this preview share one component (`src/app/jury/[id]/JuryOrgView.tsx`), so a change to one shows in both.
- **Settings** (`/admin/settings`):
  - *team*: add a member (name, login id which is their email, password with a generate button), edit name or id, reset a password (leave the field empty to keep it), or remove them. **Removing a member also deletes every review they submitted**; the confirmation says how many, and the affected organisations' jury scores and final scores change. Removal cannot be undone, and you cannot remove yourself or the last admin.
  - *activity log*: who submitted, updated or cleared a review, changed a verdict, edited the M&E score, or changed a team member, in India time. Passwords are never written to the log.

The look follows The/Nudge design system (the Proof System) at its "mid" temperature: a warm paper field (#f6f2ec), white cards, brown text with logo brown (#693d30) as the darkest colour (nothing is black), Montserrat Light with Medium for labels and buttons, Lato Light Italic for help text, tabular numerals, hairline rules with a 1.5px brown rule above sections, 4px radii on controls and 6px on cards. Scores and statuses stay monochrome brown, with clay (#b4623f) as the one accent for low scores, errors and "no". All tokens are at the top of `src/styles/globals.css`; the fonts are self-hosted in `src/app/fonts/` (loaded in `src/app/layout.tsx`) and the header wordmark is `src/components/thenudge-wordmark.png`, all from the design system. There is no dark mode. The sign-in page follows the poster layout of the aahaar bazaar challenge with the look of the [Digital Naukri Challenge page](https://www.thenudge.org/digital-naukri-challenge/): the finalists photo under a brown overlay, the The/Nudge Prize logo, "Digital Naukri Challenge" and "Homemakers as Nation Builders", and the sign-in card. Its images are `src/app/login/login-bg.webp` and `src/app/login/prize-logo.webp`, taken from that page.

On screens 860px wide or narrower the details and the scoring column stack. On larger screens the page scrolls as one, with the scoring column pinned beside the details.

## How scoring works

- Each juror scores **six criteria out of 10**. Weights (src/lib/rubric.ts): focus on the target group 7.5, unlocking new markets 7.5, economic viability 25, innovation 15, replicability 25, founding team and organisational depth 20 (they sum to 100).
- A criterion's points are `score / 10 x weight`. The total is stored out of 100 and **shown out of 40** (`x 0.4`), so the weights read as 3, 3, 10, 6, 10 and 8 points.
- **Final score = M&E score out of 60, entered as is, + the average of the jurors' totals out of 40.** It shows `-` until both parts exist.

## Interview slots

Each organisation can have an interview slot. While no slot is set, scoring is open as before. Once a slot is set:

| when | what a juror can do |
|---|---|
| before the slot starts | read everything about the organisation, but **scoring is blocked** (the form is locked and the server refuses submissions) |
| from the start | score and submit |
| after the slot ends | scoring **stays open**; a submitted review is changed only by pressing rescore, and the admin is told |

Times are shown in India time (IST). The page notices the slot opening or ending without a reload. To set slots, add them to `data/orgs.json` as ISO times with the India offset, then import:

```json
{ "key": "win-win-bites", "slotStart": "2026-10-27T10:00:00+05:30", "slotEnd": "2026-10-27T10:45:00+05:30" }
```

`npm run db:import-orgs` writes them. Use `null` to clear a slot. The older free-text `slot` field is shown only when there are no `slotStart` and `slotEnd` times. The rules live in `src/lib/slots.ts` and are enforced in `src/lib/actions.ts`.

## Sections that are switched off for now

At the team's request these are hidden but their content stays in the data, so they can be switched back on:

- **Unit economics**: removed from `ORG_SECTIONS` in `src/lib/orgSections.ts`.
- **Barriers it addresses** and the **organisational cost model**: the `SHOW_BARRIERS` and `SHOW_COST_MODEL` flags at the top of `src/components/OrgDetails.tsx`.

## Organisation data

Organisation content lives in the database (`Org.details`, a JSON of `{ sectionKey: Block[] }`; the block shapes are in `src/lib/orgSections.ts`). It is loaded from a local file, so the real data is never committed:

- **`data/orgs.json`** (git-ignored): one entry per organisation with `key`, `name`, `website`, `internalQueries`, and `details`. M&E scores can also be given here (`ecociateScore` already out of 60, plus `ecociateRemarks`), but once they are entered keep them out of the file: an import writes whatever the file has, so it would overwrite a score edited in the app. The four finalists (B2R Technologies, Futwork, Karya and Myna Mahila Foundation, from the finalists reveal) are listed by name and sector in `data/finalists.json`, which is committed. Every Vercel build adds any finalist whose key is not in the database yet and never changes one that is, so their details can be loaded later from `data/orgs.json` using the same keys. The shape of `details` is in `src/lib/orgSections.ts` and `prisma/orgImport.ts`.
- Load it with:

  ```bash
  npm run db:import-orgs                              # imports data/orgs.json
  npm run db:import-orgs -- some/file.json            # imports another file
  npm run db:import-orgs -- --delete key-1,key-2      # removes organisations (their scores go too), then imports
  ```

  Rows are matched by `key`. Only the fields present in the file are written, so an import never wipes a verdict, a jury score or an M&E score entered in the app.
- The organisation content comes from the team's data sheet. It was converted into `data/orgs.json` once per sheet update, and the old converter script has been removed because the sheet layout keeps changing.

### Org fact sheets (PDF)

Each organisation can have a PDF fact sheet from the M&E partner.

1. Put the PDFs in `data/factsheets/`, named after the organisation key (for example `win-win-bites.pdf`). The folder is git-ignored because the files hold real organisation data.
2. Run `npm run db:import-factsheets`. Each PDF is stored in the database (table `OrgFactsheet`, so it is never loaded with the organisation).
3. The PDF is served only to signed-in people, at `/api/factsheet/<org id>`. Signed-out requests go to the sign-in page. The button shows only for organisations that have a PDF.

## Deploy on Vercel

Nothing has to be run by hand: the build applies the migrations and, on the very first deploy, creates the two starting accounts.

1. **Import the GitHub repo** `sno-tech-nudge/DNC-tool` into Vercel (Add New > Project). The framework (Next.js), the build command (`npm run vercel-build`), the region (`sin1`, Singapore) and Node 24 all come from the repo.
2. **Add a Postgres database** to the project: Storage > Create > Neon (or any Postgres). Neon's integration adds `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct) to the project. With another provider, add those two yourself; with only one connection string, put it in both.
3. **Set the other environment variables** (Project Settings > Environment Variables, for Production and Preview):

   | name | value |
   |---|---|
   | `AUTH_SECRET` | a long random string, for example `openssl rand -hex 32`. **Required**: sign-in fails in production without it. |
   | `SEED_PASSWORD_ADMIN` | password for the starting admin, `gaurang.wadhawan@thenudge.org` |
   | `SEED_PASSWORD_JUROR1` | password for the starting juror, `gaurangwadhawan3@gmail.com` |

4. **Deploy** (or redeploy, so the new variables are picked up). Every build runs `prisma generate`, `prisma migrate deploy`, `prisma/bootstrap.ts` and `next build`.
   - The bootstrap step creates the two starting accounts **only while the database has no accounts at all**. After that it does nothing: it never resets a password and never re-creates someone removed in settings. If the two password variables are missing it skips and the build carries on.
5. Open the Vercel URL and sign in as the admin. Add the rest of the team, and change passwords, from **settings > team**.

Organisations: there are none until `data/orgs.json` is imported (see "Organisation data"). That import runs from a machine with the production `DATABASE_URL` and `DATABASE_URL_UNPOOLED` in `.env`.

> **Do not run `npm run db:seed` on a live database.** It resets the password of both starting accounts and re-creates them if they were removed. Manage people from settings instead, and use `db:import-orgs` and `db:import-factsheets` for content.

If login says "incorrect email or password": check the email is the exact id shown in settings (ids were sometimes edited after an account was created) and that the password is the one set for that person. An admin can set a new one from settings > team.

## Run locally

You need a Postgres database (a free Neon database works, or a local Postgres).

```bash
cp .env.example .env     # fill DATABASE_URL, DATABASE_URL_UNPOOLED, AUTH_SECRET
npm install
npm run setup            # applies migrations and seeds a fresh database
npm run dev              # http://localhost:3000
```

The browser tab icon (`src/app/icon.svg`) is a plain black square with a white "D".

Seed accounts (fresh databases only): admin `gaurang.wadhawan@thenudge.org`; juror 1 `gaurangwadhawan3@gmail.com`. There are no demo jurors, organisations or scores: everything else starts empty. Passwords come from `.env` at seed time (`SEED_PASSWORD_ADMIN`, `SEED_PASSWORD_JUROR1`, or `SEED_PASSWORD` for both) and are stored only as scrypt hashes. `.env` is git-ignored.

## Scripts

| command | what it does |
|---|---|
| `npm run dev` | local development server |
| `npm run lint` | type-check plus the style gate (`scripts/check-style.mjs`) |
| `npm run build` | production build |
| `npm run setup` | apply migrations and seed (fresh database) |
| `npm run db:bootstrap` | create the two starting accounts if the database has no accounts (runs in every Vercel build) |
| `npm run db:migrate` | create a new migration during development |
| `npm run db:seed` | seed accounts and organisations (see the warning above) |
| `npm run db:import-orgs` | load or remove organisations from `data/orgs.json` |
| `npm run db:import-factsheets` | load PDFs from `data/factsheets/` |

## Not in this version

Reviewers, benches, rounds, outreach mail, AI scoring, deck upload, analytics, comments and notifications, a self-service password change (an admin resets passwords from settings), and admin editing of organisation details (use the JSON import). See `ARCHITECTURE.md` for how the code is organised.
