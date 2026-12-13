import { useEffect, useState } from "react";
import type { DemoFile } from "../../data/demoFiles";
import { cn } from "../../utils/cn";
import { Icon } from "../icons";

const total = 154;
const bars = Array.from({ length: 64 }, (_, i) => 18 + Math.abs(Math.sin(i * 1.63) * 38) + (i % 6) * 3);

function fmt(t: number) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function AudioViewer({ file }: { file: DemoFile }) {
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [volume, setVolume] = useState(0.72);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setCurrent((c) => {
        if (c >= total) {
          setPlaying(false);
          return 0;
        }
        return c + 0.5;
      });
    }, 500);
    return () => window.clearInterval(timer);
  }, [playing]);

  const progress = current / total;
  const activeBar = Math.floor(progress * bars.length);

  return (
    <div className="relative flex h-full min-h-0 flex-col justify-center overflow-hidden p-4 sm:p-6">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{ background: "radial-gradient(ellipse at 20% 0%, var(--accent-soft), transparent 60%)" }}
      />
      <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:items-center">
        <div className="relative h-[124px] w-[124px] flex-none overflow-hidden rounded-xl border border-line-strong shadow-[0_18px_40px_-18px_rgba(0,0,0,.6)] sm:h-[144px] sm:w-[144px]">
          <img src={file.image} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-2">
            <span className="rounded border border-white/20 bg-black/40 px-1.5 py-0.5 font-mono text-[7.5px] text-white/80 backdrop-blur">MP3 · 320k</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)]">
              <Icon name="music" size={12} />
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-faint">ALG Studio · 2026</p>
          <h3 className="mt-1 truncate text-base font-bold text-ink sm:text-lg" dir="auto">{file.name}</h3>
          <p className="mt-0.5 text-[10px] text-faint" dir="auto">{file.description}</p>

          <div className="mt-3 flex items-end gap-[2px] sm:mt-4" style={{ height: 54 }} dir="ltr">
            {bars.map((h, i) => {
              const passed = i <= activeBar;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`الانتقال إلى ${fmt((i / bars.length) * total)}`}
                  onClick={() => setCurrent((i / bars.length) * total)}
                  className="flex-1 rounded-sm transition-all duration-150 hover:brightness-125"
                  style={{
                    height: `${h}%`,
                    minWidth: 1.5,
                    background: passed ? "var(--accent)" : "var(--line-strong)",
                    opacity: passed ? 1 : 0.85,
                  }}
                />
              );
            })}
          </div>

          <div className="mt-1 flex items-center justify-between font-mono text-[9px] text-faint">
            <span dir="ltr">{fmt(current)}</span>
            <span dir="ltr">{fmt(total)}</span>
          </div>

          <div className="mt-3 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCurrent((c) => Math.max(0, c - 10))}
              aria-label="رجوع 10 ثوانٍ"
              className="icon-btn h-7 w-7 border border-line"
            >
              <Icon name="refresh" size={12} className="-scale-x-100" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "إيقاف مؤقت" : "تشغيل"}
              className="flex h-10 w-10 flex-none items-center justify-center rounded-full text-[var(--accent-ink)] shadow-lg transition hover:scale-105"
              style={{ background: "var(--accent)", boxShadow: "0 10px 26px -12px var(--accent)" }}
            >
              <Icon name={playing ? "pause" : "play"} size={16} className={playing ? "" : "-scale-x-100"} />
            </button>
            <button
              type="button"
              onClick={() => setCurrent((c) => Math.min(total, c + 10))}
              aria-label="تقدّم 10 ثوانٍ"
              className="icon-btn h-7 w-7 border border-line"
            >
              <Icon name="refresh" size={12} />
            </button>
            <div className="mr-2 flex flex-1 items-center gap-1.5">
              <Icon name="volume" size={13} className="flex-none text-faint" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="مستوى الصوت"
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line-strong"
                style={{ accentColor: "var(--accent)" }}
              />
            </div>
            <span className="hidden items-center gap-1 rounded border border-line px-1.5 py-0.5 text-[8px] text-faint sm:flex">
              <Icon name="volume" size={9} /> wheel
            </span>
          </div>
        </div>
      </div>

      <div className={cn("relative mt-5 flex items-center justify-between gap-2 rounded-lg border border-line bg-elevated/40 px-2.5 py-2", !playing && "opacity-80")}>
        <span className="flex items-center gap-1.5 text-[9px] text-faint">
          <span className={cn("h-1.5 w-1.5 rounded-full", playing ? "animate-pulse-soft bg-accent" : "bg-faint")} />
          {playing ? "قيد التشغيل — معاينة صوتية داخل النافذة" : "متوقف — اضغط تشغيل للمعاينة"}
        </span>
        <span className="font-mono text-[8.5px] text-faint">44.1 kHz · Stereo</span>
      </div>
    </div>
  );
}
