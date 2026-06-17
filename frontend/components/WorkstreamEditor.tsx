"use client";

import { useEffect, useRef, useState } from "react";

import Icon from "./Icon";
import { ORDER, STATUS } from "@/lib/status";
import type { Status, Workstream, WorkstreamInput } from "@/lib/types";

const EMPTY: WorkstreamInput = {
  name: "", owner: "", status: "on_track", milestone: "", risks: "", decision: "", note: "",
};

export default function WorkstreamEditor({
  existing,
  onCancel,
  onSave,
}: {
  existing: Workstream | null;
  onCancel: () => void;
  onSave: (input: WorkstreamInput) => Promise<void>;
}) {
  const [form, setForm] = useState<WorkstreamInput>(
    existing
      ? {
          name: existing.name, owner: existing.owner, status: existing.status,
          milestone: existing.milestone, risks: existing.risks,
          decision: existing.decision, note: existing.note,
        }
      : { ...EMPTY },
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const set = (k: keyof WorkstreamInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const valid = form.name.trim() !== "" && form.owner.trim() !== "";

  async function handleSave() {
    if (!valid || saving) return;
    setSaving(true);
    setError("");
    try {
      await onSave({
        ...form,
        name: form.name.trim(),
        owner: form.owner.trim(),
        milestone: form.milestone.trim(),
        risks: form.risks.trim(),
        decision: form.decision.trim(),
        note: form.note.trim(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save. Try again.");
      setSaving(false);
    }
  }

  return (
    <div className="ov" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="modal" role="dialog" aria-modal>
        <div className="mhead">
          <h2>{existing ? "Edit workstream" : "New workstream"}</h2>
          <button className="ic" onClick={onCancel} aria-label="Close"><Icon name="x" size={20} /></button>
        </div>
        <div className="mbody">
          <div className="row">
            <label>Project / Workstream</label>
            <input ref={nameRef} className="t" value={form.name} onChange={set("name")} placeholder="e.g. Conveyor line reliability" />
          </div>
          <div className="row">
            <label>Owner <span className="hint">— one person accountable</span></label>
            <input className="t" value={form.owner} onChange={set("owner")} placeholder="Name" />
          </div>
          <div className="row">
            <label>Current status <span className="hint">— no &quot;yellow-ish&quot;</span></label>
            <div className="stat-grid">
              {ORDER.map((s: Status) => (
                <button key={s} type="button" className="sbtn"
                  onClick={() => setForm((f) => ({ ...f, status: s }))}
                  style={form.status === s ? { borderColor: STATUS[s].color, background: STATUS[s].soft, color: STATUS[s].color } : undefined}>
                  <span className="d" style={{ background: STATUS[s].color }} />{STATUS[s].label}
                </button>
              ))}
            </div>
          </div>
          <div className="row">
            <label>Next milestone</label>
            <input className="t" value={form.milestone} onChange={set("milestone")} placeholder="e.g. Replace gearbox bearing" />
          </div>
          <div className="row">
            <label>Decision needed</label>
            <input className="t" value={form.decision} onChange={set("decision")} placeholder="e.g. Approve weekend overtime" />
          </div>
          <div className="row">
            <label>Risks</label>
            <textarea className="t" rows={2} value={form.risks} onChange={set("risks")} placeholder="e.g. Spare bearing on backorder" />
          </div>
          <div className="row">
            <label>Last meaningful update</label>
            <input className="t" value={form.note} onChange={set("note")} placeholder="e.g. Root cause confirmed" />
          </div>
          {error ? <p style={{ color: "#D6483F", fontSize: 13, marginTop: -6 }}>{error}</p> : null}
        </div>
        <div className="mfoot">
          <button className="btn" onClick={onCancel}>Cancel</button>
          <button className="btn primary" disabled={!valid || saving} onClick={handleSave}>
            {saving ? "Saving…" : existing ? "Save changes" : "Add workstream"}
          </button>
        </div>
      </div>
    </div>
  );
}
