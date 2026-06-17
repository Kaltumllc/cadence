import type { Status } from "./types";

export const STATUS: Record<Status, { label: string; color: string; soft: string }> = {
  on_track: { label: "On Track", color: "#1F9D6B", soft: "#E4F3EC" },
  at_risk: { label: "At Risk", color: "#D99423", soft: "#FBF0DC" },
  blocked: { label: "Blocked", color: "#D6483F", soft: "#FBE6E4" },
  complete: { label: "Complete", color: "#3B7DD8", soft: "#E6EEFA" },
};

export const ORDER: Status[] = ["on_track", "at_risk", "blocked", "complete"];

export function relTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}
