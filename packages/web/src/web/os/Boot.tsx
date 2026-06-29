import { useEffect, useState } from "react";
import { MangoLogo } from "./Logo";

export function Boot({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const dur = 1500;
    let raf = 0;
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / dur);
      setProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setTimeout(onDone, 200);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center gap-8 fade-in"
      style={{ background: "var(--os-bg)" }}
    >
      <div className="flex flex-col items-center gap-4">
        <MangoLogo size={72} />
        <div className="text-[20px] font-bold tracking-tight" style={{ color: "var(--os-text)" }}>
          UthLmaan <span style={{ color: "var(--os-accent)" }}>OS</span>
        </div>
      </div>
      <div className="w-48 h-[3px] rounded-full overflow-hidden" style={{ background: "var(--os-surface-2)" }}>
        <div
          className="h-full rounded-full"
          style={{ width: `${progress * 100}%`, background: "var(--os-accent)", transition: "width 80ms linear" }}
        />
      </div>
    </div>
  );
}
