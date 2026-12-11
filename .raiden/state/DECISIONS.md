# Decisions

## D-020

- Date: 2026-12-10
- Status: Implemented. Merged into `main` on 2026-12-11 by a fast-forward push of `claude/audit-fixes`, approved by the owner after a live before and after review; no pull request
- Context: The owner asked for a top-to-bottom audit of every animation on
  2026-12-09. An automated Chrome sweep covered all 1,005 modules and 1,575
  version renders; reviewers read 220 modules. No security problem and no load
  failure was found. About 45 modules had a visible defect, nearly all in the
  older versioned lineage. On 2026-12-10 the owner said to fix the found bugs first.
- Decision: fix the confirmed high and medium defects with the smallest CSS or
  markup change that restores the evident intent: 37 sources changed. The most
  common cause was a version's stylesheet naming keyframes that exist only in
  an earlier version's string (Sonar v3, Cell Cluster v2/v3, Cursor Prompt v2,
  Music Box v2, Swan v2, Cash Register v2). Others: two animations writing the
  same property on one element, a class name that differs between markup and
  CSS (Mantis v3), missing rules, an unclosed element, a missing SVG marker,
  geometry and loop errors, and resting poses that left the reduced-motion
  frame blank or misplaced.
- Mechanism: a second ledger, `SNAPSHOTS/gallery-audit-2026-12/revisions.json`,
  with each previous source kept in `previous/`. `scripts/source-revisions.js`
  reads both ledgers. `scripts/test-gallery-baseline.js` now accepts a revised
  historical source only when it matches the audit ledger. What changed in each
  file and how it was checked is in `fix-report.json` beside the ledger.
