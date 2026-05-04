import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buildAvailableDataTree,
  filterDataTree,
  type DataTreeFolder,
  type DataTreeLeaf,
  type DataTreeNode,
} from "../prefill/availableDataTree";
import { describePrefillSource, type PrefillSourceRef } from "../prefill/types";
import { globalKeyLabel } from "../prefill/globalLabels";
import { formsById, nodesById } from "../graph/dag";
import { listFormFields } from "../graph/fields";
import type { ActionBlueprintGraph } from "../types/graph";

type Props = {
  open: boolean;
  graph: ActionBlueprintGraph;
  targetFormNodeId: string;
  targetFieldKey: string;
  onClose: () => void;
  onConfirm: (value: PrefillSourceRef) => void;
};

function isFolder(n: DataTreeNode): n is DataTreeFolder {
  return n.nodeKind === "folder";
}

function collectLeafIds(nodes: DataTreeNode[]): Set<string> {
  const s = new Set<string>();
  const walk = (n: DataTreeNode) => {
    if (n.nodeKind === "leaf") {
      s.add(n.id);
    } else {
      for (const c of n.children) {
        walk(c);
      }
    }
  };
  for (const n of nodes) {
    walk(n);
  }
  return s;
}

function findLeafById(nodes: DataTreeNode[], id: string): DataTreeLeaf | null {
  for (const n of nodes) {
    if (n.nodeKind === "leaf" && n.id === id) {
      return n;
    }
    if (n.nodeKind === "folder") {
      const hit = findLeafById(n.children, id);
      if (hit) return hit;
    }
  }
  return null;
}

export function DataElementMapModal({
  open,
  graph,
  targetFormNodeId,
  targetFieldKey,
  onClose,
  onConfirm,
}: Props) {
  const fullTree = useMemo(
    () => buildAvailableDataTree(graph, targetFormNodeId),
    [graph, targetFormNodeId],
  );

  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [selectedLeafId, setSelectedLeafId] = useState<string | null>(null);

  const filteredTree = useMemo(
    () => filterDataTree(fullTree, search),
    [fullTree, search],
  );

  useEffect(() => {
    if (!open) return;
    setSearch("");
    setSelectedLeafId(null);
    const firstFormFolder = fullTree.find(
      (n) => isFolder(n) && n.id.startsWith("folder:form:"),
    );
    const initial = new Set<string>(["folder:action_properties", "folder:client_org"]);
    if (firstFormFolder) {
      initial.add(firstFormFolder.id);
    }
    setExpanded(initial);
  }, [open, fullTree]);

  const byId = useMemo(() => nodesById(graph), [graph]);
  const forms = useMemo(() => formsById(graph), [graph]);

  const resolveFormNodeName = useCallback(
    (nodeId: string) => byId.get(nodeId)?.data.name ?? nodeId,
    [byId],
  );

  const resolveFieldLabel = useCallback(
    (formNodeId: string, fieldKey: string) => {
      const n = byId.get(formNodeId);
      if (!n) return fieldKey;
      const fd = forms.get(n.data.component_id);
      if (!fd) return fieldKey;
      return listFormFields(fd).find((f) => f.key === fieldKey)?.label ?? fieldKey;
    },
    [byId, forms],
  );

  const selectedLeaf = useMemo(() => {
    if (!selectedLeafId) return null;
    return findLeafById(filteredTree, selectedLeafId);
  }, [filteredTree, selectedLeafId]);

  const detailText = useMemo(() => {
    if (!selectedLeaf) return null;
    return describePrefillSource(
      selectedLeaf.value,
      resolveFormNodeName,
      resolveFieldLabel,
      globalKeyLabel,
    );
  }, [resolveFieldLabel, resolveFormNodeName, selectedLeaf]);

  const toggleFolder = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleConfirm = () => {
    if (!selectedLeaf) return;
    onConfirm(selectedLeaf.value);
    onClose();
  };

  if (!open) return null;

  const hasAnyLeaves = collectLeafIds(filteredTree).size > 0;

  return (
    <div
      className="map-modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="map-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="map-modal-title"
      >
        <header className="map-modal__header">
          <h2 id="map-modal-title">Select data element to map</h2>
        </header>

        <div className="map-modal__body">
          <div className="map-modal__sidebar">
            <div className="map-modal__sidebar-label">Available data</div>
            <div className="map-modal__search">
              <span className="map-modal__search-icon" aria-hidden>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="6" cy="6" r="4.25" stroke="currentColor" strokeWidth="1.3" />
                  <path d="M9 9l3.5 3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
              </span>
              <input
                type="search"
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search available data"
              />
            </div>
            <div className="map-modal__tree">
              {!hasAnyLeaves ? (
                <p className="muted small">No matching data elements.</p>
              ) : (
                <TreeList
                  nodes={filteredTree}
                  expanded={expanded}
                  selectedLeafId={selectedLeafId}
                  onToggle={toggleFolder}
                  onSelectLeaf={setSelectedLeafId}
                />
              )}
            </div>
          </div>
          <div className="map-modal__main">
            <p className="map-modal__hint muted small">
              Mapping target field <code>{targetFieldKey}</code>
            </p>
            {detailText ? (
              <p className="map-modal__selection">{detailText}</p>
            ) : (
              <p className="muted">Select a data element from the list.</p>
            )}
          </div>
        </div>

        <footer className="map-modal__footer">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={!selectedLeaf}
            onClick={handleConfirm}
          >
            Select
          </button>
        </footer>
      </div>
    </div>
  );
}

