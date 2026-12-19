# Deployment Notes for Afterglows

This repository is the canonical source for **https://afterglows.starlightdaemon.dev/**.

Use this document as a reference for the repository's deployment shape, not as a generic first-time setup guide.

## Target Hosting Model

The accepted deployment boundary is governed by `.raiden/state/DECISIONS.md`
D-003. GitHub Actions builds and tests the allowlisted artifact, then publishes
it to the custom domain through GitHub Pages.

- Repository: `StarlightDaemon/Afterglows`
- Live domain: `afterglows.starlightdaemon.dev`
- Publish target: allowlisted `dist/` artifact built by `.github/workflows/deploy-pages.yml`
- Custom domain intent is mirrored in the artifact's `CNAME`; with an Actions publishing source, the repository's Pages setting remains authoritative
- Public underscored directory: `_templates/`
- Repository-only directories such as `.raiden/`, `.audits/`, `_archive/`, and `scripts/` are excluded from the artifact

Pull requests and pushes to `main` run the site browser suite against
the built artifact. On `main`, the deploy workflow uploads that tested
`dist/` directory to Pages after site validation succeeds.

## GitHub Pages Settings

The GitHub Pages configuration should remain aligned with this repository:

1. Go to the repository **Settings** tab.
2. Open **Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Confirm the **Deploy allowlisted Pages site** workflow completes successfully on `main`.
5. Confirm the custom domain is set to `afterglows.starlightdaemon.dev`.
6. Confirm **Enforce HTTPS** is enabled once the certificate is issued.

## Notes

- Run `npm run build` locally to reproduce the exact `dist/` artifact. The build rejects reserved names at every directory level. When adding a file type, review the extension list in `scripts/public-files.js` and the MIME types in `scripts/serve-site.js` together.
- Run `npm run site:check` after the build to verify internal paths, canonical metadata, social preview and favicon assets, sitemap coverage, and the custom 404 page.
- Run `npm run security:check` after changing a CSP or inline script. Inline Matrix/CRT scripts use CSP hashes, so intentional changes require updating the matching hash.
- Theme fonts are first-party assets under `assets/fonts/`; public CSPs restrict `font-src` to `'self'`. Keep the WOFF2 files and their bundled OFL notices in the Pages artifact.
- The local development server (`scripts/serve-site.js`, no dependencies) binds only to `127.0.0.1`, disables CORS, caching and directory listings, refuses dotfiles and paths outside `dist/`, and serves the custom 404 page. `npm test` covers that behavior and `npm run security:check` pins the bind address. Do not weaken those defaults for routine previewing.
- Concept modules have a 150 KB gzip transfer budget enforced by `npm test` (`scripts/test-module-budget.js`). Generate repeated geometry at runtime rather than inlining precomputed frames; two pre-budget modules are hash-pinned exemptions.
- Do not use `your-username.github.io/Afterglows/` placeholders in current Afterglows docs.
- If another repository links to Afterglows, treat that as a consumer, not the deployment owner.
- GitHub UI settings and DNS records are external to this repository and must be maintained separately.

## Recovering from a bad deployment

Check the failed workflow stage and the last successful Pages deployment before changing code.
If the build failed before upload, inspect its diagnostics and fix the branch first.
If a published change needs to be undone, prepare a reviewed revert on a new branch
from current main. Preserve later unrelated work and check any affected gallery
revision records. Run the same local tests and artifact checks as the deployment
workflow. Obtain publication approval before merging. Verify the Pages run and,
with approval for live checks, compare affected pages and assets with the reviewed
build. Record the deployed commit and verification in the project handoff.
