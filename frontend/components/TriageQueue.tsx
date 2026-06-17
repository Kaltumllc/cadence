import Icon from "./Icon";
import { STATUS } from "@/lib/status";
import type { Workstream } from "@/lib/types";

export default function TriageQueue({
  items,
  onSelect,
}: {
  items: Workstream[];
  onSelect: (w: Workstream) => void;
}) {
  const triage = items.filter((i) => i.status === "blocked" || (i.decision && i.status !== "complete"));
  return (
    <div className="triage">
      <div className="lbl">Needs you · blocked &amp; open decisions</div>
      <div className="tlist">
        {triage.length === 0 ? (
          <div className="trow">
            <span className="tclear">
              <Icon name="inbox" /> Nothing is blocked and no decisions are pending. Clear runway.
            </span>
          </div>
        ) : (
          triage.map((i) => {
            const blocked = i.status === "blocked";
            return (
              <div className="trow clk" key={i.id} onClick={() => onSelect(i)}>
                <span className="tag" style={{
                  background: blocked ? STATUS.blocked.soft : "#2c4055",
                  color: blocked ? STATUS.blocked.color : "#cdd9e4",
                }}>
                  {blocked ? "Blocked" : "Decision"}
                </span>
                <span className="tname">{i.name}</span>
                <span className="tdesc">{blocked ? i.risks || "Blocked — no detail given" : i.decision}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
