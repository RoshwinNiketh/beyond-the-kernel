# Verification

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
