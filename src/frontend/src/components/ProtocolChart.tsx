import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Stats } from "@/types";
import { BarChart2 } from "lucide-react";

const CHART_SLOTS = ["c0", "c1", "c2", "c3", "c4", "c5"] as const;

const LEGEND_ITEMS = [
  { label: "TCP", color: "bg-cyan-400", textColor: "text-cyan-400" },
  { label: "UDP", color: "bg-green-400", textColor: "text-green-400" },
  { label: "ICMP", color: "bg-yellow-400", textColor: "text-yellow-400" },
] as const;

const SLOT_FACTORS = [0.4, 0.53, 0.62, 0.75, 0.88, 1.0] as const;

interface BarChartProps {
  stats: Stats;
}

function RealtimeBarChart({ stats }: BarChartProps) {
  const tcpVal = Number(stats.tcpCount);
  const udpVal = Number(stats.udpCount);
  const icmpVal = Number(stats.icmpCount);
  const maxVal = Math.max(tcpVal + udpVal + icmpVal, 1);

  return (
    <div className="h-full flex flex-col gap-3">
      {/* Y-axis ticks + bars */}
      <div className="flex-1 flex items-end gap-1.5 min-h-0 relative">
        {/* Horizontal grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-0">
          {["100%", "75%", "50%", "25%", "0%"].map((tick) => (
            <div key={tick} className="flex items-center gap-1">
              <span className="font-mono text-[9px] text-muted-foreground/30 w-5 text-right leading-none">
                {tick}
              </span>
              <div className="flex-1 border-t border-dashed border-cyan-900/20" />
            </div>
          ))}
        </div>

        {/* Stacked bars */}
        <div className="flex-1 flex items-end gap-1.5 pl-6 h-full">
          {CHART_SLOTS.map((slotKey, i) => {
            const factor = SLOT_FACTORS[i] ?? 1.0;
            const tV = Math.round(tcpVal * factor);
            const uV = Math.round(udpVal * factor);
            const iV = Math.round(icmpVal * factor);
            const slotTotal = tV + uV + iV || 1;
            const slotPct = (slotTotal / maxVal) * 100;

            return (
              <div
                key={slotKey}
                className="flex-1 flex flex-col justify-end gap-px min-w-0"
                style={{ height: `${Math.max(slotPct, 5)}%` }}
              >
                <div
                  className="bg-yellow-400/75 transition-all duration-500 ease-out"
                  style={{
                    height: `${(iV / slotTotal) * 100}%`,
                    minHeight: iV > 0 ? 2 : 0,
                  }}
                />
                <div
                  className="bg-green-400/75 transition-all duration-500 ease-out"
                  style={{
                    height: `${(uV / slotTotal) * 100}%`,
                    minHeight: uV > 0 ? 2 : 0,
                  }}
                />
                <div
                  className="bg-cyan-400/75 rounded-t-sm transition-all duration-500 ease-out"
                  style={{
                    height: `${(tV / slotTotal) * 100}%`,
                    minHeight: tV > 0 ? 2 : 0,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 justify-center flex-shrink-0">
        {LEGEND_ITEMS.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <div
              className={cn("w-2 h-2 rounded-none flex-shrink-0", item.color)}
            />
            <span className={cn("font-mono text-xs", item.textColor)}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface ProtocolChartProps {
  stats: Stats | undefined;
  loading: boolean;
}

export function ProtocolChart({ stats, loading }: ProtocolChartProps) {
  return (
    <div
      className="bg-card border border-cyan-900/40 rounded-sm p-4 flex flex-col gap-3 shadow-[0_0_12px_rgba(34,211,238,0.04)]"
      style={{ height: "240px" }}
      data-ocid="distribution.panel"
    >
      <div className="flex items-center gap-2 flex-shrink-0">
        <BarChart2 size={13} className="text-cyan-400/70" />
        <span className="font-mono text-xs font-bold text-foreground tracking-[0.15em] uppercase">
          Real Time Distribution
        </span>
      </div>

      {loading ? (
        <div
          className="flex-1 flex flex-col gap-1 min-h-0"
          data-ocid="distribution.loading_state"
        >
          <Skeleton className="flex-1 w-full bg-muted/20" />
          <div className="flex gap-3 justify-center">
            <Skeleton className="h-3 w-12 bg-muted/20" />
            <Skeleton className="h-3 w-12 bg-muted/20" />
            <Skeleton className="h-3 w-14 bg-muted/20" />
          </div>
        </div>
      ) : !stats ? (
        <div
          className="flex-1 flex items-center justify-center"
          data-ocid="distribution.empty_state"
        >
          <p className="font-mono text-xs text-muted-foreground/30 tracking-widest">
            NO DATA
          </p>
        </div>
      ) : (
        <div className="flex-1 min-h-0">
          <RealtimeBarChart stats={stats} />
        </div>
      )}
    </div>
  );
}
