import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { demoFiles, type DemoFile } from "../data/demoFiles";
import { useApp, winStyles, type WinSize } from "../store";
import { cn } from "../utils/cn";
import FocusOverlay from "./FocusOverlay";
import { AppLogo, FileTypeIcon, Icon } from "./icons";
import FloatingPreview from "./demo/FloatingPreview";

const sizeWidths: Record<WinSize, string> = {
  s: "w-[340px]",
  m: "w-[450px]",
  l: "w-[570px]",
};
const sizeLabels: Record<WinSize, string> = { s: "S", m: "M", l: "L" };
const GEOMETRY_KEY = "fastlook.geometry";

function smartSize(type: DemoFile["type"]): WinSize {
  if (type === "code" || type === "pdf" || type === "archive" || type === "folder") return "l";
  if (type === "image" || type === "psd" || type === "video") return "m";
  return "s";
}

function formatBytes(bytes: number) {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DesktopDemo() {
  const { settings, update, tr, notify, addRecent, lang } = useApp();
  const [selectedId, setSelectedId] = useState("coast");
  const [open, setOpen] = useState(true);
  const [pinned, setPinned] = useState(settings.pinDefault);
  const [focusOpen, setFocusOpen] = useState(false);
  const [dropped, setDropped] = useState<DemoFile | null>(null);
  const [pos, setPos] = useState({ x: 300, y: 58 });
  const [wide, setWide] = useState(true);
  const [service, setService] = useState<"running" | "closed">("running");
  const [hovered, setHovered] = useState(false);
  const [showOpenApp, setShowOpenApp] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const files = dropped ? [dropped, ...demoFiles] : demoFiles;
  const index = Math.max(0, files.findIndex((f) => f.id === selectedId));
  const file = files[index] ?? files[0];

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    setWide(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setWide(e.matches);
    mq.addEventListener("change", onChange);
    if (settings.rememberGeometry) {
      try {
        const raw = localStorage.getItem(GEOMETRY_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as { x: number; y: number };
          if (typeof saved.x === "number" && typeof saved.y === "number") setPos({ x: saved.x, y: saved.y });
        }
      } catch {
        /* ignore */
      }
    }
    return () => mq.removeEventListener("change", onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!settings.rememberGeometry) return;
    try {
      localStorage.setItem(GEOMETRY_KEY, JSON.stringify(pos));
    } catch {
      /* ignore */
    }
  }, [pos, settings.rememberGeometry]);

  const select = useCallback(
    (next: DemoFile) => {
      setSelectedId(next.id);
      setOpen(true);
      addRecent(next);
      if (settings.smartSizing) update({ winSize: smartSize(next.type) });
      if (service === "closed") setService("running");
    },
    [settings.smartSizing, update, addRecent, service],
  );

  const step = useCallback(
    (dir: 1 | -1) => {
      const next = (index + dir + files.length) % files.length;
      select(files[next]);
    },
    [index, files, select],
  );

  const closeWindow = useCallback(() => {
    setOpen(false);
    if (settings.closeBehavior === "exit") {
      setShowOpenApp(true);
      notify(tr("أُغلقت النافذة — خدمة المعاينة الخلفية ما زالت تعمل", "Window closed — background preview service is still running"));
    } else if (settings.closeBehavior === "tray") {
      notify(tr("تصغير إلى الصينية — اضغط أي ملف لتعود المعاينة", "Minimized to tray — click any file to preview again"));
    } else {
      notify(tr("أُخفيت النافذة العائمة", "Floating window hidden"));
    }
  }, [settings.closeBehavior, notify, tr]);

  const openDefault = useCallback(() => {
    notify(tr(`جارٍ فتح «${file.name}» ببرنامجه الافتراضي`, `Opening “${file.name}” with its default app`));
  }, [file.name, notify, tr]);

  const takeDrop = useCallback(
    async (raw: File) => {
      const ext = raw.name.includes(".") ? raw.name.split(".").pop()!.toUpperCase() : "FILE";
      const isImage = raw.type.startsWith("image/");
      const isText =
        raw.type.startsWith("text/") ||
        ["TXT", "JSON", "CS", "JS", "TS", "PY", "MD", "CSV", "XML", "HTML", "CSS", "YAML", "YML", "LOG", "SH"].includes(ext);
      const base: DemoFile = {
        id: `drop-${Date.now()}`,
        name: raw.name,
        ext,
        type: "folder",
        size: formatBytes(raw.size),
        modified: tr("الآن", "just now"),
        meta: [raw.type || tr("نوع غير معروف", "unknown type"), formatBytes(raw.size)],
        description: tr("ملف تم إفلاته على النافذة العائمة", "File dropped onto the floating window"),
      };
      if (isImage) {
        const url = URL.createObjectURL(raw);
        select({ ...base, type: "image", image: url, thumb: url });
      } else if (isText) {
        const text = (await raw.text()).slice(0, 24000);
        select({
          ...base,
          type: "code",
          code: text,
          language: ext,
          meta: [ext, "UTF-8", `${text.split("\n").length} ${tr("سطرًا", "lines")}`],
        });
      } else {
        select({ ...base, custom: true });
      }
      notify(tr("تم إفلات الملف وعرضه في النافذة العائمة", "Dropped file previewed in the floating window"));
    },
    [select, notify, tr],
  );

  const startDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (!wide) return;
    dragRef.current = { x: event.clientX, y: event.clientY, ox: pos.x, oy: pos.y };
    const move = (e: PointerEvent) => {
      const drag = dragRef.current;
      const stage = stageRef.current;
      if (!drag || !stage) return;
      const rect = stage.getBoundingClientRect();
      const winWidth = settings.winSize === "s" ? 340 : settings.winSize === "l" ? 570 : 450;
      const nextX = Math.min(Math.max(8, drag.ox + (e.clientX - drag.x)), Math.max(8, rect.width - winWidth - 8));
      const nextY = Math.min(Math.max(8, drag.oy + (e.clientY - drag.y)), Math.max(8, rect.height - 180));
      setPos({ x: nextX, y: nextY });
    };
    const up = () => {
      dragRef.current = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (focusOpen) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (!hovered) return;
      if (event.code === "Space" && settings.shortcutEnabled) {
        event.preventDefault();
        setOpen((v) => {
          if (v) notify(tr("أُغلقت النافذة العائمة", "Floating window closed"));
          return !v;
        });
      } else if (event.key === "Escape") {
        if (open) {
          event.preventDefault();
          closeWindow();
        }
      } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        step(-1);
      } else if (event.key === "Enter" && open) {
        event.preventDefault();
        openDefault();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const windowNode = (
    <FloatingPreview
      file={file}
      index={index}
      total={files.length}
      pinned={pinned}
      widthClass={wide ? sizeWidths[settings.winSize] : "w-full"}
      onTogglePin={() => {
        setPinned((v) => !v);
        notify(pinned ? tr("أُلغي التثبيت", "Unpinned") : tr("ثُبّتت النافذة فوق كل شيء", "Pinned above all windows"));
      }}
      onClose={closeWindow}
      onNext={() => step(1)}
      onPrev={() => step(-1)}
      onFocus={() => setFocusOpen(true)}
      onDragStart={startDrag}
      onDropFile={(f) => void takeDrop(f)}
      onOpenFile={openDefault}
    />
  );

  return (
    <section id="demo" className="relative px-4 py-20 sm:px-6 sm:py-24">
      <div className="pointer-events-none absolute inset-x-0 top-24 -z-10 mx-auto h-[420px] max-w-4xl rounded-full bg-accent/10 blur-[130px]" />
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end" data-reveal>
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="pill pill-accent">
                <Icon name="cursor" size={12} /> {tr("محاكاة سطح المكتب", "Desktop simulation")}
              </span>
              <span className="pill">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
                {tr("النافذة العائمة خارج البرنامج", "Floating window is external")}
              </span>
            </div>
            <h2 className="mt-4 text-3xl font-extrabold leading-[1.25] text-ink sm:text-[40px]">
              {tr("اضغط أي ملف.", "Click any file.")} <span className="text-accent-text">{tr("المعاينة تظهر خارج البرنامج.", "The preview pops out.")}</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted sm:text-[15px]">
              {tr(
                "مستكشف الملفات في الجهة المقابلة، والنافذة العائمة مستقلة فوق كل شيء: اسحبها، ثبّتها، غيّر شفافيتها أو ستايلها. جرّب الإفلات والإغلاق إلى الصينية.",
                "Explorer sits on one side and the floating window is separate and always on top: drag it, pin it, change its opacity or style. Try dropping a file or closing to the tray.",
              )}
            </p>
          </div>
          <div className="glass flex w-full items-center gap-2.5 rounded-xl p-2.5 sm:w-auto">
            <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-accent-soft text-accent-text">
              <Icon name="keyboard" size={15} />
            </span>
            <div className="flex flex-wrap gap-1">
              {[
                { key: "Space", label: tr("فتح", "open") },
                { key: "←→", label: tr("تنقّل", "browse") },
                { key: "Esc", label: tr("إغلاق", "close") },
                { key: "Enter", label: tr("تشغيل", "launch") },
              ].map((item) => (
                <span key={item.key} className="flex items-center gap-1 rounded-md border border-line px-1.5 py-1 text-[9px] text-muted">
                  <span className="font-mono text-[9px] text-ink">{item.key}</span>
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* desktop stage */}
        <div
          ref={stageRef}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const droppedFile = event.dataTransfer.files?.[0];
            if (droppedFile) void takeDrop(droppedFile);
          }}
          className="mock-shadow relative mt-8 h-[470px] overflow-hidden rounded-[20px] border border-line-strong sm:h-[560px] md:h-[640px]"
          data-reveal
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(120% 100% at 78% 6%, color-mix(in srgb, var(--accent) 30%, transparent), transparent 50%), radial-gradient(90% 90% at 6% 96%, rgba(88,101,242,.22), transparent 60%), linear-gradient(150deg, #081521 0%, #071019 55%, #0a1626 100%)",
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.28]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)",
              backgroundSize: "52px 52px",
            }}
          />

          <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
            <div className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/40 px-2 py-1.5 backdrop-blur-md">
              <AppLogo size={16} />
              <div>
                <p className="text-[8px] font-bold text-white/85">START LOOK</p>
                <p className="flex items-center gap-1 text-[7px] text-emerald-300/90">
                  <span className={cn("h-1 w-1 rounded-full", service === "running" ? "animate-pulse-soft bg-emerald-400" : "bg-amber-400")} />
                  {service === "running" ? tr("البرنامج مفتوح", "App window open") : tr("البرنامج مغلق — الخدمة تعمل", "App closed — service running")}
                </p>
              </div>
            </div>
            <div className="hidden items-center gap-1.5 rounded-lg border border-white/15 bg-black/40 px-2 py-1.5 text-[8px] text-white/60 backdrop-blur-md sm:flex">
              <Icon name="monitor" size={10} />
              {tr("سطح مكتب ويندوز 11", "Windows 11 desktop")}
              <span className="mx-1 h-3 w-px bg-white/15" />
              <Icon name="tray" size={10} />
              {settings.trayIcon ? tr("أيقونة الصينية مفعّلة", "Tray icon enabled") : tr("أيقونة الصينية مخفية", "Tray icon hidden")}
            </div>
          </div>

          {/* desktop icons */}
          <div className="absolute right-3 top-16 hidden w-[72px] flex-col gap-2.5 md:flex">
            {demoFiles.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => select(item)}
                className={cn(
                  "group flex flex-col items-center gap-1 rounded-lg border p-1.5 text-center transition",
                  item.id === selectedId ? "border-accent/50 bg-accent/10" : "border-transparent hover:border-white/15 hover:bg-white/5",
                )}
              >
                <FileTypeIcon type={item.type} size={30} rounded={7} />
                <span className="line-clamp-2 text-[7.5px] leading-3 text-white/70" dir="auto">{item.name}</span>
              </button>
            ))}
          </div>

          {/* explorer */}
          <div className="absolute left-3 top-16 hidden w-[46%] max-w-[430px] overflow-hidden rounded-xl border border-white/12 bg-[#0b1420]/85 shadow-2xl backdrop-blur-xl md:block">
            <div className="flex items-center justify-between border-b border-white/10 px-2.5 py-1.5">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400/60" />
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400/60" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/60" />
                <span className="mr-2 truncate text-[8.5px] text-white/60">{tr("مستكشف الملفات — مشروع 2026", "File Explorer — 2026 project")}</span>
              </div>
              <span className="flex-none rounded border border-white/15 px-1 py-0.5 text-[6.5px] text-white/40">Explorer</span>
            </div>
            <div className="flex items-center gap-1.5 border-b border-white/10 px-2.5 py-1.5">
              <Icon name="chevronRight" size={9} className="text-white/35" />
              <div className="flex min-w-0 flex-1 items-center gap-1 rounded border border-white/10 bg-white/5 px-1.5 py-0.5">
                <Icon name="folder" size={8} className="text-amber-400" />
                <span className="truncate font-mono text-[7px] text-white/45" dir="ltr">C:\Users\ALG\Documents\Brand-2026</span>
              </div>
              <Icon name="search" size={9} className="text-white/35" />
            </div>
            <div className="grid grid-cols-3 gap-1.5 p-2">
              {demoFiles.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => select(item)}
                  className={cn(
                    "overflow-hidden rounded-md border p-1 text-right transition",
                    item.id === selectedId ? "border-accent/60 bg-accent/10" : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.07]",
                  )}
                >
                  <div className="flex h-9 items-center justify-center overflow-hidden rounded-sm bg-black/25">
                    {item.thumb ? (
                      <img src={item.thumb} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <FileTypeIcon type={item.type} size={22} rounded={4} />
                    )}
                  </div>
                  <p className="mt-1 truncate text-[7px] font-medium text-white/70" dir="auto">{item.name}</p>
                  <p className="font-mono text-[6px] text-white/35">{item.size}</p>
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-white/10 px-2 py-1 text-[6.5px] text-white/35">
              <span>{tr("٩ عناصر — ١ محدد", "9 items — 1 selected")}</span>
              <span className="flex items-center gap-1"><Icon name="tray" size={7} /> START LOOK</span>
            </div>
          </div>

          {wide ? (
            open ? (
              <div className="absolute z-20" style={{ left: pos.x, top: pos.y }}>
                {windowNode}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="glass absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 rounded-xl p-4 text-center"
              >
                <Icon name="eye" size={20} className="text-accent-text" />
                <span className="text-[11px] font-bold text-ink">{tr("المعاينة مغلقة — اضغط مسافة", "Preview closed — press space")}</span>
                <span className="text-[9px] text-faint">{tr("أو اضغط على أي ملف في المستكشف", "Or click any file in Explorer")}</span>
              </button>
            )
          ) : (
            <div className="absolute inset-x-3 top-[72px] z-20">
              {open ? windowNode : (
                <button type="button" onClick={() => setOpen(true)} className="glass flex w-full items-center justify-center gap-2 rounded-xl px-3 py-3 text-[10.5px] font-bold text-ink">
                  <Icon name="eye" size={13} className="text-accent-text" /> {tr("أعد فتح المعاينة", "Reopen preview")}
                </button>
              )}
            </div>
          )}

          {/* tray chip */}
          <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-2 border-t border-white/10 bg-black/45 px-2.5 py-1.5 backdrop-blur-md">
            <div className="flex items-center gap-1">
              {["grid", "folder", "globe", "music"].map((i) => (
                <span key={i} className="flex h-6 w-6 items-center justify-center rounded-md text-white/35">
                  <Icon name={i as "folder"} size={11} />
                </span>
              ))}
              <span className={cn("flex h-6 w-6 items-center justify-center rounded-md border", service === "running" ? "border-accent/40 bg-accent/15" : "border-white/10 bg-white/5")}>
                <AppLogo size={13} />
              </span>
              <span className="mx-1 h-3 w-px bg-white/15" />
              <button
                type="button"
                onClick={() => {
                  setService((s) => (s === "running" ? "closed" : "running"));
                  notify(
                    service === "running"
                      ? tr("أُغلق البرنامج — المعاينة العائمة تستمر بالعمل", "App closed — the floating preview keeps working")
                      : tr("أُعيد فتح START LOOK من الصينية", "START LOOK restored from the tray"),
                  );
                }}
                className="rounded border border-white/15 bg-white/5 px-1.5 py-1 text-[7.5px] font-semibold text-white/65 transition hover:text-white"
              >
                {service === "running" ? tr("إغلاق البرنامج (للصينية)", "Close app → tray") : tr("إعادة التشغيل", "Relaunch")}
              </button>
            </div>
            <div className="flex items-center gap-2 font-mono text-[7.5px] text-white/40">
              <span className="hidden sm:inline">{tr("خدمة الالتقاط", "Hook service")}: {tr("نشطة", "active")}</span>
              <span>10:42</span>
            </div>
          </div>

          {showOpenApp && !open && (
            <div className="absolute bottom-12 left-3 z-30 flex items-center gap-2 rounded-lg border border-line bg-[var(--glass)] px-2.5 py-2 text-[9px] text-ink shadow-xl backdrop-blur-xl">
              <Icon name="power" size={12} className="text-accent-text" />
              {tr("النافذة مغلقة، لكن الالتقاط يعمل في الخلفية", "Window closed, hook still runs in background")}
              <button type="button" onClick={() => { setOpen(true); setShowOpenApp(false); }} className="rounded border border-line px-1.5 py-0.5 text-[8px] font-semibold text-accent-text">
                {tr("إظهار", "Show")}
              </button>
            </div>
          )}
        </div>

        {/* controls */}
        <div className="mt-3 grid gap-2.5 rounded-2xl border border-line bg-[var(--glass-2)] p-3 sm:p-4" data-reveal>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[9.5px] font-semibold text-faint">{tr("ستايل النافذة", "Window style")}</span>
              {winStyles.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => update({ winStyle: style.id })}
                  className={cn(
                    "rounded-md border px-2 py-1 text-[9.5px] font-semibold transition",
                    settings.winStyle === style.id ? "border-accent-line bg-accent-soft text-accent-text" : "border-line text-muted hover:text-ink",
                  )}
                >
                  {tr(style.ar, style.en)}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => { setPinned((v) => !v); notify(pinned ? tr("أُلغي التثبيت", "Unpinned") : tr("ثُبّتت النافذة", "Pinned")); }}
                className={cn("flex items-center gap-1 rounded-md border px-2 py-1 text-[9.5px] font-semibold transition", pinned ? "border-accent-line bg-accent-soft text-accent-text" : "border-line text-muted hover:text-ink")}
              >
                <Icon name="pin" size={11} /> {tr("تثبيت", "Pin")}
              </button>
              <div className="flex items-center gap-1 rounded-md border border-line px-1.5 py-1">
                <Icon name="eye" size={10} className="text-faint" />
                <input
                  type="range"
                  min={35}
                  max={100}
                  value={settings.opacity}
                  onChange={(e) => update({ opacity: Number(e.target.value) })}
                  aria-label={tr("شفافية النافذة", "Window opacity")}
                  className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-line-strong"
                  style={{ accentColor: "var(--accent)" }}
                />
                <span className="font-mono text-[8px] text-faint">{settings.opacity}%</span>
              </div>
              <div className="flex items-center gap-0.5 rounded-md border border-line p-0.5">
                {(["s", "m", "l"] as WinSize[]).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => update({ winSize: size })}
                    aria-label={`${tr("حجم النافذة", "Window size")} ${sizeLabels[size]}`}
                    className={cn("h-5 w-5 rounded text-[8.5px] font-bold", settings.winSize === size ? "bg-accent-soft text-accent-text" : "text-faint hover:text-ink")}
                  >
                    {sizeLabels[size]}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setFocusOpen(true)} className="flex items-center gap-1 rounded-md border border-line px-2 py-1 text-[9.5px] font-semibold text-muted transition hover:text-ink">
                <Icon name="expand" size={11} /> {tr("وضع التركيز", "Focus")}
              </button>
            </div>
          </div>

          <div className="hairline" />

          <div className="flex items-center gap-2">
            <span className="hidden flex-none items-center gap-1 text-[9px] text-faint sm:flex">
              <Icon name="folder" size={11} className="text-amber-400" /> {tr("ملفات المجلد", "Folder files")}
            </span>
            <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto">
              {files.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => select(item)}
                  className={cn(
                    "flex flex-none items-center gap-1.5 rounded-lg border px-1.5 py-1.5 text-[9.5px] transition",
                    item.id === file.id ? "border-accent-line bg-accent-soft text-accent-text" : "border-line text-muted hover:border-line-strong hover:text-ink",
                  )}
                >
                  <FileTypeIcon type={item.type} size={18} rounded={5} />
                  <span className="max-w-[92px] truncate" dir="auto">{item.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[8.5px] text-faint">
            <span className="flex items-center gap-1.5">
              <Icon name="info" size={10} />
              {tr("أفلت أي ملف داخل النافذة العائمة لعرضه فورًا · اسحب الشريط العلوي لتحريكها", "Drop any file onto the floating window · drag its header to move it")}
            </span>
            <button
              type="button"
              onClick={() => {
                setPos({ x: 300, y: 58 });
                setDropped(null);
                update({ winSize: "m" });
                try {
                  localStorage.removeItem(GEOMETRY_KEY);
                } catch {
                  /* ignore */
                }
                notify(tr("أُعيد ضبط موضع وحجم النافذة", "Window position and size reset"));
              }}
              className="flex items-center gap-1 rounded border border-line px-1.5 py-0.5 text-[8.5px] text-muted transition hover:text-ink"
            >
              <Icon name="refresh" size={9} /> {tr("إعادة ضبط الموضع", "Reset position")}
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-elevated/40 px-2 py-1.5 text-[8.5px]">
            <span className="flex items-center gap-1.5 text-faint">
              <Icon name="info" size={9} /> {tr("سلوك زر الإغلاق الحالي", "Current close-button behavior")}:
              <span className="font-semibold text-ink">
                {settings.closeBehavior === "tray" ? tr("تصغير للصينية (يبقى يعمل)", "Minimize to tray (keeps running)") : settings.closeBehavior === "hide" ? tr("إخفاء فقط", "Hide only") : tr("إنهاء البرنامج", "Exit app")}
              </span>
            </span>
            <a href="#settings" className="flex items-center gap-1 font-semibold text-accent-text">
              {tr("غيّرها في الإعدادات", "Change in settings")} <Icon name={lang === "ar" ? "arrowLeft" : "arrowRight"} size={9} />
            </a>
          </div>
        </div>
      </div>

      {focusOpen && (
        <FocusOverlay
          file={file}
          index={index}
          total={files.length}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
          onClose={() => setFocusOpen(false)}
        />
      )}
    </section>
  );
}
