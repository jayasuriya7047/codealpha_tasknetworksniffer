import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Anomaly } from "@/types";
import { AlertTriangle, ShieldCheck } from "lucide-react";

const SKELETON_ALERTS = ["a1", "a2", "a3"] as const;

function AnomalyCard({ anomaly, index }: { anomaly: Anomaly; index: number }) {
  return (
    <div
      data-ocid={`anomalies.item.${index + 1}`}
      className="border border-red-500/40 bg-red-950/25 rounded-sm p-3 shadow-[0_0_8px_rgba(239,68,68,0.12)] transition-all duration-200"
    >
      <div className="flex items-start gap-2">
        <AlertTriangle
          size={13}
          className="text-red-400 flex-shrink-0 mt-0.5"
          aria-hidden
        />
        <div className="min-w-0">
          <p className="font-mono text-xs font-bold text-red-400 tracking-widest">
            {anomaly.ip}
          </p>
          <p className="font-mono text-xs text-red-300/70 mt-0.5 break-words leading-relaxed">
            {anomaly.message}
          </p>
          <p className="font-mono text-[10px] text-muted-foreground/40 mt-1 tabular-nums">
            {Number(anomaly.count)} pkts in window
          </p>
        </div>
      </div>
    </div>
  );
}

interface AnomalyFeedProps {
  anomalies: Anomaly[];
  loading: boolean;
}

export function AnomalyFeed({ anomalies, loading }: AnomalyFeedProps) {
  return (
    <div
      className="bg-card border border-red-900/40 rounded-sm p-4 flex flex-col gap-3 flex-1 overflow-hidden shadow-[0_0_12px_rgba(239,68,68,0.05)] min-h-[160px]"
      data-ocid="anomalies.panel"
    >
      {/* Header */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <AlertTriangle size={13} className="text-red-400" aria-hidden />
        <span className="font-mono text-xs font-bold text-foreground tracking-[0.15em] uppercase">
          Anomaly Alert Feed
        </span>
        {anomalies.length > 0 && (
          <Badge
            variant="outline"
            className="font-mono text-xs border-red-700/50 text-red-400 h-5 px-1.5 ml-auto tabular-nums"
          >
            {anomalies.length}
          </Badge>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto space-y-2 pr-0.5">
        {loading ? (
          <div className="space-y-2" data-ocid="anomalies.loading_state">
            {SKELETON_ALERTS.map((sk) => (
              <Skeleton key={sk} className="h-14 w-full bg-muted/20" />
            ))}
          </div>
        ) : anomalies.length === 0 ? (
          <div
            className="flex flex-col items-center gap-2 py-4"
            data-ocid="anomalies.empty_state"
          >
            <ShieldCheck size={20} className="text-green-400/40" aria-hidden />
            <p className="font-mono text-xs text-muted-foreground/30 tracking-[0.15em] text-center">
              SYSTEM NOMINAL
            </p>
            <p className="font-mono text-[10px] text-muted-foreground/20 tracking-widest">
              NO ALERTS
            </p>
          </div>
        ) : (
          anomalies
            .slice(0, 20)
            .map((a, i) => (
              <AnomalyCard key={`${a.ip}-${i}`} anomaly={a} index={i} />
            ))
        )}
      </div>
    </div>
  );
}
