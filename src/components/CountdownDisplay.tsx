import { formatCountdown } from "@/lib/countdown";
import { format } from "date-fns";
import type { ShutdownStatus } from "@/types/shutdown";

interface Props {
  status: ShutdownStatus;
}

const OUTLINE = "-1px -1px 0 rgba(0,0,0,0.9), 1px -1px 0 rgba(0,0,0,0.9), -1px 1px 0 rgba(0,0,0,0.9), 1px 1px 0 rgba(0,0,0,0.9)";
const DIGIT_SHADOW = `${OUTLINE}, 0 2px 8px rgba(0,0,0,0.5)`;
const LABEL_SHADOW = `${OUTLINE}, 0 1px 4px rgba(0,0,0,0.5)`;

export function CountdownDisplay({ status }: Props) {
  const remaining = Math.max(0, status.remaining_seconds ?? 0);
  const targetTime = status.target_timestamp_ms
    ? format(new Date(status.target_timestamp_ms), "HH:mm · dd MMM")
    : "";

  return (
    <div className="flex flex-col items-center gap-1 select-none" data-tauri-drag-region>
      <span
        className="text-6xl text-white leading-none"
        style={{
          fontFamily: "'Digital7Mono', 'Digital7', monospace",
          letterSpacing: "0.08em",
          textShadow: DIGIT_SHADOW,
        }}
      >
        {formatCountdown(remaining)}
      </span>
      <span
        className="text-[11px] font-medium text-white/75 uppercase tracking-[0.2em]"
        style={{ textShadow: LABEL_SHADOW }}
      >
        shutdown {targetTime}
      </span>
    </div>
  );
}
