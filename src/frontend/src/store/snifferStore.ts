import type { Anomaly, Packet, Protocol, SnifferFilters, Stats } from "@/types";
import { create } from "zustand";

interface SnifferState {
  packets: Packet[];
  stats: Stats | null;
  anomalies: Anomaly[];
  filters: SnifferFilters;
  isCapturing: boolean;
  captureInterval: number;

  setPackets: (packets: Packet[]) => void;
  setStats: (stats: Stats) => void;
  setAnomalies: (anomalies: Anomaly[]) => void;
  setProtocol: (protocol: Protocol) => void;
  setSrcIp: (srcIp: string) => void;
  setPort: (port: number | null) => void;
  setIsCapturing: (isCapturing: boolean) => void;
  setCaptureInterval: (interval: number) => void;
  resetFilters: () => void;
}

const DEFAULT_FILTERS: SnifferFilters = {
  protocol: "ALL",
  srcIp: "",
  port: null,
};

export const useSnifferStore = create<SnifferState>((set) => ({
  packets: [],
  stats: null,
  anomalies: [],
  filters: { ...DEFAULT_FILTERS },
  isCapturing: false,
  captureInterval: 2000,

  setPackets: (packets) => set({ packets }),
  setStats: (stats) => set({ stats }),
  setAnomalies: (anomalies) => set({ anomalies }),
  setProtocol: (protocol) =>
    set((state) => ({ filters: { ...state.filters, protocol } })),
  setSrcIp: (srcIp) =>
    set((state) => ({ filters: { ...state.filters, srcIp } })),
  setPort: (port) => set((state) => ({ filters: { ...state.filters, port } })),
  setIsCapturing: (isCapturing) => set({ isCapturing }),
  setCaptureInterval: (captureInterval) => set({ captureInterval }),
  resetFilters: () => set({ filters: { ...DEFAULT_FILTERS } }),
}));
