import type { ActionBlueprintGraph } from "../../types/graph";
import type { PrefillSourceRef } from "../types";

export type PrefillPickerOption = {
  /** Stable id for list keys */
  id: string;
  label: string;
  value: PrefillSourceRef;
};

export type PrefillPickerSection = {
  providerId: string;
  title: string;
  options: PrefillPickerOption[];
};

export type PrefillSourceContext = {
  graph: ActionBlueprintGraph;
  targetFormNodeId: string;
  targetFieldKey: string;
};

/**
 * Pluggable source of prefill choices. Register new providers in `createDefaultPrefillRegistry`.
 */
export interface PrefillSourceProvider {
  readonly id: string;
  getSections(ctx: PrefillSourceContext): PrefillPickerSection[];
}
