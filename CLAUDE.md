# CLAUDE.md

## Project Structure

Excalidraw is a **monorepo** with a clear separation between the core library and the application:

- **`packages/excalidraw/`** - Main React component library published to npm as `@excalidraw/excalidraw`
- **`excalidraw-app/`** - Full-featured web application (excalidraw.com) that uses the library
- **`packages/`** - Core packages: `@excalidraw/common`, `@excalidraw/element`, `@excalidraw/history`, `@excalidraw/math`, `@excalidraw/utils`
- **`examples/`** - Integration examples (NextJS, browser script)

## Development Workflow

1. **Package Development**: Work in `packages/*` for editor features
2. **App Development**: Work in `excalidraw-app/` for app-specific features
3. **Testing**: Always run `bun run test:update` before committing
4. **Type Safety**: Use `bun run test:typecheck` to verify TypeScript

## Development Commands

```bash
bun install --linker isolated --frozen-lockfile
bun run test:typecheck  # TypeScript type checking
bun run test:update     # Run all tests (with snapshot updates)
bun run fix             # Auto-fix formatting and linting issues
```

## Architecture Notes

### Package System

- Uses Bun 1.5.0 workspaces with isolated installs; Vite and Vitest run on Node.js 22.13 or later
- Internal packages depend on each other via `workspace:*` and resolve to their sources through the `excalidraw-source` export condition (enabled in tsconfig, Vite, Vitest and the esbuild scripts); `publishConfig.exports` holds the published dist exports
- A package can't import itself by name: use relative imports inside a package
- Build system uses esbuild for packages, Vite for the app
- TypeScript throughout with strict configuration
