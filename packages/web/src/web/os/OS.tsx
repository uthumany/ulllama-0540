import { useEffect, useState } from "react";
import { authClient } from "../lib/auth";
import { useSessionStore } from "./stores/sessionStore";
import { Boot } from "./Boot";
import { Login } from "./Login";
import { Desktop } from "./Desktop";

export function OS() {
  const { data: session, isPending } = authClient.useSession();
  const [booting, setBooting] = useState(true);
  const setUser = useSessionStore((s) => s.setUser);

  useEffect(() => {
    if (session?.user) {
      setUser({
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
      });
    } else {
      setUser(null);
    }
  }, [session, setUser]);

  if (booting) return <Boot onDone={() => setBooting(false)} />;
  if (isPending)
    return (
      <div className="fixed inset-0 grid place-items-center text-[13px]" style={{ color: "var(--os-text-mute)" }}>
        Loading…
      </div>
    );
  if (!session?.user) return <Login />;
  return <Desktop />;
}
