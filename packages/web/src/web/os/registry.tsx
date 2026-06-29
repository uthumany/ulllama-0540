import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import {
  Terminal,
  FolderOpen,
  FileText,
  Code2,
  Settings as SettingsIcon,
  Activity,
  Calculator as CalcIcon,
  StickyNote,
  Globe,
  Music,
  Image as ImageIcon,
  MessagesSquare,
  Store,
  Bot,
  Package,
  Clock,
  Calendar,
  Mail,
  CloudSun,
  Camera,
  ClipboardList,
  Wifi,
  Shield,
  HardDrive,
  LayoutGrid,
  RefreshCw,
  Workflow,
  Bug,
  Download,
  ListTodo,
  type LucideIcon,
} from "lucide-react";

export interface AppManifest {
  key: string;
  name: string;
  icon: LucideIcon;
  color: string;
  core: boolean; // always installed, in dock by default
  defaultDock?: boolean;
  width?: number;
  height?: number;
  category: "system" | "productivity" | "media" | "network" | "dev" | "fun";
  component?: LazyExoticComponent<ComponentType<AppProps>>;
  stub?: boolean; // not yet implemented — shows ComingSoon
  description: string;
}

export interface AppProps {
  winId: string;
  props?: Record<string, unknown>;
}

const A = (
  loader: () => Promise<{ default: ComponentType<AppProps> }>,
): LazyExoticComponent<ComponentType<AppProps>> => lazy(loader);

export const StubComponent = A(() => import("../apps/Stub"));

export const APPS: AppManifest[] = [
  // ---- Phase 1 core apps (fully functional) ----
  {
    key: "terminal",
    name: "Terminal",
    icon: Terminal,
    color: "#3FB950",
    core: true,
    defaultDock: true,
    width: 720,
    height: 460,
    category: "system",
    description: "Full system shell. Real on desktop, simulated on web.",
    component: A(() => import("../apps/Terminal")),
  },
  {
    key: "files",
    name: "Files",
    icon: FolderOpen,
    color: "#F5A524",
    core: true,
    defaultDock: true,
    width: 820,
    height: 540,
    category: "system",
    description: "Browse, rename, move, delete and zip your files.",
    component: A(() => import("../apps/FileManager")),
  },
  {
    key: "editor",
    name: "Text Editor",
    icon: FileText,
    color: "#58A6FF",
    core: true,
    defaultDock: true,
    width: 820,
    height: 560,
    category: "productivity",
    description: "Syntax-highlighted editor with tabs and autosave.",
    component: A(() => import("../apps/TextEditor")),
  },
  {
    key: "settings",
    name: "Settings",
    icon: SettingsIcon,
    color: "#9AA4AF",
    core: true,
    defaultDock: true,
    width: 720,
    height: 520,
    category: "system",
    description: "Personalize your OS — theme, accent, wallpaper.",
    component: A(() => import("../apps/Settings")),
  },
  {
    key: "monitor",
    name: "System Monitor",
    icon: Activity,
    color: "#F85149",
    core: true,
    width: 720,
    height: 500,
    category: "system",
    description: "Live CPU, memory and process stats.",
    component: A(() => import("../apps/SystemMonitor")),
  },
  {
    key: "calculator",
    name: "Calculator",
    icon: CalcIcon,
    color: "#D29922",
    core: true,
    defaultDock: true,
    width: 340,
    height: 500,
    category: "productivity",
    description: "Basic and scientific calculator.",
    component: A(() => import("../apps/Calculator")),
  },
  {
    key: "appstore",
    name: "App Store",
    icon: Store,
    color: "#F5A524",
    core: true,
    defaultDock: true,
    width: 820,
    height: 560,
    category: "system",
    description: "Browse and install apps and plugins.",
    component: A(() => import("../apps/AppStore")),
  },

  // ---- Phase 2 apps (stubs for now, installable) ----
  { key: "code", name: "Code Editor", icon: Code2, color: "#58A6FF", core: false, category: "dev", stub: true, description: "Project workspace with multi-file editing." },
  { key: "notes", name: "Notes", icon: StickyNote, color: "#D29922", core: false, category: "productivity", stub: true, description: "Markdown notes that sync." },
  { key: "browser", name: "Browser", icon: Globe, color: "#58A6FF", core: false, category: "network", stub: true, description: "Embedded web browser." },
  { key: "media", name: "Media Player", icon: Music, color: "#3FB950", core: false, category: "media", stub: true, description: "Audio and video playback." },
  { key: "images", name: "Image Viewer", icon: ImageIcon, color: "#F5A524", core: false, category: "media", stub: true, description: "Zoom, rotate, fullscreen." },
  { key: "messenger", name: "Messenger", icon: MessagesSquare, color: "#3FB950", core: false, category: "network", stub: true, description: "Real-time chat." },
  { key: "ai", name: "AI Assistant", icon: Bot, color: "#F5A524", core: false, category: "productivity", stub: true, description: "Built-in AI assistant." },
  { key: "packages", name: "Package Manager", icon: Package, color: "#9AA4AF", core: false, category: "system", stub: true, description: "Install and remove plugins." },
  { key: "clock", name: "Clock", icon: Clock, color: "#58A6FF", core: false, category: "productivity", stub: true, description: "World clock and alarms." },
  { key: "calendar", name: "Calendar", icon: Calendar, color: "#F85149", core: false, category: "productivity", stub: true, description: "Events and reminders." },
  { key: "email", name: "Email", icon: Mail, color: "#58A6FF", core: false, category: "network", stub: true, description: "SMTP/IMAP client." },
  { key: "weather", name: "Weather", icon: CloudSun, color: "#D29922", core: false, category: "productivity", stub: true, description: "Real-time weather." },
  { key: "screenshot", name: "Screenshot", icon: Camera, color: "#9AA4AF", core: false, category: "media", stub: true, description: "Capture and annotate." },
  { key: "clipboard", name: "Clipboard", icon: ClipboardList, color: "#D29922", core: false, category: "productivity", stub: true, description: "Clipboard history." },
  { key: "network", name: "Network", icon: Wifi, color: "#3FB950", core: false, category: "network", stub: true, description: "WiFi diagnostics." },
  { key: "security", name: "Security", icon: Shield, color: "#F85149", core: false, category: "system", stub: true, description: "Permissions and sandbox." },
  { key: "disk", name: "Disk Manager", icon: HardDrive, color: "#9AA4AF", core: false, category: "system", stub: true, description: "Storage analysis." },
  { key: "workspaces", name: "Workspaces", icon: LayoutGrid, color: "#58A6FF", core: false, category: "system", stub: true, description: "Virtual desktops." },
  { key: "sync", name: "File Sync", icon: RefreshCw, color: "#3FB950", core: false, category: "system", stub: true, description: "Cloud and local sync." },
  { key: "automation", name: "Automation", icon: Workflow, color: "#F5A524", core: false, category: "dev", stub: true, description: "Task scheduling and scripts." },
  { key: "devtools", name: "Dev Tools", icon: Bug, color: "#F85149", core: false, category: "dev", stub: true, description: "Debugger, logs, API tester." },
  { key: "downloads", name: "Downloads", icon: Download, color: "#58A6FF", core: false, category: "network", stub: true, description: "Pause, resume, queue." },
  { key: "tasks", name: "Task Manager", icon: ListTodo, color: "#9AA4AF", core: false, category: "system", stub: true, description: "Kill processes, manage services." },
];

export const APP_MAP: Record<string, AppManifest> = Object.fromEntries(
  APPS.map((a) => [a.key, a]),
);

export function getApp(key: string): AppManifest | undefined {
  return APP_MAP[key];
}
