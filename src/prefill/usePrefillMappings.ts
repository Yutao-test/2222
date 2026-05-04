import { useCallback, useEffect, useMemo, useState } from "react";
import type { ActionBlueprintGraph } from "../types/graph";
import type { PrefillMappingsByNode, PrefillSourceRef } from "./types";

function cloneMappings(m: PrefillMappingsByNode): PrefillMappingsByNode {
  const out: PrefillMappingsByNode = {};
  for (const k of Object.keys(m)) {
    out[k] = { ...m[k] };
  }
  return out;
}

export function usePrefillMappings(graph: ActionBlueprintGraph | null) {
  const [mappings, setMappings] = useState<PrefillMappingsByNode>({});

  useEffect(() => {
    if (!graph) {
      setMappings({});
      return;
    }
    setMappings(cloneMappings(mergeServerInputMappings(graph)));
  }, [graph]);

  const setMapping = useCallback(
    (componentKey: string, fieldKey: string, ref: PrefillSourceRef | null) => {
      setMappings((prev) => {
        const next = cloneMappings(prev);
        const row = { ...(next[componentKey] ?? {}) };
        if (ref === null) {
          delete row[fieldKey];
        } else {
          row[fieldKey] = ref;
        }
        if (Object.keys(row).length === 0) {
          delete next[componentKey];
        } else {
          next[componentKey] = row;
        }
        return next;
      });
    },
    [],
  );

  const getMapping = useCallback(
    (componentKey: string, fieldKey: string): PrefillSourceRef | undefined => {
      return mappings[componentKey]?.[fieldKey];
    },
    [mappings],
  );

  const api = useMemo(
    () => ({ mappings, setMapping, getMapping }),
    [mappings, setMapping, getMapping],
  );

  return api;
}

export function mergeServerInputMappings(
  graph: ActionBlueprintGraph,
): PrefillMappingsByNode {
  const out: PrefillMappingsByNode = {};
  for (const n of graph.nodes) {
    if (n.type !== "form") continue;
    const im = n.data.input_mapping;
    if (!im || typeof im !== "object") continue;
    const row: Record<string, PrefillSourceRef> = {};
    for (const [fieldKey, raw] of Object.entries(im)) {
      const parsed = parseInputMappingEntry(raw);
      if (parsed) row[fieldKey] = parsed;
    }
    if (Object.keys(row).length) {
      out[n.data.component_key] = row;
    }
  }
  return out;
}

function parseInputMappingEntry(raw: unknown): PrefillSourceRef | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (o.type === "form_field" && typeof o.form_node_id === "string" && typeof o.field === "string") {
    return {
      kind: "form_field",
      sourceFormNodeId: o.form_node_id,
      sourceFieldKey: o.field,
    };
  }
  if (o.type === "global" && typeof o.key === "string") {
    return { kind: "global", globalKey: o.key };
  }
  return null;
}
