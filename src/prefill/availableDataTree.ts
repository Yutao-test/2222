import {
  formsById,
  getAllUpstreamNodeIds,
  isFormNode,
  nodesById,
} from "../graph/dag";
import { listFormFields } from "../graph/fields";
import type { ActionBlueprintGraph, GraphNode } from "../types/graph";
import type { PrefillSourceRef } from "./types";
import { GLOBAL_STUB_ENTRIES } from "./sources/globalStubProvider";

export type DataTreeLeaf = {
  nodeKind: "leaf";
  id: string;
  label: string;
  value: PrefillSourceRef;
};

export type DataTreeFolder = {
  nodeKind: "folder";
  id: string;
  label: string;
  children: DataTreeNode[];
};

export type DataTreeNode = DataTreeFolder | DataTreeLeaf;

function actionPropertyLeaves(): DataTreeLeaf[] {
  return GLOBAL_STUB_ENTRIES.filter((e) => e.key.startsWith("action.")).map(
    (e) => ({
      nodeKind: "leaf" as const,
      id: `global:${e.key}`,
      label: e.key,
      value: { kind: "global" as const, globalKey: e.key },
    }),
  );
}

function clientOrgLeaves(): DataTreeLeaf[] {
  return GLOBAL_STUB_ENTRIES.filter((e) => e.key.startsWith("client_org.")).map(
    (e) => ({
      nodeKind: "leaf" as const,
      id: `global:${e.key}`,
      label: e.key,
      value: { kind: "global" as const, globalKey: e.key },
    }),
  );
}

function upstreamFormNodes(
  graph: ActionBlueprintGraph,
  targetFormNodeId: string,
): GraphNode[] {
  const byId = nodesById(graph);
  const upstreamIds = getAllUpstreamNodeIds(targetFormNodeId, graph);
  const nodes: GraphNode[] = [];
  for (const id of upstreamIds) {
    const n = byId.get(id);
    if (n && isFormNode(n)) {
      nodes.push(n);
    }
  }
  nodes.sort((a, b) => a.data.name.localeCompare(b.data.name));
  return nodes;
}

/**
 * Tree for the “Select data element to map” modal: Action props, Client org props,
 * then each upstream form → fields. New global keys only need to be added to
 * `GLOBAL_STUB_ENTRIES` with the right prefix to land in the right folder.
 */
export function buildAvailableDataTree(
  graph: ActionBlueprintGraph,
  targetFormNodeId: string,
): DataTreeNode[] {
  const forms = formsById(graph);

  const roots: DataTreeNode[] = [
    {
      nodeKind: "folder",
      id: "folder:action_properties",
      label: "Action Properties",
      children: actionPropertyLeaves(),
    },
    {
      nodeKind: "folder",
      id: "folder:client_org",
      label: "Client Organisation Properties",
      children: clientOrgLeaves(),
    },
  ];

  for (const n of upstreamFormNodes(graph, targetFormNodeId)) {
    const def = forms.get(n.data.component_id);
    const children: DataTreeLeaf[] = def
      ? listFormFields(def)
          .filter((f) => f.isPrefillTarget)
          .map((f) => ({
            nodeKind: "leaf" as const,
            id: `form_field:${n.id}:${f.key}`,
            label: f.key,
            value: {
              kind: "form_field" as const,
              sourceFormNodeId: n.id,
              sourceFieldKey: f.key,
            },
          }))
      : [];

    roots.push({
      nodeKind: "folder",
      id: `folder:form:${n.id}`,
      label: n.data.name,
      children,
    });
  }

  return roots;
}

export function filterDataTree(nodes: DataTreeNode[], query: string): DataTreeNode[] {
  const q = query.trim().toLowerCase();
  if (!q) return nodes;

  const filterNode = (node: DataTreeNode): DataTreeNode | null => {
    if (node.nodeKind === "leaf") {
      return node.label.toLowerCase().includes(q) ? node : null;
    }
    const nextChildren = node.children
      .map(filterNode)
      .filter((c): c is DataTreeNode => c !== null);
    if (nextChildren.length === 0) {
      return node.label.toLowerCase().includes(q)
        ? { ...node, children: [] }
        : null;
    }
    return { ...node, children: nextChildren };
  };

  return nodes.map(filterNode).filter((n): n is DataTreeNode => n !== null);
}