type TreeListProps = {
  nodes: DataTreeNode[];
  expanded: Set<string>;
  selectedLeafId: string | null;
  onToggle: (id: string) => void;
  onSelectLeaf: (id: string) => void;
};

function TreeList({
  nodes,
  expanded,
  selectedLeafId,
  onToggle,
  onSelectLeaf,
}: TreeListProps) {
  return (
    <ul className="data-tree">
      {nodes.map((n) => (
        <TreeNodeRow
          key={n.id}
          node={n}
          depth={0}
          expanded={expanded}
          selectedLeafId={selectedLeafId}
          onToggle={onToggle}
          onSelectLeaf={onSelectLeaf}
        />
      ))}
    </ul>
  );
}

type TreeNodeRowProps = {
  node: DataTreeNode;
  depth: number;
  expanded: Set<string>;
  selectedLeafId: string | null;
  onToggle: (id: string) => void;
  onSelectLeaf: (id: string) => void;
};

function TreeNodeRow({
  node,
  depth,
  expanded,
  selectedLeafId,
  onToggle,
  onSelectLeaf,
}: TreeNodeRowProps) {
  if (node.nodeKind === "leaf") {
    const active = node.id === selectedLeafId;
    return (
      <li className="data-tree__item">
        <button
          type="button"
          className={active ? "data-tree__leaf data-tree__leaf--active" : "data-tree__leaf"}
          style={{ paddingLeft: `${12 + depth * 14}px` }}
          onClick={() => onSelectLeaf(node.id)}
        >
          {node.label}
        </button>
      </li>
    );
  }

  const isOpen = expanded.has(node.id);
  return (
    <li className="data-tree__item">
      <button
        type="button"
        className="data-tree__folder"
        style={{ paddingLeft: `${8 + depth * 14}px` }}
        onClick={() => onToggle(node.id)}
        aria-expanded={isOpen}
      >
        <span className="data-tree__chevron" aria-hidden>
          {isOpen ? "▾" : "▸"}
        </span>
        <span className="data-tree__folder-label">{node.label}</span>
      </button>
      {isOpen && node.children.length > 0 ? (
        <ul className="data-tree data-tree--nested">
          {node.children.map((c) => (
            <TreeNodeRow
              key={c.id}
              node={c}
              depth={depth + 1}
              expanded={expanded}
              selectedLeafId={selectedLeafId}
              onToggle={onToggle}
              onSelectLeaf={onSelectLeaf}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
