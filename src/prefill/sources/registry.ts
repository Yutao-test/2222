import type { PrefillSourceProvider } from "./types";
import { createDirectUpstreamFieldsProvider } from "./directUpstreamFieldsProvider";
import { createGlobalStubProvider } from "./globalStubProvider";
import { createTransitiveUpstreamFieldsProvider } from "./transitiveUpstreamFieldsProvider";

/** Composition root: add new providers here (or inject for tests). */
export function createDefaultPrefillRegistry(): PrefillSourceProvider[] {
  return [
    createDirectUpstreamFieldsProvider(),
    createTransitiveUpstreamFieldsProvider(),
    createGlobalStubProvider(),
  ];
}

export function collectPrefillSections(
  providers: PrefillSourceProvider[],
  ctx: import("./types").PrefillSourceContext,
) {
  return providers.flatMap((p) => p.getSections(ctx));
}
