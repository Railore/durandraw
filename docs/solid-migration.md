# Durandraw: React to SolidJS

**Decision:** use SolidJS for the editor and application UI. The primary goal is a programming model we prefer maintaining. We can retain TypeScript, adapt existing JSX, and use fine-grained reactive state outside components. We will measure the performance impact as we go.

## Phase 1: the React reference

The reference is `39c04d31135f7d436ecd767ba3d9cb14e75508d1`, after removing the AI tools. The application still runs React 19.3.0. This phase changes the measurement and regression tooling only. The existing suite at that revision passed 3,262 tests across 184 files, with 46 skipped. Keep the revision available as a comparison target.

### Behavior to preserve

| Interaction | Observable result | Current implementation to watch |
| --- | --- | --- |
| Create and drag a rectangle | Its final position includes the last pointer move. One undo restores its starting position; redo moves it again. | `App.tsx` flushes the pending move on pointer-up. The store commits from `componentDidUpdate`. |
| Select, delete and undo | Marquee selects the intended ID. Undo restores that ID and its geometry. | `Scene` maintains selection caches; history retains deleted elements. |
| Edit text | Keyboard submission commits text and exits editing. | `textWysiwyg.tsx` manages a native textarea. `App.text.ts` orders selection, history capture and finalization. |
| Switch documents | Each tab retains its own draft and undo/redo history. Only one editor is mounted. Reload restores the active draft. | `DrawingDocument.suspend()` flushes saves and snapshots history. A keyed provider mounts the next editor. |
| Use dark mode | Imported SVG color `#1971c2` stays exact across tab switches. | The browser test reads pixels from the static canvas. |
| Collaborate | Remote changes remain distinct from local undo history. Pointer batches and scene updates keep their ordering. | The store separates durable and ephemeral changes. Use the existing collaboration tests with mocked transports. |

### Reproduce

Run from the repository root with Bun 1.5.0 and the frozen lockfile. Use Playwright's installed Chromium or set `CHROME_BIN` to a compatible executable. Run commands sequentially.

```sh
bun run test:browser
bun run stats:perf --iterations 5 --out perf.json
```

`test:browser` starts a loopback development server on an ephemeral port. Playwright sends mouse and keyboard input. Some assertions use the development-only `window.h` inspection API, so preserve that API or update the inspection adapter during migration. The production benchmark uses DOM, canvas, storage and Chromium instrumentation independently of `window.h`.

For future milestone comparisons, run this from the candidate revision with the reference commit available locally:

```sh
bun run stats:compare --base 39c04d3 --iterations 6 --out comparison.json
```

The runner builds each revision with its own dependencies and alternates the order of the two targets. It creates a temporary worktree for the reference. On systems with a RAM-backed `/tmp`, set `TMPDIR` to a disk-backed directory. Compare on the same host and browser. The historical numbers below are context, not a pass/fail threshold.

### What the measurements mean

- **Startup:** time from navigation to the visible welcome screen, or the first detected static drawing operation for the seeded scene. The latter is a readiness proxy; it does not wait for all fonts to settle.
- **Pan and zoom:** 260 animation frames using a fixed wheel sequence on a seeded grid of 2,000 elements. Frame work runs from the animation frame timestamp to a posted task after rendering. Long frames have an interval above 50 ms.
- **Drag:** 60 mouse moves translate one filled rectangle by 360 × 180 pixels. The runner checks its final saved coordinates. Input delay runs from the first pending pointer event's timestamp to the start of the next static canvas pass. Multiple events can share a pass. A second measure includes the next animation frame and a posted task. Neither measures physical input-to-display latency.
- **Canvas passes:** full-size background fills on the static canvas and clears on the interactive canvas, at device scale 1. These count redraws, not individual shapes. Revisit the instrumentation if the renderer changes how it clears layers.
- **Heap:** Chromium's used JavaScript heap after forced garbage collection, outside timed interactions. GPU resources, native canvas backing stores and total browser memory are excluded.

### Results

[Raw samples](benchmarks/react-39c04d3.json) · Chromium 145.0.7632.6, Intel i5-1240P, 1440 × 900, 40 ms simulated network latency, 10,240 Kbps each way. Local production build, fresh browser context per sample, service workers blocked. All 20 samples succeeded. Values are medians of five runs per scenario, including medians of the per-run p95 values.

