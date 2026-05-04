import { useMemo, useState } from "react";
import { formsById, nodesById } from "../graph/dag";
import { listFormFields } from "../graph/fields";
import { describePrefillSource, type PrefillSourceRef } from "../prefill/types";
import { globalKeyLabel } from "../prefill/globalLabels";
import type { ActionBlueprintGraph, GraphNode } from "../types/graph";
import { DataElementMapModal } from "./DataElementMapModal";

type Props = {
  graph: ActionBlueprintGraph;
  node: GraphNode;
  getMapping: (componentKey: string, fieldKey: string) => PrefillSourceRef | undefined;
  setMapping: (componentKey: string, fieldKey: string, ref: PrefillSourceRef | null) => void;
};

function DbIcon() {
  return (
    <svg className="prefill-row__db" width="20" height="20" viewBox="0 0 20 20" aria-hidden>
      <ellipse cx="10" cy="5" rx="6" ry="2.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M4 5v3c0 1.1 2.7 2 6 2s6-.9 6-2V5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M4 10v3c0 1.1 2.7 2 6 2s6-.9 6-2v-3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

function formatChip(
  fieldKey: string,
  ref: PrefillSourceRef,
  resolveFormNodeName: (id: string) => string,
): string {
  if (ref.kind === "global") {
    return `${fieldKey}: ${ref.globalKey}`;
  }
  const formName = resolveFormNodeName(ref.sourceFormNodeId);
  return `${fieldKey}: ${formName}.${ref.sourceFieldKey}`;
}

export function PrefillPanel({ graph, node, getMapping, setMapping }: Props) {
  const [enabled, setEnabled] = useState(true);
  const [modalFieldKey, setModalFieldKey] = useState<string | null>(null);

  const forms = useMemo(() => formsById(graph), [graph]);
  const byId = useMemo(() => nodesById(graph), [graph]);

  const formDef = forms.get(node.data.component_id);
  const fields = useMemo(() => (formDef ? listFormFields(formDef) : []), [formDef]);

  const resolveFormNodeName = (nodeId: string) => byId.get(nodeId)?.data.name ?? nodeId;

  const resolveFieldLabel = (formNodeId: string, fieldKey: string) => {
    const n = byId.get(formNodeId);
    if (!n) return fieldKey;
    const fd = forms.get(n.data.component_id);
    if (!fd) return fieldKey;
    return listFormFields(fd).find((f) => f.key === fieldKey)?.label ?? fieldKey;
  };

  if (!formDef) {
    return <p className="muted">No form definition for this node.</p>;
  }

  const disabled = !enabled;

  return (
    <section className="prefill-panel">
      <div className="prefill-panel__head">
        <div>
          <h2 className="prefill-panel__title">Prefill</h2>
          <p className="prefill-panel__subtitle muted">Prefill fields for this form</p>
        </div>
        <button
          type="button"
          className={enabled ? "toggle toggle--on" : "toggle"}
          role="switch"
          aria-checked={enabled}
          onClick={() => setEnabled((v) => !v)}
        >
          <span className="toggle__knob" />
        </button>
      </div>

      <div className={`prefill-panel__list${disabled ? " prefill-panel__list--disabled" : ""}`}>
        {fields
          .filter((f) => f.isPrefillTarget)
          .map((f) => {
            const ref = getMapping(node.data.component_key, f.key);
            const mapped = Boolean(ref);

            if (mapped && ref) {
              const chip = formatChip(f.key, ref, resolveFormNodeName);
              const aria = describePrefillSource(
                ref,
                resolveFormNodeName,
                resolveFieldLabel,
                globalKeyLabel,
              );
              return (
                <div key={f.key} className="prefill-row prefill-row--mapped">
                  <button
                    type="button"
                    className="prefill-chip"
                    title={aria}
                    disabled={disabled}
                    onClick={() => setModalFieldKey(f.key)}
                  >
                    {chip}
                  </button>
                  <button
                    type="button"
                    className="prefill-chip__clear"
                    aria-label={`Clear mapping for ${f.label}`}
                    disabled={disabled}
                    onClick={() => setMapping(node.data.component_key, f.key, null)}
                  >
                    <span aria-hidden>×</span>
                  </button>
                </div>
              );
            }

            return (
              <button
                key={f.key}
                type="button"
                className="prefill-row prefill-row--empty"
                disabled={disabled}
                onClick={() => setModalFieldKey(f.key)}
              >
                <DbIcon />
                <span className="prefill-row__field-name">{f.key}</span>
              </button>
            );
          })}
      </div>

      <DataElementMapModal
        open={modalFieldKey !== null}
        graph={graph}
        targetFormNodeId={node.id}
        targetFieldKey={modalFieldKey ?? ""}
        onClose={() => setModalFieldKey(null)}
        onConfirm={(value) => {
          if (modalFieldKey) {
            setMapping(node.data.component_key, modalFieldKey, value);
          }
        }}
      />
    </section>
  );
}
