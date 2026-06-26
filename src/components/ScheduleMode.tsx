import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface Props {
  disabled: boolean;
}

function minDatetimeLocal(): string {
  const d = new Date(Date.now() + 60_000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function ScheduleMode({ disabled }: Props) {
  const [datetime, setDatetime] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!datetime) {
      setError("Please pick a date and time");
      return;
    }
    const targetMs = new Date(datetime).getTime();
    if (targetMs <= Date.now()) {
      setError("Selected time must be in the future");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await invoke("schedule_shutdown_at", { timestampMs: targetMs });
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Scheduled Time</CardTitle>
        <CardDescription>Shutdown at a specific date and time</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="shutdown-datetime">Shutdown At</Label>
          <input
            id="shutdown-datetime"
            type="datetime-local"
            min={minDatetimeLocal()}
            value={datetime}
            onChange={(e) => { setDatetime(e.target.value); setError(""); }}
            disabled={disabled}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
        {error && <p className="text-destructive text-sm">{error}</p>}
        <Button
          onClick={handleSubmit}
          disabled={disabled || !datetime || loading}
        >
          {loading ? "Scheduling..." : "Schedule Shutdown"}
        </Button>
      </CardContent>
    </Card>
  );
}
