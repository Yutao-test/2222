import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { memo } from "react";

export type FormFlowNodeData = {
  subtitle: string;
  title: string;
  selected: boolean;
};

export type FormBlueprintNode = Node<FormFlowNodeData, "formBlueprint">;

function FormIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <rect width="18" height="18" rx="3" fill="#2563eb" />
      <rect x="4" y="5" width="10" height="8" rx="1" fill="white" fillOpacity="0.95" />
      <rect x="5" y="7" width="8" height="1.2" rx="0.3" fill="#2563eb" />
      <rect x="5" y="9.5" width="6" height="1.2" rx="0.3" fill="#2563eb" />
    </svg>
  );
}

function FormFlowNodeInner({ data }: NodeProps<FormBlueprintNode>) {
  return (
    <div
      className={
        data.selected ? "form-flow-node form-flow-node--selected" : "form-flow-node"
      }
    >
      <Handle
        type="target"
        position={Position.Left}
        className="form-flow-handle form-flow-handle--target"
      />
      <div className="form-flow-node__icon">
        <FormIcon />
      </div>
      <div className="form-flow-node__text">
        <div className="form-flow-node__kind">{data.subtitle}</div>
        <div className="form-flow-node__title">{data.title}</div>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="form-flow-handle form-flow-handle--source"
      />
    </div>
  );
}

export const FormFlowNode = memo(FormFlowNodeInner);
