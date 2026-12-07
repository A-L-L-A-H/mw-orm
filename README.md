# mw-orm

MoonWitness ORM and server-side domain packages, publishable to npm.

This repository is a Bun workspace monorepo containing 21 vendored packages under
`packages/`. Every package is published under the `@moonwitness/*` npm scope.

## Development

```bash
bun install
bun run build
bun run test:unit:ci
```

`bun run build` builds every package in topological dependency order.
`bun run test:unit:ci` builds all packages and then runs each package's test script.

## Packages

`orm`, `orm-base`, `orm-ai-gateway`, `orm-ai-routing`, `orm-ai-usage`,
`orm-integration`, `orm-knowledge`, `orm-notification`, `orm-organization`,
`orm-paas`, `orm-project`, `orm-request`, `orm-storage`, `orm-workflow`,
`auth`, `jobs`, `types`, `ai-routing`, `knowledge`, `corpus`, `research`.

## Publishing

Each package declares `publishConfig.access: public` and publishes its `dist/`
output. The `knowledge` and `corpus` packages additionally publish `schemas/`.

Note: `@moonwitness/corpus` retains its vendored name; the separate `mw-corpus`
repository already claims that npm name.

## License

ISC — see [LICENSE](./LICENSE).
