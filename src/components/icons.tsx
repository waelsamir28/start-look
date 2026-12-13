import type { ReactNode, SVGProps } from "react";
import { cn } from "../utils/cn";

export type IconName =
  | "search"
  | "close"
  | "minus"
  | "square"
  | "chevronDown"
  | "chevronLeft"
  | "chevronRight"
  | "chevronUp"
  | "pin"
  | "share"
  | "external"
  | "copy"
  | "check"
  | "play"
  | "pause"
  | "volume"
  | "volumeMute"
  | "zoomIn"
  | "zoomOut"
  | "arrowRight"
  | "arrowLeft"
  | "arrowUp"
  | "arrowDown"
  | "sun"
  | "moon"
  | "monitor"
  | "download"
  | "shield"
  | "keyboard"
  | "folder"
  | "file"
  | "image"
  | "layers"
  | "eye"
  | "eyeOff"
  | "expand"
  | "sparkles"
  | "settings"
  | "power"
  | "bolt"
  | "grid"
  | "list"
  | "info"
  | "lock"
  | "menu"
  | "plus"
  | "sort"
  | "palette"
  | "tray"
  | "checkCircle"
  | "archive"
  | "code"
  | "music"
  | "film"
  | "window"
  | "maximize"
  | "cpu"
  | "globe"
  | "star"
  | "link"
  | "refresh"
  | "cursor"
  | "type"
  | "sliders";

const paths: Record<IconName, ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  minus: <path d="M5 12h14" />,
  square: <rect x="5" y="5" width="14" height="14" rx="2" />,
  maximize: <path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  chevronUp: <path d="m6 15 6-6 6 6" />,
  chevronLeft: <path d="m14 6-6 6 6 6" />,
  chevronRight: <path d="m10 6 6 6-6 6" />,
  pin: <path d="M9 3h6l-1 6 4 3v2h-5v7l-1 1-1-1v-7H6v-2l4-3-1-6Z" />,
  share: (
    <>
      <circle cx="18" cy="5" r="2.6" />
      <circle cx="6" cy="12" r="2.6" />
      <circle cx="18" cy="19" r="2.6" />
      <path d="m8.4 10.8 7.2-4.3M8.4 13.2l7.2 4.3" />
    </>
  ),
  external: <path d="M14 4h6v6M20 4l-8.5 8.5M19 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5H10" />,
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3" />
    </>
  ),
  check: <path d="m4 12.5 5 5L20 6.5" />,
  play: <path d="M8 5.5v13l11-6.5L8 5.5Z" fill="currentColor" stroke="none" />,
  pause: (
    <>
      <rect x="7" y="5" width="3.6" height="14" rx="1" fill="currentColor" stroke="none" />
      <rect x="13.4" y="5" width="3.6" height="14" rx="1" fill="currentColor" stroke="none" />
    </>
  ),
  volume: <path d="M4 9v6h3.5L13 19V5L7.5 9H4ZM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />,
  volumeMute: <path d="M4 9v6h3.5L13 19V5L7.5 9H4ZM17 9.5l5 5M22 9.5l-5 5" />,
  zoomIn: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m19.5 19.5-3.6-3.6M10.5 7.5v6M7.5 10.5h6" />
    </>
  ),
  zoomOut: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m19.5 19.5-3.6-3.6M7.5 10.5h6" />
    </>
  ),
  arrowRight: <path d="M4 12h15m-5-5 5 5-5 5" />,
  arrowLeft: <path d="M20 12H5m5-5-5 5 5 5" />,
  arrowUp: <path d="M12 20V5m-5 5 5-5 5 5" />,
  arrowDown: <path d="M12 4v15m-5-5 5 5 5-5" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />,
  monitor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M9 20h6M12 16v4" />
    </>
  ),
  download: <path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19h14" />,
  shield: <path d="M12 3l7 3v5.5c0 4.5-3 7.7-7 9.5-4-1.8-7-5-7-9.5V6l7-3ZM9 12l2 2 4-4" />,
  keyboard: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
      <path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M8 14h8" />
    </>
  ),
  folder: <path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h4l2 2.5h7a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-8.5Z" />,
  file: (
    <>
      <path d="M6 3h7l5 5v12a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 20V4.5A1.5 1.5 0 0 1 6.5 3Z" />
      <path d="M13 3v5h5" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="8.5" cy="9.5" r="1.6" />
      <path d="m4 17 5-5 4 4 3-3 4 4" />
    </>
  ),
  layers: <path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5" />,
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  eyeOff: <path d="M3 3l18 18M10.6 5.7A9.7 9.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3.2 4.1M6.5 7.4A16.7 16.7 0 0 0 2.5 12S6 18.5 12 18.5a9.8 9.8 0 0 0 3.6-.7M9.9 9.9a3 3 0 0 0 4.2 4.2" />,
  expand: <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />,
  sparkles: <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </>
  ),
  power: <path d="M12 3v9M7 5.5a8 8 0 1 0 10 0" />,
  bolt: <path d="M13 2 5 13.5h6L10 22l8-11.5h-6L13 2Z" />,
  grid: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </>
  ),
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10" width="15" height="10" rx="2.5" />
      <path d="M8 10V7.5a4 4 0 0 1 8 0V10M12 14v2.5" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  plus: <path d="M12 5v14M5 12h14" />,
  sort: <path d="M7 4v16m0 0-3-3m3 3 3-3M17 20V4m0 0-3 3m3-3 3 3" />,
  palette: (
    <>
      <path d="M12 3a9 9 0 0 0 0 18c1.7 0 2.5-1 2.5-2.1 0-1.3-1-1.7-1-2.9 0-1 .8-1.8 2-1.8H17a4 4 0 0 0 4-4C21 6.3 17 3 12 3Z" />
      <circle cx="7.5" cy="11" r="1" fill="currentColor" />
      <circle cx="10" cy="7" r="1" fill="currentColor" />
      <circle cx="15" cy="7.5" r="1" fill="currentColor" />
    </>
  ),
  tray: <path d="M4 13h4l1.5 3h5L16 13h4M4 13l2.5-7.5A2 2 0 0 1 8.4 4h7.2a2 2 0 0 1 1.9 1.5L20 13v4.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V13Z" />,
  checkCircle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 2.7 2.7L16 9" />
    </>
  ),
  archive: (
    <>
      <rect x="3" y="4" width="18" height="5" rx="1.5" />
      <path d="M5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9M10 13h4" />
    </>
  ),
  code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  music: (
    <>
      <path d="M9 18V6l11-2v12" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="17" cy="16" r="3" />
    </>
  ),
  film: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" />
    </>
  ),
  window: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M3 9h18M8 4v5" />
    </>
  ),
  cpu: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z" />
    </>
  ),
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" />,
  link: <path d="M10.5 13.5a4 4 0 0 0 5.7 0l3-3a4 4 0 1 0-5.7-5.7l-1.7 1.7M13.5 10.5a4 4 0 0 0-5.7 0l-3 3a4 4 0 1 0 5.7 5.7l1.7-1.7" />,
  refresh: <path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" />,
  cursor: <path d="m5 3 14 8-6 1.5L10 19 5 3Z" />,
  type: <path d="M5 6h14M12 6v13M9 19h6" />,
  sliders: <path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6" />,
};

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
  strokeWidth?: number;
}

