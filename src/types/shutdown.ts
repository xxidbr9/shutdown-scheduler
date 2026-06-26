export type ShutdownMode = "timer" | "scheduled";

export interface ShutdownStatus {
  active: boolean;
  mode: ShutdownMode | null;
  target_timestamp_ms: number | null;
  remaining_seconds: number | null;
}
