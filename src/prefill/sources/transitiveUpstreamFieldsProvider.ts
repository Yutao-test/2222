import { formsById, getTransitiveOnlyUpstreamNodeIds, nodesById } from "../../graph/dag";
import { listFormFields } from "../../graph/fields";
import type { GraphNode } from "../../types/graph";
import type { PrefillSourceContext, PrefillPickerOption, PrefillSourceProvider } from "./types";

function fieldOptionsForUpstreamNode(
  upstream: GraphNode,
  graph: PrefillSourceContext["graph"],
): PrefillPickerOption[] {
  const forms = formsById(graph);
  const formDef = forms.get(upstream.data.component_id);
  if (!formDef) return [];

  const nodeName = upstream.data.name;
  return listFormFields(formDef)
    .filter((f) => f.isPrefillTarget)
    .map((f) => ({
      id: `form_field:${upstream.id}:${f.key}`,
      label: `${nodeName} › ${f.label}`,
      value: {
        kind: "form_field" as const,
        sourceFormNodeId: upstream.id,
        sourceFieldKey: f.key,
      },
    }));
}

export function createTransitiveUpstreamFieldsProvider(): PrefillSourceProvider {
  return {
    id: "transitive_upstream_fields",
    getSections(ctx: PrefillSourceContext) {
      const { graph, targetFormNodeId } = ctx;
      const byId = nodesById(graph);
      const target = byId.get(targetFormNodeId);
      if (!target) {
        return [
          {
            providerId: this.id,
            title: "Form fields (transitive dependencies)",
            options: [],
          },
        ];
      }

      const transitiveIds = getTransitiveOnlyUpstreamNodeIds(target, graph);
      const options: PrefillPickerOption[] = [];
      for (const id of transitiveIds) {
        const n = byId.get(id);
        if (!n || n.type !== "form") continue;
        options.push(...fieldOptionsForUpstreamNode(n, graph));
      }

      return [
        {
          providerId: this.id,
          title: "Form fields (transitive dependencies)",
          options,
        },
      ];
    },
  };
}
