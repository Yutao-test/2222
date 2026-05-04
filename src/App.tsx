import { useEffect, useState } from "react";
import { fetchBlueprintGraph } from "./api/blueprintGraph";
import { BlueprintFlowCanvas } from "./components/BlueprintFlowCanvas";
import { PrefillPanel } from "./components/PrefillPanel";
import { listFormNodes } from "./graph/dag";
import { usePrefillMappings } from "./prefill/usePrefillMappings";
import type { ActionBlueprintGraph, GraphNode } from "./types/graph";
import "./app.css";

const tenantId = import.meta.env.VITE_API_TENANT_ID ?? "1";
const blueprintId =
  import.meta.env.VITE_BLUEPRINT_ID ?? "bp_01jk766tckfwx84xjcxazggzyc";

export default function App() {
  const [graph, setGraph] = useState<ActionBlueprintGraph | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<GraphNode | null>(null);

  const { getMapping, setMapping } = usePrefillMappings(graph);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchBlueprintGraph(tenantId, blueprintId)
      .then((g) => {
        if (cancelled) return;
        setGraph(g);
        const first = listFormNodes(g)[0] ?? null;
        setSelected(first);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="app app--workspace">
      <header className="header header--compact">
        <div>
          <h1>Journey Builder</h1>
          <p className="muted small">
            Blueprint graph · <code>action-blueprint-graph-get</code>
          </p>
        </div>
      </header>

      {loading && <p>Loading graph…</p>}
      {error && (
        <div className="error" role="alert">
          <strong>Could not load graph.</strong> {error}
          <p className="muted small">
            Start the{" "}
            <a href="https://github.com/mosaic-avantos/frontendchallengeserver">
              frontend challenge server
            </a>{" "}
            on port 3000, or set <code>VITE_API_BASE_URL</code> in <code>.env</code>.
          </p>
        </div>
      )}

      {graph && !loading && (
        <div className="workspace">
          <div className="workspace__canvas">
            <BlueprintFlowCanvas
              graph={graph}
              selectedId={selected?.id ?? null}
              onSelectForm={(n) => setSelected(n)}
            />
          </div>
          <aside className="workspace__prefill">
            {selected ? (
              <PrefillPanel
                graph={graph}
                node={selected}
                getMapping={getMapping}
                setMapping={setMapping}
              />
            ) : (
              <p className="muted">Select a form node on the canvas.</p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
