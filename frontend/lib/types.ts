export type Status = "on_track" | "at_risk" | "blocked" | "complete";

export interface User {
  id: number;
  email: string;
  full_name: string;
  created_at: string;
}

export interface Workstream {
  id: number;
  name: string;
  owner: string;
  status: Status;
  milestone: string;
  risks: string;
  decision: string;
  note: string;
  created_at: string;
  updated_at: string;
}

export type WorkstreamInput = Omit<
  Workstream,
  "id" | "created_at" | "updated_at"
>;
