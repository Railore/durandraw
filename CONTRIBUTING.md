# Contributing

Use [Bun 1.5.0](https://bun.com/docs/installation) and [Node.js 22.13 or later](https://nodejs.org/en/download). Bun installs dependencies and runs project scripts. Vite and Vitest still run on Node.js.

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

Use `bun run build` for a production build and `bun run test:all` for the combined checks. On Vercel, keep the project's Node.js version at 22.13 or later.

Use `bun run test` to start Vitest. `bun test` invokes Bun's own runner, which this project doesn't use yet. Local Vitest runs use one worker to limit memory consumption.

The app runs `bun check --threads=1` before starting Vite or building. During editing, run `bun run test:typecheck` on demand. Vite does not run a background checker. Package builds still use TypeScript to emit declarations.

`bun run test:other` checks formatting for files changed since `HEAD` locally, or since the pull request base in CI. Set `FORMAT_BASE` to compare against another commit. Use `bun run fix:other` to format those files or `bun run format:check` to audit the entire tree. Some unchanged files still follow the old formatter's conventions.

To enable the optional staged lint and formatting checks, run `bun run setup:hooks`. If this checkout already used Husky, Git may already point to `.husky`.

See the [contribution guidelines](https://plus.excalidraw.com/docs/sdk/contributing) for pull requests and translations.
