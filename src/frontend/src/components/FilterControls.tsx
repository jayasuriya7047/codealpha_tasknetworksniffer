import { Input } from "@/components/ui/input";
import { useSnifferStore } from "@/store/snifferStore";
import { Filter, Search } from "lucide-react";

export function FilterControls() {
  const { filters, setSrcIp, setPort } = useSnifferStore();

  return (
    <div
      className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-cyan-900/40 flex-shrink-0 bg-card/50"
      data-ocid="filters.bar"
    >
      <div className="flex items-center gap-1.5 min-w-0">
        <Search size={12} className="text-muted-foreground/50 flex-shrink-0" />
        <span className="font-mono text-xs text-muted-foreground/50 tracking-widest flex-shrink-0 hidden sm:inline">
          IP:
        </span>
        <Input
          type="text"
          placeholder="Filter by src IP..."
          value={filters.srcIp}
          onChange={(e) => setSrcIp(e.target.value)}
          data-ocid="filters.ip_input"
          className="font-mono text-xs h-7 bg-background/60 border-cyan-900/50 text-cyan-300 placeholder:text-muted-foreground/30 focus:border-cyan-500/70 focus:ring-0 focus:shadow-[0_0_6px_rgba(34,211,238,0.2)] w-40 transition-all duration-200"
        />
      </div>

      <div className="flex items-center gap-1.5 min-w-0">
        <Filter size={12} className="text-muted-foreground/50 flex-shrink-0" />
        <span className="font-mono text-xs text-muted-foreground/50 tracking-widest flex-shrink-0 hidden sm:inline">
          PORT:
        </span>
        <Input
          type="number"
          placeholder="Port..."
          value={filters.port ?? ""}
          onChange={(e) => {
            const val = e.target.value;
            setPort(val === "" ? null : Number(val));
          }}
          data-ocid="filters.port_input"
          min={0}
          max={65535}
          className="font-mono text-xs h-7 bg-background/60 border-cyan-900/50 text-cyan-300 placeholder:text-muted-foreground/30 focus:border-cyan-500/70 focus:ring-0 focus:shadow-[0_0_6px_rgba(34,211,238,0.2)] w-28 transition-all duration-200"
        />
      </div>

      {(filters.srcIp || filters.port !== null) && (
        <button
          type="button"
          onClick={() => {
            setSrcIp("");
            setPort(null);
          }}
          className="font-mono text-xs text-muted-foreground/50 hover:text-red-400 tracking-widest transition-colors duration-200"
          data-ocid="filters.clear_button"
        >
          [CLR]
        </button>
      )}
    </div>
  );
}
