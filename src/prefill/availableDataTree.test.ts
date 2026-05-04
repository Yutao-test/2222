import { describe, expect, it } from "vitest";
import type { ActionBlueprintGraph } from "../types/graph";
import { buildAvailableDataTree } from "./availableDataTree";

const tinyGraph: ActionBlueprintGraph = {
  id: "bp",
  tenant_id: "1",
  name: "T",
  nodes: [
    {
      id: "A",
      type: "form",
      data: {
        id: "a",
        component_key: "A",
        component_type: "form",
        component_id: "fa",
        name: "Form A",
        prerequisites: [],
        input_mapping: {},
      },
    },
    {
      id: "B",
      type: "form",
      data: {
        id: "b",
        component_key: "B",
        component_type: "form",
        component_id: "fb",
        name: "Form B",
        prerequisites: ["A"],
        input_mapping: {},
      },
    },
  ],
  edges: [{ source: "A", target: "B" }],
  forms: [
    {
      id: "fa",
      name: "F",
      field_schema: {
        type: "object",
        properties: { email: { avantos_type: "short-text", type: "string" } },
      },
    },
    {
      id: "fb",
      name: "F",
      field_schema: {
        type: "object",
        properties: { name: { avantos_type: "short-text", type: "string" } },
      },
    },
  ],
};

describe("buildAvailableDataTree", () => {
  it("includes upstream form folder with field leaves for Form B", () => {
    const tree = buildAvailableDataTree(tinyGraph, "B");
    const formFolder = tree.find((n) => n.nodeKind === "folder" && n.id === "folder:form:A");
    expect(formFolder?.nodeKind).toBe("folder");
    if (formFolder?.nodeKind === "folder") {
      expect(formFolder.children.some((c) => c.nodeKind === "leaf" && c.label === "email")).toBe(
        true,
      );
    }
  });
});
