# Beyond the Kernel

A class activity portal for Operating Systems Units 4 and 5. Twelve topics, teams of one to five, eight-character team keys, and timed topic selection with configurable capacities.

**Stack:** Next.js App Router, TypeScript, Tailwind CSS, Supabase Postgres and Vercel. Team activity pages show counts, never team members or keys. The independent individual case-study registry intentionally publishes register number, name and topic.

## Individual OS security case studies

Visit `/case-studies` to register a free-text Unit V case study and browse the public three-column registry. Registration is open immediately, independent of the team-selection schedule. One entry is allowed per register number and per normalized topic title; existing team members can register individually. The page warns about similar wording, but students and the teacher must check conceptual overlap.

Registrations load on entry and through **Refresh registrations**, and refresh after a successful submission or duplicate conflict. There is no polling or focus refresh. Search covers all three columns; every column supports ascending/descending natural sorting, with register number ascending initially.

Before deploying this feature, apply `supabase/migrations/202611110001_case_studies.sql` in the existing Supabase project. Local demo applies it automatically. Correct or remove entries in **Table Editor → case_study_registrations**; normalized title and register-number uniqueness also apply to organizer edits. Names, register numbers and topics are public; internal IDs and timestamps are not exposed. No student login, edit code, report upload or spreadsheet is required.

For request-level checks, start a local demo server on port 3010 and run `node tests/case-studies.http.mjs`. Add `--rate-limit` to verify throttling as the last local test; it consumes the local case-study attempt window. Set `CASE_STUDY_TEST_URL` to use a different loopback port. Both the HTTP and browser scripts refuse to write unless the backend reports local demo mode. Browser checks use the taste skill’s CDP client: set `CASE_STUDY_CDP_CLIENT` to its `scripts/lib/cdp.mjs` path and run `node tests/case-studies.browser.mjs`. After testing, stop the local server and run `node scripts/clean-case-study-smoke.mjs` to remove only these synthetic entries. Run `node tests/case-studies.production.mjs` after a production build to verify unconfigured failure states.

## Run locally

Use Node.js 22 or newer.

```powershell
npm ci
Copy-Item .env.example .env.local
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Paste the generated value into `SESSION_SECRET` in `.env.local`. For a fully working local preview, set `LOCAL_DEMO=true` and leave the Supabase values blank. Then run:

```powershell
npm run dev
```

Open http://127.0.0.1:3000. Local preview uses an embedded PostgreSQL database in `.local-db/`, runs the same migration and seed as production, and labels all screens that use preview data. It is disabled in production even if `LOCAL_DEMO=true`. Preview registrations persist locally, are ignored by Git, and never migrate to Supabase automatically.

The opening time initially is unset, so topic selection is locked. To try selection locally, stop the dev server first:

```powershell
node scripts/local-settings.mjs open
npm run dev
```

Use `close` to return to an unset opening date, or supply a timestamp with its timezone, such as `2026-10-25T10:00:00+05:30`. The example is not an actual event date. Do not open the same embedded database in two processes simultaneously.

## Connect Supabase and Vercel

Follow [docs/SETUP.md](docs/SETUP.md). You manage project creation, credentials and deployment yourself. The app never requires a public Supabase key: database operations run only on the server with a secret key.

## Check the project

```powershell
npm run lint
npm run typecheck
npm test
npm run test:db
npm run build
```

Database integration tests execute the real migrations and functions using an isolated embedded Postgres instance. They test registration atomicity, duplicate members, selection timing, competing claims, switching, capacity guards, public-role access and persistent rate limits. They are not a substitute for checking deployment credentials and policies in the hosted Supabase project.

For additional request-level checks, open selection in local preview and run `node tests/http.smoke.mjs` while the server runs. This refuses to run against a hosted backend and creates two synthetic teams. Afterward, stop the server and run `node scripts/clean-smoke-data.mjs` to remove only those known smoke-test registrations and the browser-test team. Use `npm run format:check` to check source formatting.

## Organizer workflow

- `topics`: edit `max_teams` to **1 or 2**. The database rejects reductions below current occupancy.
- `event_settings`: edit `opens_at`; `selection_enabled=false` pauses selection without affecting registration or saved topics.
- `teams`: team name, readable team key, leader name, leader register number, selected topic ID and registration timestamp.
- `members`: full member details, ordered by `position`; position 1 is the leader.
- Export teams or members to CSV using Supabase Table Editor. Keys and register numbers are private; do not publish those exports.
- Lost key: verify the leader and retrieve their team's `team_key`. No email recovery is needed.
- Member corrections: edit the member row and, for position 1, update the matching leader fields in `teams` as well.
- Individual case-study corrections: edit `case_study_registrations`. These are separate from team records and intentionally public.

## Behavior and constraints

All topic capacities start at one. Keys use secure randomness and avoid I, O, 0 and 1. Team names and register numbers are unique without case differences; register numbers accept letters, digits, hyphens and slashes. A key grants team access: the site cannot distinguish the leader from another teammate who knows that key.

Selections and capacity edits serialize using a short database transaction lock. A switch updates one assignment atomically; failure preserves the old topic. Topics and the opening time load when their page opens or refreshes. There is no polling, focus refresh, reconnect refresh or link prefetch. Refresh counts manually, or submit a selection to refresh the page after its result. The countdown ticks locally without requests. Server-side timing and capacity are checked on each selection attempt. A full topic remains in All Topics but is excluded from the selection form; the current topic appears separately. The team-registration form does not fetch topics or settings, and its fields remain editable during a backend outage; only an in-progress submission disables them.

Sessions use signed, HTTP-only, same-site cookies lasting seven days. Vercel IP-based request limits are stored in Postgres, not process memory; only HMAC-derived buckets are saved. Limits allow a class sharing campus Wi-Fi: 30 registrations per 10 minutes, 60 key attempts per 15 minutes, and 120 selections per 10 minutes per public IP. Local development shares the `local` bucket. Rate-limit records older than one day are pruned automatically. Write requests require a matching Origin and Host. Missing production configuration disables registration and shows unknown occupancy rather than fabricated counts.

The opening timestamp is enforced by the database clock; the countdown starts from the server time returned with the page. Refresh the page to load schedule changes made by the organizer. Dates are displayed in India Standard Time. Registration continues when selection opens or is paused. Topic availability, settings and registration records are stored in Supabase; no production filesystem writes are used.

## Design and assets

The revised direction uses monumental General Sans typography, midnight navy, electric blue, deep violet, and a working memory-allocation experiment. Art direction and visual QA are documented in [docs/DESIGN.md](docs/DESIGN.md). Four archival memory photographs carry credits in the footer and `assets/credits.json`. General Sans is served locally; see `fonts/GENERAL-SANS-LICENSE.md`.

This is a standalone repository. It does not import, modify or depend on the sibling `kernel-ops` project.
