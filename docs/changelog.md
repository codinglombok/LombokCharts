# Changelog & versioning

This page defines the standards; the history itself lives in [`CHANGELOG.md`](../CHANGELOG.md)
at the repository root.

## Standards

- **[Keep a Changelog](https://keepachangelog.com/en/1.1.0/)** — one `### Added/Changed/Fixed/Removed`
  subsection per release, newest first, `## [Unreleased]` accumulating between releases.
- **[Semantic Versioning 2.0](https://semver.org/spec/v2.0.0.html)** — while the project is `0.x`,
  the minor version is allowed to add features and the patch version fixes; breaking changes are
  called out explicitly in the release notes (the API is not frozen before 1.0 — see
  [`roadmap.md`](roadmap.md)).
- **[Conventional Commits](https://www.conventionalcommits.org/)** — `feat:` → minor,
  `fix:`/`perf:` → patch, `feat!:`/`BREAKING CHANGE:` → major; the release-please workflow turns
  these into the version bump, the release PR and the changelog entries automatically.

## Release flow

1. Land Conventional-Commit changes on `main`.
2. The **Release** workflow opens/updates a release-please PR (version bump + changelog).
3. Merging that PR tags `lombok-charts-vX.Y.Z` (+ a plain `vX.Y.Z` for Packagist), creates the
   GitHub Release and publishes: npm (provenance), release archives, Composer, SourceForge
   (secret-gated). Details: [`build-and-distribution.md`](build-and-distribution.md).
4. `dist/` is rebuilt before publish (`prepublishOnly`) and CI's staleness guard keeps the
   committed bundles in sync with `src/` at all times.

## Consuming versions safely (vendored copies)

- Every `dist/` artifact is stamped
  `/* LombokCharts vX.Y.Z | Apache-2.0 | https://github.com/codinglombok/LombokCharts */` —
  a vendored copy can be identified with one `grep` (integrator audit requirement, LC-D04).
- `LombokCharts.version` is exposed at runtime for support diagnostics.
- Upgrade decision rule: read the release's `Fixed`/`Changed` entries; while `0.x`, treat any
  `Changed` entry as potentially breaking for pixel-sensitive layouts (e.g. the 0.2 margin
  auto-fit widens the y-axis gutter when labels would clip).
