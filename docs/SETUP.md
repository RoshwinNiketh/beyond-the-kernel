# Supabase and Vercel setup

## Create the database

1. Sign in to Supabase and create a new project named **Beyond the Kernel** in your organization. Choose a region close to your class and keep the database password in your password manager.
2. Once ready, open **SQL Editor**. Paste and run the complete contents of `supabase/migrations/202610220001_initial.sql` once.
3. Run `supabase/migrations/202610230001_members_team_name.sql` once, then run `supabase/seed.sql` in another query. The seed adds all 12 topics with capacity one. Rerunning the seed preserves later organizer edits.
4. Run `supabase/migrations/202611110001_case_studies.sql` in the same project before deploying the case-study page. This adds only the independent registry and its functions; it does not change existing registrations or selection settings.
5. In **Table Editor**, verify `topics` has 12 rows and `event_settings` has one row. Its opening time starts empty; team selection remains locked. `case_study_registrations` starts empty and accepts individual registrations immediately.

Every application table has Row Level Security enabled. There are no public read or write policies. The application calls functions on the server with a Supabase secret key. Do not grant anonymous access to `teams`, `members`, `request_limits`, or the registration/authentication functions.

The case-study API deliberately exposes only register number, name and topic through the server. Do not grant anonymous direct table or RPC access to the registry. No extra environment variables are needed.

## Individual case-study registry

Open `/case-studies`. Students type their own specific case title, name and register number. Each register number and normalized topic title can appear once. Punctuation, case and repeated whitespace do not make a title distinct. Similar-wording warnings are advisory; conceptual overlap still needs student/teacher judgment.

Use **Table Editor → case_study_registrations** to correct or delete an entry. Edit `register_number`, `name` and `topic`; leave the generated `topic_key` alone. The database normalizes edits and rejects duplicate register numbers or titles. Students refresh the registry to see your corrections. The activity has no opening/closing switch or deadline and does not inherit `event_settings`.

`GET /api/case-studies` returns `{ registrations, source }`, where each registration contains only `register_number`, `name` and `topic`. An unavailable service returns HTTP 503 with `registrations: null`, `source: "unavailable"` and an error. `POST /api/case-studies` accepts the three fields and returns `{ registration }` with HTTP 201. Validation/conflict/rate-limit/service errors return 400/409/429/503. Writes use a separate hashed rate-limit bucket allowing 30 attempts per 10 minutes per public IP, independent of team activity limits.

The page fetches on entry, after successful registration, after a duplicate conflict, or when **Refresh registrations** is used. It does not poll or refresh when the tab gains focus. Network failures preserve form details and any last loaded registry; a successful write remains confirmed even if the subsequent list refresh fails.

## Configure and try the real backend locally

From the project's Connect/API settings, obtain its **Project URL** and **secret key** (`sb_secret_…`). Edit `.env.local`:

```dotenv
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=sb_secret_your_server_key
SESSION_SECRET=your_random_value_of_at_least_32_characters
LOCAL_DEMO=false
```

Generate your session secret using:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Restart `npm run dev`. The Local preview notice should disappear. Register a test team and verify its key, leader and member rows in Supabase. Keep the credentials out of Git and never prefix these variables with `NEXT_PUBLIC_`.

## Set the topic-selection opening time

In **Table Editor → event_settings**, edit its single row:

| Field               | Value                                  |
| ------------------- | -------------------------------------- |
| `id`                | Keep `true`                            |
| `opens_at`          | The actual selection opening timestamp |
| `selection_enabled` | `true`                                 |

Use an explicit timezone to avoid confusing UTC and IST. For example, **25 October 2026 at 10:00 AM IST** is:

```sql
-- Example only; replace with your actual event date and time.
update public.event_settings
set opens_at = '2026-10-25 10:00:00+05:30', selection_enabled = true
where id = true;
```

Do not remove the settings row. Leaving `opens_at` empty locks selection. Setting `selection_enabled=false` pauses it; team registration stays available. The website shows dates in IST and enforces the time in Postgres, so changing a browser clock cannot reserve a topic early.

## Edit topic capacity and inspect teams

In **Table Editor → topics**, edit `max_teams` to **1 or 2** for each topic. Set broader topics such as Disk Management, File Systems, or Security Threats to two if your class has more than 12 teams. The database rejects any value outside 1–2 or below existing occupancy.

In **teams**, use `team_name`, `team_key`, `leader_name`, `leader_register_number`, and `topic_id`. Reorder visible columns in the dashboard if desired. The key is deliberately readable here for organizer recovery. Each team can choose or change exactly one topic.

The **members** table stores every member, with `position=1` denoting the leader. Its `team_name` column fills automatically and follows team renames; edit the canonical name in **teams**. These private records are never returned by the public catalog API.

The **request_limits** table tracks hashed request buckets, window start times and attempt counts to limit registration (30/10 minutes), login (60/15 minutes) and topic selection (120/10 minutes). It stores no raw IP addresses. Counters reset when their window expires; entries older than one day are removed during subsequent attempts. Page views and countdowns do not update it.

## Deploy on Vercel

1. In Vercel, add a project and import the private GitHub repository **RoshwinNiketh/beyond-the-kernel**.
2. Use **Next.js**, the repository root, and the default build/output settings. Choose **Node.js 24.x** (or 22.x).
3. Add `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and a generated `SESSION_SECRET` as environment variables for Production. Set `LOCAL_DEMO=false` or leave it unset.
4. Add the same variables to Preview only if you want preview deployments to reach that database. Prefer a separate Supabase test project for previews so test registrations do not affect the class event.
5. Deploy. The project slug can be `beyond-the-kernel`; Vercel will confirm URL availability. GitHub pushes then trigger deployment automatically.

You do not need Supabase Auth redirect URLs, an email provider or a public API key. This app uses team keys and signed server sessions.

## Check before sharing the URL

- Register a team of one and a team of five. Confirm their leaders and keys in Supabase.
- Confirm duplicate register numbers and team names are rejected.
- With a future opening time, confirm the countdown appears and topic selection is blocked.
- With a past opening time, sign in using a key and choose a topic. Check All Topics changes from 0/1 to 1/1.
- Confirm a full topic is absent from another team's selection list but remains in All Topics.
- Change a capacity to two, verify 1/2, and register the second selection to reach 2/2.
- Switch topics and confirm the old slot is released. A failed switch should retain the previous topic.
- Set `selection_enabled=false` and confirm existing topics remain saved while new selections stop.
- Test the site on a phone. Confirm no team names, team-member details or keys appear in team activity pages or catalog responses.
- Register an individual case study and confirm only its register number, name and topic appear publicly. Try duplicate register numbers and equivalent titles, sort each column both ways, search all fields and manually refresh after another registration.
- Correct a case-study topic in Supabase, refresh the page, and confirm the change. Verify conflicting corrections are rejected.

After changing Vercel environment variables, redeploy. After changing Supabase settings or topic capacity, refresh the page to load the changes. The site does not poll the backend. The countdown advances locally, and the server still enforces the current opening time and capacity when a team submits a selection.
