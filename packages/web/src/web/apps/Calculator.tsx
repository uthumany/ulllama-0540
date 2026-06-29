import { useState } from "react";
import type { AppProps } from "../os/registry";

const BASIC = [
  ["C", "±", "%", "÷"],
  ["7", "8", "9", "×"],
  ["4", "5", "6", "−"],
  ["1", "2", "3", "+"],
  ["0", ".", "="],
];

const SCI = ["sin", "cos", "tan", "√", "x²", "log", "ln", "π", "^", "("];

export default function Calculator(_props: AppProps) {
  const [expr, setExpr] = useState("");
  const [out, setOut] = useState("0");
  const [sci, setSci] = useState(false);

  function compute(e: string): string {
    try {
      let s = e
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/−/g, "-")
        .replace(/π/g, "Math.PI")
        .replace(/√/g, "Math.sqrt")
        .replace(/\bsin\(/g, "Math.sin(")
        .replace(/\bcos\(/g, "Math.cos(")
        .replace(/\btan\(/g, "Math.tan(")
        .replace(/\blog\(/g, "Math.log10(")
        .replace(/\bln\(/g, "Math.log(")
        .replace(/\^/g, "**");
      // eslint-disable-next-line no-new-func
      const r = Function(`"use strict";return (${s})`)();
      if (r === undefined || Number.isNaN(r)) return "Error";
      return String(Math.round(r * 1e10) / 1e10);
    } catch {
      return "Error";
    }
  }

  function press(k: string) {
    if (k === "C") {
      setExpr("");
      setOut("0");
    } else if (k === "=") {
      const r = compute(expr);
      setOut(r);
      setExpr(r === "Error" ? "" : r);
    } else if (k === "±") {
      setExpr((e) => (e.startsWith("-") ? e.slice(1) : "-" + e));
    } else if (k === "%") {
      setExpr((e) => `(${e})/100`);
    } else if (["sin", "cos", "tan", "log", "ln", "√"].includes(k)) {
      setExpr((e) => e + k + "(");
    } else if (k === "x²") {
      setExpr((e) => e + "^2");
    } else {
      setExpr((e) => e + k);
    }
  }

  return (
    <div className="h-full flex flex-col p-3 gap-2" style={{ background: "var(--os-surface)" }}>
      <div
        className="rounded-lg p-3 text-right flex flex-col justify-end"
        style={{ background: "var(--os-bg)", minHeight: 88 }}
      >
        <div className="text-[13px] truncate" style={{ color: "var(--os-text-mute)" }}>
          {expr || "\u00a0"}
        </div>
        <div className="text-[30px] font-semibold truncate" style={{ color: "var(--os-text)" }}>
          {out}
        </div>
      </div>

      <button
        className="text-[12px] self-end px-2 py-1 rounded"
        style={{ color: "var(--os-accent)" }}
        onClick={() => setSci((s) => !s)}
      >
        {sci ? "Basic" : "Scientific"}
      </button>

      {sci && (
        <div className="grid grid-cols-5 gap-1.5">
          {SCI.map((k) => (
            <button
              key={k}
              onClick={() => press(k)}
              className="h-9 rounded-lg text-[12px]"
              style={{ background: "var(--os-surface-2)", color: "var(--os-text-dim)" }}
            >
              {k}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-4 gap-1.5 flex-1">
        {BASIC.flat().map((k, i) => {
          const isOp = ["÷", "×", "−", "+", "="].includes(k);
          const isFn = ["C", "±", "%"].includes(k);
          return (
            <button
              key={i}
              onClick={() => press(k)}
              className={`rounded-lg text-[17px] font-medium ${k === "0" ? "col-span-2" : ""}`}
              style={{
                background: isOp ? "var(--os-accent)" : "var(--os-surface-2)",
                color: isOp ? "#1a1205" : isFn ? "var(--os-text-dim)" : "var(--os-text)",
              }}
            >
              {k}
            </button>
          );
        })}
      </div>
    </div>
  );
}
