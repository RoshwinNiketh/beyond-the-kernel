# Verification

Latest visual revision (11 November 2026): removed the case-study FAQ/assignment disclosures and their introductory link at the user's request. Applied the light palette globally and rebuilt successfully. Inspected all five main routes at desktop width, plus case studies at 768px and 390px: no contrast findings or page overflow. The existing team forms retain an inspector warning about 14px supporting text; the theme change introduces no new contrast findings. The refreshed case-study page is visible in the in-app browser. Light-theme screenshots are in `test-results/light-theme/` and `test-results/light-page-0/` through `light-page-3/`.

## Individual case-study extension — 11 November 2026

Verified the new `/case-studies` registration → Next.js API → Postgres → public registry flow against the approved implementation plan.

| Check                                                       | Result                                                                                                                                                                                                                    |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                                                  | 12 tests passed, including normalization, advisory similarity, search and all six sorting combinations                                                                                                                    |
| `npm run test:db`                                           | 17 tests passed, including the new migration, competing claims, duplicate register numbers/titles, organizer corrections, role restrictions and existing team regressions                                                 |
| `npm run lint`, `npm run typecheck`, `npm run format:check` | Passed                                                                                                                                                                                                                    |
| `npm run build`                                             | Passed with the standard Turbopack production build after clearing stale generated `.next` artifacts; webpack production build also passed                                                                                |
| `node tests/case-studies.http.mjs --rate-limit`             | Passed against local demo: validation, Origin/body-size guards, persistence, public response fields, both conflict types, competing reservations, similar-title acceptance, no-store responses and HTTP 429               |
| `node tests/case-studies.browser.mjs`                       | 26 checks passed: actual browser registration/persistence, exact/similar warnings, advisory continuation, preserved conflict/outage drafts, stale-list recovery, keyboard sorting, search, disclosures and reduced motion |
| `node tests/case-studies.production.mjs`                    | Passed against the final production build with empty backend credentials: HTTP 503/null registry, writes rejected, local demo disabled, fields editable, no false empty-registry message                                  |
| Final browser inspection                                    | No horizontal page overflow, contrast findings, headings over two lines or browser exceptions at 1440, 768 and 390px                                                                                                      |
| Hosted Supabase migration                                   | Applied successfully through the existing Beyond the Kernel dashboard; read-only server-role RPC returned HTTP 200 and an empty registry                                                                                  |

The new browser checks confirmed no mount-time, focus or reconnect API request and exactly one GET for a manual refresh. Successful saves and conflicts refresh the list. Request errors preserve all three entered values. Simulated HTTP 503 failures tested UI recovery; normal registration and duplicate paths used real local Postgres, not mocks. Competing PGlite calls share one connection; concurrent HTTP requests also produced one winner. Unique constraints enforce the hosted database boundary, but hosted multi-connection write races were not exercised with real class records.

Final screenshots and inspector metrics are in the ignored `test-results/case-studies-final/`; populated-registry interaction screenshots are in `test-results/case-studies-browser/`. Local browser verification used the supported webpack dev option after a Turbopack hot-reload loop. No bundler defaults were changed. All 12 synthetic case-study records were removed from the local database; no hosted test registrations were created.

Visual review retained the existing monumental type direction and flat navy/blue fields. The narrow-screen brief was shortened to “Real case. Clear reasoning.” and mobile navigation wraps so every link stays reachable. Final critique: design 8, usability 8, creativity 7, content 9; weighted score 7.9. Remaining tradeoffs are the inherited footer/display type sizes and horizontal scrolling within the real mobile table. The inspector explicitly excludes marketing-only imagery/entrance-motion rules and false eyebrow detections around real controls; remaining warnings are font-size variety, no footage and the intentional table scroller. No stock assets or sample class registrations were introduced.

The database is ready. Website deployment is pending Vercel team reauthorization: the connector returned HTTP 403 for the existing team and supplied a user consent link. No website deployment or Git push has been made for this extension.

## Earlier portal verification

Checked locally on 22 October 2026.

| Check                          | Result                                                             |
| ------------------------------ | ------------------------------------------------------------------ |
| Production build               | Pass, all four pages and four API routes compiled                  |
| TypeScript                     | Pass                                                               |
| ESLint                         | Pass, no warnings                                                  |
| Prettier                       | Pass                                                               |
| Unit tests                     | 7 pass, including editable registration during a backend outage    |
| Database integration tests     | 9 pass, executing the actual production SQL in embedded PostgreSQL |
| Local HTTP checks              | 23 pass                                                            |
| Unconfigured production checks | 5 pass                                                             |
| Taste source lint              | No failures; countdown zero-padding is intentional                 |
| Taste browser inspector        | No failures at 1440, 768 and 390px; one footage warning retained   |
| Production dependency audit    | No vulnerabilities                                                 |

