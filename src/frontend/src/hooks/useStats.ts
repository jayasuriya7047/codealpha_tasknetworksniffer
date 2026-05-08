import { createActor } from "@/backend";
import type { Stats } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";

export function useStats() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<Stats>({
    queryKey: ["stats"],
    queryFn: async () => {
      if (!actor) {
        return {
          totalPackets: BigInt(0),
          tcpCount: BigInt(0),
          udpCount: BigInt(0),
          icmpCount: BigInt(0),
          packetsPerSec: 0,
          topTalkers: [] as [string, bigint][],
        };
      }
      return actor.getStats();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 2000,
    staleTime: 500,
  });
}
