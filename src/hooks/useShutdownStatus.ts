import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { ShutdownStatus } from "@/types/shutdown";

export function useShutdownStatus(intervalMs = 1000) {
  const [status, setStatus] = useState<ShutdownStatus>({
    active: false,
    mode: null,
    target_timestamp_ms: null,
    remaining_seconds: null,
  });

  useEffect(() => {
    let cancelled = false;
    const fetch = async () => {
      try {
        const s = await invoke<ShutdownStatus>("get_shutdown_status");
        if (!cancelled) setStatus(s);
      } catch {
        // Tauri not ready during first render
      }
    };
    fetch();
    const id = setInterval(fetch, intervalMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [intervalMs]);

  return status;
}