export function Icon({ name, size = 18, strokeWidth = 1.7, className, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}

export function WindowsLogo({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={cn("shrink-0", className)} aria-hidden="true">
      <path fill="currentColor" d="M3 5.5 10.5 4.4v7.1H3V5.5Zm0 13L10.5 19.6v-7H3v5.9ZM11.6 4.2 21 3v8.5h-9.4V4.2Zm0 8.4H21V21l-9.4-1.3v-7.1Z" />
    </svg>
  );
}

export function AppLogo({ size = 38, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden rounded-[11px] text-[var(--accent-ink)]",
        className,
      )}
      style={{
        width: size,
        height: size,
        background: "linear-gradient(145deg, color-mix(in srgb, var(--accent) 88%, white 12%), var(--accent))",
        boxShadow: "0 8px 22px -10px color-mix(in srgb, var(--accent) 80%, transparent)",
      }}
    >
      <span
        className="absolute inset-0 opacity-30"
        style={{ background: "linear-gradient(160deg, rgba(255,255,255,.85), transparent 55%)" }}
      />
      <svg viewBox="0 0 24 24" width={size * 0.58} height={size * 0.58} fill="none" className="relative">
        <path d="M9.5 3.5h5l-.7 4.8 4.2-3 1.9 4.2-4.2 1.5 4.6 2-2.1 3.6-3.9-2.8.3 5.2H9.9l-.4-5.2-3.8 2.7-2.1-3.6 4.4-2-4-1.6 2-4 3.9 2.7-.4-4.5Z" fill="currentColor" opacity="0.94" />
      </svg>
    </span>
  );
}

type FileTone = { color: string; icon: IconName };

const fileTones: Record<string, FileTone> = {
  image: { color: "#38bdf8", icon: "image" },
  pdf: { color: "#fb7185", icon: "file" },
  video: { color: "#a78bfa", icon: "play" },
  archive: { color: "#fbbf24", icon: "archive" },
  code: { color: "#34d399", icon: "code" },
  psd: { color: "#60a5fa", icon: "layers" },
  folder: { color: "#facc15", icon: "folder" },
  json: { color: "#f59e0b", icon: "code" },
  audio: { color: "#f472b6", icon: "music" },
  doc: { color: "#60a5fa", icon: "file" },
  png: { color: "#38bdf8", icon: "image" },
  jpg: { color: "#38bdf8", icon: "image" },
  jpeg: { color: "#38bdf8", icon: "image" },
  webp: { color: "#38bdf8", icon: "image" },
  svg: { color: "#22d3ee", icon: "image" },
  ico: { color: "#22d3ee", icon: "image" },
  tiff: { color: "#38bdf8", icon: "image" },
  bmp: { color: "#38bdf8", icon: "image" },
  heic: { color: "#38bdf8", icon: "image" },
  ttf: { color: "#94a3b8", icon: "type" },
  otf: { color: "#94a3b8", icon: "type" },
  mp3: { color: "#f472b6", icon: "music" },
  wav: { color: "#f472b6", icon: "music" },
  mp4: { color: "#a78bfa", icon: "play" },
  mkv: { color: "#a78bfa", icon: "play" },
  ai: { color: "#fbbf24", icon: "layers" },
  eps: { color: "#fbbf24", icon: "layers" },
};

export function FileTypeIcon({
  type,
  size = 34,
  className,
  rounded = 9,
}: {
  type: string;
  size?: number;
  className?: string;
  rounded?: number;
}) {
  const tone = fileTones[type] ?? fileTones.doc;
  return (
    <span
      className={cn("inline-flex items-center justify-center border", className)}
      style={{
        width: size,
        height: size,
        borderRadius: rounded,
        color: tone.color,
        borderColor: `color-mix(in srgb, ${tone.color} 34%, transparent)`,
        background: `linear-gradient(150deg, color-mix(in srgb, ${tone.color} 22%, transparent), color-mix(in srgb, ${tone.color} 8%, transparent))`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,.12)`,
      }}
    >
      <Icon name={tone.icon} size={size * 0.52} strokeWidth={1.8} />
    </span>
  );
}
