import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useCallback, useEffect, type MouseEvent } from "react";
import { isFormNode, listFormNodes } from "../graph/dag";
import type { ActionBlueprintGraph, GraphNode } from "../types/graph";
import { FormFlowNode, type FormBlueprintNode } from "./flow/FormFlowNode";

const nodeTypes = { formBlueprint: FormFlowNode } as const;

function graphToFlowNodes(
  graph: ActionBlueprintGraph,
  selectedId: string | null,
): FormBlueprintNode[] {
  return listFormNodes(graph).map((n) => ({
    id: n.id,
    type: "formBlueprint",
    position: n.position ?? { x: 0, y: 0 },
    data: {
      subtitle: "Form",
      title: n.data.name,
      selected: n.id === selectedId,
    },
    draggable: false,
    selectable: true,
  }));
}

function graphToFlowEdges(graph: ActionBlueprintGraph): Edge[] {
  return graph.edges.map((e, i) => ({
    id: `e-${e.source}-${e.target}-${i}`,
    source: e.source,
    target: e.target,
    type: "smoothstep",
    animated: false,
    style: { stroke: "#94a3b8", strokeWidth: 1.5 },
  }));
}

function FitViewOnGraphChange({ nodeCount }: { nodeCount: number }) {
  const rf = useReactFlow();
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      rf.fitView({ padding: 0.2, duration: 200 });
    });
    return () => cancelAnimationFrame(id);
  }, [nodeCount, rf]);
  return null;
}

type InnerProps = {
  graph: ActionBlueprintGraph;
  selectedId: string | null;
  onSelectForm: (node: GraphNode) => void;
};

function FlowInner({ graph, selectedId, onSelectForm }: InnerProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState<FormBlueprintNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  useEffect(() => {
    setNodes(graphToFlowNodes(graph, selectedId));
    setEdges(graphToFlowEdges(graph));
  }, [graph, selectedId, setNodes, setEdges]);

  const onNodeClick = useCallback(
    (_: MouseEvent, n: FormBlueprintNode) => {
      const gn = graph.nodes.find((x) => x.id === n.id);
      if (gn && isFormNode(gn)) {
        onSelectForm(gn);
      }
    },
    [graph.nodes, onSelectForm],
  );

  return (
    <div className="flow-canvas-wrap">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable
        fitView
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={14} size={1} color="#cbd5e1" />
        <Controls showInteractive={false} className="flow-controls" />
        <FitViewOnGraphChange nodeCount={nodes.length} />
      </ReactFlow>
    </div>
  );
}

type Props = {
  graph: ActionBlueprintGraph;
  selectedId: string | null;
  onSelectForm: (node: GraphNode) => void;
};

export function BlueprintFlowCanvas(props: Props) {
  return (
    <ReactFlowProvider>
      <FlowInner {...props} />
    </ReactFlowProvider>
  );
}
