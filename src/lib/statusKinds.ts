// The feed switched from sentence case to snake_case in Nov 2024
export const OPEN_STATUSES = [
  "Open",
  "No Offload at KT-22",
  "open",
  "no_offload_at_kt22",
];

export type StatusKind = "open" | "hold" | "closed" | "scheduled";

export function statusKind(status: string | null | undefined): StatusKind {
  if (!status) return "closed";
  if (OPEN_STATUSES.includes(status)) return "open";
  const s = status.toLowerCase();
  if (s === "scheduled") return "scheduled";
  if (s.includes("hold")) return "hold";
  return "closed";
}

// "no_offload_at_kt22" -> "No offload at kt22"; "Open" stays "Open"
export function prettyStatus(status: string): string {
  if (status === "no_offload_at_kt22") return "No offload at KT-22";
  const s = status.replace(/_/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
