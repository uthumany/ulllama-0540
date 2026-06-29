import type { AppProps } from "../os/registry";
import { getApp } from "../os/registry";
import { ComingSoon } from "../os/ui";
import { useWindowStore } from "../os/stores/windowStore";

export default function Stub({ winId }: AppProps) {
  const win = useWindowStore((s) => s.windows.find((w) => w.id === winId));
  const app = win ? getApp(win.appKey) : null;
  return <ComingSoon name={app?.name ?? "App"} />;
}
