import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Stats } from "@/types";
import { Users } from "lucide-react";

const TALKER_COLORS = [
  { dot: "bg-cyan-400", bar: "bg-cyan-400/60", text: "text-cyan-400" },
  { dot: "bg-green-400", bar: "bg-green-400/60", text: "text-green-400" },
  { dot: "bg-yellow-400", bar: "bg-yellow-400/60", text: "text-yellow-400" },
  { dot: "bg-orange-400", bar: "bg-orange-400/60", text: "text-orange-400" },
  { dot: "bg-purple-400", bar: "bg-purple-400/60", text: "text-purple-400" },
] as const;

const SKELETON_ITEMS = ["t1", "t2", "t3", "t4", "t5"] as const;

interface TopTalkersProps {
  stats: Stats | undefined;
  loading: boolean;
}

export function TopTalkers({ stats, loading }: TopTalkersProps) {
  const topTalkers = stats?.topTalkers.slice(0, 5) ?? [];
  const maxCount = topTalkers.length > 0 ? Number(topTalkers[0][1]) : 1;

  return (
    <div
      className="bg-card border border-cyan-900/40 rounded-sm p-4 flex flex-col gap-3 shadow-[0_0_12px_rgba(34,211,238,0.04)]"
      data-ocid="top_talkers.panel"
    >
      <div className="flex items-center gap-2 flex-shrink-0">
        <Users size={13} className="text-cyan-400/70" />
        <span className="font-mono text-xs font-bold text-foreground tracking-[0.15em] uppercase">
          Top Talkers
        </span>
      </div>

      {loading ? (
        <div className="space-y-3" data-ocid="top_talkers.loading_state">
          {SKELETON_ITEMS.map((sk) => (
            <div key={sk} className="space-y-1">
              <Skeleton className="h-3 w-32 bg-muted/30" />
              <Skeleton className="h-2 w-full bg-muted/20" />
            </div>
          ))}
        </div>
      ) : topTalkers.length === 0 ? (
        <p
          className="font-mono text-xs text-muted-foreground/30 tracking-[0.15em]"
          data-ocid="top_talkers.empty_state"
        >
          NO DATA
        </p>
      ) : (
        <div className="space-y-3">
          {/* Column headers */}
          <div className="flex justify-between font-mono text-xs text-muted-foreground/40 tracking-[0.15em] border-b border-cyan-900/30 pb-1.5">
            <span>IP ADDRESS</span>
            <span>PKTS</span>
          </div>

          {topTalkers.map(([ip, count], i) => {
            const colorSet = TALKER_COLORS[i] ?? TALKER_COLORS[4];
            const pct = (Number(count) / maxCount) * 100;

            return (
              <div
                key={ip}
                data-ocid={`top_talkers.item.${i + 1}`}
                className="space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={cn(
                        "w-1.5 h-1.5 rounded-full flex-shrink-0",
                        colorSet.dot,
                      )}
                    />
                    <span className="font-mono text-xs text-foreground/80 truncate tabular-nums">
                      {ip}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "font-mono text-xs flex-shrink-0 tabular-nums",
                      colorSet.text,
                    )}
                  >
                    {Number(count).toLocaleString()}
                  </span>
                </div>
                {/* Horizontal bar */}
                <div className="w-full h-1 bg-muted/20 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-700 ease-out",
                      colorSet.bar,
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
