# Journey Builder — Prefill & Form Graph

Vite + React + TypeScript app for the Avantos **Journey Builder** challenge: load an **action blueprint graph** from the official mock server, show **form nodes on a canvas** ([`@xyflow/react`](https://reactflow.dev/)), and **view or edit prefill mappings** in a side panel (upstream form fields + stubbed globals). The **“Select data element to map”** modal uses a searchable tree (Action properties, Client organisation properties, upstream forms → fields). Extensibility: add entries to **`GLOBAL_STUB_ENTRIES`** (and optional prefixes in `availableDataTree.ts`) for new globals; add upstream form logic in **`buildAvailableDataTree`** / `dag.ts`. The **prefill provider registry** remains available for reuse or server-driven options outside the modal tree.

## Prerequisites

- **Node.js** 18+
- [**frontendchallengeserver**](https://github.com/mosaic-avantos/frontendchallengeserver) running locally (default **port 3000**)

## Quick start

```bash
npm install
cp .env.example .env   # optional; defaults match the mock server
```

In one terminal, start the mock server (`npm start` in that repo). In another:

```bash
npm run dev
```

Open the URL Vite prints (often `http://localhost:5173`; use `npm run dev -- --host` if the embedded browser cannot reach `localhost`).

### API

**Canonical contract** — Request path, query/path parameters, and response shape for the blueprint graph are defined in the Avantos Core API reference: **[`action-blueprint-graph-get`](https://admin-ui.dev-sandbox.workload.avantos-ai.net/docs#/operations/action-blueprint-graph-get)**. Use that operation as the source of truth when aligning types, auth, or error handling with a real environment.

**Local mock** — The [frontend challenge server](https://github.com/mosaic-avantos/frontendchallengeserver) implements the same HTTP surface and always returns its bundled `graph.json` for:

`GET /api/v1/:tenantId/actions/blueprints/:blueprintId/graph`

Path segments are not validated by the mock; this app still sends `tenantId` and `blueprintId` from `.env` so the URL matches the documented operation. Configure base URL and ids in `.env` (see `.env.example`).

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Dev server |
| `npm run build` | Typecheck + production bundle |
| `npm run preview` | Serve production build |
| `npm run test` | Vitest (unit + hook tests) |
| `npm run test:watch` | Vitest watch mode |
| `npm run lint` | ESLint |

## Behavior

1. **Canvas** — Form nodes and edges from the API are rendered as a **node-based** graph; click a node to select it.
2. **Prefill panel** — Toggle to enable/disable editing. Unmapped fields show as dashed rows with a DB icon (click to map). Mapped fields show as a **chip** (e.g. `email: Form A.email`) and **×** to clear; click the chip to change the mapping.
3. **Map modal** — Search, expand **Action Properties** / **Client Organisation Properties** / each **upstream form**, pick a leaf, then **Select**. **Cancel** closes without changes.
4. **State** — Mappings are local state merged from each node’s `input_mapping` when the graph loads (the mock ships empty mappings).

## Extending prefill sources

1. Add a module under `src/prefill/sources/` that implements `PrefillSourceProvider` from `src/prefill/sources/types.ts` (`id`, `getSections(ctx)` returning titled option groups).
2. Register the provider in `createDefaultPrefillRegistry()` in `src/prefill/sources/registry.ts`.
3. Optionally thread async data by resolving `getSections` from cached context or by lifting async fetch to a parent hook and passing resolved options through context — the interface stays synchronous for simplicity here.

DAG logic lives in `src/graph/dag.ts` (tested); field metadata in `src/graph/fields.ts`.

## Project layout

```
src/
  api/                 # fetchBlueprintGraph
  graph/               # DAG + field listing
  prefill/             # mapping types, hook, global labels
  prefill/sources/     # providers + registry
  components/          # Flow canvas, prefill panel, map modal
  types/               # Graph DTOs
```

## License

Private / challenge submission unless you add your own license.
