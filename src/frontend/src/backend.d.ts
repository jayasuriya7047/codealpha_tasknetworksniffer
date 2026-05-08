import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Stats {
    udpCount: bigint;
    topTalkers: Array<[string, bigint]>;
    tcpCount: bigint;
    packetsPerSec: number;
    totalPackets: bigint;
    icmpCount: bigint;
}
export interface Packet {
    id: bigint;
    protocol: string;
    dstPort: bigint;
    srcPort: bigint;
    srcIp: string;
    timestamp: bigint;
    dstIp: string;
    payload: string;
}
export interface Anomaly {
    ip: string;
    count: bigint;
    windowStart: bigint;
    message: string;
}
export interface backendInterface {
    clearPackets(): Promise<void>;
    generatePackets(count: bigint): Promise<bigint>;
    getAnomalies(): Promise<Array<Anomaly>>;
    getPackets(limit: bigint, offset: bigint, protocol: string | null, srcIp: string | null, port: bigint | null): Promise<Array<Packet>>;
    getStats(): Promise<Stats>;
}
