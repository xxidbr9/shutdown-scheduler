import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface Props {
  disabled: boolean;
}

const PRESETS = [
  { label: "15 min", seconds: 900 },
  { label: "30 min", seconds: 1800 },
  { label: "1 hr", seconds: 3600 },
  { label: "2 hr", seconds: 7200 },
];

export function TimerMode({ disabled }: Props) {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(30);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const totalSeconds = hours * 3600 + minutes * 60 + seconds;

  const applyPreset = (secs: number) => {
    setHours(Math.floor(secs / 3600));
    setMinutes(Math.floor((secs % 3600) / 60));
    setSeconds(secs % 60);
    setError("");
  };

  const handleSubmit = async () => {
    if (totalSeconds <= 0) {
      setError("Duration must be greater than zero");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await invoke("schedule_shutdown_timer", { seconds: totalSeconds });
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Countdown Timer</CardTitle>
        <CardDescription>Shutdown after a set duration</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p.seconds}
              variant="outline"
              size="sm"
              onClick={() => applyPreset(p.seconds)}
              disabled={disabled}
              className="flex-1 text-xs"
            >
              {p.label}
            </Button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="timer-hours">Hours</Label>
            <Input
              id="timer-hours"
              type="number"
              min={0}
              max={99}
              value={hours}
              onChange={(e) => setHours(Math.max(0, parseInt(e.target.value) || 0))}
              disabled={disabled}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="timer-minutes">Minutes</Label>
            <Input
              id="timer-minutes"
              type="number"
              min={0}
              max={59}
              value={minutes}
              onChange={(e) => setMinutes(Math.max(0, parseInt(e.target.value) || 0))}
              disabled={disabled}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="timer-seconds">Seconds</Label>
            <Input
              id="timer-seconds"
              type="number"
              min={0}
              max={59}
              value={seconds}
              onChange={(e) => setSeconds(Math.max(0, parseInt(e.target.value) || 0))}
              disabled={disabled}
            />
          </div>
        </div>
        {error && <p className="text-destructive text-sm">{error}</p>}
        <Button
          onClick={handleSubmit}
          disabled={disabled || totalSeconds <= 0 || loading}
        >
          {loading ? "Scheduling..." : "Start Countdown"}
        </Button>
      </CardContent>
    </Card>
  );
}
