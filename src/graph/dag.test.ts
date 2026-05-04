import { describe, expect, it } from "vitest";
import type { ActionBlueprintGraph } from "../types/graph";
import {
  getAllUpstreamNodeIds,
  getDirectUpstreamNodeIds,
  getTransitiveOnlyUpstreamNodeIds,
  incomingSources,
  listFormNodes,
} from "./dag";

/** Minimal graph: F <- D <- B <- A ; F <- E <- C <- A */
const sampleGraph: ActionBlueprintGraph = {
  id: "bp",
  tenant_id: "1",
  name: "Test",
  nodes: [
    {
      id: "A",
      type: "form",
      data: {
        id: "a",
        component_key: "A",
        component_type: "form",
        component_id: "formA",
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
        component_id: "formB",
        name: "Form B",
        prerequisites: ["A"],
        input_mapping: {},
      },
    },
    {
      id: "C",
      type: "form",
      data: {
        id: "c",
        component_key: "C",
        component_type: "form",
        component_id: "formC",
        name: "Form C",
        prerequisites: ["A"],
        input_mapping: {},
      },
    },
    {
      id: "D",
      type: "form",
      data: {
        id: "d",
        component_key: "D",
        component_type: "form",
        component_id: "formD",
        name: "Form D",
        prerequisites: ["B"],
        input_mapping: {},
      },
    },
    {
      id: "E",
      type: "form",
      data: {
        id: "e",
        component_key: "E",
        component_type: "form",
        component_id: "formE",
        name: "Form E",
        prerequisites: ["C"],
        input_mapping: {},
      },
    },
    {
      id: "F",
      type: "form",
      data: {
        id: "f",
        component_key: "F",
        component_type: "form",
        component_id: "formF",
        name: "Form F",
        prerequisites: ["D", "E"],
        input_mapping: {},
      },
    },
  ],
  edges: [
    { source: "A", target: "C" },
    { source: "A", target: "B" },
    { source: "B", target: "D" },
    { source: "C", target: "E" },
    { source: "D", target: "F" },
    { source: "E", target: "F" },
  ],
  forms: [],
};

describe("incomingSources", () => {
  it("returns parents for a node", () => {
    expect(incomingSources("D", sampleGraph.edges).sort()).toEqual(["B"]);
    expect(incomingSources("F", sampleGraph.edges).sort()).toEqual(["D", "E"]);
  });
});

describe("getDirectUpstreamNodeIds", () => {
  it("merges edges and prerequisites", () => {
    const d = sampleGraph.nodes.find((n) => n.id === "D")!;
    expect(getDirectUpstreamNodeIds(d, sampleGraph.edges).sort()).toEqual(["B"]);
    const f = sampleGraph.nodes.find((n) => n.id === "F")!;
    expect(getDirectUpstreamNodeIds(f, sampleGraph.edges).sort()).toEqual(["D", "E"]);
  });
});

describe("getAllUpstreamNodeIds", () => {
  it("collects all ancestors for F", () => {
    const all = getAllUpstreamNodeIds("F", sampleGraph);
    expect([...all].sort()).toEqual(["A", "B", "C", "D", "E"]);
  });

  it("collects ancestors for D", () => {
    const all = getAllUpstreamNodeIds("D", sampleGraph);
    expect([...all].sort()).toEqual(["A", "B"]);
  });
});

describe("getTransitiveOnlyUpstreamNodeIds", () => {
  it("excludes direct parents", () => {
    const f = sampleGraph.nodes.find((n) => n.id === "F")!;
    expect(getTransitiveOnlyUpstreamNodeIds(f, sampleGraph).sort()).toEqual(["A", "B", "C"]);
  });

  it("for D yields only A", () => {
    const d = sampleGraph.nodes.find((n) => n.id === "D")!;
    expect(getTransitiveOnlyUpstreamNodeIds(d, sampleGraph).sort()).toEqual(["A"]);
  });
});

describe("listFormNodes", () => {
  it("returns only form nodes", () => {
    expect(listFormNodes(sampleGraph).map((n) => n.id).sort()).toEqual([
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
    ]);
  });
});
