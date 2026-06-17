import { ORDER, STATUS } from "@/lib/status";
import type { Workstream } from "@/lib/types";

export default function MomentumBar({ items }: { items: Workstream[] }) {
  const counts = ORDER.map((s) => ({ s, n: items.filter((i) => i.status === s).length }));
  const total = items.length || 1;
  return (
    <>
      <div className="lbl">Momentum · {items.length} workstream{items.length === 1 ? "" : "s"}</div>
      <div className="bar">
        {counts.map(({ s, n }) =>
          n ? (
            <div key={s} className="seg" title={`${STATUS[s].label}: ${n}`}
              style={{ background: STATUS[s].color, width: `${(n / total) * 100}%` }} />
          ) : null,
        )}
      </div>
      <div className="legend">
        {counts.map(({ s, n }) => (
          <span className="leg" key={s}>
            <span className="dot" style={{ background: STATUS[s].color }} />
            <b>{n}</b> {STATUS[s].label}
          </span>
        ))}
      </div>
    </>
  );
}
