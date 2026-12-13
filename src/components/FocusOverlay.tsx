import { useEffect } from "react";
import type { DemoFile } from "../data/demoFiles";
import { useApp, winStyleVars } from "../store";
import { FileTypeIcon, Icon } from "./icons";
import AudioViewer from "./demo/AudioViewer";
import { ArchiveViewer, CodeViewer, FolderViewer, ImageViewer, PdfViewer, PsdViewer, VideoViewer } from "./demo/Viewers";

function Body({ file }: { file: DemoFile }) {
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
      return null;
  }
}

export default function FocusOverlay({
  file,
  index,
  total,
  onPrev,
  onNext,
  onClose,
}: {
  file: DemoFile;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const { tr, settings } = useApp();

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        onNext();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        onPrev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, onNext, onPrev]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-[var(--bg)]/97 backdrop-blur-xl">
      <div className="flex h-14 flex-none items-center justify-between gap-3 border-b border-line px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <FileTypeIcon type={file.type} size={28} />
          <div className="min-w-0">
            <p className="truncate text-[12px] font-bold text-ink" dir="auto">{file.name}</p>
            <p className="text-[9px] text-faint">
              {tr("وضع التركيز — بدون مشتتات", "Focus mode — distraction free")} · {file.ext} · {file.size}
            </p>
          </div>
        </div>
        <div className="flex flex-none items-center gap-1.5">
          <span className="pill hidden sm:inline-flex">
            <Icon name="pin" size={10} className="text-accent-text" /> {tr("فوق كل النوافذ", "Always on top")}
          </span>
          <button type="button" onClick={onClose} className="btn btn-secondary !h-8 !rounded-lg !px-2.5 !text-[11px]">
            <Icon name="close" size={13} /> {tr("خروج", "Exit")} <span className="keycap !h-4 !min-w-5 !text-[7px]">Esc</span>
          </button>
        </div>
      </div>

      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col overflow-hidden p-3 sm:p-5">
        <div
          className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-line-strong bg-solid shadow-2xl"
          style={winStyleVars[settings.winStyle]}
        >
          <div className="min-h-0 flex-1">
            <Body file={file} />
          </div>
        </div>

        <div className="mt-3 flex flex-none items-center justify-between gap-2">
          <p className="hidden text-[10px] text-faint sm:block">
            {tr("استخدم الأسهم للتنقل بين الملفات، أو Esc للخروج.", "Use the arrows to browse files, Esc to exit.")}
          </p>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={onPrev} className="btn btn-ghost !h-9 !rounded-lg !px-3 !text-[11px]">
              <Icon name={settings.lang === "ar" ? "arrowRight" : "arrowLeft"} size={13} /> {tr("السابق", "Previous")}
            </button>
            <span className="min-w-12 text-center font-mono text-[10.5px] text-muted">
              {index + 1} / {total}
            </span>
            <button type="button" onClick={onNext} className="btn btn-ghost !h-9 !rounded-lg !px-3 !text-[11px]">
              {tr("التالي", "Next")} <Icon name={settings.lang === "ar" ? "arrowLeft" : "arrowRight"} size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
