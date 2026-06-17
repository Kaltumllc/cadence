"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Icon from "@/components/Icon";
import MomentumBar from "@/components/MomentumBar";
import TriageQueue from "@/components/TriageQueue";
import FilterRail from "@/components/FilterRail";
import WorkstreamCard from "@/components/WorkstreamCard";
import WorkstreamEditor from "@/components/WorkstreamEditor";
import { useAuth } from "@/lib/auth";
import { workstreams as api } from "@/lib/api";
import { STATUS } from "@/lib/status";
import type { Status, Workstream, WorkstreamInput } from "@/lib/types";

export default function BoardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const [items, setItems] = useState<Workstream[]>([]);
  const [filter, setFilter] = useState<Status | "all">("all");
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState("");
  const [editor, setEditor] = useState<{ open: boolean; existing: Workstream | null }>({ open: false, existing: null });

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  const load = useCallback(async () => {
    try {
      setItems(await api.list());
      setError("");
    } catch {
      setError("Couldn't load your workstreams. Check your connection and refresh.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  const handleSave = async (input: WorkstreamInput) => {
    if (editor.existing) {
      const updated = await api.update(editor.existing.id, input);
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    } else {
      const created = await api.create(input);
      setItems((prev) => [created, ...prev]);
    }
    setEditor({ open: false, existing: null });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Remove this workstream?")) return;
    const snapshot = items;
    setItems((prev) => prev.filter((i) => i.id !== id)); // optimistic
    try {
      await api.remove(id);
    } catch {
      setItems(snapshot);
      setError("Delete failed. Restored the workstream.");
    }
  };

  if (loading || !user) return <div className="center">Loading…</div>;

  const shown = filter === "all" ? items : items.filter((i) => i.status === filter);

  return (
    <>
      <div className="top">
        <div className="wrap topbar">
          <div className="brand">
            <span className="mark">Kaltum · <span>Cadence</span></span>
            <span className="sub">Workstream Momentum</span>
          </div>
          <div className="tools">
            <span className="who">{user.full_name || user.email}</span>
            <button className="ghost" onClick={logout} title="Sign out"><Icon name="logout" size={16} /> Sign out</button>
            <button className="add" onClick={() => setEditor({ open: true, existing: null })}>
              <Icon name="plus" size={17} /> New workstream
            </button>
          </div>
        </div>
      </div>

      <div className="dash">
        <div className="wrap">
          <MomentumBar items={items} />
          <TriageQueue items={items} onSelect={(w) => setEditor({ open: true, existing: w })} />
        </div>
      </div>

      <div className="wrap">
        <FilterRail items={items} filter={filter} onChange={setFilter} />

        {error ? <p style={{ color: "#D6483F", fontSize: 13, marginBottom: 12 }}>{error}</p> : null}

        {loadingData ? (
          <div className="center">Loading workstreams…</div>
        ) : shown.length === 0 ? (
          <div className="empty-state">
            <div className="ei"><Icon name="flag" size={44} /></div>
            <h3>{filter === "all" ? "No workstreams yet" : `Nothing ${STATUS[filter].label.toLowerCase()}`}</h3>
            <p>{filter === "all" ? "Add your first workstream to start tracking momentum." : "Switch filters or add a new workstream."}</p>
            {filter === "all" && (
              <button className="add" style={{ marginTop: 18 }} onClick={() => setEditor({ open: true, existing: null })}>
                <Icon name="plus" size={17} /> New workstream
              </button>
            )}
          </div>
        ) : (
          <div className="grid">
            {shown.map((i) => (
              <WorkstreamCard key={i.id} item={i}
                onEdit={() => setEditor({ open: true, existing: i })}
                onDelete={() => handleDelete(i.id)} />
            ))}
          </div>
        )}

        <div className="foot">
          <span>Cadence — track momentum, not activity.</span>
          <span>Built by <a href="https://kaltum.com" target="_blank" rel="noopener noreferrer">Kaltum</a></span>
        </div>
      </div>

      {editor.open && (
        <WorkstreamEditor
          existing={editor.existing}
          onCancel={() => setEditor({ open: false, existing: null })}
          onSave={handleSave}
        />
      )}
    </>
  );
}