| Scenario | Timing | Static / interactive passes | Retained JS heap |
| --- | --- | --- | --- |
| Empty editor | 2,369 ms to welcome screen | — | 5.81 MiB |
| 2,000 elements | 2,944 ms to first drawing operation | — | 21.18 MiB |
| Drag | 8.10 ms median, 9.34 ms p95 to redraw start; 30.51 ms p95 through the following frame | 61 / 62 | 7.85 MiB |
| Pan and zoom | 12.77 ms mean frame work, 31.80 ms p95; 1 long frame | 197 / 222 | 21.93 MiB |

Each drag produced 59 measured redraw delays from 60 moves. Pan and zoom is the clearest workload to investigate: p95 frame work exceeded the 16.7 ms budget for 60 Hz. This measurement includes drawing and browser work; attributing it to React would require profiling.

## Phase 2: simplify the React integration

`ActionPanel` renders the controls for a named action. Nested panels use the same component directly. `ActionManager` handles shortcuts, execution and tracking; panel callbacks read the current scene and state when invoked. The action definitions still reference React components, so a future UI port will need to replace those views.

The action manager and state setter are stable for the lifetime of a mounted editor. Both now come from the existing app context. Changing elements and state keep their separate subscriptions. The font picker uses React's built-in external store hook, and the unused custom embed renderer has been removed. Built-in iframe rendering and the toolbar slots used by interaction tests remain.

## Phase 3: editor commits

`EditorRenderController` owns the state update queue and a shallow Solid signal for the committed snapshot. Each render folds pending updates in order. A restarted render reuses the last committed snapshot; updates received during layout stay queued for the next render. `ReactEditorHost` still schedules renders and supplies mount and before/after-DOM commit timing.

`commitEditorUpdate` coordinates the document update. It skips purely visual overrides, runs pre-commit reconciliation, commits the scene to history, updates font state and publishes changes in order. Tests cover loading suppression, batched visual and document changes, and reading fresh state when notifying listeners. State observers may subscribe or dispose during a commit without changing which listeners that commit started with.

The shared dialog shell, focus trap and dismissal controls run in Solid. React portals still provide the title and contents, and React handles Escape after nested controls.

## Phase 4: Solid workspace

Solid owns the workspace, tab strip, document selection and theme. `mountWorkspace` creates one editor pane. `index.tsx` mounts the remaining React editor into that pane and updates it when the active document or theme changes. Renaming a drawing updates its tab without rerendering the editor. Closing an inactive drawing keeps the current editor mounted. The collaboration store still controls whether the workspace accepts tab changes.

Use `.solid.tsx` and `/** @jsxImportSource solid-js */` for Solid views. `scripts/solid.ts` runs the Solid compiler only on those files, then Bun handles TypeScript and bundling. Both builds and tests use that transform. The jsdom test setup selects Solid's browser runtime. `tests/WorkspaceHost.tsx` uses a React portal so existing tests retain their `act()` and unmount boundaries.

## Phase 5: editor surfaces

Solid owns the static, preview and interactive canvas views. Their controllers manage rendering inputs, animation scheduling and remote update subscriptions for one mounted editor. The React adapters still forward drawing inputs after the editor's commit pipeline. The static layer retains its prop comparison so drawing a new line or arrow can update the preview without redrawing the document. Interactive canvas handlers receive DOM events directly, and the imperative `onPointerDown` subscription now receives a native `PointerEvent`, like `onPointerUp`.

Solid also mounts the editor container and SVG trail layer. The three canvas views share one Solid root. A React portal preserves the context and event order of UI that still uses React.

The file-drop overlay runs as a Solid view. It listens to the editor container and its owner document, and releases those subscriptions when the view is disposed. The existing React parent controls whether to mount it in the current editor mode. File decoding, scene replacement, Shift-to-append and the resulting undo transactions stay in the editor.

The toolbar hint renders in Solid and subscribes directly to the editor's modifier events and locale changes. The editor routes synchronous updates and input batches through the render host, preserving when handlers see updated state and layout. Frame throttling uses the editor's owner window and can still flush the last move before zoom or release.

The Help dialog's keyboard reference renders in Solid. React still provides the dialog shell, focus management, and help links.

The application no longer uses a Jotai provider. Solid owns collaboration state, the language selection, the share dialog state, and the storage quota indicator. The collaboration controller is independent of React; the remaining React adapter mounts it for one editor and displays its errors. The workspace reads collaboration state directly to lock document tabs during a session.

The editor uses Solid signals for its auxiliary UI state, including locale, library updates, search, color picking, confirmation dialogs, and toolbar popups. React consumers subscribe through `useSolidValue` during the transition. Host-provided UI and its built-in fallback are counted within each editor. Jotai and Jotai Scope are no longer dependencies.

