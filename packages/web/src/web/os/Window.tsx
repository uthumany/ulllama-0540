import { Suspense, useRef, type ReactNode } from "react";
import { X, Minus, Square } from "lucide-react";
import { useWindowStore, type WinState } from "./stores/windowStore";
import { getApp, StubComponent } from "./registry";

const TOP_BAR = 28;
const DOCK = 56;

export function Window({ win }: { win: WinState }) {
  const { focus, close, minimize, toggleMaximize, move, resize, focused } = useWindowStore();
  const dragRef = useRef<{ startX: number; startY: number; ox: number; oy: number } | null>(null);
  const isFocused = focused === win.id;
  const app = getApp(win.appKey);

  const maximizedStyle = {
    left: DOCK,
    top: TOP_BAR,
    width: `calc(100vw - ${DOCK}px)`,
    height: `calc(100vh - ${TOP_BAR}px)`,
  };

  function onTitlePointerDown(e: React.PointerEvent) {
    if (win.maximized) return;
    focus(win.id);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, ox: win.x, oy: win.y };
  }
  function onTitlePointerMove(e: React.PointerEvent) {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const nx = Math.max(DOCK - win.w + 80, dragRef.current.ox + dx);
    const ny = Math.max(TOP_BAR, dragRef.current.oy + dy);
    move(win.id, nx, ny);
  }
  function onTitlePointerUp(e: React.PointerEvent) {
    dragRef.current = null;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  }

  function startResize(e: React.PointerEvent, dir: string) {
    e.stopPropagation();
    focus(win.id);
    const startX = e.clientX;
    const startY = e.clientY;
    const { x, y, w, h } = win;
    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      let nw = w,
        nh = h,
        nx = x,
        ny = y;
      if (dir.includes("e")) nw = Math.max(320, w + dx);
      if (dir.includes("s")) nh = Math.max(240, h + dy);
      if (dir.includes("w")) {
        nw = Math.max(320, w - dx);
        nx = x + (w - nw);
      }
      if (dir.includes("n")) {
        nh = Math.max(240, h - dy);
        ny = y + (h - nh);
      }
      resize(win.id, nw, nh, nx, ny);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  const Comp = app?.component ?? (app?.stub ? StubComponent : undefined);

  return (
    <div
      className="win-in absolute flex flex-col rounded-[10px] overflow-hidden"
      style={{
        ...(win.maximized
          ? maximizedStyle
          : { left: win.x, top: win.y, width: win.w, height: win.h }),
        zIndex: win.z,
        display: win.minimized ? "none" : "flex",
        background: "var(--os-surface)",
        border: `1px solid ${isFocused ? "var(--os-accent)" : "var(--os-border)"}`,
        boxShadow: isFocused ? "0 16px 50px rgba(0,0,0,.55)" : "0 8px 24px rgba(0,0,0,.35)",
      }}
      onMouseDown={() => focus(win.id)}
    >
      {/* title bar */}
      <div
        className="flex items-center h-9 px-3 shrink-0 cursor-default"
        style={{ background: "var(--os-bg-2)", borderBottom: "1px solid var(--os-border)" }}
        onPointerDown={onTitlePointerDown}
        onPointerMove={onTitlePointerMove}
        onPointerUp={onTitlePointerUp}
        onDoubleClick={() => toggleMaximize(win.id)}
      >
        <div className="flex items-center gap-2 group">
          <button
            onClick={(e) => {
              e.stopPropagation();
              close(win.id);
            }}
            className="w-3 h-3 rounded-full grid place-items-center"
            style={{ background: "var(--os-red)" }}
            title="Close"
          >
            <X size={8} className="opacity-0 group-hover:opacity-70 text-black" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              minimize(win.id);
            }}
            className="w-3 h-3 rounded-full grid place-items-center"
            style={{ background: "var(--os-yellow)" }}
            title="Minimize"
          >
            <Minus size={8} className="opacity-0 group-hover:opacity-70 text-black" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleMaximize(win.id);
            }}
            className="w-3 h-3 rounded-full grid place-items-center"
            style={{ background: "var(--os-green)" }}
            title="Maximize"
          >
            <Square size={7} className="opacity-0 group-hover:opacity-70 text-black" />
          </button>
        </div>
        <div
          className="flex-1 text-center text-[13px] truncate px-4"
          style={{ color: isFocused ? "var(--os-text-dim)" : "var(--os-text-mute)" }}
        >
          {win.title}
        </div>
        <div className="w-12" />
      </div>

      {/* body */}
      <div className="flex-1 min-h-0 relative allow-select" style={{ background: "var(--os-surface)" }}>
        <Suspense fallback={<LoadingBody />}>
          {Comp ? <Comp winId={win.id} props={win.props} /> : <MissingApp />}
        </Suspense>
      </div>

      {/* resize handles */}
      {!win.maximized && <ResizeHandles onStart={startResize} />}
    </div>
  );
}

function ResizeHandles({ onStart }: { onStart: (e: React.PointerEvent, dir: string) => void }) {
  const edge = "absolute z-10";
  return (
    <>
      <div className={`${edge} top-0 left-2 right-2 h-1 cursor-n-resize`} onPointerDown={(e) => onStart(e, "n")} />
      <div className={`${edge} bottom-0 left-2 right-2 h-1 cursor-s-resize`} onPointerDown={(e) => onStart(e, "s")} />
      <div className={`${edge} left-0 top-2 bottom-2 w-1 cursor-w-resize`} onPointerDown={(e) => onStart(e, "w")} />
      <div className={`${edge} right-0 top-2 bottom-2 w-1 cursor-e-resize`} onPointerDown={(e) => onStart(e, "e")} />
      <div className={`${edge} top-0 left-0 w-2 h-2 cursor-nw-resize`} onPointerDown={(e) => onStart(e, "nw")} />
      <div className={`${edge} top-0 right-0 w-2 h-2 cursor-ne-resize`} onPointerDown={(e) => onStart(e, "ne")} />
      <div className={`${edge} bottom-0 left-0 w-2 h-2 cursor-sw-resize`} onPointerDown={(e) => onStart(e, "sw")} />
      <div className={`${edge} bottom-0 right-0 w-2 h-2 cursor-se-resize`} onPointerDown={(e) => onStart(e, "se")} />
    </>
  );
}

function LoadingBody(): ReactNode {
  return (
    <div className="h-full grid place-items-center text-[13px]" style={{ color: "var(--os-text-mute)" }}>
      Loading…
    </div>
  );
}
function MissingApp(): ReactNode {
  return (
    <div className="h-full grid place-items-center text-[13px]" style={{ color: "var(--os-text-mute)" }}>
      App unavailable
    </div>
  );
}
