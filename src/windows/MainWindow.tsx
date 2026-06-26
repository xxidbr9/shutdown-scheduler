import { invoke } from "@tauri-apps/api/core";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { TimerMode } from "@/components/TimerMode";
import { ScheduleMode } from "@/components/ScheduleMode";
import { StatusBar } from "@/components/StatusBar";
import { useShutdownStatus } from "@/hooks/useShutdownStatus";

export function MainWindow() {
  const status = useShutdownStatus(1000);

  const handleCancel = async () => {
    try {
      await invoke("cancel_shutdown");
    } catch (e) {
      console.error("Cancel failed:", e);
    }
  };

  return (
    <div className="dark h-screen bg-background text-foreground p-5 flex flex-col gap-5 overflow-hidden">
      <header>
        <h1
          className="text-xl font-black tracking-widest text-primary"
          style={{ fontFamily: "'Digital7', monospace" }}
        >
          SHUTDOWN SCHEDULER
        </h1>
        <p className="text-muted-foreground text-xs mt-1">
          Schedule an automatic PC shutdown
        </p>
      </header>

      {status.active && (
        <>
          <StatusBar status={status} onCancel={handleCancel} />
          <Separator />
        </>
      )}

      <Tabs defaultValue="timer" className="flex-1">
        <TabsList className="w-full">
          <TabsTrigger value="timer" className="flex-1">
            Timer
          </TabsTrigger>
          <TabsTrigger value="schedule" className="flex-1">
            Scheduled
          </TabsTrigger>
        </TabsList>
        <TabsContent value="timer" className="mt-4">
          <TimerMode disabled={status.active} />
        </TabsContent>
        <TabsContent value="schedule" className="mt-4">
          <ScheduleMode disabled={status.active} />
        </TabsContent>
      </Tabs>

      <p className="text-center text-xs text-muted-foreground/50">
        App runs in system tray when closed
      </p>
    </div>
  );
}
