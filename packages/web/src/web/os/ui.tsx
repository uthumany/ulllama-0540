import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

export function Btn({
  variant = "secondary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  const base =
    "h-8 px-3 rounded-lg text-[13px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40 disabled:pointer-events-none";
  const styles: Record<string, React.CSSProperties> = {
    primary: { background: "var(--os-accent)", color: "#1a1205" },
    secondary: { background: "var(--os-surface-2)", color: "var(--os-text)", border: "1px solid var(--os-border)" },
    ghost: { background: "transparent", color: "var(--os-text-dim)" },
    danger: { background: "transparent", color: "var(--os-red)", border: "1px solid var(--os-border)" },
  };
  return <button className={`${base} ${className}`} style={styles[variant]} {...props} />;
}

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`h-9 px-3 rounded-lg text-[13px] outline-none w-full ${className}`}
      style={{ background: "var(--os-surface-2)", color: "var(--os-text)", border: "1px solid var(--os-border)" }}
      {...props}
    />
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-lg ${className}`}
      style={{ background: "var(--os-surface-2)", border: "1px solid var(--os-border)" }}
    >
      {children}
    </div>
  );
}

export function ComingSoon({ name }: { name: string }) {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-2 text-center px-6">
      <div className="text-[15px] font-semibold" style={{ color: "var(--os-text)" }}>
        {name}
      </div>
      <div className="text-[13px] max-w-xs" style={{ color: "var(--os-text-mute)" }}>
        Installed and ready. Full functionality ships in the next UthLmaan OS update.
      </div>
    </div>
  );
}
