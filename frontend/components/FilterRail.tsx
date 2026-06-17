import { ORDER, STATUS } from "@/lib/status";
import type { Status, Workstream } from "@/lib/types";

export default function FilterRail({
  items,
  filter,
  onChange,
}: {
  items: Workstream[];
  filter: Status | "all";
  onChange: (f: Status | "all") => void;
}) {
  const count = (s: Status) => items.filter((i) => i.status === s).length;
  return (
    <div className="rail">
      <button className="chip" data-on={filter === "all"} onClick={() => onChange("all")}>
        All <span className="c">{items.length}</span>
      </button>
      {ORDER.map((s) => (
        <button key={s} className="chip" data-on={filter === s} onClick={() => onChange(s)}
          style={filter === s ? { background: STATUS[s].color, borderColor: STATUS[s].color, color: "#fff" } : undefined}>
          {STATUS[s].label} <span className="c">{count(s)}</span>
        </button>
      ))}
    </div>
  );
}
