import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCountdown } from "@/lib/countdown";
import type { ShutdownStatus } from "@/types/shutdown";

interface Props {
  status: ShutdownStatus;
  onCancel: () => void;
}

export function StatusBar({ status, onCancel }: Props) {
  const remaining = Math.max(0, status.remaining_seconds ?? 0);

  return (
    <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <Badge variant="destructive">Active</Badge>
        <span
          className="text-sm font-semibold tabular-nums"
          style={{ fontFamily: "'Digital7Mono', 'Digital7', monospace" }}
        >
          {formatCountdown(remaining)}
        </span>
        <span className="text-xs text-muted-foreground">until shutdown</span>
      </div>
      <Button variant="outline" size="sm" onClick={onCancel} className="shrink-0">
        Cancel
      </Button>
    </div>
  );
}
