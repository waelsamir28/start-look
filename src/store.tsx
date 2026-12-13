import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { DemoFile } from "./data/demoFiles";

export type Lang = "ar" | "en";
export type ThemeMode = "dark" | "light" | "system";
export type WinStyle = "glass" | "minimal" | "neon" | "paper" | "matte";
export type CloseBehavior = "tray" | "hide" | "exit";
export type WinSize = "s" | "m" | "l";

export interface Settings {
  lang: Lang;
  themeMode: ThemeMode;
  accent: string;
  winStyle: WinStyle;
  opacity: number;
  pinDefault: boolean;
  closeBehavior: CloseBehavior;
  winSize: WinSize;
  startup: boolean;
  startMinimized: boolean;
  shortcutEnabled: boolean;
  shortcutKey: string;
  zoomEnabled: boolean;
  smartSizing: boolean;
  rememberGeometry: boolean;
  thumbCache: boolean;
  explorerIntegration: boolean;
  trayIcon: boolean;
  autoUpdate: boolean;
  updateChannel: "stable" | "beta";
  saveHistory: boolean;
  diagnostics: boolean;
  reduceMotion: boolean;
  showDetails: boolean;
}

export const defaultSettings: Settings = {
  lang: "ar",
  themeMode: "dark",
  accent: "#2dd4bf",
  winStyle: "glass",
  opacity: 94,
  pinDefault: true,
  closeBehavior: "tray",
  winSize: "m",
  startup: true,
  startMinimized: true,
  shortcutEnabled: true,
  shortcutKey: "Space",
  zoomEnabled: true,
  smartSizing: true,
  rememberGeometry: true,
  thumbCache: true,
  explorerIntegration: true,
  trayIcon: true,
  autoUpdate: true,
  updateChannel: "stable",
  saveHistory: true,
  diagnostics: true,
  reduceMotion: false,
  showDetails: true,
};

const STORAGE_KEY = "fastlook.settings.v2";

function readStored(): Settings {
  if (typeof localStorage === "undefined") return defaultSettings;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSettings;
    return { ...defaultSettings, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    return defaultSettings;
  }
}

export interface ErrorEntry {
  id: string;
  time: string;
  level: "warning" | "error" | "info";
  message: string;
  where: string;
}

export interface RecentItem {
  name: string;
  type: string;
  at: string;
}

interface StoreValue {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  resetAll: () => void;
  tr: (ar: string, en: string) => string;
  lang: Lang;
  dir: "rtl" | "ltr";
  resolvedTheme: "dark" | "light";
  notify: (message: string) => void;
  errors: ErrorEntry[];
  addError: (message: string, where?: string, level?: ErrorEntry["level"]) => void;
  clearErrors: () => void;
  recent: RecentItem[];
  addRecent: (file: DemoFile) => void;
  clearRecent: () => void;
  exportSettings: () => void;
  importSettings: (file: File) => Promise<string>;
}

const StoreContext = createContext<StoreValue | null>(null);

const seedErrors: ErrorEntry[] = [
  {
    id: "seed-1",
    time: "10:38:12",
    level: "info",
    message: "PreviewEngine initialized · Mica backdrop available · WebView2 runtime 122.0.2365.92",
    where: "preview.engine",
  },
  {
    id: "seed-2",
    time: "10:42:07",
    level: "warning",
    message: "ExplorerBridge returned no selection (desktop focus) — hook kept waiting",
    where: "explorer.bridge",
  },
];

