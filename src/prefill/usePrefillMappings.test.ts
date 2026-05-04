import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ActionBlueprintGraph } from "../types/graph";
import { usePrefillMappings } from "./usePrefillMappings";

const minimalGraph: ActionBlueprintGraph = {
  id: "bp1",
  tenant_id: "1",
  name: "G",
  nodes: [
    {
      id: "n1",
      type: "form",
      data: {
        id: "x",
        component_key: "ck1",
        component_type: "form",
        component_id: "fid",
        name: "N1",
        prerequisites: [],
        input_mapping: {
          email: { type: "form_field", form_node_id: "up", field: "name" },
        },
      },
    },
  ],
  edges: [],
  forms: [],
};

describe("usePrefillMappings", () => {
  it("hydrates from server input_mapping", async () => {
    const { result } = renderHook(() => usePrefillMappings(minimalGraph));
    await waitFor(() => {
      expect(result.current.getMapping("ck1", "email")).toEqual({
        kind: "form_field",
        sourceFormNodeId: "up",
        sourceFieldKey: "name",
      });
    });
  });

  it("clears and sets mappings", async () => {
    const { result } = renderHook(() => usePrefillMappings(minimalGraph));
    await waitFor(() => {
      expect(result.current.getMapping("ck1", "email")).toBeDefined();
    });
    act(() => {
      result.current.setMapping("ck1", "email", null);
    });
    expect(result.current.getMapping("ck1", "email")).toBeUndefined();

    act(() => {
      result.current.setMapping("ck1", "email", {
        kind: "global",
        globalKey: "action.id",
      });
    });
    expect(result.current.getMapping("ck1", "email")).toEqual({
      kind: "global",
      globalKey: "action.id",
    });
  });
});
