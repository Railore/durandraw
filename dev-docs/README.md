# Website

> **The developer docs have moved to [plus.excalidraw.com/docs/sdk](https://plus.excalidraw.com/docs/sdk).** `vercel.json` redirects every docs.excalidraw.com page to its new location, so changes here are no longer published.

This website is built using [Docusaurus 2](https://docusaurus.io/), a modern static website generator.

### Installation

From `dev-docs/`, using Bun 1.5.0:

```sh
bun install --frozen-lockfile
```

### Local Development

```sh
bun run start
```

This command starts a local development server without opening a browser. Most changes are reflected live without having to restart the server.

### Build

```sh
bun run build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

### Deployment

Using SSH:

```sh
USE_SSH=true bun run deploy
```

Not using SSH:

```sh
GIT_USER=your-github-username bun run deploy
```

If you are using GitHub pages for hosting, this command is a convenient way to build the website and push to the `gh-pages` branch.
