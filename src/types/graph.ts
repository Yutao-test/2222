/** Subset of ActionBlueprintGraph aligned with the challenge mock `graph.json`. */

export type JsonSchemaObject = {
  type?: string;
  properties?: Record<string, Record<string, unknown>>;
  required?: string[];
};

export type UiSchemaElement = {
  type: string;
  scope?: string;
  label?: string;
  options?: Record<string, unknown>;
};

export type UiSchema = {
  type?: string;
  elements?: UiSchemaElement[];
};

export type BlueprintForm = {
  id: string;
  name: string;
  description?: string;
  field_schema: JsonSchemaObject;
  ui_schema?: UiSchema;
};

export type FormNodeData = {
  id: string;
  component_key: string;
  component_type: string;
  component_id: string;
  name: string;
  prerequisites: string[];
  input_mapping: Record<string, unknown>;
};

export type GraphNode = {
  id: string;
  type: string;
  /** Present on blueprint graph nodes from the API */
  position?: { x: number; y: number };
  data: FormNodeData;
};

export type GraphEdge = {
  source: string;
  target: string;
};

export type ActionBlueprintGraph = {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  forms: BlueprintForm[];
};
