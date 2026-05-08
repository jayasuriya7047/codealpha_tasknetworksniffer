import { cn } from "@/lib/utils";

interface ProtocolBadgeProps {
  protocol: string;
  className?: string;
}

const PROTOCOL_CONFIG: Record<string, { label: string; classes: string }> = {
  TCP: {
    label: "TCP",
    classes:
      "text-cyan-400 border-cyan-500/60 bg-cyan-950/40 shadow-[0_0_6px_rgba(34,211,238,0.2)]",
  },
  UDP: {
    label: "UDP",
    classes:
      "text-green-400 border-green-500/60 bg-green-950/40 shadow-[0_0_6px_rgba(34,197,94,0.2)]",
  },
  ICMP: {
    label: "ICMP",
    classes:
      "text-yellow-400 border-yellow-500/60 bg-yellow-950/40 shadow-[0_0_6px_rgba(234,179,8,0.2)]",
  },
};

export function ProtocolBadge({ protocol, className }: ProtocolBadgeProps) {
  const config = PROTOCOL_CONFIG[protocol] ?? {
    label: protocol,
    classes: "text-foreground border-border bg-muted/40",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center px-2 py-0.5 text-xs font-mono font-bold tracking-widest border rounded-sm min-w-[3.5rem]",
        config.classes,
        className,
      )}
    >
      {config.label}
    </span>
  );
}