## Phase 6: action panels

Undo and redo subscribe directly to the active editor's history emitter in Solid. The React panel adapter forwards committed props and disposes its Solid root on unmount. The history commands still run through `ActionManager`, so the keyboard and pointer paths continue to share undo transactions. SVG paths are shared with the command palette.

The zoom buttons subscribe to viewport changes in Solid. In the full desktop layout, Radix still manages menu focus and keyboard navigation. Solid updates the trigger's percentage and accessible name directly, while the React menu observes only whether zoom has reached a limit.

Alignment, distribution, layer order, grouping, duplication, deletion, link, crop, line and polygon editing, drawing completion and minimap controls now use the same adapter. The local save dialog uses a Solid filename input that commits on blur and leaves Enter to the input method during composition. The image export dialog and save commands still own the export options; four unused panel definitions were removed.

Solid renders the style controls for stroke width, stroke style, roughness, pressure, opacity, fill pattern, roundness, arrow type, font size and both text alignment axes. Horizontal and vertical alignment use separate radio groups so changing one axis preserves the other. The opacity slider dispatches the native `input` event during dragging. Solid also renders the arrowhead option buttons and previews; React still hosts the Radix popover and its keyboard navigation.

Solid renders each collaborator's avatar, name, call status and follow indicator. The React list still measures available space and manages the searchable Radix popover. The follow command remains responsible for emitting follow and unfollow requests.

Solid renders the color swatches, pinned colors and custom color input. Palette navigation, the eyedropper and Radix popup and context-menu management still use the existing React integration. Custom color edits, swatch selection and pinning are covered in Chromium.

Solid renders the font rows and pinned fonts. The font catalog, async resolution and popup still use the existing React integration. Provider-supplied React icons are mounted through portals in their Solid rows, preserving the providers' React context.

Actions now register Solid views directly. The shared React host mounts these views at existing React entry points, while the alignment, layer order, desktop undo and desktop redo controls render together in their Solid field or control group.

### Measurements during the transition

Each comparison alternated six runs per build against `39c04d3` on the same host. Compare each candidate with its own reference samples.

| Candidate | Mean frame work, reference → candidate | p95 frame work, reference → candidate | Median long frames |
| --- | --- | --- | --- |
| `7eef98b` (workspace and canvas controllers) | 7.7 → 8.0 ms | 16.3 → 17.2 ms | 0 → 0 |
| `6604ca6` (history and zoom controls) | 7.6 → 7.6 ms | 16.7 → 15.7 ms | 0 → 0 |
| `79f5eb7` (static canvas and preview in Solid) | 7.3 → 7.3 ms | 15.9 → 15.3 ms | 0 → 0 |

The first comparison flagged a 5.5% p95 regression. The second comparison did not show a statistically significant difference in p95 (p = 0.132). The `79f5eb7` comparison found a 3.5% lower pan/zoom p95 (p = 0.009). Median drag redraw-start p95 was 11.2 → 11.3 ms (p = 0.394). Empty startup was 2,199 → 2,245 ms (p = 0.009) and large-scene startup was 2,524 → 2,541 ms (p = 0.394). The mixed build transferred 35.8 KiB more JavaScript at startup and retained 185.4 KiB more JS heap for the large scene. These measurements do not isolate the effect of any single change. Repeat the full comparison when the remaining React UI is removed.

A separate Bun metafile comparison of `39c04d3` and `0aab266` found 39,779 additional bytes in the statically imported startup JavaScript. React, React DOM, and Scheduler contributed the same 222,096 bytes in both builds. Solid's runtime added 21,018 bytes; the net change in first-party module contributions was 18,655 bytes. At `fbd1065`, replacing Jotai reduced the startup JavaScript by 15,067 bytes compared with `0aab266`, leaving it 24,712 bytes above the React reference. These are build output sizes for nearby revisions, not the browser transfer figures above.

## Migration boundaries

Keep the mutable scene, geometry, native DOM text editing and Canvas renderer. Preserve explicit history transactions and animation-frame scheduling. Use Solid's reactive primitives where they help consumers subscribe to state, such as selection, tool, zoom and document title. Avoid automatically wrapping every element in a deep reactive store.

The main dependency to untangle is the timing of `App.commit`: it commits scene changes, updates fonts and calls `onChange`, which feeds autosave and collaboration. Before replacing the React host's scheduling, verify the ordering against the interaction checks and the history and collaboration suites. An editor update must still commit when the UI has no reason to redraw.
