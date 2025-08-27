// src/pages/ProblemFlow.tsx
import { useEffect, useMemo, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import ReactFlow, {
  Background, Controls, MiniMap,
  addEdge, Connection, Edge, Node, OnNodesChange, OnEdgesChange,
  applyNodeChanges, applyEdgeChanges
} from "reactflow";
import "reactflow/dist/style.css";
import { getFlowchart, saveFlowchart, getProblem } from "../lib/api";

type FlowNodeData = { label: string; type: "question" | "solution" };
type FlowData = {
  nodes: Array<{ id: string; position: { x: number; y: number }; data: FlowNodeData; type?: string }>;
  edges: Array<{ id: string; source: string; target: string; sourceHandle?: "yes" | "no"; label?: string; type?: string }>;
  startNodeId: string | null;
};

export default function ProblemFlow() {
  const { problemId } = useParams<{ problemId: string }>();
  const id = Number(problemId);

  const [title, setTitle] = useState<string>("");
  const [nodes, setNodes] = useState<Node<FlowNodeData>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [startNodeId, setStartNodeId] = useState<string | null>(null);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>("");

  // اگر آیدی معتبر نیست
  if (!Number.isFinite(id) || id <= 0) {
    return (
      <div className="container">
        <div className="card">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h2>ویزارد عیب‌یابی (مشکل نامعتبر)</h2>
            <Link className="btn" to="/problems">بازگشت</Link>
          </div>
          <p className="muted">شناسه‌ی مشکل نامعتبر است. از لیست مشکلات وارد شوید.</p>
        </div>
      </div>
    );
  }

  // لود اولیه
  useEffect(() => {
    let cancel = false;
    setLoading(true);
    setError("");

    Promise.all([getProblem(id), getFlowchart(id)])
      .then(([p, flow]) => {
        if (cancel) return;
        setTitle(p?.title || `مشکل #${id}`);

        const ns: Node<FlowNodeData>[] = (flow?.nodes || []).map((n: any) => ({
          id: String(n.id),
          position: n.position || { x: 100, y: 100 },
          data: n.data,
          type: "custom", // اگر نود سفارشی داری
        }));
        const es: Edge[] = (flow?.edges || []).map((e: any) => ({
          id: e.id,
          source: String(e.source),
          target: String(e.target),
          label: e.label,
          data: { sourceHandle: e.sourceHandle || "yes" },
          type: e.type || "smoothstep",
          markerEnd: { type: "arrowclosed" as any },
        }));
        setNodes(ns);
        setEdges(es);
        setStartNodeId(flow?.startNodeId || null);
      })
      .catch((e) => setError(e?.message || "خطا در بارگذاری فلوچارت"))
      .finally(() => setLoading(false));

    return () => { cancel = true; };
  }, [id]);

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );
  const onConnect = useCallback((conn: Connection) => {
    // برچسب پیش‌فرض
    setEdges((eds) => addEdge({ ...conn, label: "Yes", type: "smoothstep", markerEnd: { type: "arrowclosed" as any } }, eds));
  }, []);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === activeNodeId) || null,
    [nodes, activeNodeId]
  );

  const updateNodeLabel = (value: string) => {
    if (!activeNodeId) return;
    setNodes((nds) =>
      nds.map((n) => (n.id === activeNodeId ? { ...n, data: { ...n.data, label: value } } : n))
    );
  };

  const markAsStart = () => {
    if (!activeNodeId) return;
    setStartNodeId(activeNodeId);
  };

  const addNode = (kind: "question" | "solution") => {
    const newId = String(Date.now());
    setNodes((nds) => [
      ...nds,
      {
        id: newId,
        position: { x: 120 + (nds.length % 3) * 200, y: 120 + Math.floor(nds.length / 3) * 140 },
        data: { label: kind === "solution" ? "متن راه‌حل…" : "سوال جدید…", type: kind },
        type: "custom",
      },
    ]);
    setActiveNodeId(newId);
  };

  const removeSelected = () => {
    if (!activeNodeId) return;
    setEdges((eds) => eds.filter((e) => e.source !== activeNodeId && e.target !== activeNodeId));
    setNodes((nds) => nds.filter((n) => n.id !== activeNodeId));
    if (startNodeId === activeNodeId) setStartNodeId(null);
    setActiveNodeId(null);
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      // خروجی را به فرمت API برگردان
      const payload: FlowData = {
        nodes: nodes.map((n) => ({
          id: n.id,
          position: n.position,
          data: n.data,
          type: "custom",
        })),
        edges: edges.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.label,
          type: e.type || "smoothstep",
          // اگر هندل yes/no را در UI ست می‌کنی، اینجا هم بفرست
          sourceHandle: (e as any).data?.sourceHandle || "yes",
        })),
        startNodeId: startNodeId,
      };
      await saveFlowchart(id, payload);
      alert("فلوچارت با موفقیت ذخیره شد.");
    } catch (e: any) {
      setError(e?.message || "ذخیره‌سازی ناموفق بود");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container grid" style={{ gap: 16 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h2>ویرایش فلوچارت — {title || `مشکل #${id}`}</h2>
        <div className="row">
          <Link className="btn" to="/problems">بازگشت</Link>
          <button className="btn primary" onClick={save} disabled={saving}>
            {saving ? "در حال ذخیره…" : "ذخیره"}
          </button>
        </div>
      </div>

      {error && <div className="card" style={{ border: "1px solid var(--danger)" }}>{error}</div>}
      {loading ? (
        <div className="card">در حال بارگذاری…</div>
      ) : (
        <div className="row" style={{ alignItems: "stretch" }}>
          {/* بوم فلوچارت */}
          <div style={{ flex: 1, minHeight: 520, borderRadius: 12, overflow: "hidden" }} className="card">
            <div style={{ height: 480 }}>
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onNodeClick={(_, n) => setActiveNodeId(n.id)}
                fitView
              >
                <MiniMap />
                <Controls />
                <Background />
              </ReactFlow>
            </div>
            {startNodeId && <div className="muted" style={{ marginTop: 8 }}>نود شروع: <b>{startNodeId}</b></div>}
          </div>

          {/* پنل ادیت */}
          <div style={{ width: 320 }} className="card">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <h3>ویرایش نود</h3>
              <div className="row">
                <button className="btn sm" onClick={() => addNode("question")}>+ سوال</button>
                <button className="btn sm" onClick={() => addNode("solution")}>+ راه‌حل</button>
              </div>
            </div>

            {!selectedNode ? (
              <div className="empty">نودی را از روی نمودار انتخاب کنید.</div>
            ) : (
              <div className="stack">
                <div className="label">شناسه</div>
                <div className="badge">{selectedNode.id}</div>

                <div className="label">نوع</div>
                <div className="badge">{selectedNode.data.type === "solution" ? "راه‌حل" : "سوال"}</div>

                <div className="label">متن</div>
                <textarea
                  className="input"
                  rows={5}
                  value={selectedNode.data.label}
                  onChange={(e) => updateNodeLabel(e.target.value)}
                />

                <div className="row">
                  <button className="btn" onClick={markAsStart}>علامت شروع</button>
                  <button className="btn danger" onClick={removeSelected}>حذف نود</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
