// Shared types matching Motoko backend exports

export interface Packet {
  id: bigint;
  srcIp: string;
  dstIp: string;
  protocol: string;
  srcPort: bigint;
  dstPort: bigint;
  payload: string;
  timestamp: bigint;
}

export interface Stats {
  totalPackets: bigint;
  tcpCount: bigint;
  udpCount: bigint;
  icmpCount: bigint;
  packetsPerSec: number;
  topTalkers: [string, bigint][];
}

export interface Anomaly {
  ip: string;
  count: bigint;
  windowStart: bigint;
  message: string;
}

export type Protocol = "TCP" | "UDP" | "ICMP" | "ALL";

export interface SnifferFilters {
  protocol: Protocol;
  srcIp: string;
  port: number | null;
}