- Wave 2 (2026-12-10, owner's instruction after the finished reviewer pass):
  the same mechanism and ledger carry 48 more sources, fixing three repeated
  geometry mistakes found in the second pass. (A) An absolutely positioned
  element with `offset-path` and no `top`/`left` was shifted by its resting
  position in a centred stage; it now has explicit `top`/`left`. (B) A CSS
  `transform` animation replaced an SVG part's `transform` attribute; the
  placement moved to a wrapper group or into the keyframes. (C) SVG parts
  scaled or rotated about the drawing origin; they now have `transform-box:
  fill-box` and a pivot. Six measured leads were judged not defects and left
  unchanged. Sources with bound visual evidence were not touched.
- Wave 3 (2026-12-11, owner's instruction): the same mechanism and ledger carry
  19 more sources and a second change to Chip Log v1 (104 sources in the
  ledger). Each fixes a still frame that lost its subject with motion off,
  because a part's stroke, fill, opacity, size or position was set only inside
  keyframes. The part's base rule (for Nicol Prism, its markup attributes) now
  holds a resting value taken from the keyframes. Every affected keyframe block
  already set the property at its first and last step, so the running animation
  is unchanged; Doppler Effect and Wave Interference also gained `backwards`
  fill so rings stay hidden until their delay ends. Dice had the same empty
  still frame in all three versions and all three were fixed. Stroboscope was
  filed in this group for a different reason: its full-tile flash ran at about
  4.5 per second. Its flash and lamp animations now take 0.44s instead of
  0.22s (about 2.3 per second), and the flash overlay rests transparent. DNA
  Transcription and Zipper Merge have the same kind of still-frame finding but
  carry bound visual evidence and were not touched.
- Not done: Slinky v2/v3 (needs a layout redesign) and ASCII v1 (its ragged
  look is declared as preserved) are left for the owner. Eclipse, Golf and
  Grasshopper were judged not defects. Low-severity findings, the reviewer pass
  on the other 785 modules, and the wrapper unification are not part of this
  change. Manifest dates and provenance are unchanged, as in D-018.
- Owner review: these fixes change what visitors see. Before and after frames
  for every changed version are in the workspace audit folder. This decision
  does not stand in for the owner's visual approval.
- Merge (2026-12-11): the owner reviewed all 104 changed animations playing
  side by side with their published versions, said they look solid, and
  approved pushing the branch straight to `main` from the workspace machine.
  That push deploys, uses the publication deploy key's ruleset bypass (see
  LOOP-011), and skips the pull-request checks in `verify-site.yml`; the same
  checks were run locally on the merged tree first.

## D-019

- Date: 2026-11-24
- Status: Implemented and deployed; owner asked for the audit and its fixes
- Context: security maintenance audit at `6fd4c72` (report in the gitignored
  `audit-reports/`; previous audit 2026-11-10). Result: 0 Critical, 0 High,
  0 Medium, 5 Low. No secrets in the tree or 336 commits; 0 dependency
  vulnerabilities; all actions pinned and current.
- Decisions:
  - Enforce workflow rules in code: `scripts/workflow-policy.js` (SHA-pinned
    actions, no `pull_request_target`/`workflow_run`, declared read-only
    permissions, per-file write allowlist, no secrets or `github.event.*`
    interpolation), tested by `scripts/test-workflow-policy.js`. The deploy
    workflow gained a top-level read-only `permissions` block.
  - Add CodeQL (JavaScript, SHA-pinned; push, PR, weekly) and `.github/SECURITY.md`.
  - Repository settings: Actions limited to GitHub-owned actions, SHA pinning
    required, private vulnerability reporting on, the empty wiki off. A new
    third-party action therefore needs a deliberate settings change.
  - Bump `puppeteer-core` to 25.18.1 (tooling only).
  - CodeQL's first run raised two alerts. `js/xss-through-dom` (rated high) in
    `afterglows-header.js`: `data-ag-back` is set only by the repo's own HTML, so
    it was not exploitable, and a first same-origin URL check did not satisfy
    CodeQL, so the script now matches the attribute against three known hub
    paths and gives the link the matching literal, never the attribute text
    (`scripts/test-header-back.js`, doc line in `docs/NAV_README.md`). `js/server-side-unvalidated-url-redirection`
    (medium) in `serve-site.js`: the loopback preview server already refused
    `//` paths, so no redirect to another host was possible; the redirect is
    now built from the encoded path and tested.
- Accepted: pages cannot send response headers on GitHub Pages, so CSP is a meta
  tag with `style-src 'unsafe-inline'` (concept modules inject shadow-DOM styles)
  and no `frame-ancestors`. The site has no accounts or state-changing actions.
  Revisit if it moves to a host that can set headers.

## D-018

- Date: 2026-11-24
- Status: Implemented on branch `claude/nocturnal-dial`; approved by the owner 2026-11-24 after viewing it (no star rating); deployed in `eaaf46f`
- Context: LOOP-009 restarted on the owner's instruction, nocturnal dial first.
  The only recorded feedback on its v2 is "Revise, 2/5" with no comment
  (`SNAPSHOTS/gallery-visual-standard/wave-02-rebuild/operator-review.json`).
- Decision: replace the v2 motion inside the file's declared v2 blocks (v1 is
  untouched). Previously the long arm swept back and forth while the polar star
  pulsed. Now the sky turns once around the fixed polar star every 24 s, the arm
  stays aimed at the pointer star, and a marker steps hour by hour (15° a notch,
  24 notches) around the dial. Reduced motion shows a still pose.
- Mechanism: earlier snapshots pin every concept source by whole-file hash, so a
  revision needs an explicit record. `SNAPSHOTS/gallery-visual-standard/loop-009/revisions.json`
  holds the previous and current hashes; the previous source is kept beside it.
  `scripts/source-revisions.js` lets the pin checks accept the revised file only
  when it matches the ledger. Editing the file again fails the tests until a new
  entry is recorded. Octant and heliograph can use the same ledger.
- Not done: the manifest and provenance are unchanged, so the revision is not yet
  credited to its author (the provenance tests pin the existing contributions);
  that is an owner call. The old 2/5 rating is kept as history; the approval is
  recorded separately in the ledger.

## D-017

- Date: 2026-11-10
- Status: Implemented; operator authorized both triage outcomes
- Context: Workspace audit `7acd6ca` findings F-01 and F-06 (speculative
  triage).
- F-01 decision — act: replace the `http-server` devDependency with the
  dependency-free `scripts/serve-site.js`, modelled on the existing
  `serve-gallery-qa.js`. `http-server` served only `npm start`, yet its
  48-package dev tree (several pinned majors behind) was the sole path by which
  an advisory could fail the deploy audit gate, as it did 2026-10-21 to
  2026-11-10. The upstream repository is active but has not published since
  2022-05-31. The project now has zero npm dependencies. Loopback binding,
  dotfile/traversal refusal, no listings, no CORS and no caching are covered
  by `scripts/test-serve-site.js`; `validate-security.js` pins the command and
  bind address.
