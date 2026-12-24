# CLAUDE.md

## Project Structure

Excalidraw is a **monorepo**:

- **`excalidraw-app/`** - Web application
- **`packages/excalidraw/`** - React editor used by the app
- **`packages/`** - Internal workspaces for the editor and shared code

## Development Workflow

1. **Package Development**: Work in `packages/*` for editor features
2. **App Development**: Work in `excalidraw-app/` for app-specific features
3. **Testing**: Run `bun run test` before committing and review any snapshot differences
4. **Type Safety**: Use `bun run test:typecheck` to verify TypeScript

## Development Commands

```bash
bun install --linker isolated --frozen-lockfile
bun run test:typecheck  # TypeScript type checking
bun run test            # Run tests with file isolation
bun run fix             # Auto-fix formatting and linting issues
```

## Architecture Notes

### Package System

- Uses Bun 1.5.0 workspaces with isolated installs
- Internal packages depend on each other via `workspace:*`; their `exports` point directly to TypeScript sources
- A package can't import itself by name: use relative imports inside a package
- The app builds from the workspace sources
- TypeScript throughout with strict configuration
