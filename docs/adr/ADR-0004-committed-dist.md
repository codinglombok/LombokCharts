# ADR-0004: `dist/` is committed to the repository

- Status: accepted
- Date: 2026-07-14 (recorded 2026-12-05)
- Deciders: project maintainers
- Related: D-004 in `docs/decision.md`, `docs/build-and-distribution.md`, `ci.yml` / `dist.yml` workflows

## Context

LombokCharts is consumed through channels where a build step does not exist or is not wanted:

- **Composer/Packagist** consumers (PHP apps) — no npm in the room; they need built assets in
  the package archive.
- **jsDelivr-from-GitHub** — `cdn.jsdelivr.net/gh/codinglombok/LombokCharts@<tag>/dist/…` serves
  whatever is committed, immediately after a tag push, even before npm publish.
- **`<script>` tag users** — copy the file, done (an integrator's offline sandbox is exactly
  this).

Committing generated artifacts is normally an anti-pattern; here it is a distribution feature.

## Options considered

| Option | Strengths | Weaknesses (for us) |
| --- | --- | --- |
| **Commit `dist/`, guard staleness in CI** | all channels work without a build step; tags are self-contained | risk of stale bundles — mitigated by CI |
| Dist in release artifacts only | clean diffs | Composer/jsDelivr-gh paths break; `<script>` users must fish archives |
| Git LFS / submodules | keeps repo slim | extra tooling on every channel; worst for vendoring |

## Decision

**`dist/` is committed** (5 main targets + 4 i18n add-on targets), with a three-layer guard so
it can never drift from `src/`:

1. `ci.yml` — after build, `git diff --exit-code -- dist/` fails the PR with an
   `::error::dist/ is stale` message; release-please branches get an auto-commit.
2. `dist.yml` — on every push to `main`, rebuilds and re-commits bundles if a merge landed
   without them (`build: regenerate dist [skip ci]`).
3. `.woodpecker.yml` — the Codeberg mirror runs the same staleness guard.

The committed artifacts carry the version banner
`/* LombokCharts vX.Y.Z | Apache-2.0 | https://github.com/codinglombok/LombokCharts */` so any
vendored copy is traceable to a release with one grep (LC-D04 request).

## Consequences

- Bundle diffs appear in PRs — noisy but honest; reviewers see exactly what ships.
- `npm version`/release-please must run `npm run build` before release (`prepublishOnly` does).
- The banner embeds the version from `package.json`; a release without a version bump produces
  a misleading banner — release-please ordering prevents this.
