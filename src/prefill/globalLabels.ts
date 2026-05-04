const LABELS: Record<string, string> = {
  "action.id": "Action property: id (stub)",
  "action.name": "Action property: name (stub)",
  "client_org.display_name": "Client org: display name (stub)",
};

export function globalKeyLabel(key: string): string {
  return LABELS[key] ?? `Global: ${key}`;
}
