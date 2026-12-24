# Contributing

Use [Bun 1.5.0](https://bun.com/docs/installation) to install dependencies and run project scripts.

From the repository root:

```sh
bun install --linker isolated --frozen-lockfile
bun run start
```

Open [http://localhost:3001](http://localhost:3001). Run the repository checks with:

```sh
bun run test:code
bun run test:other
bun run test:typecheck
bun run test:app
```

Use `bun run build` for a production build and `bun run test:all` for the combined checks.

Use `bun run test` to run the suite with file isolation, or pass a test path to run one suite. The `vitest` imports in test files refer to Bun 1.5's built-in compatibility module. No Vitest installation is needed.

The Bun dev server rebuilds on demand and reloads the page when sources change. A reload restores saved drafts and clears in-memory undo history. Set `VITE_APP_DEV_DISABLE_LIVE_RELOAD=true` to reload manually. Only `VITE_`-prefixed environment variables are exposed to the browser. `bun run start:production` builds and serves the production output, including offline support, on port 5001.

The app runs `bun check --threads=1` before starting or building. During editing, run `bun run test:typecheck` on demand. The app builds from the workspace sources.

`bun run test:other` checks formatting for files changed since `HEAD` locally, or since the pull request base in CI. Set `FORMAT_BASE` to compare against another commit. Use `bun run fix:other` to format those files or `bun run format:check` to audit the entire tree. Some unchanged files still follow the old formatter's conventions.

To enable the optional staged lint and formatting checks, run `bun run setup:hooks`. If this checkout already used Husky, Git may already point to `.husky`.

## Editor migration

SolidJS is the target UI framework. The [migration baseline](docs/solid-migration.md) describes the React reference build, interaction checks and performance measurements. Use `bun run test:browser` for the Chromium checks and `bun run stats:perf --out perf.json` to measure a local production build. Both commands manage their own servers.

See the [localization guide](packages/excalidraw/locales/README.md) for translating the app.