- F-06 decision — accept existing modules, prevent recurrence: most large
  modules are repetitive and compress 25–150× (Schelling 711 KB → 26 KB on the
  wire); only LVDT (330 KB gzipped, precomputed `path()` keyframes) and phased
  array (161 KB) are materially heavy, both load lazily and neither is in the
  default view. Their sources are byte-preserved, and a lighter version in the
  same file would not reduce transfer, so a rewrite is not justified.
  `scripts/test-module-budget.js` enforces a 150 KB gzip budget on every
  concept module, exempting only those two by SHA-256.
- Revisit: if a visual-standard wave revisits LVDT or phased array, generate
  their waveform frames at runtime and drop the exemption.

## D-016

- Date: 2026-11-10
- Status: Complete — released at `2d9db68`, Pages run `42884423764`, production verified
- Decision: Publish D-015 with a lockfile-only dependency remediation. Pushes
  to `main` have failed `npm audit --audit-level=high` since 2026-10-21 (run
  `39556752011`) because of dev-only `follow-redirects@1.16.0`
  (http-server → http-proxy). PR #2 bumped to 1.16.1, which remains inside
  GHSA-mrwp-f3q8-3g9p (<=1.16.1), so it is superseded rather than merged.
- Changes: `follow-redirects` 1.16.3 and `qs` 6.17.1 in `package-lock.json`
  only (clears the high advisories and the moderate qs advisory); the Filters
  button count badge now honors `[hidden]` so no empty dot appears when no
  filters are active.
- Verification before push: `npm audit` reports zero vulnerabilities; `npm
  test`, security, build and site checks pass; local browser preview showed no
  console errors.
- Scope: commit and push to `main`, close PR #2 as superseded, delete the merged
  PR #1 branch and verify production.

## D-015

- Date: 2026-09-09
- Status: Implemented and verified locally; not committed or published
- Decision: Replace the public gallery's always-visible filter inventory with
  progressive disclosure. The default view is the latest 36 additions; Search,
  Recent/Browse, Filters and the result count are the only persistent controls.
  Topic, ordering and provenance remain available in an off-canvas filter sheet.
- Behavior: Search and new topic selections move from Recent into the full
  catalog ordered newest-first. Browse opens the curated taxonomy. Active state
  is summarized in removable pills and serialized into validated query
  parameters; legacy section/category links remain valid. Full result sets
  render in 60-card increments.
- Rationale: Taxonomy and provenance remain valuable, but exposing 13 discipline
  chips and all production metadata before the gallery made the archive harder
  to scan. View, order, query and filters now have separate semantics.
- Verification: Added adversarial query tests and exercised default Recent,
  exact and hostile search, curated Browse, progressive loading, topic and date
  ordering, provenance tuples, empty state, reset, URL restoration/sanitization,
  keyboard dismissal/focus containment, narrow layout, version cycling and Copy.
  Full test, build, site and security checks pass with no browser errors.
- Scope: Local implementation only. No commit, push or deployment is inferred.

## D-014

- Date: 2026-09-09
- Status: Complete — published and verified live
- Decision: The operator requested pushing everything live if ready. Commit and
  push the completed gallery and its evidence to main, using the existing
  allowlisted GitHub Pages workflow after release checks pass.
- Scope: Publish 1,000 active / 1,005 preserved records, including the revised
  Wind Rose, two consolidations and final two additions. Preserve five retirements
  and the deferred revision backlog. No additional animation batch is implied.
- Readiness: npm test, gallery:acceptance, build, site:check, security:check and
  dependency audit passed; zero known dependency vulnerabilities.
- Outcome: Release `6c0fe58a88b97f967b124365917d0e7592cd048e` pushed to main;
  GitHub Pages run `34330183996` completed successfully. Live inventory is
  1,000 active, with five retired entries absent; 53 public files match the
  tested artifact, including the full static gallery manifest/import graph.
- Evidence: `SNAPSHOTS/gallery-live-release/report.md`, `live-verification.json`
  and `browser-verification.json`. LOOP-006 is closed.

## D-013

