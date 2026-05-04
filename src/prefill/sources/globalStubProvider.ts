import type { PrefillSourceContext, PrefillSourceProvider } from "./types";

/** Exported for the data-picker tree (same entries the stub provider offers). */
export const GLOBAL_STUB_ENTRIES: { key: string; label: string }[] = [
  { key: "action.id", label: "Action property: id (stub)" },
  { key: "action.name", label: "Action property: name (stub)" },
  { key: "client_org.display_name", label: "Client org: display name (stub)" },
];

/**
 * Stand-in for Action Properties / Client Organization Properties.
 * Replace with a provider that reads real runtime context when available.
 */
export function createGlobalStubProvider(): PrefillSourceProvider {
  return {
    id: "global_stub",
    getSections(ctx: PrefillSourceContext) {
      void ctx;
      return [
        {
          providerId: this.id,
          title: "Global data (stub)",
          options: GLOBAL_STUB_ENTRIES.map((g) => ({
            id: `global:${g.key}`,
            label: g.label,
            value: { kind: "global" as const, globalKey: g.key },
          })),
        },
      ];
    },
  };
}
