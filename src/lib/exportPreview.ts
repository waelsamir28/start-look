import type { DemoFile } from "../data/demoFiles";

export type CopyResult = "copied" | "downloaded" | "failed";

function drawRoundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = src;
  });
}

/** Renders the current preview as a shareable 1200×630 PNG. */
export async function buildPreviewPng(file: DemoFile, accent = "#2dd4bf"): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const bg = ctx.createLinearGradient(0, 0, 1200, 630);
  bg.addColorStop(0, "#08101a");
  bg.addColorStop(1, "#0c1a22");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 630);

  const glow = ctx.createRadialGradient(1000, 40, 20, 1000, 40, 520);
  glow.addColorStop(0, `${accent}55`);
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 630);

  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;
  for (let x = 0; x < 1200; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 630);
    ctx.stroke();
  }

  // window
  ctx.save();
  drawRoundRect(ctx, 60, 60, 1080, 510, 28);
  ctx.fillStyle = "rgba(14,22,33,0.92)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.stroke();
  ctx.clip();

  ctx.fillStyle = "rgba(18,28,42,0.95)";
  ctx.fillRect(60, 60, 1080, 86);
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(104, 103, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#eef4fb";
  ctx.font = "700 26px Cairo, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(file.name, 1096, 112);
  ctx.fillStyle = "#96a3b6";
  ctx.font = "500 18px Cairo, sans-serif";
  ctx.fillText(`${file.ext} · ${file.size} · START LOOK preview`, 1096, 136);

  let imageDrawn = false;
  if (file.image && !file.image.startsWith("blob:")) {
    try {
      const img = await loadImage(file.image);
      const areaW = 1080;
      const areaH = 368;
      const scale = Math.max(areaW / img.width, areaH / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, 60 - (w - areaW) / 2, 146 - (h - areaH) / 2, w, h);
      const shade = ctx.createLinearGradient(0, 380, 0, 570);
      shade.addColorStop(0, "transparent");
      shade.addColorStop(1, "rgba(5,10,18,0.92)");
      ctx.fillStyle = shade;
      ctx.fillRect(60, 146, 1080, 368);
      imageDrawn = true;
    } catch {
      imageDrawn = false;
    }
  }

  if (!imageDrawn) {
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.font = "800 200px Cairo, sans-serif";
    ctx.fillText(file.ext, 600, 380);
  }

  ctx.restore();

  ctx.fillStyle = "#eef4fb";
  ctx.font = "800 22px Cairo, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("START LOOK", 1114, 616);
  ctx.fillStyle = "#7d8ea3";
  ctx.font = "500 16px Cairo, sans-serif";
  ctx.fillText(`${file.meta.join(" · ")}  |  previewed in ${file.type === "video" ? "41" : "38"} ms`, 800, 616);
  ctx.textAlign = "left";
  ctx.fillStyle = accent;
  ctx.fillText("Power any file with one space", 86, 616);

  try {
    return await new Promise<Blob | null>((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
  } catch {
    return null;
  }
}

export async function copyPreviewPng(file: DemoFile, accent: string): Promise<CopyResult> {
  const blob = await buildPreviewPng(file, accent);
  if (!blob) return "failed";
  try {
    if (navigator.clipboard && "write" in navigator.clipboard && window.ClipboardItem) {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      return "copied";
    }
  } catch {
    /* clipboard image write can be blocked */
  }
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${file.name.replace(/\.[^.]+$/, "")}-fastlook.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    return "downloaded";
  } catch {
    return "failed";
  }
}

export function settingsToJson(settings: unknown) {
  return JSON.stringify({ app: "START LOOK", version: "3.0.0", exportedAt: new Date().toISOString(), settings }, null, 2);
}
