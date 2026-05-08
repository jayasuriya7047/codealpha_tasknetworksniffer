import { createActor } from "@/backend";
import { useSnifferStore } from "@/store/snifferStore";
import type { Packet } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";

export function usePackets() {
  const { actor, isFetching } = useActor(createActor);
  const { filters } = useSnifferStore();

  return useQuery<Packet[]>({
    queryKey: ["packets", filters.protocol, filters.srcIp, filters.port],
    queryFn: async () => {
      if (!actor) return [];
      const protocol = filters.protocol === "ALL" ? null : filters.protocol;
      const srcIp = filters.srcIp.trim() || null;
      const port = filters.port !== null ? BigInt(filters.port) : null;
      return actor.getPackets(BigInt(200), BigInt(0), protocol, srcIp, port);
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 2000,
    staleTime: 500,
  });
}
