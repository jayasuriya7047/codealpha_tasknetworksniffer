import { Header } from "@/components/Header";
import { Toaster } from "@/components/ui/sonner";
import { useCaptureLoop } from "@/hooks/useCapture";

interface LayoutProps {
  children: React.ReactNode;
}

function CaptureLoopBridge() {
  useCaptureLoop();
  return null;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground overflow-hidden bg-scanlines">
      <CaptureLoopBridge />
      <Header />
      <main className="flex-1 overflow-auto p-4">{children}</main>
      <footer className="bg-card border-t border-cyan-900/40 px-4 py-2 flex items-center justify-between flex-shrink-0">
        <div className="font-mono text-xs text-muted-foreground tracking-wider">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            caffeine.ai
          </a>
        </div>
        <div className="font-mono text-xs text-muted-foreground/50 tracking-widest">
          NET SNIFFER v1.0
        </div>
      </footer>
      <Toaster
        position="bottom-right"
        toastOptions={{ className: "font-mono text-xs" }}
      />
    </div>
  );
}
