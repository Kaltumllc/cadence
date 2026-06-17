import Icon from "./Icon";
import { STATUS, relTime } from "@/lib/status";
import type { Workstream } from "@/lib/types";

function Field({ label, icon, value }: { label: string; icon: string; value: string }) {
  return (
    <div className="f">
      <div className="k"><Icon name={icon} size={12} />{label}</div>
      <div className={`v${value ? "" : " empty"}`}>{value || "—"}</div>
    </div>
  );
}

export default function WorkstreamCard({
  item,
  onEdit,
  onDelete,
}: {
  item: Workstream;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const st = STATUS[item.status];
  return (
    <div className="card fade">
      <div className="edge" style={{ background: st.color }} />
      <div className="cbody">
        <div className="chead">
          <div className="cname">{item.name}</div>
          <span className="pill" style={{ background: st.soft, color: st.color }}>{st.label}</span>
        </div>
        <div className="owner"><Icon name="user" size={14} /> {item.owner || "Unassigned"}</div>
        <div className="fields">
          <Field label="Next milestone" icon="flag" value={item.milestone} />
          {item.decision ? <Field label="Decision needed" icon="branch" value={item.decision} /> : null}
          {item.risks ? <Field label="Risks" icon="alert" value={item.risks} /> : null}
        </div>
        <div className="cfoot">
          <div className="upd">
            <Icon name="mega" size={12} />
            <span className="note">{item.note || "No update"}</span> · {relTime(item.updated_at)}
          </div>
          <div className="acts">
            <button className="ic" onClick={onEdit} aria-label="Edit"><Icon name="pencil" size={15} /></button>
            <button className="ic del" onClick={onDelete} aria-label="Delete"><Icon name="trash" size={15} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