- Date: 2026-09-09
- Status: Complete — final target met and engagement closed
- Decision: At operator request, randomly select two eligible concepts, plan
  and implement them, add them to the gallery, document and close out the pass.
- Outcome: Trammel of Archimedes and Linear Chirp, selected without replacement
  using a recorded random draw, bring the total to 1,000 active / 1,005 preserved.
  Five retirements, prior metadata and all 1,003 pre-pass sources remain exact.
- Scope: Supersedes the two-place shortfall/defer in D-012. No additional batch,
  automatic continuation, commit, push, release or deployment is implied.
- Evidence: `SNAPSHOTS/gallery-final-thousand/selection.json`, `plan.md`,
  `baseline.json`, `delivery.json`, `review.json`, `completion.json` and
  `closeout-report.md`. LOOP-005 is closed.

## D-012

- Date: 2026-09-09
- Status: Implemented; fresh replacements ready for visual review
- Decision: Retire `concept-will-o-wisp`, retain `concept-wisp`. Retire both
  `concept-rotary-dial` and `concept-rotary-phone`; build one fresh rotary dial.
  Retire both `concept-planchette` and `concept-ouija`; build one fresh combined
  board/pointer study. Preserve all old records, sources, versions and evidence.
- Wind Rose: keep v3, remove the confusing second-size review panel, and use
  consistent preview and gallery sizing. No separate Wind Rose record is added.
- Accounting: 1,001 - 5 + 2 = 998 active; 1,003 preserved; 13 sections / 66
  categories. The former 1,000 target has two open places; no filler additions.
- Scope: supersedes D-011 pending choice. No unrelated revisions or publication.
- Evidence: `SNAPSHOTS/gallery-consolidation/decision.json`, `baseline.json`,
  `review.json` and `report.md`. LOOP-004 is closed.

## D-011

- Date: 2026-09-09
- Status: Historical restoration; choice resolved by D-012
- Decision: At explicit operator request, restore all retired catalog studies
  and broadly assess overlapping animations for one proposed retirement.
  Wind Rose is the sole retired record and now defaults to the fresh
  meteorological v3. Its prior versions, evidence and embed URL are preserved.
- Accounting: 1,001 active / 1,001 preserved, 13 sections and 66 categories.
  No candidate is retired until the operator selects one; target is 1,000 active.
- Scope: Supersedes D-007 retirement and D-010 stop only for this requested
  restoration and shortlist. No broader revision batch or publication.
- Evidence: `SNAPSHOTS/gallery-restoration/report.md`, `transition.json`,
  `overlap-assessment.json` and integration screenshots. LOOP-004 tracks choice.

## D-010

- Date: 2026-09-09
- Status: Complete — engagement closed
- Decision: At operator request, finish the exit report and strategy handoff,
  close the current engagement and defer all remaining campaign/integration work.
  No automatic continuation or new batch follows this exit. This supersedes
  earlier standing continuation guidance for the closed engagement.
- Accounting: The delivered set is 1,000 active studies plus the completed Wind
  Rose replacement, 1,001 including that replacement without counting its older
  versions again. Canonical catalog and retirement state remain unchanged.
- Disposition: LOOP-003 is complete; LOOP-002 is closed administratively with
  unresolved visual revisions and integration recorded as deferred backlog.
  Closeout does not fabricate Wind Rose approval, a rating or reactivation.
- Evidence: `SNAPSHOTS/gallery-exit-handoff.md` and `gallery-exit-completion.json`.

## D-009

- Date: 2026-09-09
- Status: Candidate ready for operator assessment
- Decision: At explicit operator request, restart Wind Rose from a fresh
  meteorological definition, discarding both earlier models as design inputs.
  Build a new observation-to-distribution animation with synthetic data,
  FROM directions, frequency-length branches, speed bands and separate calm.
- Delivery: A complete standalone review candidate is staged outside the
  canonical gallery. Prior sources and feedback remain historical evidence;
  no acceptance, reactivation or deployment is inferred. D-007's retirement
  remains in effect pending assessment, and D-008's delivered counts stay intact.
- Evidence: `SNAPSHOTS/gallery-visual-standard/wind-rose-restart/design.md` and
  `review.json` in that directory.

## D-008

