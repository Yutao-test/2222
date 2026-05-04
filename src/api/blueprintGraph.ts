import type { ActionBlueprintGraph } from "../types/graph";

/**
 * GET action blueprint graph — same path as Avantos Core API
 * {@link https://admin-ui.dev-sandbox.workload.avantos-ai.net/docs#/operations/action-blueprint-graph-get action-blueprint-graph-get}.
 * The challenge mock server implements this route with static JSON.
 */
const DEFAULT_BASE = "http://localhost:3000";

export function graphUrl(
  baseUrl: string,
  tenantId: string,
  blueprintId: string,
): string {
  const base = baseUrl.replace(/\/$/, "");
  return `${base}/api/v1/${encodeURIComponent(tenantId)}/actions/blueprints/${encodeURIComponent(blueprintId)}/graph`;
}

export async function fetchBlueprintGraph(
  tenantId: string,
  blueprintId: string,
  baseUrl: string = import.meta.env.VITE_API_BASE_URL ?? DEFAULT_BASE,
): Promise<ActionBlueprintGraph> {
  const url = graphUrl(baseUrl, tenantId, blueprintId);
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Graph request failed (${res.status}): ${text || res.statusText}`);
  }
  return (await res.json()) as ActionBlueprintGraph;
}
