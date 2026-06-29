import { useEffect, useRef, useState } from "react";
import { Cpu, MemoryStick, HardDrive, Activity } from "lucide-react";
import type { AppProps } from "../os/registry";
import { useWindowStore } from "../os/stores/windowStore";
import { getApp } from "../os/registry";

interface Sample {
  cpu: number;
  mem: number;
}

const PROCS = [
  "uthwm",
  "uthsh",
  "compositor",
  "fs-daemon",
  "ai-bridge",
  "net-manager",
  "audio-server",
];

export default function SystemMonitor(_props: AppProps) {
  const [hist, setHist] = useState<Sample[]>([]);
  const [cpu, setCpu] = useState(12);
  const [mem, setMem] = useState(38);
  const windows = useWindowStore((s) => s.windows);
  const close = useWindowStore((s) => s.close);
  const raf = useRef(0);

  useEffect(() => {
    const t = setInterval(() => {
      // simulate load influenced by open windows
      const base = 8 + windows.length * 6;
      const c = Math.min(98, base + Math.random() * 18);
      const m = Math.min(95, 30 + windows.length * 7 + Math.random() * 10);
      setCpu(Math.round(c));
      setMem(Math.round(m));
      setHist((h) => [...h.slice(-40), { cpu: c, mem: m }]);
    }, 1000);
    return () => clearInterval(t);
  }, [windows.length]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // build window-process list
  const procRows = [
    ...PROCS.map((name) => ({
      name,
      cpu: Math.round(Math.random() * 4),
      mem: Math.round(20 + Math.random() * 40),
      winId: null as string | null,
    })),
    ...windows.map((w) => ({
      name: getApp(w.appKey)?.name ?? w.appKey,
      cpu: Math.round(2 + Math.random() * 12),
      mem: Math.round(40 + Math.random() * 80),
      winId: w.id,
    })),
  ];

  return (
    <div className="h-full flex flex-col p-4 gap-4 overflow-y-auto">
      <div className="grid grid-cols-3 gap-3">
        <Stat icon={<Cpu size={16} />} label="CPU" value={`${cpu}%`} pct={cpu} color="#3FB950" />
        <Stat icon={<MemoryStick size={16} />} label="Memory" value={`${mem}%`} pct={mem} color="#58A6FF" />
        <Stat icon={<HardDrive size={16} />} label="Disk" value="42%" pct={42} color="#F5A524" />
      </div>

      {/* graph */}
      <div
        className="rounded-lg p-3"
        style={{ background: "var(--os-surface-2)", border: "1px solid var(--os-border)" }}
      >
        <div className="text-[12px] mb-2 flex items-center gap-1.5" style={{ color: "var(--os-text-dim)" }}>
          <Activity size={13} /> CPU history
        </div>
        <svg width="100%" height="80" viewBox="0 0 400 80" preserveAspectRatio="none">
          <polyline
            points={hist.map((s, i) => `${(i / 40) * 400},${80 - (s.cpu / 100) * 80}`).join(" ")}
            fill="none"
            stroke="#3FB950"
            strokeWidth="1.5"
          />
          <polyline
            points={hist.map((s, i) => `${(i / 40) * 400},${80 - (s.mem / 100) * 80}`).join(" ")}
            fill="none"
            stroke="#58A6FF"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* process table */}
      <div className="rounded-lg overflow-hidden" style={{ border: "1px solid var(--os-border)" }}>
        <div
          className="grid grid-cols-[1fr_60px_60px_60px] px-3 h-8 items-center text-[12px]"
          style={{ background: "var(--os-bg-2)", color: "var(--os-text-mute)" }}
        >
          <span>Process</span>
          <span className="text-right">CPU</span>
          <span className="text-right">MEM</span>
          <span className="text-right">Action</span>
        </div>
        {procRows.map((p, i) => (
          <div
            key={i}
            className="grid grid-cols-[1fr_60px_60px_60px] px-3 h-9 items-center text-[13px]"
            style={{ borderTop: "1px solid var(--os-border)", color: "var(--os-text)" }}
          >
            <span className="truncate">{p.name}</span>
            <span className="text-right" style={{ color: "var(--os-text-dim)" }}>
              {p.cpu}%
            </span>
            <span className="text-right" style={{ color: "var(--os-text-dim)" }}>
              {p.mem}MB
            </span>
            <span className="text-right">
              {p.winId ? (
                <button onClick={() => close(p.winId!)} className="text-[12px]" style={{ color: "var(--os-red)" }}>
                  Kill
                </button>
              ) : (
                <span style={{ color: "var(--os-text-mute)" }}>—</span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  pct,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  pct: number;
  color: string;
}) {
  return (
    <div className="rounded-lg p-3" style={{ background: "var(--os-surface-2)", border: "1px solid var(--os-border)" }}>
      <div className="flex items-center gap-1.5 text-[12px] mb-2" style={{ color: "var(--os-text-dim)" }}>
        <span style={{ color }}>{icon}</span>
        {label}
      </div>
      <div className="text-[22px] font-semibold mb-2" style={{ color: "var(--os-text)" }}>
        {value}
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--os-bg)" }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}
