import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ArchiveNode, DemoFile } from "../../data/demoFiles";
import { cn } from "../../utils/cn";
import { FileTypeIcon, Icon } from "../icons";

/* ---------------------------------- Image --------------------------------- */

export function ImageViewer({ file }: { file: DemoFile }) {
  const [scale, setScale] = useState(1);
  const [wheelHint, setWheelHint] = useState(false);

  useEffect(() => {
    setScale(1);
  }, [file.id]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2 sm:px-4">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="تصغير"
            className="icon-btn"
            onClick={() => setScale((s) => Math.max(0.6, +(s - 0.15).toFixed(2)))}
          >
            <Icon name="zoomOut" size={16} />
          </button>
          <span className="min-w-11 text-center font-mono text-[11px] text-muted">{Math.round(scale * 100)}%</span>
          <button
            type="button"
            aria-label="تكبير"
            className="icon-btn"
            onClick={() => setScale((s) => Math.min(2.6, +(s + 0.15).toFixed(2)))}
          >
            <Icon name="zoomIn" size={16} />
          </button>
          <button
            type="button"
            className="pill mr-1 hidden cursor-pointer hover:border-accent-line sm:inline-flex"
            onClick={() => setScale(1)}
          >
            ملاءمة
          </button>
        </div>
        <div className="flex items-center gap-1.5 text-[10.5px] text-faint">
          <Icon name="expand" size={13} />
          <span>PNG · 24-bit · sRGB</span>
        </div>
      </div>

      <div className="checker relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3 sm:p-4">
        <img
          src={file.image}
          alt={file.description}
          draggable={false}
          className="max-h-full max-w-full rounded-md object-contain shadow-[0_18px_50px_-20px_rgba(0,0,0,.7)] transition-transform duration-200 select-none"
          style={{ transform: `scale(${scale})` }}
          onDoubleClick={() => setScale((s) => (s > 1 ? 1 : 1.5))}
        />
        <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-lg border border-line bg-[var(--glass)] px-2.5 py-1.5 text-[10.5px] text-muted backdrop-blur-md">
          <Icon name="image" size={12} className="text-sky-400" />
          <span className="font-mono">{file.meta[0]}</span>
          <span className="text-faint">·</span>
          <span>{file.size}</span>
        </div>
        <button
          type="button"
          onMouseEnter={() => setWheelHint(true)}
          onMouseLeave={() => setWheelHint(false)}
          className="absolute top-3 left-3 hidden items-center gap-1.5 rounded-lg border border-line bg-[var(--glass)] px-2.5 py-1.5 text-[10px] text-muted backdrop-blur-md sm:flex"
        >
          <Icon name="cursor" size={11} />
          {wheelHint ? "استخدم أزرار التكبير" : "اضغط مرتين للتكبير"}
        </button>
      </div>
    </div>
  );
}

/* ----------------------------------- PDF ---------------------------------- */

const pdfPages = [
  { title: "هوية ALG البصرية", sub: "دليل الاستخدام · الإصدار 2026", kind: "cover" },
  { title: "الشعار الرئيسي", sub: "المساحة الآمنة والحد الأدنى للأحجام", kind: "logo" },
  { title: "لوحة الألوان", sub: "ألوان العلامة ونسب التباين", kind: "color" },
  { title: "نظام الخطوط", sub: "Cairo — أوزان 400 إلى 900", kind: "type" },
  { title: "التطبيقات", sub: "الأصول الرقمية والمطبوعات", kind: "cover" },
];

