import { createActor } from "@/backend";
import type { Anomaly } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";

export function useAnomalies() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<Anomaly[]>({
    queryKey: ["anomalies"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAnomalies();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 3000,
    staleTime: 1000,
  });
}
