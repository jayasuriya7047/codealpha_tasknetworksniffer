import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSnifferStore } from "@/store/snifferStore";
import type { Protocol } from "@/types";
import { Activity, Radio } from "lucide-react";
import { useEffect, useState } from "react";

const PROTOCOLS: Protocol[] = ["ALL", "TCP", "UDP", "ICMP"];

function formatUptime(ms: number) {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, "0")}h:${String(m).padStart(2, "0")}m:${String(s).padStart(2, "0")}s`;
}

export function Header() {
  const { filters, setProtocol, isCapturing, setIsCapturing } =
    useSnifferStore();
  const [uptime, setUptime] = useState(0);
  const [startTime] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setUptime(Date.now() - startTime), 1000);
    return () => clearInterval(id);
  }, [startTime]);

  return (
    <header className="bg-card border-b border-cyan-900/60 px-4 py-3 flex items-center justify-between gap-4 flex-shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2">
          <Radio
            size={18}
            className={cn(
              "text-green-400 animate-pulse-live flex-shrink-0",
              isCapturing && "text-green-400",
              !isCapturing && "text-muted-foreground",
            )}
          />
          <h1
            className={cn(
              "font-mono text-sm font-bold tracking-[0.2em] uppercase transition-colors duration-300",
              isCapturing
                ? "text-green-400 [text-shadow:0_0_12px_var(--tw-shadow-color)] shadow-green-500/80"
                : "text-muted-foreground",
            )}
          >
            NET SNIFFER
          </h1>
          <span className="font-mono text-xs text-cyan-400/70 tracking-wider hidden sm:inline">
            v1.0
          </span>
        </div>

        {isCapturing && (
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </span>
            <span className="font-mono text-xs text-green-400 tracking-widest animate-pulse">
              LIVE
            </span>
          </div>
        )}
      </div>

      {/* Protocol Filters */}
      <fieldset className="flex items-center gap-1.5 border-0 p-0 m-0">
        <legend className="sr-only">Protocol filter</legend>
        {PROTOCOLS.map((proto) => (
          <button
            key={proto}
            type="button"
            data-ocid={`header.protocol_filter.${proto.toLowerCase()}`}
            onClick={() => setProtocol(proto)}
            className={cn(
              "font-mono text-xs tracking-widest px-3 py-1.5 border rounded-sm transition-all duration-200 cursor-pointer",
              filters.protocol === proto
                ? proto === "TCP"
                  ? "border-cyan-400 text-cyan-400 bg-cyan-950/50 shadow-[0_0_8px_rgba(34,211,238,0.3)]"
                  : proto === "UDP"
                    ? "border-green-400 text-green-400 bg-green-950/50 shadow-[0_0_8px_rgba(34,197,94,0.3)]"
                    : proto === "ICMP"
                      ? "border-yellow-400 text-yellow-400 bg-yellow-950/50 shadow-[0_0_8px_rgba(234,179,8,0.3)]"
                      : "border-cyan-500/80 text-cyan-300 bg-cyan-950/30 shadow-[0_0_8px_rgba(34,211,238,0.2)]"
                : "border-muted-foreground/30 text-muted-foreground hover:border-cyan-700/60 hover:text-cyan-400/70",
            )}
          >
            {proto}
          </button>
        ))}
      </fieldset>

      {/* Right controls */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-ocid="header.capture_toggle"
          onClick={() => setIsCapturing(!isCapturing)}
          className={cn(
            "font-mono text-xs tracking-widest h-8 border rounded-sm transition-all duration-200",
            isCapturing
              ? "border-red-500/70 text-red-400 bg-red-950/30 hover:bg-red-950/50"
              : "border-green-500/70 text-green-400 bg-green-950/30 hover:bg-green-950/50 shadow-[0_0_8px_rgba(34,197,94,0.2)]",
          )}
        >
          <Activity size={12} className="mr-1.5" />
          {isCapturing ? "STOP" : "START"}
        </Button>

        <div className="font-mono text-xs text-muted-foreground tracking-widest hidden md:block">
          UPTIME: <span className="text-cyan-400">{formatUptime(uptime)}</span>
        </div>
      </div>
    </header>
  );
}