function stamp() {
  return new Date().toLocaleTimeString("en-GB", { hour12: false });
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(readStored);
  const [systemDark, setSystemDark] = useState(true);
  const [errors, setErrors] = useState<ErrorEntry[]>(seedErrors);
  const [recent, setRecent] = useState<RecentItem[]>([]);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const toastTimer = useRef<number | null>(null);

  const resolvedTheme: "dark" | "light" =
    settings.themeMode === "system" ? (systemDark ? "dark" : "light") : settings.themeMode;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      /* storage unavailable */
    }
  }, [settings]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("light", resolvedTheme === "light");
    root.classList.toggle("dark", resolvedTheme === "dark");
    root.style.setProperty("--accent", settings.accent);
    root.lang = settings.lang;
    root.dir = settings.lang === "ar" ? "rtl" : "ltr";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", resolvedTheme === "dark" ? "#070c13" : "#eef2f7");
  }, [resolvedTheme, settings.accent, settings.lang]);

  const addError = useCallback((message: string, where = "ui", level: ErrorEntry["level"] = "error") => {
    setErrors((prev) =>
      [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, time: stamp(), level, message, where }, ...prev].slice(0, 24),
    );
  }, []);

  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      if (!event.message) return;
      addError(event.message, event.filename?.split("/").pop() ?? "window", "error");
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason instanceof Error ? event.reason.message : String(event.reason);
      addError(reason, "unhandled.promise", "error");
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, [addError]);

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetAll = useCallback(() => {
    setSettings(defaultSettings);
    setRecent([]);
    setErrors(seedErrors);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("fastlook.geometry");
    } catch {
      /* ignore */
    }
    notify("تم مسح كل البيانات وإعادة الضبط · All data cleared");
  }, [notify]);

  const addRecent = useCallback(
    (file: DemoFile) => {
      setRecent((prev) => {
        if (!readStored().saveHistory) return prev;
        const next = [{ name: file.name, type: file.type, at: stamp() }, ...prev.filter((r) => r.name !== file.name)];
        return next.slice(0, 8);
      });
    },
    [],
  );

  const clearRecent = useCallback(() => {
    setRecent([]);
    notify("تم مسح سجل المعاينات · Preview history cleared");
  }, [notify]);

  const exportSettings = useCallback(() => {
    const payload = { app: "START LOOK", version: "3.0.0", exportedAt: new Date().toISOString(), settings };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fastlook-settings.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify("تم تصدير الإعدادات كملف JSON · Settings exported");
  }, [settings, notify]);

  const importSettings = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text) as { settings?: Partial<Settings> } | Partial<Settings>;
        const incoming = "settings" in parsed && parsed.settings ? parsed.settings : (parsed as Partial<Settings>);
        if (!incoming || typeof incoming !== "object") throw new Error("Invalid settings file");
        const merged = { ...defaultSettings, ...incoming };
        setSettings(merged);
        notify("تم استيراد الإعدادات بنجاح · Settings imported");
        return "ok";
      } catch (error) {
        addError(error instanceof Error ? error.message : "Import failed", "settings.import", "error");
        notify("تعذّر استيراد الملف · Invalid settings file");
        return "error";
      }
    },
    [notify, addError],
  );

  const tr = useCallback(
    (ar: string, en: string) => (settings.lang === "ar" ? ar : en),
    [settings.lang],
  );

  const value = useMemo<StoreValue>(
    () => ({
      settings,
      update,
      resetAll,
      tr,
      lang: settings.lang,
      dir: settings.lang === "ar" ? "rtl" : "ltr",
      resolvedTheme,
      notify,
      errors,
      addError,
      clearErrors: () => setErrors([]),
      recent,
      addRecent,
      clearRecent,
      exportSettings,
      importSettings,
    }),
    [settings, update, resetAll, tr, resolvedTheme, notify, errors, addError, recent, addRecent, clearRecent, exportSettings, importSettings],
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toast && (
        <div
          key={toast.id}
          role="status"
          className="animate-rise fixed bottom-5 left-1/2 z-[120] flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-xl border border-line-strong bg-[var(--glass)] px-3.5 py-2.5 text-[11.5px] font-semibold text-ink shadow-2xl backdrop-blur-2xl"
        >
          <span className="flex h-5 w-5 flex-none items-center justify-center rounded-full bg-accent text-[var(--accent-ink)]">
            <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
              <path d="m5 12.5 4.5 4.5L19 7" />
            </svg>
          </span>
          <span dir="auto">{toast.message}</span>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export const winStyles: { id: WinStyle; ar: string; en: string }[] = [
  { id: "glass", ar: "زجاجي", en: "Glass" },
  { id: "minimal", ar: "مينيمال", en: "Minimal" },
  { id: "neon", ar: "نيون", en: "Neon" },
  { id: "paper", ar: "ورقي", en: "Paper" },
  { id: "matte", ar: "أسود مطفي", en: "Matte black" },
];

/** Scoped CSS variable overrides so each floating window theme restyles the inner viewers. */
export const winStyleVars: Record<WinStyle, Record<string, string>> = {
  glass: {},
  minimal: {
    "--solid": "#0b1017",
    "--elevated": "#121a24",
    "--line": "rgba(255,255,255,0.07)",
    "--line-strong": "rgba(255,255,255,0.16)",
    "--glass": "rgba(10,15,22,0.88)",
    "--glass-2": "rgba(16,24,34,0.8)",
    "--ink": "#f2f6fb",
    "--muted": "#8b9aad",
    "--faint": "#5f7189",
  },
  neon: {
    "--solid": "#050a12",
    "--elevated": "#0a1422",
    "--line": "rgba(45,212,191,0.22)",
    "--line-strong": "rgba(45,212,191,0.42)",
    "--glass": "rgba(4,10,18,0.9)",
    "--glass-2": "rgba(8,18,30,0.82)",
    "--ink": "#e8fffb",
    "--muted": "#7fe7d8",
    "--faint": "#4aa79b",
    "--accent": "#2dd4bf",
    "--accent-line": "rgba(45,212,191,0.55)",
  },
  paper: {
    "--solid": "#faf7ef",
    "--elevated": "#f1ece0",
    "--line": "rgba(59,47,30,0.14)",
    "--line-strong": "rgba(59,47,30,0.26)",
    "--glass": "rgba(250,247,239,0.94)",
    "--glass-2": "rgba(241,236,224,0.9)",
    "--ink": "#231d13",
    "--muted": "#6d6150",
    "--faint": "#948772",
    "--accent-text": "#0f766e",
  },
  matte: {
    "--solid": "#0a0a0b",
    "--elevated": "#141416",
    "--line": "rgba(255,255,255,0.08)",
    "--line-strong": "rgba(255,255,255,0.18)",
    "--glass": "rgba(10,10,11,0.97)",
    "--glass-2": "rgba(20,20,22,0.94)",
    "--ink": "#f4f4f5",
    "--muted": "#a1a1aa",
    "--faint": "#6b7280",
  },
};

export const accentPresets = [
  { value: "#2dd4bf", ar: "نعناعي", en: "Mint" },
  { value: "#818cf8", ar: "بنفسجي", en: "Indigo" },
  { value: "#60a5fa", ar: "أزرق", en: "Blue" },
  { value: "#fb7185", ar: "وردي", en: "Rose" },
  { value: "#fbbf24", ar: "برتقالي", en: "Amber" },
  { value: "#34d399", ar: " أخضر", en: "Green" },
  { value: "#e879f9", ar: "فوشيا", en: "Fuchsia" },
  { value: "#f97316", ar: "برتقالي محروق", en: "Orange" },
];
