import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Stats } from "@/types";
import { TrendingUp, Zap } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  color: string;
  glowColor: string;
  loading?: boolean;
  ocid: string;
}

function StatCard({
  label,
  value,
  color,
  glowColor,
  loading,
  ocid,
}: StatCardProps) {
  return (
    <div
      data-ocid={ocid}
      className={cn(
        "bg-card border rounded-sm px-4 py-3 flex flex-col gap-1 relative overflow-hidden",
        glowColor,
      )}
    >
      {/* Corner accent */}
      <div
        className={cn(
          "absolute top-0 right-0 w-8 h-0.5",
          color === "text-cyan-400" && "bg-cyan-400/40",
          color === "text-green-400" && "bg-green-400/40",
          color === "text-yellow-400" && "bg-yellow-400/40",
          color === "text-foreground" && "bg-cyan-400/20",
        )}
      />
      <span className="font-mono text-xs text-muted-foreground/70 tracking-[0.2em] uppercase">
        {label}
      </span>
      {loading ? (
        <Skeleton className="h-7 w-24 bg-muted/40" />
      ) : (
        <span
          className={cn(
            "font-mono text-2xl font-bold tracking-tight leading-none",
            color,
          )}
        >
          {value}
        </span>
      )}
    </div>
  );
}

interface StatsBarProps {
  stats: Stats | undefined;
  loading: boolean;
}

export function StatsBar({ stats, loading }: StatsBarProps) {
  const totalPackets = stats
    ? Number(stats.totalPackets).toLocaleString()
    : "—";
  const pktPerSec = stats ? stats.packetsPerSec.toFixed(1) : "—";
  const tcpCount = stats ? Number(stats.tcpCount).toLocaleString() : "—";
  const udpCount = stats ? Number(stats.udpCount).toLocaleString() : "—";
  const icmpCount = stats ? Number(stats.icmpCount).toLocaleString() : "—";

  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
      data-ocid="stats.bar"
    >
      <StatCard
        ocid="stats.total_packets"
        label="TOTAL PKTS"
        value={totalPackets}
        color="text-foreground"
        glowColor="border-cyan-900/50"
        loading={loading}
      />
      <StatCard
        ocid="stats.packets_per_sec"
        label="PKTS / SEC"
        value={pktPerSec}
        color="text-cyan-300"
        glowColor="border-cyan-700/40 shadow-[0_0_6px_rgba(34,211,238,0.08)]"
        loading={loading}
      />
      <StatCard
        ocid="stats.tcp_count"
        label="TCP"
        value={tcpCount}
        color="text-cyan-400"
        glowColor="border-cyan-600/40 shadow-[0_0_8px_rgba(34,211,238,0.12)]"
        loading={loading}
      />
      <StatCard
        ocid="stats.udp_count"
        label="UDP"
        value={udpCount}
        color="text-green-400"
        glowColor="border-green-700/40 shadow-[0_0_8px_rgba(34,197,94,0.12)]"
        loading={loading}
      />
      <StatCard
        ocid="stats.icmp_count"
        label="ICMP"
        value={icmpCount}
        color="text-yellow-400"
        glowColor="border-yellow-700/40 shadow-[0_0_8px_rgba(234,179,8,0.12)]"
        loading={loading}
      />
    </div>
  );
}
