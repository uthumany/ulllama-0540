import { useState } from "react";
import { MangoLogo } from "./Logo";
import { Btn, Input } from "./ui";
import { authClient, captureToken } from "../lib/auth";

export function Login() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      if (mode === "up") {
        const { error } = await authClient.signUp.email(
          { name: name || email.split("@")[0], email, password },
          { onSuccess: captureToken },
        );
        if (error) throw new Error(error.message);
      } else {
        const { error } = await authClient.signIn.email(
          { email, password },
          { onSuccess: captureToken },
        );
        if (error) throw new Error(error.message);
      }
      location.reload();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center fade-in"
      style={{ background: "radial-gradient(circle at 50% 30%, #14181d 0%, #0b0d10 60%)" }}
    >
      <div className="w-[360px] max-w-[92vw] flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-3">
          <MangoLogo size={56} />
          <div className="text-[22px] font-bold tracking-tight" style={{ color: "var(--os-text)" }}>
            UthLmaan <span style={{ color: "var(--os-accent)" }}>OS</span>
          </div>
          <div className="text-[13px]" style={{ color: "var(--os-text-mute)" }}>
            {mode === "in" ? "Sign in to your desktop" : "Create your account"}
          </div>
        </div>

        <form onSubmit={submit} className="w-full flex flex-col gap-3">
          {mode === "up" && (
            <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          )}
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
          {err && (
            <div className="text-[12px]" style={{ color: "var(--os-red)" }}>
              {err}
            </div>
          )}
          <Btn variant="primary" type="submit" className="h-9 mt-1" disabled={loading}>
            {loading ? "Please wait…" : mode === "in" ? "Sign in" : "Create account"}
          </Btn>
        </form>

        <button
          className="text-[12px]"
          style={{ color: "var(--os-text-dim)" }}
          onClick={() => {
            setErr("");
            setMode((m) => (m === "in" ? "up" : "in"));
          }}
        >
          {mode === "in" ? "No account? Create one" : "Have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}