export function PdfViewer({ file }: { file: DemoFile }) {
  const total = file.pages ?? 24;
  const [page, setPage] = useState(1);
  const go = (dir: number) => setPage((p) => Math.min(total, Math.max(1, p + dir)));
  const current = pdfPages[(page - 1) % pdfPages.length];

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-[color-mix(in_srgb,var(--solid)_55%,transparent)]">
      <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2 sm:px-4">
        <div className="flex items-center gap-2 text-[11px] text-muted">
          <Icon name="file" size={14} className="text-rose-400" />
          <span className="font-mono">PDF · A3</span>
          <span className="hidden text-faint sm:inline">· WebView2 Engine</span>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" className="icon-btn" onClick={() => setPage(1)} aria-label="الصفحة الأولى">
            <Icon name="chevronRight" size={15} />
            <Icon name="chevronRight" size={15} className="-mr-2.5" />
          </button>
          <span className="min-w-20 rounded-md border border-line bg-elevated px-2 py-1 text-center text-[10.5px] text-muted">
            صفحة <span className="font-mono font-semibold text-ink">{page}</span> / {total}
          </span>
          <button type="button" className="icon-btn" onClick={() => setPage(total)} aria-label="الصفحة الأخيرة">
            <Icon name="chevronLeft" size={15} />
            <Icon name="chevronLeft" size={15} className="-mr-2.5" />
          </button>
        </div>
      </div>

      <div className="nice-scroll flex min-h-0 flex-1 items-start justify-center overflow-y-auto p-4 sm:p-6">
        <div
          key={page}
          className="animate-rise relative flex aspect-[1/1.28] w-full max-w-[300px] flex-col overflow-hidden rounded-[3px] bg-[#fdfdfb] px-5 py-5 text-[#12202e] shadow-[0_22px_60px_-24px_rgba(0,0,0,.6)] sm:max-w-[330px]"
        >
          <div className="flex items-center justify-between border-b border-black/10 pb-2.5">
            <span className="text-[8.5px] font-bold tracking-[0.16em] text-[#0f766e]">ALG — 2026</span>
            <span className="font-mono text-[8px] text-black/40">{String(page).padStart(2, "0")}</span>
          </div>

          <div className="mt-4">
            <div className="mb-1 h-1 w-8 bg-[#0f766e]" />
            <h3
              className={cn(
                "font-extrabold leading-tight text-[#0d1b2a]",
                current.kind === "cover" ? "text-[22px]" : "text-[17px]",
              )}
            >
              {current.title}
            </h3>
            <p className="mt-1 text-[9.5px] text-black/50">{current.sub}</p>
          </div>

          {page <= 5 && current.kind === "cover" && (
            <div className="relative mt-4 flex-1 overflow-hidden rounded-sm bg-[#e6f4f1]">
              <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#0f766e]/20" />
              <div className="absolute -bottom-8 -left-8 h-28 w-28 rounded-full bg-[#d97706]/20" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0f766e] text-2xl font-black text-white shadow-lg">
                  A
                </div>
              </div>
              <div className="absolute bottom-2 right-2 font-mono text-[7px] text-[#0f766e]/70">BRAND / 01</div>
            </div>
          )}

          {page <= 5 && current.kind === "logo" && (
            <div className="mt-4 flex flex-1 flex-col gap-2.5">
              <div className="flex flex-1 items-center justify-center rounded-sm border border-dashed border-black/15 bg-[#f4f7f6]">
                <div className="relative flex h-14 w-14 items-center justify-center rounded-xl bg-[#0d1b2a] text-xl font-black text-white">
                  A
                  <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#0f766e] text-[8px]">
                    ✦
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {["#0d1b2a", "#0f766e", "#faf9f5"].map((c) => (
                  <div key={c} className="h-6 rounded-sm border border-black/10" style={{ background: c }} />
                ))}
              </div>
              <div className="space-y-1">
                <div className="h-1 w-full rounded bg-black/10" />
                <div className="h-1 w-4/5 rounded bg-black/10" />
              </div>
            </div>
          )}

          {page <= 5 && current.kind === "color" && (
            <div className="mt-4 flex flex-1 flex-col gap-2">
              {[
                { c: "#0f766e", n: "ALG Teal", v: "100%" },
                { c: "#0d1b2a", n: "Deep Ink", v: "80%" },
                { c: "#d97706", n: "Amber", v: "40%" },
                { c: "#e6f4f1", n: "Mist", v: "20%" },
              ].map((row) => (
                <div key={row.c} className="flex items-center gap-2 rounded-sm border border-black/10 p-1.5">
                  <span className="h-7 w-7 rounded-sm" style={{ background: row.c }} />
                  <div className="flex-1">
                    <p className="text-[8px] font-bold text-[#0d1b2a]">{row.n}</p>
                    <p className="font-mono text-[7px] text-black/40">{row.c}</p>
                  </div>
                  <span className="font-mono text-[7px] text-black/40">{row.v}</span>
                </div>
              ))}
            </div>
          )}

          {(page > 5 || current.kind === "type") && !["cover", "logo", "color"].includes(current.kind) && (
            <div className="mt-4 flex flex-1 flex-col gap-2">
              <p className="text-[28px] font-black leading-none text-[#0d1b2a]">Aa</p>
              <p className="text-[13px] font-bold text-[#0f766e]">Cairo — العناوين</p>
              <p className="text-[9px] leading-relaxed text-black/60">
                معاينة فورية لكل ملف على ويندوز. اضغط مسافة لتفتح نافذة أنيقة تعرض المحتوى دون انتظار.
              </p>
              <div className="mt-1 space-y-1.5">
                {[100, 92, 78, 96, 62].map((w, i) => (
                  <div key={i} className="h-1 rounded bg-black/10" style={{ width: `${w}%` }} />
                ))}
              </div>
              <div className="mt-auto flex gap-1">
                {[300, 400, 600, 700, 900].map((w) => (
                  <span key={w} className="rounded-sm bg-[#0d1b2a]/5 px-1.5 py-0.5 font-mono text-[6.5px] text-black/60">
                    {w}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-2 text-[7px] text-black/40">
            <span>ALG Design System</span>
            <span className="font-mono">{String(page).padStart(2, "0")} / {total}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-line px-3 py-2.5 sm:px-4">
        <button type="button" className="icon-btn" onClick={() => go(-1)} disabled={page === 1} aria-label="السابق">
          <Icon name="chevronRight" size={16} />
        </button>
        <input
          type="range"
          min={1}
          max={total}
          value={page}
          onChange={(e) => setPage(Number(e.target.value))}
          aria-label="التنقل بين الصفحات"
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line-strong"
          style={{ accentColor: "var(--accent)" }}
        />
        <button type="button" className="icon-btn" onClick={() => go(1)} disabled={page === total} aria-label="التالي">
          <Icon name="chevronLeft" size={16} />
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------- Video --------------------------------- */

function fmt(t: number) {
  if (!Number.isFinite(t)) return "00:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function VideoViewer({ file }: { file: DemoFile }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(0.65);
  const [duration, setDuration] = useState(31);
  const [current, setCurrent] = useState(0);
  const [volHint, setVolHint] = useState<string | null>(null);

  useEffect(() => {
    setPlaying(true);
    setCurrent(0);
  }, [file.id]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setVolume((v) => {
        const next = Math.min(1, Math.max(0, +(v - e.deltaY * 0.0012).toFixed(2)));
        setMuted(next === 0);
        setVolHint(`الصوت ${Math.round(next * 100)}%`);
        return next;
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    if (!volHint) return;
    const t = setTimeout(() => setVolHint(null), 1000);
    return () => clearTimeout(t);
  }, [volHint]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = volume;
    v.muted = muted;
  }, [volume, muted]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };

  const setVol = (value: number) => {
    setVolume(value);
    setMuted(value === 0);
    setVolHint(`الصوت ${Math.round(value * 100)}%`);
  };

  return (
    <div ref={wrapRef} className="relative flex h-full min-h-0 flex-col overflow-hidden bg-black">
      <video
        ref={videoRef}
        src={file.video}
        poster={file.poster}
        autoPlay
        muted
        loop
        playsInline
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 31)}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />

      <div className="relative z-10 flex items-center justify-between px-3 py-2.5 sm:px-4">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/40 px-2 py-1 text-[10px] font-medium text-white/80 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse-soft" /> 4K · 60 FPS
        </span>
        <span className="rounded-md border border-white/15 bg-black/40 px-2 py-1 font-mono text-[10px] text-white/70 backdrop-blur-md">
          H.264
        </span>
      </div>

      {!playing && (
        <button
          type="button"
          onClick={toggle}
          aria-label="تشغيل"
          className="absolute left-1/2 top-1/2 z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/45 text-white backdrop-blur-md transition hover:scale-105 hover:bg-black/60"
        >
          <Icon name="play" size={22} className="-scale-x-100" />
        </button>
      )}

      {volHint && (
        <div className="absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 rounded-xl border border-white/15 bg-black/65 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md">
          {volHint}
        </div>
      )}

      <div className="relative z-10 mt-auto p-3 sm:p-4" dir="ltr">
        <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 backdrop-blur-xl">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "إيقاف مؤقت" : "تشغيل"}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition hover:scale-105"
          >
            <Icon name={playing ? "pause" : "play"} size={13} className={playing ? "" : "-scale-x-100"} />
          </button>
          <span className="font-mono text-[10px] text-white/80">{fmt(current)}</span>
          <input
            type="range"
            min={0}
            max={duration}
            step={0.1}
            value={Math.min(current, duration)}
            onChange={(e) => {
              const next = Number(e.target.value);
              if (videoRef.current) videoRef.current.currentTime = next;
              setCurrent(next);
            }}
            aria-label="شريط التقدم"
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/25"
            style={{ accentColor: "var(--accent)" }}
          />
          <span className="font-mono text-[10px] text-white/60">{fmt(duration)}</span>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label="كتم الصوت"
            className="text-white/80 transition hover:text-white"
          >
            <Icon name={muted || volume === 0 ? "volumeMute" : "volume"} size={15} />
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={(e) => setVol(Number(e.target.value))}
            aria-label="مستوى الصوت"
            className="hidden h-1.5 w-16 cursor-pointer appearance-none rounded-full bg-white/25 sm:block"
            style={{ accentColor: "var(--accent)" }}
          />
        </div>
        <p className="mt-2 text-center text-[9.5px] text-white/45">مرّر عجلة الماوس فوق الفيديو للتحكم بمستوى الصوت</p>
      </div>
    </div>
  );
}

/* --------------------------------- Archive -------------------------------- */

export function ArchiveViewer({ file }: { file: DemoFile }) {
  const [open, setOpen] = useState<Record<string, boolean>>({ الشعارات: true, الخطوط: true });
  const nodes = file.archive ?? [];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-line px-3 py-2.5 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] text-muted">
            <FileTypeIcon type="archive" size={24} />
            <div>
              <p className="text-[11px] font-semibold text-ink">48 ملفًا · 6 مجلدات</p>
              <p className="text-[9.5px] text-faint">18.2 MB قبل الضغط · 6.5 MB بعده</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="pill pill-accent">توفير 64%</span>
            <span className="pill hidden sm:inline-flex">قراءة مباشرة</span>
          </div>
        </div>
        <div className="mt-2.5 flex h-1.5 overflow-hidden rounded-full bg-line">
          <div className="h-full" style={{ width: "64%", background: "var(--accent)" }} />
          <div className="h-full" style={{ width: "26%", background: "#a78bfa" }} />
          <div className="h-full" style={{ width: "10%", background: "#fbbf24" }} />
        </div>
      </div>

      <div className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-b border-line px-4 py-1.5 text-[9.5px] font-semibold text-faint">
        <span>الاسم</span>
        <span className="w-14 text-left">الحجم</span>
        <span className="w-16 text-left">بعد الضغط</span>
      </div>

      <div className="nice-scroll min-h-0 flex-1 overflow-y-auto px-1.5 py-1.5">
        {nodes.map((node) => (
          <ArchiveRow
            key={node.name}
            node={node}
            depth={0}
            open={open}
            toggle={(key) => setOpen((o) => ({ ...o, [key]: !o[key] }))}
          />
        ))}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-line px-3 py-2 text-[9.5px] text-faint sm:px-4">
        <span className="inline-flex items-center gap-1.5">
          <Icon name="lock" size={11} className="text-accent" />
          معاينة الشجرة دون فك الضغط إلى القرص
        </span>
        <span className="hidden font-mono sm:inline">ZIP · DEFLATE</span>
      </div>
    </div>
  );
}

function ArchiveRow({
  node,
  depth,
  open,
  toggle,
}: {
  node: ArchiveNode;
  depth: number;
  open: Record<string, boolean>;
  toggle: (key: string) => void;
}) {
  const isFolder = node.kind === "folder";
  const expanded = open[node.name] ?? false;
  return (
    <>
      <div
        className={cn(
          "row-hover grid grid-cols-[1fr_auto_auto] items-center gap-3 rounded-md px-2 py-1.5 text-[11px]",
          isFolder && "cursor-pointer",
        )}
        style={{ paddingRight: 8 + depth * 16 }}
        onClick={() => isFolder && toggle(node.name)}
        role={isFolder ? "button" : undefined}
        tabIndex={isFolder ? 0 : undefined}
        onKeyDown={() => undefined}
      >
        <div className="flex min-w-0 items-center gap-2">
          {isFolder ? (
            <Icon
              name="chevronDown"
              size={12}
              className={cn("text-faint transition-transform", !expanded && "-rotate-90")}
            />
          ) : (
            <span className="w-3" />
          )}
          {isFolder ? (
            <Icon name="folder" size={16} className="text-amber-400" />
          ) : (
            <FileTypeIcon
              type={(node.ext ?? "file").toLowerCase().replace(".", "")}
              size={20}
              rounded={5}
            />
          )}
          <span className={cn("truncate", isFolder ? "font-semibold text-ink" : "text-muted")}>{node.name}</span>
        </div>
        <span className="w-14 text-left font-mono text-[10px] text-muted">{node.size ?? "—"}</span>
        <span className="w-16 text-left font-mono text-[10px] text-faint">{node.packed ?? "—"}</span>
      </div>
      {isFolder && expanded && node.children?.map((child) => (
        <ArchiveRow key={`${node.name}-${child.name}`} node={child} depth={depth + 1} open={open} toggle={toggle} />
      ))}
    </>
  );
}

/* ---------------------------------- Code ---------------------------------- */

const keywordSet = new Set([
  "using",
  "namespace",
  "public",
  "private",
  "const",
  "int",
  "readonly",
  "new",
  "return",
  "if",
  "var",
  "partial",
  "class",
  "void",
  "is",
  "not",
  "null",
  "true",
  "false",
  "static",
  "async",
  "await",
  "this",
  "else",
]);

const typeSet = new Set(["IntPtr", "string", "Window", "Marshal", "Dispatcher", "PreviewEngine", "ExplorerBridge", "LowLevelKeyboardProc", "MainWindow", "WindowStyle"]);

function highlight(line: string): ReactNode {
  if (line.trim().startsWith("//")) {
    return <span style={{ color: "#5f7086" }}>{line}</span>;
  }
  const tokens = line.match(/("(?:[^"\\]|\\.)*"|\/\/.*$|\b\d+\b|[A-Za-z_]\w*|\s+|[^\w\s])/g) ?? [line];
  return tokens.map((token, i) => {
    let color = "#c6d3e2";
    if (token.startsWith("//")) color = "#5f7086";
    else if (token.startsWith('"')) color = "#8ee6a4";
    else if (keywordSet.has(token)) color = "#c4a7ff";
    else if (typeSet.has(token)) color = "#82d7f2";
    else if (/^\d+$/.test(token)) color = "#f5c46b";
    else if (/^[{}()[\];,.]$/.test(token)) color = "#7f93a8";
    else if (/^[A-Z][A-Za-z0-9_]*$/.test(token)) color = "#9fd3f7";
    return (
      <span key={i} style={{ color }}>
        {token}
      </span>
    );
  });
}

export function CodeViewer({ file }: { file: DemoFile }) {
  const lines = (file.code ?? "").split("\n");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [file.id]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(file.code ?? "");
    } catch {
      /* clipboard can be blocked in preview iframes */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#0a1119] text-[#c6d3e2]" dir="ltr">
      <div className="flex items-center justify-between border-b border-white/8 px-3 py-2 sm:px-4" dir="rtl">
        <div className="flex items-center gap-2 text-[10.5px] text-slate-400">
          <FileTypeIcon type="code" size={22} />
          <span className="font-mono" dir="ltr">{file.name}</span>
          <span className="hidden sm:inline">· {file.meta.join(" · ")}</span>
        </div>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <Icon name={copied ? "check" : "copy"} size={11} className={copied ? "text-emerald-400" : ""} />
          {copied ? "تم النسخ" : "نسخ الكود"}
        </button>
      </div>
      <div className="nice-scroll min-h-0 flex-1 overflow-auto py-2 font-mono text-[11px] leading-[1.75] sm:text-[11.5px]">
        {lines.map((line, i) => (
          <div key={i} className="flex gap-3 px-3 hover:bg-white/[0.025] sm:px-4">
            <span className="w-6 shrink-0 select-none text-right text-[10px] text-slate-600">{i + 1}</span>
            <span className="whitespace-pre">{highlight(line)}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-white/8 px-3 py-1.5 text-[9.5px] text-slate-500 sm:px-4" dir="rtl">
        <span className="inline-flex items-center gap-2">
          <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> C#</span>
          <span>UTF-8</span>
          <span>{lines.length} سطرًا</span>
        </span>
        <span className="font-mono" dir="ltr">Ln {lines.length}, Col 1</span>
      </div>
    </div>
  );
}

/* ----------------------------------- PSD ---------------------------------- */

const psdLayers = [
  { name: "الشعار", opacity: "100%", color: "#2dd4bf" },
  { name: "النص", opacity: "92%", color: "#fbbf24" },
  { name: "الظلال والتوهج", opacity: "64%", color: "#818cf8" },
  { name: "التدرّج اللوني", opacity: "48%", color: "#f472b6" },
  { name: "الخلفية", opacity: "100%", color: "#38bdf8" },
];

export function PsdViewer({ file }: { file: DemoFile }) {
  const [visible, setVisible] = useState<Record<string, boolean>>({ الشعار: true, النص: true, "الظلال والتوهج": true, "التدرّج اللوني": true, الخلفية: true });

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2 sm:px-4">
        <div className="flex items-center gap-2 text-[10.5px] text-muted">
          <span className="pill">PSD</span>
          <span className="font-mono">{file.meta[0]}</span>
          <span className="hidden text-faint sm:inline">· RGB/8 · 300ppi</span>
        </div>
        <span className="text-[10px] text-faint">12 طبقة</span>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-1 sm:grid-cols-[1fr_168px]">
        <div className="checker relative flex min-h-0 items-center justify-center overflow-hidden p-3">
            <div className="relative h-full max-h-full min-h-[180px] w-full overflow-hidden rounded-sm bg-[#0f172a] shadow-[0_18px_50px_-20px_rgba(0,0,0,.7)]">
            <img
              src={file.image}
              alt={file.description}
              draggable={false}
              className="h-full w-full object-cover"
              style={{ opacity: visible["الخلفية"] ? 0.92 : 0 }}
            />
            {visible["التدرّج اللوني"] && (
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(150deg, rgba(45,212,191,.4), transparent 55%, rgba(251,191,36,.3))" }}
              />
            )}
            {visible["الظلال والتوهج"] && (
              <div className="absolute inset-0 shadow-[inset_0_0_90px_30px_rgba(0,0,0,.55)]" />
            )}
            {visible["النص"] && (
              <div className="absolute bottom-4 right-3 leading-tight text-white" dir="ltr">
                <p className="text-[9px] font-semibold tracking-[0.32em] text-white/70">ALG STUDIO</p>
                <p className="text-2xl font-black tracking-tight drop-shadow-lg">FORM / 26</p>
              </div>
            )}
            {visible["الشعار"] && (
              <div className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)] text-sm font-black text-[var(--accent-ink)] shadow-lg">
                A
              </div>
            )}
            <div className="absolute bottom-2 left-2 rounded border border-white/20 bg-black/40 px-1.5 py-0.5 font-mono text-[8px] text-white/70 backdrop-blur">
              42%
            </div>
          </div>
        </div>
        <div className="nice-scroll hidden min-h-0 overflow-y-auto border-r border-line bg-[color-mix(in_srgb,var(--solid)_60%,transparent)] sm:block">
          <p className="border-b border-line px-3 py-2 text-[10px] font-semibold text-muted">الطبقات</p>
          {psdLayers.map((layer) => (
            <div key={layer.name} className="row-hover flex items-center gap-2 border-b border-line/60 px-2.5 py-2">
              <button
                type="button"
                aria-label={`إظهار ${layer.name}`}
                onClick={() => setVisible((v) => ({ ...v, [layer.name]: !v[layer.name] }))}
                className="text-faint transition hover:text-ink"
              >
                <Icon name={visible[layer.name] ? "eye" : "eyeOff"} size={13} />
              </button>
              <span className="h-6 w-6 shrink-0 rounded-sm border border-line" style={{ background: `linear-gradient(140deg, ${layer.color}88, ${layer.color}22)` }} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[10px] font-medium text-ink">{layer.name}</p>
                <p className="text-[8.5px] text-faint">عادي · {layer.opacity}</p>
              </div>
            </div>
          ))}
          <div className="p-2.5 text-[9px] leading-relaxed text-faint">
            يتم تركيب الطبقات وعرضها في الذاكرة دون تشغيل فوتوشوب.
          </div>
        </div>
      </div>
      <div className="sm:hidden flex items-center gap-1.5 overflow-x-auto border-t border-line px-2 py-1.5 no-scrollbar">
        {psdLayers.map((l) => (
          <button
            key={l.name}
            type="button"
            onClick={() => setVisible((v) => ({ ...v, [l.name]: !v[l.name] }))}
            className={cn(
              "whitespace-nowrap rounded-md border px-2 py-1 text-[9.5px]",
              visible[l.name] ? "border-accent-line bg-accent-soft text-accent-text" : "border-line text-faint",
            )}
          >
            {l.name}
          </button>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------- Folder --------------------------------- */


export function FolderViewer({ file }: { file: DemoFile }) {
  const data = file.folder;
  if (!data) return null;
  return (
    <div className="nice-scroll h-full min-h-0 overflow-y-auto p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <FileTypeIcon type="folder" size={44} rounded={12} />
          <div>
            <p className="text-sm font-bold text-ink">{file.name}</p>
            <p className="mt-0.5 text-[10px] text-faint" dir="ltr">C:\Users\ALG\Campaign 2026\Assets</p>
          </div>
        </div>
        <button type="button" className="pill pill-accent cursor-pointer hover:brightness-110">
          <Icon name="expand" size={11} /> فتح المجلد
        </button>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {[
          { label: "الحجم الإجمالي", value: data.total, icon: "cpu" as const },
          { label: "عدد الملفات", value: String(data.files), icon: "file" as const },
          { label: "المجلدات الفرعية", value: String(data.folders), icon: "folder" as const },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-line bg-elevated/60 p-2.5">
            <div className="flex items-center gap-1 text-[9.5px] text-faint">
              <Icon name={stat.icon} size={11} /> {stat.label}
            </div>
            <p className="mt-1 font-mono text-base font-semibold text-ink">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 rounded-xl border border-line p-3">
        <div className="flex items-center justify-between text-[10px] text-muted">
          <span>توزيع المحتوى</span>
          <span className="text-faint">آخر تعديل {file.modified}</span>
        </div>
        <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-line">
          {data.breakdown.map((b) => (
            <div key={b.label} className="h-full" style={{ width: `${b.value}%`, background: b.color }} />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-3">
          {data.breakdown.map((b) => (
            <span key={b.label} className="flex items-center gap-1.5 text-[9.5px] text-muted">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: b.color }} />
              {b.label} <span className="font-mono text-faint">{b.value}%</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-line">
        {data.recent.map((item, i) => (
          <div
            key={item.name}
            className={cn("row-hover flex items-center gap-2.5 px-2.5 py-2", i !== data.recent.length - 1 && "border-b border-line")}
          >
            <FileTypeIcon type={item.type} size={24} rounded={6} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-medium text-ink" dir="auto">{item.name}</p>
              <p className="text-[9px] text-faint">{item.meta}</p>
            </div>
            <Icon name="chevronLeft" size={13} className="text-faint" />
          </div>
        ))}
      </div>
    </div>
  );
}


