import { useState, type PointerEvent as ReactPointerEvent } from "react";
import type { DemoFile } from "../../data/demoFiles";
import { copyPreviewPng } from "../../lib/exportPreview";
import { useApp, winStyleVars } from "../../store";
import { cn } from "../../utils/cn";
import { FileTypeIcon, Icon } from "../icons";
import AudioViewer from "./AudioViewer";
import { ArchiveViewer, CodeViewer, FolderViewer, ImageViewer, PdfViewer, PsdViewer, VideoViewer } from "./Viewers";

interface Props {
  file: DemoFile;
  index: number;
  total: number;
  pinned: boolean;
  widthClass: string;
  onTogglePin: () => void;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  onFocus: () => void;
  onDragStart: (event: ReactPointerEvent<HTMLElement>) => void;
  onDropFile: (file: File) => void;
  onOpenFile: () => void;
}

export default function FloatingPreview({
  file,
  index,
  total,
  pinned,
  widthClass,
  onTogglePin,
  onClose,
  onNext,
  onPrev,
  onFocus,
  onDragStart,
  onDropFile,
  onOpenFile,
}: Props) {
  const { settings, update, tr, notify } = useApp();
  const [opacityOpen, setOpacityOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);

  const styleVars = winStyleVars[settings.winStyle];
  const shell = {
    glass: "border-line-strong backdrop-blur-2xl",
    minimal: "border-line",
    neon: "border-accent-line",
    paper: "border-[rgba(59,47,30,0.28)]",
    matte: "border-line-strong",
  }[settings.winStyle];

  const shellShadow =
    settings.winStyle === "neon"
      ? "0 30px 80px -30px rgba(0,0,0,.9), 0 0 0 1px var(--accent-line), 0 0 46px -10px var(--accent)"
      : settings.winStyle === "paper"
        ? "0 30px 70px -24px rgba(40,30,10,.55)"
        : "var(--shadow)";

  const copy = async () => {
    setBusy(true);
    const result = await copyPreviewPng(file, settings.accent);
    setBusy(false);
    notify(
      result === "copied"
        ? tr("نُسخت المعاينة كصورة PNG", "Preview copied as PNG")
        : result === "downloaded"
          ? tr("تم تنزيل صورة المعاينة", "Preview image downloaded")
          : tr("تعذّر إنشاء الصورة", "Could not export preview"),
    );
  };

  return (
    <div
      data-floating-window
      role="dialog"
      aria-label={tr("نافذة المعاينة العائمة", "Floating preview window")}
      className={cn("animate-rise relative flex flex-col overflow-hidden rounded-2xl border", shell, widthClass)}
      style={{
        background: settings.winStyle === "glass" ? "color-mix(in srgb, var(--solid) 86%, transparent)" : "var(--solid)",
        backdropFilter: settings.winStyle === "glass" || settings.winStyle === "neon" ? "blur(24px) saturate(150%)" : undefined,
        boxShadow: shellShadow,
        opacity: settings.opacity / 100,
        ...styleVars,
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragOver(false);
        const dropped = event.dataTransfer.files?.[0];
        if (dropped) onDropFile(dropped);
      }}
    >
      {pinned && (
        <span className="pointer-events-none absolute -top-px left-1/2 z-10 -translate-x-1/2 rounded-b-md bg-accent px-2 py-0.5 text-[7.5px] font-bold text-[var(--accent-ink)]">
          {tr("مثبّتة فوق الكل", "ALWAYS ON TOP")}
        </span>
      )}

      <header
        onPointerDown={onDragStart}
        className={cn(
          "flex flex-none cursor-grab select-none items-start justify-between gap-2 border-b border-line px-2.5 py-2 active:cursor-grabbing",
          settings.winStyle === "neon" && "bg-accent/[0.06]",
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <FileTypeIcon type={file.type} size={30} className="hidden sm:inline-flex" />
          <FileTypeIcon type={file.type} size={24} className="sm:hidden" />
          <div className="min-w-0">
            <h3 className="truncate text-[11.5px] font-bold text-ink sm:text-[12.5px]" dir="auto">{file.name}</h3>
            {settings.showDetails && (
            <div className="mt-0.5 flex items-center gap-1.5 text-[8.5px] text-faint">
              <span className="rounded border border-line-strong px-1 font-mono text-[7.5px] text-muted">{file.ext}</span>
              <span dir="ltr">{file.size}</span>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline">{file.meta[0]}</span>
              <span className="hidden items-center gap-0.5 text-emerald-400 md:flex">
                <Icon name="bolt" size={8} /> 38ms
              </span>
            </div>
            )}
          </div>
        </div>

        <div className="flex flex-none items-center gap-0.5" onPointerDown={(e) => e.stopPropagation()}>
          <div className="relative">
            <button
              type="button"
              aria-label={tr("الشفافية", "Opacity")}
              title={`${tr("الشفافية", "Opacity")} ${settings.opacity}%`}
              onClick={() => setOpacityOpen((v) => !v)}
              className={cn("icon-btn h-6 w-6", opacityOpen && "bg-accent-soft text-accent-text")}
            >
              <Icon name="eye" size={12} />
            </button>
            {opacityOpen && (
              <div className="glass absolute right-0 top-8 z-30 w-44 rounded-lg p-2.5 shadow-xl">
                <div className="flex items-center justify-between text-[8.5px] text-muted">
                  <span>{tr("شفافية النافذة", "Window opacity")}</span>
                  <span dir="ltr" className="font-mono text-accent-text">{settings.opacity}%</span>
                </div>
                <input
                  type="range"
                  min={35}
                  max={100}
                  value={settings.opacity}
                  onChange={(e) => update({ opacity: Number(e.target.value) })}
                  aria-label={tr("شفافية النافذة", "Window opacity")}
                  className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line-strong"
                  style={{ accentColor: "var(--accent)" }}
                />
                <div className="mt-1.5 flex items-center justify-between">
                  {[50, 75, 100].map((value) => (
                    <button key={value} type="button" onClick={() => update({ opacity: value })} className="rounded border border-line px-1 py-0.5 font-mono text-[7.5px] text-faint transition hover:text-accent-text">
                      {value}%
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            aria-label={tr("تثبيت النافذة", "Pin window")}
            title={tr("تثبيت فوق كل النوافذ", "Pin above all windows")}
            onClick={onTogglePin}
            className={cn("icon-btn h-6 w-6", pinned && "bg-accent-soft text-accent-text")}
          >
            <Icon name="pin" size={12} />
          </button>
          <button
            type="button"
            aria-label={tr("نسخ المعاينة PNG", "Copy preview PNG")}
            title={tr("نسخ المعاينة كصورة PNG", "Copy preview as PNG")}
            onClick={copy}
            disabled={busy}
            className="icon-btn hidden h-6 w-6 sm:inline-flex"
          >
            <Icon name={busy ? "refresh" : "copy"} size={12} className={busy ? "animate-spin" : ""} />
          </button>
          <button
            type="button"
            aria-label={tr("وضع التركيز", "Focus mode")}
            title={tr("ملء الشاشة بدون مشتتات", "Distraction-free fullscreen")}
            onClick={onFocus}
            className="icon-btn hidden h-6 w-6 md:inline-flex"
          >
            <Icon name="expand" size={12} />
          </button>
          <button
            type="button"
            onClick={onOpenFile}
            aria-label={tr("فتح بالبرنامج الافتراضي", "Open with default app")}
            title={tr("فتح بالبرنامج الافتراضي", "Open with default app")}
            className="icon-btn hidden h-6 w-6 sm:inline-flex"
          >
            <Icon name="external" size={12} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr("إغلاق النافذة العائمة", "Close floating window")}
            title={tr("إغلاق", "Close")}
            className="icon-btn h-6 w-6 border border-line"
          >
            <Icon name="close" size={12} />
          </button>
        </div>
      </header>

      <div className="relative min-h-0 flex-1" style={{ minHeight: 260 }}>
        <PreviewBody file={file} />
        {dragOver && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 border-2 border-dashed border-accent bg-accent/15 backdrop-blur-sm">
            <Icon name="download" size={24} className="text-accent-text" />
            <p className="text-[11px] font-bold text-accent-text">{tr("أفلت الملف لمعاينته فورًا", "Drop the file to preview it")}</p>
          </div>
        )}
      </div>

      <footer className="flex flex-none flex-wrap items-center justify-between gap-1.5 border-t border-line px-2 py-1.5">
        <div className="hidden items-center gap-2 text-[8px] text-faint md:flex">
          <span className="flex items-center gap-1">{tr("فتح/إغلاق", "toggle")} <span className="keycap !h-4 !min-w-5 !text-[7.5px]" dir="ltr">Space</span></span>
          <span className="flex items-center gap-1">{tr("تنقّل", "browse")} <span className="keycap !h-4 !min-w-5 !text-[7.5px]" dir="ltr">←→</span></span>
          <span className="flex items-center gap-1">{tr("إغلاق", "close")} <span className="keycap !h-4 !min-w-5 !text-[7.5px]" dir="ltr">Esc</span></span>
        </div>
        <span className="text-[8px] text-faint md:hidden">{tr("اسحب النافذة لتحريكها", "Drag the window to move it")}</span>
        <div className="flex items-center gap-1">
          <span className="hidden rounded border border-line px-1 text-[7px] font-semibold text-faint sm:inline">
            {tr("حجم", "size")} {settings.winSize.toUpperCase()}
          </span>
          <button type="button" aria-label={tr("السابق", "Previous")} onClick={onPrev} className="icon-btn h-5 w-5 border border-line">
            <Icon name={settings.lang === "ar" ? "chevronRight" : "chevronLeft"} size={10} />
          </button>
          <span className="min-w-10 text-center font-mono text-[8.5px] text-muted">{index + 1} / {total}</span>
          <button type="button" aria-label={tr("التالي", "Next")} onClick={onNext} className="icon-btn h-5 w-5 border border-line">
            <Icon name={settings.lang === "ar" ? "chevronLeft" : "chevronRight"} size={10} />
          </button>
        </div>
      </footer>
    </div>
  );
}

function PreviewBody({ file }: { file: DemoFile }) {
  if (file.custom) return <DroppedCard file={file} />;
  switch (file.type) {
    case "image":
      return <ImageViewer key={file.id} file={file} />;
    case "pdf":
      return <PdfViewer key={file.id} file={file} />;
    case "video":
      return <VideoViewer key={file.id} file={file} />;
    case "archive":
      return <ArchiveViewer key={file.id} file={file} />;
    case "code":
      return <CodeViewer key={file.id} file={file} />;
    case "psd":
      return <PsdViewer key={file.id} file={file} />;
    case "folder":
      return <FolderViewer key={file.id} file={file} />;
    case "audio":
      return <AudioViewer key={file.id} file={file} />;
    default:
      return <DroppedCard file={file} />;
  }
}

function DroppedCard({ file }: { file: DemoFile }) {
  const { tr } = useApp();
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 p-5 text-center">
      <FileTypeIcon type={file.type} size={46} />
      <p className="text-[12px] font-bold text-ink" dir="auto">{file.name}</p>
      <p className="text-[9.5px] text-faint" dir="ltr">{file.ext} · {file.size}</p>
      <p className="max-w-[240px] text-[9px] leading-4 text-muted">
        {tr("ملف تم إفلاته على النافذة — لا يوجد عارض مدمج لهذا الامتداد، لكن يمكن فتحه ببرنامجه الافتراضي.", "Dropped file — no built-in viewer for this extension, but you can open it with its default app.")}
      </p>
      <span className="pill pill-accent !text-[8px]">
        <Icon name="checkCircle" size={9} /> {tr("تم الاستلام", "Received")}
      </span>
    </div>
  );
}
