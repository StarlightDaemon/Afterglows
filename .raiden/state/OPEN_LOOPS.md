# Open Loops

<!-- Statuses: open · deferred · held: <who> · no-action · accepted · closed. Each active item: ID, status, gate owner, next step or restart condition, evidence. IDs never change or get reused. -->

## Active

- **LOOP-012 · open · gate: owner** · Animation gallery audit of 2026-12-09 and
  its fix wave (D-020). Done on branch `claude/audit-fixes`: 37 sources fixed in wave 1,
  recorded in `SNAPSHOTS/gallery-audit-2026-12/` and checked by rendering each
  changed version before and after. **Merged 2026-12-11:** the owner reviewed
  all 104 changed animations live, before and after, and approved a
  fast-forward push of the branch to `main` (no pull request; D-020). **Next:**
  on hold at the owner's request: the remaining second-pass items listed
  below. Still open from wave 1: Slinky
  v2/v3 redesign and ASCII v1 (owner decisions); the decision on a single
  wrapper standard; adding the audit's mechanical checks to the test scripts.
  **Reviewer pass finished 2026-12-10** (all 1,005 modules read): the 785
  modules of the second pass have 11 high and 88 medium findings in 96
  animations. **Wave 2 (2026-12-10, same branch)** fixed the three mechanical
  groups in 48 more sources: displaced `offset-path` elements, SVG `transform`
  attributes replaced by a CSS animation, and SVG parts turning about the
  drawing origin. That covers 10 of the 11 high findings. **Wave 3 (2026-12-11,
  same branch, owner's instruction)** fixed the motion-off still frames in 20
  more sources: parts whose stroke, fill, size or position existed only in
  keyframes now have a resting value, so the still frame shows the subject.
  Stroboscope, filed in the same group, had its full-tile flash slowed from
  about 4.5 to about 2.3 flashes per second. The branch now changes 104
  sources. Still open from the second pass: Peaucellier Linkage (high: the
  drawn linkage never moves), 31 one-off errors, and about 420 low-severity
  findings. Not changed because their sources carry bound visual evidence:
  Binary Geothermal Power, Ekman Spiral, and the v2 visual-standard versions
  of Butter Churn, Forge Bellows and Treadwheel Crane (measured leads only);
  DNA Transcription and Zipper Merge (still frames, medium). The full report is kept outside the repository in the workspace
  `docs/audit-reports/animation-audit-2026-12-09/`.

- **LOOP-011 · accepted · gate: owner** · Temporary operating decision on 2026-12-19.
  The owner removed the ruleset. GitHub reports no rules on main or codex/review.
  Keep using review branches, check CI and obtain approval before publishing.
  Revisit default-branch protection if access changes or the owner requests it.
  The proposed policy would require a PR and the GitHub Actions `verify` check,
  block deletion and force pushes, and leave review branches unrestricted.

- **LOOP-009 · open · gate: owner** · Visual-standard campaign remainder. Restarted
  2026-11-24 with the nocturnal dial. Its v2 is rewritten (D-018).
  **Owner approved the new motion 2026-11-24** (no star rating given; the old v2
  was Revise, 2/5). It was merged and pushed the same day; Pages run
  `45461039931` succeeded and the live site serves it. The nocturnal dial is
  done. **Next:** the owner names the next subject. Octant and heliograph
  (existing revision requests) and six other campaign subjects stay deferred.
  Carried over from LOOP-002 (D-010). This is not a claim that any revision was
  approved. Evidence: `SNAPSHOTS/gallery-visual-standard/loop-009/` (ledger,
  previous source, three live frames); strategy in `SNAPSHOTS/gallery-exit-handoff.md`;
  exact feedback in `SNAPSHOTS/gallery-visual-standard/wave-02-rebuild/operator-review.json`.

---

## Closed

- **2026-12-19 — v2.0.1 · closed.** [Published as Latest](https://github.com/StarlightDaemon/Afterglows/releases/tag/v2.0.1). The tag and deployed commit match. See the December 19 release entry in `WORK_LOG.md`. The remaining animation work stays under LOOP-012.

- **2026-12-19 — LOOP-013 · closed.** [PR #9](https://github.com/StarlightDaemon/Afterglows/pull/9) shipped the gallery controls, Pages validation and local preview fixes at `a5e13ef`. All four checks passed. See the December 19 work log for live verification.

- **2026-12-03 — LOOP-010 · closed.** The browser-tooling update, workflow pin refresh, preview hardening and gallery repairs reached Pages at `57b1b8a`. All four PR checks passed. The live homepage and gallery script matched the reviewed files byte-for-byte. [PR #7](https://github.com/StarlightDaemon/Afterglows/pull/7) · [Pages deployment](https://github.com/StarlightDaemon/Afterglows/actions/runs/47277991501).

- **2026-11-10 — LOOP-008, D-015 publication:** pushed
  `2d9db686b6eb4680ae000a742fc38de0c31e1491` to main; Pages run `42884423764`
  succeeded. Live `/concepts/` serves the release byte-for-byte, defaults to 36
  recent studies, search deep links work, the empty Filters badge is hidden,
  repository-only paths return 404 and there are no browser errors. PR #2
  closed as superseded (D-016).

- **2026-09-09 — LOOP-007, gallery navigation refinement:** replaced the
  always-visible filter inventory with Recent/Browse and an off-canvas filter
  sheet, normalized query state, added progressive rendering and completed
  adversarial automated/browser verification under D-015. Local only; no
  commit, push or deployment occurred.

- **2026-09-09 — LOOP-006, production publication:** committed and pushed all
  completed work to main at `6c0fe58a88b97f967b124365917d0e7592cd048e`. Pages run
  `34330183996` succeeded. Verified 1,000 active / 1,005 preserved, five exclusions,
  new-study and Wind Rose rendering, 53 matching public files and repository-only
  404s. See `SNAPSHOTS/gallery-live-release/report.md` (D-014).

- **2026-09-09 — LOOP-005, final two and closeout:** randomly selected and
  delivered Trammel of Archimedes and Linear Chirp; reached 1,000 active /
  1,005 preserved. Preserved all prior sources and five retirements. Recorded
  model/render verification, updated documentation and completed the exit
  report at `SNAPSHOTS/gallery-final-thousand/closeout-report.md` (D-013).

- **2026-09-09 — LOOP-004:** operator chose the marsh-light retirement and
  requested two fresh consolidations. Five old studies are retired, two new
  studies built, Wind Rose retained, and all prior source/metadata preserved.
  D-012 and `SNAPSHOTS/gallery-consolidation/report.md` record the outcome.

- **2026-09-09 — LOOP-002, campaign engagement closed at operator request:**
  completed the exit report and handoff; moved unresolved revision and integration
  items into the deferred backlog above. Preserved the 16 approvals, historical
  retirement, exact feedback and completed fresh Wind Rose candidate. No visual
  approval or reactivation is inferred. The current engagement is complete;
  this administrative closure does not mark pending revisions as fixed.


- **2026-09-09 — LOOP-003, resumed gallery expansion:** delivered 56 reviewed
  additions, reaching 1,000 active / 1,001 preserved studies in 13 sections and
  66 categories. All 945 baseline records and sources, Wave 02 decisions and
  the Wind Rose retirement are preserved. All 55 formerly deferred selections
  plus distinct Frost Heave are implemented. See
  `SNAPSHOTS/gallery-expansion-resumed/operator-report.md`. No commit, push,
  release or deployment occurred. LOOP-002 remained open at that checkpoint and is now deferred under D-010.

- **2026-09-07 — LOOP-001, gallery expansion:** the operator ended additions
  at the completed scope and requested review/close-out. Implemented subjects
  are reviewed; unimplemented research is explicitly deferred in
  `SNAPSHOTS/gallery-expansion/delivery.json`. See `closeout-report.md` in that
  directory for evidence and verification limitations. The implementation is
  locally checkpointed at `5f50f196d314e472398c64c44ef636f83698c290`;
  no push, release, or deployment occurred.

- **2026-09-07 — Release-readiness deployment:** pushed the unified gallery and
  maintenance commits to `main`; the allowlisted GitHub Actions Pages workflow
  completed successfully. Production acceptance confirmed `/concepts/` deep
  links, branded 404 responses for retired and repository-only paths,
  self-hosted assets, and the absence of Google Fonts requests. The dependency
  audit was cleared by updating transitive `qs` to 6.16.0.
- **2026-06-07** — WSL→macOS migration remediation complete. All `/mnt/e/` paths corrected to `E:\Citadel/` across AGENTS.md, prompt files, and state files. `commit-msg` hook execute bit set. `node_modules` reinstalled clean on ARM64 macOS.
