import type { ActionBlueprintGraph, GraphEdge, GraphNode } from "../types/graph";

export function nodesById(graph: ActionBlueprintGraph): Map<string, GraphNode> {
  const m = new Map<string, GraphNode>();
  for (const n of graph.nodes) {
    m.set(n.id, n);
  }
  return m;
}

export function formsById(graph: ActionBlueprintGraph) {
  const m = new Map<string, (typeof graph.forms)[0]>();
  for (const f of graph.forms) {
    m.set(f.id, f);
  }
  return m;
}

/** Incoming edges: upstream node ids that must precede `nodeId`. */
export function incomingSources(nodeId: string, edges: GraphEdge[]): string[] {
  const out: string[] = [];
  for (const e of edges) {
    if (e.target === nodeId) {
      out.push(e.source);
    }
  }
  return out;
}

/**
 * Direct dependency node ids for a form node: union of graph incoming edges and `prerequisites`
 * (mock data keeps these consistent).
 */
export function getDirectUpstreamNodeIds(
  node: GraphNode,
  edges: GraphEdge[],
): string[] {
  const fromEdges = incomingSources(node.id, edges);
  const fromPrereq = node.data.prerequisites ?? [];
  return unique([...fromEdges, ...fromPrereq]);
}

function unique(ids: string[]): string[] {
  return [...new Set(ids)];
}

function parentNodeIds(
  nodeId: string,
  edges: GraphEdge[],
  nodesById: Map<string, GraphNode>,
): string[] {
  const fromEdges = incomingSources(nodeId, edges);
  const n = nodesById.get(nodeId);
  const fromPrereq = n?.data.prerequisites ?? [];
  return unique([...fromEdges, ...fromPrereq]);
}

/**
 * All ancestor node ids by walking upstream edges and each node's `prerequisites`.
 */
export function getAllUpstreamNodeIds(
  startNodeId: string,
  graph: ActionBlueprintGraph,
): Set<string> {
  const { edges, nodes } = graph;
  const nodesById = new Map(nodes.map((n) => [n.id, n]));
  const seen = new Set<string>();
  const stack: string[] = [...parentNodeIds(startNodeId, edges, nodesById)];

  while (stack.length) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const p of parentNodeIds(id, edges, nodesById)) {
      stack.push(p);
    }
  }
  return seen;
}

/**
 * Strictly transitive upstream ids: all ancestors minus direct parents.
 */
export function getTransitiveOnlyUpstreamNodeIds(
  node: GraphNode,
  graph: ActionBlueprintGraph,
): string[] {
  const direct = new Set(getDirectUpstreamNodeIds(node, graph.edges));
  const all = getAllUpstreamNodeIds(node.id, graph);
  const transitive: string[] = [];
  for (const id of all) {
    if (!direct.has(id)) {
      transitive.push(id);
    }
  }
  return transitive;
}

export function isFormNode(node: GraphNode): boolean {
  return node.type === "form" && node.data.component_type === "form";
}

export function listFormNodes(graph: ActionBlueprintGraph): GraphNode[] {
  return graph.nodes.filter(isFormNode);
}
