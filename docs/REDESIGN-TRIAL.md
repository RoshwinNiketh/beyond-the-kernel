# Frontend redesign trial

Branch: `trial/impeccable-redesign`. Base: `0090208`.
Worktree: `G:/Career Projects/Kernel Ops/frontend-impeccable-trial`.

The five main screens, shared navigation/footer, forms, tables, allocator,
and error/404 presentation use a new shared visual system. Routes, factual
requirements, APIs, validation, and database behavior are preserved.
The accepted trial is being released through a pull request into `main`.
The original checkout is updated only after production verification.

## Preview

The current local preview is http://127.0.0.1:3020, using a separate demo database.
All browser-test registrations are synthetic. To restart in this worktree:

```powershell
$env:LOCAL_DEMO = 'true'
# Set SESSION_SECRET to a development-only value of at least 32 random bytes.
$env:SESSION_SECRET = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
npm run dev -- --webpack --port 3020
```

Never copy production credentials into this trial just to preview it.
The local database directory is ignored by Git. Stop the server before changing
its schedule with `node scripts/local-settings.mjs open` or `close`.

## Verification

- `npm run lint` and `npm run typecheck`: pass.
- `npm test`: 12 passing checks.
- `npm run test:db`: 17 passing checks.
- `npm run build -- --webpack`: production build passes.
- Browser: 16 redesign flow checks pass, including menu/Escape focus recovery,
  filters, memory allocation, member add/remove limits, team registration,
  selection, switching, sign-out/sign-in restoration, and reduced motion.
- Existing `tests/case-studies.browser.mjs`: 26 checks pass, including real demo
  persistence, conflicts, advisory title warnings, recovery, sorting, and search.
- Five screens plus 404: 24 route/viewport checks without page overflow at
  1440, 768, 390, and 320px.
- Six routes pass measured rendered-text contrast, placeholder contrast,
  control-label, and landmark checks. This is not full WCAG certification or
  a complete screen-reader audit.
- Independent technical finish review: **ship**, no material fixes required.

Screenshots, reports, and ad hoc browser verification scripts are local ignored
artifacts under `test-results/redesign/`. Case-study browser captures are under
`test-results/case-studies-browser/`. They are not committed test infrastructure.

## Known toolchain limitations

Release preparation update: a network-backed `npm ci` now passes without package
or lockfile changes. The earlier installation failure below occurred during offline
setup. The build script now explicitly selects `next build --webpack`, so
`npm run build` uses the verified compiler. The Turbopack failure remains a local
toolchain observation, not a failure of the selected production build.

- The existing lockfile fails `npm ci` with a missing `@emnapi/runtime` entry,
  including an offline legacy-peer-deps attempt. The trial uses a copy of the
  original checkout's installed dependencies. Package versions and lockfile
  have not been changed; a clean installation has not been verified.
- Standard `npm run build` crashes in Turbopack while launching a PostCSS
  child process, even outside the sandbox. Its root cause has not been proven.
  The Webpack build and preview are verified fallbacks, not evidence of a
  successful default Turbopack build.
- The impeccable engine is not installed and its default cache was not writable.
  Project context, technical guidance, and verification were applied manually;
  no concept-seed, engine detector, or engine build-phase result is claimed.
- The required independent technical reviewer ran separately. Documentation
  was finished directly in the main chat after the documenter handoff was stopped.

## Review and adoption

Review the release pull request before merging. Verify the deployed version and
read-only backend responses before retiring the temporary worktree. No database
migration or production-data copy is required for this frontend release.