- Date: 2026-09-08
- Status: Active
- Decision: Resume additions at explicit operator request to reach 1,000 active
  gallery studies, preserving retirement and visual-campaign decisions. This
  supersedes D-006's stop for further additions, while its earlier delivery
  remains historical evidence. D-007 stays in force. The new target implies
  1,001 preserved records with one retired study. No publication is authorized.
- Outcome: Completed locally on 2026-09-09; all 56 additions reviewed and all
  revised baseline sources preserved. No further additions are needed.
- Evidence: `SNAPSHOTS/gallery-expansion-resumed/operator-report.md`, assessment,
  delivery, preservation baseline and source-bound render ledger.

## D-007

- Status: Historical retirement; superseded by D-011
- Decision: Temporarily retire Portolan Wind Rose (`concept-wind-rose`) from
  the active gallery at operator request, with possible later reconsideration.
  Preserve canonical source, v1/v2 metadata, provenance and review history.
- Implementation: `ACTIVE_CONCEPTS` drives gallery display and filtering;
  `CONCEPTS` retains retired records and source compatibility. At this retirement
  checkpoint there were 945 preserved / 944 active studies. D-008 subsequently
  expanded the gallery while retaining this retirement decision.
- Evidence: `SNAPSHOTS/gallery-visual-standard/wave-02-rebuild/wind-rose-retirement.json`.
  Revisit only on operator request; no deployment is implied.


## D-006

- Date: 2026-09-07
- Status: Historical delivery; stop on additions superseded by D-008
- Decision: Stop gallery additions at the implemented scope, finish review and
  documentation, and retain the remaining selected research as explicitly
  deferred. `SNAPSHOTS/gallery-expansion/delivery.json` records the operator
  instruction and delivered/deferred outcome. No automatic continuation toward
  the original 1,000-concept target is authorized. The completed 945-concept
  implementation is locally checkpointed at
  `5f50f196d314e472398c64c44ef636f83698c290`; no push, release, or deployment
  is authorized or implied.
- Rationale: The operator changed the objective from further expansion to
  closing out completed work. The original selection remains available for audit,
  and the local checkpoint provides a clean base for the Afterglows Visual
  Standard Campaign.

## D-005

- Date: 2026-09-07
- Status: Active
- Decision: Canonical expansion shards declare section and category directly;
  historical shards and migration overrides retain their original purpose.
  Definitions and motion theses live in manifest metadata, feed search, and
  appear through accessible About disclosures. Contributor filters derive from
  provenance. Full-catalog cards use inert templates, bounded viewport imports,
  and mounting of only nearby active versions.
- Rationale: Additions need honest disciplinary placement without a growing
  migration table, while the full catalog must stay usable as it grows. Inert
  templates prevent cached definitions from upgrading every off-screen card;
  disconnecting hosts invokes JavaScript lifecycle cleanup as well as stopping
  CSS animation work. D-004's canonical-gallery and one-primary-placement
  principles remain in force.

## D-001

- Date: 2026-05-08 (pre-RAIDEN)
- Status: Active
- Decision: Stargate is removed from Afterglows and maintained in its own standalone repo.
- Rationale: Stargate outgrew its place as an Afterglows exhibit; it has its own multi-generational architecture and warrants a dedicated workspace.

## D-002

- Date: 2026-05-08 (pre-RAIDEN)
- Status: Active
- Decision: `_archive/` holds retired material that is not deleted outright; it is not promoted to live collections without operator review.
- Rationale: retired experiments may have future reference value; archiving rather than deleting preserves that option.

## D-003

- Date: 2026-09-06
- Status: Accepted — deployed (completion recorded in OPEN_LOOPS.md)
- Decision: GitHub Pages must publish only the allowlisted artifact produced by `.github/workflows/deploy-pages.yml`; the repository root must not remain the deployment artifact.
- Rationale: the repository contains operational state, audits, tooling, package metadata, and retired material that do not belong on the public site origin.

## D-004

- Date: 2026-09-07
- Status: Active
- Decision: All reusable animation concepts belong to one canonical gallery at `/concepts/`. Every component has one primary placement in the definitive taxonomy, and its canonical source file lives in the matching category folder. The standalone Physics gallery and legacy flat source routes are retired.
- Rationale: Physics concepts are animation concepts rather than a peer product. One catalog removes duplicate renderers and navigation while the explicit taxonomy makes mathematical, scientific, technical, cultural, and imaginative subject areas independently browsable.