The registration fix was browser-tested on an isolated server with backend credentials overridden to empty. All three inputs accepted typing while the service was unavailable. The topic-registration page generated no further requests during an idle interval exceeding 20 seconds after its initial session check. Manual refresh still fetches the current page. Background polling, focus/reconnect refreshes and route prefetching are removed. The countdown uses a local timer; current database timing/capacity checks still run when a selection is submitted. The user's `.env.local` was neither opened nor edited.

The database checks exercise competing calls, capacity edits, opening-time enforcement, atomic switching, duplicate registration rollback and private-role access. Embedded PostgreSQL serializes requests through one connection; hosted multi-connection behavior still needs the pre-launch smoke test in SETUP.md. SQL transaction locks protect the production allocation path.

Browser checks covered registering a two-member team, adding a teammate, saving/copying the issued key, a locked selection portal, successful selection, topic switching, released counts, public topic search, sign-out, invalid key errors and successful key login. The memory experiment was checked on a phone: contiguous allocation rejects five pages in fragmented space, and paging allocates frames 0, 1, 2, 4 and 5. Temporary viewport settings were restored.

The 23 HTTP checks exercise real Next.js endpoints and cookies, duplicate registration, invalid input, Origin protection, login, unauthorized selection, simultaneous competing claims and slot release on switching. The five production checks verify LOCAL_DEMO is ignored, all twelve topics remain browsable with unknown counts, writes return 503 without credentials, and security headers are present.

Synthetic Preview Team and HTTP Smoke A/B registrations were removed. Other local registrations and event settings were preserved. Local selection is currently open so the preview can be tried; the production seed leaves it locked until you configure the date.

## Visual critique

ROUND 1

Seen in one second: a heavy serif course programme.
Idea (one sentence): the topic allocation becomes an event programme.
Live thing: topic category filters and counts.
Layout words by section: hero=card / intro=split / topics=list / journey=split / faq=split.
Scores: design 6 · usability 7 · creativity 6 · content 8 → overall 6.5.
Caps applied: the early headline wrapped past two lines; the user rejected the overall direction.
Top three problems (most visible first), each with the screenshot it shows in and the fix:

1. Early desktop/mobile folds: bookish typography and muted fields miss the requested technical identity. Replace them with General Sans, monumental type and the user's dark blue/violet colors.
2. Early desktop fold: three-line hero. Recompose the name as two explicit lines at every width.
3. Early full-page sheet: repeated topic panels dominate. Replace the panels with a semantic table and add a real OS experiment.

ROUND 2

Seen in one second: the event name at architectural scale.
Idea (one sentence): the subjects behind Beyond the Kernel become a computing exhibition.
Live thing: a working memory allocator.
Layout words by section: hero=monument / experiment=split / topics=plate-and-table / journey=collage-and-list / faq=indented-list / footer=wordmark.
Scores: design 7.5 · usability 7.5 · creativity 7.5 · content 8 → overall 7.6.
Caps applied: intermediate inspector findings cap this round until corrected.
Top three problems (most visible first), each with the screenshot it shows in and the fix:

1. Mobile fold: the CTA is positioned above the name. Reorder it below the name for a clearer phone composition.
2. Desktop/tablet sheets: the syllabus text is too small. Increase running topic coverage to 16px.
3. Mobile registration view: explanatory material pushes the form below the first screen. Put the form before the aside on phones.

ROUND 3

Seen in one second: Beyond the Kernel, in enormous pale type on midnight navy.
Idea (one sentence): a computing exhibition anchored by the event name and a real allocation decision.
Live thing: contiguous allocation versus paging in sixteen frames.
Layout words by section: hero=monument / experiment=split / topics=plate-and-table / journey=collage-and-list / faq=indented-list / footer=wordmark.
Scores: design 8 · usability 8 · creativity 7.5 · content 8 → overall 7.9.
Caps applied: none. Inspector reports no failures. Purple is explicitly allowed because the user requested it.
Top three problems (most visible first), each with the screenshot it shows in and the fix:

1. Final desktop/tablet sheets: archival photography communicates computing history more than futurism. It supplies honest context; the interface, type and palette carry the contemporary identity. Custom event photography can replace it later.
2. Final full-page sheets: the topic guide is intentionally dense. Filtering, search and the dedicated All Topics page keep the material navigable; the syllabus is not shortened for appearance.
3. No relevant short computing-memory footage was found. The archive search returned unrelated material and processor unboxings. Retain a moving photograph, shutter entrance and 26 measured animated elements rather than add an unrelated clip.

Saved folds: `docs/previews/desktop.jpg`, `tablet.jpg` and `mobile.jpg`. The complete measurement report is `docs/previews/inspection.json`.

## Remaining setup

Supabase project creation, migration execution, credentials, the actual opening date and Vercel deployment remain with the user, as requested. No cloud deployment or migration execution was attempted.

The dependency audit reports five development-only findings in the Next.js ESLint plugin's glob-matching chain. The registry offers no compatible patched dependency release; no forced framework downgrade was applied. Runtime dependencies audit clean. Recheck development dependency updates before future maintenance.
