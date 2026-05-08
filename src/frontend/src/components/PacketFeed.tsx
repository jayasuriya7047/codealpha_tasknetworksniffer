import { FilterControls } from "@/components/FilterControls";
import { ProtocolBadge } from "@/components/ProtocolBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Packet } from "@/types";
import { Trash2, Wifi } from "lucide-react";
import { useEffect, useRef } from "react";

function formatTime(ts: bigint): string {
  const ms = Number(ts);
  const d = new Date(ms);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  const msStr = String(d.getMilliseconds()).padStart(3, "0");
  return `${hh}:${mm}:${ss}.${msStr}`;
}

function formatPayload(payload: string): string {
  if (!payload) return "—";
  return payload.length > 44 ? `${payload.slice(0, 44)}…` : payload;
}

interface PacketRowProps {
  packet: Packet;
  index: number;
}

function PacketRow({ packet, index }: PacketRowProps) {
  const proto = packet.protocol;
  const borderColor =
    proto === "TCP"
      ? "border-l-2 border-l-cyan-500/60"
      : proto === "UDP"
        ? "border-l-2 border-l-green-500/60"
        : proto === "ICMP"
          ? "border-l-2 border-l-yellow-500/60"
          : "border-l-2 border-l-border";
  const hoverColor =
    proto === "TCP"
      ? "hover:bg-cyan-950/20"
      : proto === "UDP"
        ? "hover:bg-green-950/15"
        : proto === "ICMP"
          ? "hover:bg-yellow-950/15"
          : "hover:bg-muted/20";

  return (
    <tr
      data-ocid={`packets.item.${index + 1}`}
      className={cn("grid-border transition-colors duration-100", hoverColor)}
    >
      <td className={cn("px-3 py-1.5", borderColor)}>
        <ProtocolBadge protocol={proto} />
      </td>
      <td className="px-3 py-1.5 font-mono text-xs text-foreground/90 whitespace-nowrap">
        {packet.srcIp}
      </td>
      <td className="px-3 py-1.5 font-mono text-xs text-foreground/70 whitespace-nowrap">
        {packet.dstIp}
      </td>
      <td className="px-3 py-1.5 font-mono text-xs text-muted-foreground/80 whitespace-nowrap tabular-nums">
        {Number(packet.srcPort)}{" "}
        <span className="text-muted-foreground/40">→</span>{" "}
        {Number(packet.dstPort)}
      </td>
      <td className="px-3 py-1.5 font-mono text-xs text-cyan-300/60 max-w-[180px] truncate">
        {formatPayload(packet.payload)}
      </td>
      <td className="px-3 py-1.5 font-mono text-xs text-muted-foreground/50 whitespace-nowrap text-right tabular-nums">
        {formatTime(packet.timestamp)}
      </td>
    </tr>
  );
}

const TABLE_HEADERS = [
  "PROTOCOL",
  "SRC IP",
  "DST IP",
  "PORTS",
  "PAYLOAD",
  "TIME",
] as const;

const SKELETON_ROWS = ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8"] as const;

interface PacketFeedProps {
  packets: Packet[];
  isLoading: boolean;
  isCapturing: boolean;
  onClear: () => void;
}

export function PacketFeed({
  packets,
  isLoading,
  isCapturing,
  onClear,
}: PacketFeedProps) {
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tableRef.current && isCapturing && packets.length > 0) {
      tableRef.current.scrollTop = tableRef.current.scrollHeight;
    }
  }, [packets.length, isCapturing]);

  return (
    <div
      className="bg-card border border-cyan-900/40 rounded-sm flex flex-col min-h-0 overflow-hidden shadow-[0_0_12px_rgba(34,211,238,0.05)]"
      data-ocid="packets.panel"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-cyan-900/40 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Wifi
            size={14}
            className={cn(
              "transition-colors duration-300",
              isCapturing ? "text-green-400" : "text-muted-foreground/50",
            )}
          />
          <span className="font-mono text-xs font-bold text-foreground tracking-[0.15em] uppercase">
            Live Packet Capture
          </span>
          {packets.length > 0 && (
            <Badge
              variant="outline"
              className="font-mono text-xs border-cyan-700/50 text-cyan-400 h-5 px-1.5 tabular-nums"
            >
              {packets.length}
            </Badge>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          data-ocid="packets.clear_button"
          onClick={onClear}
          className="font-mono text-xs text-muted-foreground/50 hover:text-red-400 h-7 px-2 gap-1 transition-colors duration-200"
        >
          <Trash2 size={11} />
          CLEAR
        </Button>
      </div>

      {/* Filter Controls */}
      <FilterControls />

      {/* Table Body */}
      <div ref={tableRef} className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="p-4 space-y-2" data-ocid="packets.loading_state">
            {SKELETON_ROWS.map((sk) => (
              <Skeleton key={sk} className="h-7 w-full bg-muted/30" />
            ))}
          </div>
        ) : packets.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center h-full py-16 gap-3"
            data-ocid="packets.empty_state"
          >
            <Wifi size={36} className="text-muted-foreground/20" />
            <p className="font-mono text-sm text-muted-foreground/40 tracking-[0.2em]">
              NO PACKETS CAPTURED
            </p>
            <p className="font-mono text-xs text-muted-foreground/25 tracking-wider">
              Press START to begin capture
            </p>
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0 bg-card/95 backdrop-blur-sm z-10">
              <tr className="border-b border-cyan-900/40">
                {TABLE_HEADERS.map((col) => (
                  <th
                    key={col}
                    className="px-3 py-2 text-left font-mono text-xs text-muted-foreground/50 tracking-[0.15em] font-normal"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {packets.map((p, i) => (
                <PacketRow key={Number(p.id)} packet={p} index={i} />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
