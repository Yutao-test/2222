import type { BlueprintForm } from "../types/graph";

export type FormFieldMeta = {
  key: string;
  label: string;
  /** Skip non-field controls like buttons when offering prefill sources */
  isPrefillTarget: boolean;
};

function labelFromUiSchema(form: BlueprintForm, key: string): string | undefined {
  const elements = form.ui_schema?.elements;
  if (!elements) return undefined;
  const scope = `#/properties/${key}`;
  for (const el of elements) {
    if (el.type === "Control" && el.scope === scope && el.label) {
      return el.label;
    }
  }
  return undefined;
}

/**
 * Lists field keys from `field_schema.properties`, with labels from UI schema when present.
 */
export function listFormFields(form: BlueprintForm): FormFieldMeta[] {
  const props = form.field_schema.properties;
  if (!props) return [];

  return Object.keys(props).map((key) => {
    const schema = props[key] as { avantos_type?: string; title?: string };
    const avantosType = schema.avantos_type;
    const isPrefillTarget = avantosType !== "button";
    const label =
      labelFromUiSchema(form, key) ??
      (typeof schema.title === "string" ? schema.title : key);
    return { key, label, isPrefillTarget };
  });
}
