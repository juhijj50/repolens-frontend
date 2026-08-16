"use client";

import { useMemo, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MarkerType,
  type Edge,
  type Node,
} from "reactflow";
import "reactflow/dist/style.css";
import type { ModuleGraph } from "@/lib/api";
import { FilePill } from "@/components/ui/file-pill";
import { Network } from "lucide-react";

interface Props {
  graph: ModuleGraph | null;
  githubBaseUrl: string;
}

export function ModuleGraphCard({ graph, githubBaseUrl }: Props) {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const { nodes, edges } = useMemo(() => {
    if (!graph) return { nodes: [], edges: [] };
    return layoutGraph(graph, selectedNode);
  }, [graph, selectedNode]);

  const selected = graph?.nodes.find((n) => n.id === selectedNode);

  if (!graph || graph.nodes.length === 0) return null;

  return (
    <section className="rounded-lg border border-ink-800 bg-ink-900/40 overflow-hidden">
      <div className="border-b border-ink-800 bg-ink-900/60 px-4 py-3 flex items-center gap-2">
        <Network className="h-3 w-3 text-ink-400" />
        <h2 className="text-xs font-medium uppercase tracking-wider text-ink-400">
          Module Map
        </h2>
      </div>

      <div className="h-72 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodeClick={(_, node) =>
            setSelectedNode((prev) => (prev === node.id ? null : node.id))
          }
          fitView
          fitViewOptions={{ padding: 0.2 }}
          nodesDraggable
          nodesConnectable={false}
          proOptions={{ hideAttribution: true }}
          minZoom={0.4}
          maxZoom={1.5}
        >
          <Background gap={16} size={1} color="#1e2330" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>

      {selected && (
        <div className="border-t border-ink-800 p-4 animate-fade-in">
          <div className="mb-2 text-2xs font-medium uppercase tracking-wider text-ink-400">
            {selected.label} · {selected.files.length} file
            {selected.files.length !== 1 ? "s" : ""}
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
            {selected.files.map((f) => (
              <FilePill key={f} path={f} githubBaseUrl={githubBaseUrl} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * Simple deterministic radial-ish layout. Enough for 5-8 nodes; if we
 * ever need more we can plug in dagre or elk.
 */
function layoutGraph(
  graph: ModuleGraph,
  selectedId: string | null,
): { nodes: Node[]; edges: Edge[] } {
  const n = graph.nodes.length;
  const radius = Math.max(90, 40 + n * 15);
  const cx = 250;
  const cy = 140;

  const nodes: Node[] = graph.nodes.map((node, i) => {
    // Radial layout with a subtle top-heavy arrangement
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    const x = cx + radius * Math.cos(angle) - 60;
    const y = cy + radius * Math.sin(angle) - 18;
    const isSelected = selectedId === node.id;

    return {
      id: node.id,
      position: { x, y },
      data: { label: node.label },
      draggable: true,
      style: {
        background: isSelected ? "rgba(94,234,212,0.12)" : "#151821",
        border: `1px solid ${isSelected ? "#5eead4" : "#2a3040"}`,
        color: isSelected ? "#5eead4" : "#dce0eb",
        borderRadius: 6,
        padding: "6px 12px",
        fontSize: 12,
        fontWeight: 500,
        minWidth: 120,
        textAlign: "center" as const,
        cursor: "pointer",
        transition: "all 150ms ease-out",
      },
    };
  });

  const edges: Edge[] = graph.edges.map((edge, i) => ({
    id: `${edge.from}-${edge.to}-${i}`,
    source: edge.from,
    target: edge.to,
    label: edge.label || undefined,
    labelStyle: { fill: "#8a94b0", fontSize: 10, fontWeight: 500 },
    labelBgStyle: { fill: "#08090b", fillOpacity: 0.9 },
    labelBgPadding: [4, 2] as [number, number],
    style: { stroke: "#2a3040", strokeWidth: 1.5 },
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color: "#2a3040",
      width: 14,
      height: 14,
    },
  }));

  return { nodes, edges };
}
