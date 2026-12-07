# AGENTS.md

## Repository layout

- `packages/<name>/` — one publishable npm package per directory.
- `scripts/build.mjs` — topological build across all workspace packages.
- `scripts/test.mjs` — topological test runner across all workspace packages.

## Conventions

- Package manager: Bun (`bun@1.4.5`).
- Build output goes to `dist/`; `dist/` and `node_modules/` are never committed.
- Internal dependencies use `workspace:*` and must resolve to a package in this repo.
- Per-package npm metadata (`license`, `publishConfig`, `repository`, `files`) is kept in
  each package's `package.json`.

## Verification

Run `bun install`, `bun run build`, and `bun run test:unit:ci` before committing.
