import { createActor } from "@/backend";
import { useSnifferStore } from "@/store/snifferStore";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

export function useGeneratePackets() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation<bigint, Error, bigint>({
    mutationFn: async (count: bigint) => {
      if (!actor) return BigInt(0);
      return actor.generatePackets(count);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["packets"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      queryClient.invalidateQueries({ queryKey: ["anomalies"] });
    },
  });
}

export function useCaptureLoop() {
  const { isCapturing, captureInterval } = useSnifferStore();
  const { mutate: generate } = useGeneratePackets();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isCapturing) {
      // Generate immediately on start
      generate(BigInt(20));
      intervalRef.current = setInterval(() => {
        generate(BigInt(20));
      }, captureInterval);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isCapturing, captureInterval, generate]);
}
