import { createActor } from "@/backend";
import { AnomalyFeed } from "@/components/AnomalyFeed";
import { PacketFeed } from "@/components/PacketFeed";
import { ProtocolChart } from "@/components/ProtocolChart";
import { StatsBar } from "@/components/StatsBar";
import { TopTalkers } from "@/components/TopTalkers";
import { useAnomalies } from "@/hooks/useAnomalies";
import { usePackets } from "@/hooks/usePackets";
import { useStats } from "@/hooks/useStats";
import { useSnifferStore } from "@/store/snifferStore";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function DashboardPage() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  const { data: packets = [], isLoading: packetsLoading } = usePackets();
  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: anomalies = [], isLoading: anomaliesLoading } = useAnomalies();
  const { isCapturing } = useSnifferStore();

  async function handleClear() {
    if (!actor) return;
    await actor.clearPackets();
    queryClient.invalidateQueries({ queryKey: ["packets"] });
    queryClient.invalidateQueries({ queryKey: ["stats"] });
    queryClient.invalidateQueries({ queryKey: ["anomalies"] });
    toast.success("Packet log cleared", {
      className: "font-mono text-xs border-green-500/40",
    });
  }

  return (
    <div className="h-full flex flex-col gap-3" data-ocid="dashboard.page">
      {/* Stats Bar */}
      <StatsBar stats={stats} loading={statsLoading} />

      {/* Main Grid: left=packet feed, right=chart+talkers+anomalies */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-3 min-h-0">
        {/* Left: Packet Feed */}
        <PacketFeed
          packets={packets}
          isLoading={packetsLoading}
          isCapturing={isCapturing}
          onClear={handleClear}
        />

        {/* Right Column */}
        <div className="flex flex-col gap-3 min-h-0">
          <ProtocolChart stats={stats} loading={statsLoading} />
          <TopTalkers stats={stats} loading={statsLoading} />
          <AnomalyFeed anomalies={anomalies} loading={anomaliesLoading} />
        </div>
      </div>
    </div>
  );
}
