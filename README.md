# Durandraw

Durandraw is an independent fork of [Excalidraw](https://github.com/excalidraw/excalidraw), distributed under the [MIT license](LICENSE). It keeps the `.excalidraw` file format and adds drawing tabs and a dark palette that preserves imported SVG colors.

## Run locally

Use Bun 1.5.0 from the repository root:

```sh
bun install --frozen-lockfile
bun run start
```

Open [localhost:3001](http://localhost:3001). See [Contributing](CONTRIBUTING.md) for tests and production builds.

## Drawing tabs

Each tab keeps its own draft and undo history. Drafts survive a reload; undo history lasts for the current session. Switching drawings is disabled during live collaboration.

## Features

The Excalidraw editor supports:

- 💯 **Free and open source**: MIT licensed.
- 🎨 **Infinite canvas**: zoom and pan without running out of room, with a minimap to find your way around.
- ✍️ **Hand-drawn style**: shapes, arrows and text that look sketched, with a choice of fonts, in light or dark mode.
- ⚒️ **Wide range of tools**: rectangle, diamond, ellipse, arrow, line, free-draw, text, sticky notes, frames, web embeds, laser pointer, eraser and more.
- ➡️ **Arrows that follow your shapes**: arrow binding, labeled arrows and elbow arrows.
- 🔀 **Flowcharts from the keyboard**: Ctrl/Cmd+arrow keys add the next node, Alt+arrow keys move between nodes.
- 🧜 **Mermaid diagrams**: paste a Mermaid definition and get shapes you can keep editing, with [Mermaid to Excalidraw](https://github.com/excalidraw/mermaid-to-excalidraw).
- 📊 **Charts**: paste spreadsheet data and get a bar, line or radar chart.
- 📷 **Images and shape libraries**: drop in images and crop them, and reuse shapes from [public libraries](https://libraries.excalidraw.com) or your own.
- 🔍 **Command palette and search**: run any action, or find text in the scene, from the keyboard.
- 🖼️ **Export to PNG, SVG and clipboard**: or save the drawing as an `.excalidraw` JSON file, an open format.
- 🌐 **Localization (i18n)**: translated by the community.

## Web app

The web app in [`excalidraw-app/`](excalidraw-app) also supports:

- 📡 **PWA support**: works offline.
- 🤼 **Real-time collaboration**: draw together in the same scene.
- 🔒 **End-to-end encryption**: the server can't read what you draw.
- 💾 **Local-first**: autosaves to the browser.
- 🔗 **Shareable links**: export to a read-only link you can share with others.
- ✨ **Generative AI**: text to diagram and wireframe to code.
