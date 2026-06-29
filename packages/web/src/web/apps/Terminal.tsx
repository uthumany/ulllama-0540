import { useEffect, useRef } from "react";
import { Terminal as XTerm } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";
import type { AppProps } from "../os/registry";
import { useSessionStore } from "../os/stores/sessionStore";
import { runCommand, promptStr, type ShellState } from "../os/simShell";

export default function TerminalApp(_props: AppProps) {
  const ref = useRef<HTMLDivElement>(null);
  const user = useSessionStore((s) => s.user);

  useEffect(() => {
    if (!ref.current) return;
    const term = new XTerm({
      fontFamily: '"JetBrains Mono", monospace',
      fontSize: 13,
      cursorBlink: true,
      theme: {
        background: "#161a1f",
        foreground: "#e6e9ed",
        cursor: "#f5a524",
        selectionBackground: "#2a3038",
      },
    });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(ref.current);
    setTimeout(() => fit.fit(), 0);

    const electron = (window as { electronAPI?: { ptySpawn?: unknown } }).electronAPI as
      | {
          ptySpawn?: () => void;
          ptyWrite?: (d: string) => void;
          ptyResize?: (c: number, r: number) => void;
          onPtyData?: (cb: (d: string) => void) => () => void;
        }
      | undefined;

    let cleanup = () => {};

    if (electron?.ptySpawn) {
      // ---- Real shell via Electron node-pty ----
      electron.ptySpawn();
      const off = electron.onPtyData?.((d) => term.write(d));
      const onData = term.onData((d) => electron.ptyWrite?.(d));
      term.writeln("\x1b[33mUthLmaan OS — real shell (desktop)\x1b[0m");
      cleanup = () => {
        off?.();
        onData.dispose();
      };
    } else {
      // ---- Simulated shell (web) ----
      const state: ShellState = { cwd: null };
      let buffer = "";
      const history: string[] = [];
      let hIdx = -1;

      const writePrompt = () => term.write("\r\n" + promptStr(state, user));
      term.writeln("\x1b[33mUthLmaan OS\x1b[0m — simulated shell. Type \x1b[32mhelp\x1b[0m to begin.");
      term.write("\r\n" + promptStr(state, user));

      const onData = term.onData(async (data) => {
        const code = data.charCodeAt(0);
        if (data === "\r") {
          term.write("\r\n");
          const cmd = buffer.trim();
          if (cmd) {
            history.push(cmd);
            hIdx = history.length;
            const { out, clear } = await runCommand(cmd, state, user);
            if (clear) term.clear();
            else if (out) term.write(out.replace(/\n/g, "\r\n"));
          }
          buffer = "";
          writePrompt();
        } else if (code === 127) {
          // backspace
          if (buffer.length > 0) {
            buffer = buffer.slice(0, -1);
            term.write("\b \b");
          }
        } else if (data === "\x1b[A") {
          // up
          if (history.length && hIdx > 0) {
            hIdx--;
            term.write("\r\x1b[K" + promptStr(state, user) + history[hIdx]);
            buffer = history[hIdx];
          }
        } else if (data === "\x1b[B") {
          // down
          if (hIdx < history.length - 1) {
            hIdx++;
            term.write("\r\x1b[K" + promptStr(state, user) + history[hIdx]);
            buffer = history[hIdx];
          } else {
            hIdx = history.length;
            term.write("\r\x1b[K" + promptStr(state, user));
            buffer = "";
          }
        } else if (code >= 32) {
          buffer += data;
          term.write(data);
        }
      });
      cleanup = () => onData.dispose();
    }

    const ro = new ResizeObserver(() => {
      fit.fit();
      const dims = (fit as unknown as { proposeDimensions?: () => { cols: number; rows: number } | undefined }).proposeDimensions?.();
      if (dims && electron?.ptyResize) electron.ptyResize(dims.cols, dims.rows);
    });
    ro.observe(ref.current);

    return () => {
      ro.disconnect();
      cleanup();
      term.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={ref} className="h-full w-full" style={{ background: "#161a1f" }} />;
}
