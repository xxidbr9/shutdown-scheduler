import { useShutdownStatus } from "@/hooks/useShutdownStatus";
import { CountdownDisplay } from "@/components/CountdownDisplay";

export function OverlayWindow() {
  const status = useShutdownStatus(500);

  if (!status.active) return null;

  return (
    <div
      className="w-full h-full flex items-center justify-center"
      data-tauri-drag-region
    >
      <CountdownDisplay status={status} />
    </div>
  );
}
