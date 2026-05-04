export type PrefillSourceRef =
  | {
      kind: "form_field";
      sourceFormNodeId: string;
      sourceFieldKey: string;
    }
  | {
      kind: "global";
      globalKey: string;
    };

/** Per blueprint component node (`component_key`), maps target field key → source ref */
export type PrefillMappingsByNode = Record<
  string,
  Record<string, PrefillSourceRef | undefined>
>;

export function describePrefillSource(
  ref: PrefillSourceRef,
  resolveFormNodeName: (nodeId: string) => string,
  resolveFieldLabel: (formNodeId: string, fieldKey: string) => string,
  resolveGlobalLabel: (key: string) => string,
): string {
  if (ref.kind === "global") {
    return resolveGlobalLabel(ref.globalKey);
  }
  const formName = resolveFormNodeName(ref.sourceFormNodeId);
  const fieldLabel = resolveFieldLabel(ref.sourceFormNodeId, ref.sourceFieldKey);
  return `${formName} › ${fieldLabel}`;
}
