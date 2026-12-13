import { useState } from "react";
import { useApp } from "../store";
import { cn } from "../utils/cn";
import { AppLogo, Icon, WindowsLogo, type IconName } from "./icons";

export function Features() {
  const { tr, lang } = useApp();
  const [glass, setGlass] = useState<"glass" | "minimal" | "neon" | "paper" | "matte">("glass");

  const cards: { icon: IconName; title: string; desc: string; badge?: string }[] = [
    {
      icon: "window",
      title: tr("نافذة خارجية مستقلة", "A separate external window"),
      desc: tr("المعاينة تظهر في نافذة عائمة صغيرة فوق كل النوافذ — خارج واجهة البرنامج تمامًا، ولا تحتاج فتحه.", "Previews open in a small always-on-top window outside the app UI — no need to open the app."),
      badge: "Always-on-top",
    },
    {
      icon: "tray",
      title: tr("يعمل في الخلفية دائمًا", "Always running in the background"),
      desc: tr("إغلاق النافذة = تصغير للصينية، والبرنامج يبقى شغالًا. حتى لو أُغلق البرنامج، خدمة الالتقاط جاهزة لفتح المعاينة.", "Closing minimizes to the tray and keeps the app alive. Even when the app is closed the hook service stays ready."),
      badge: "System Tray",
    },
    {
      icon: "keyboard",
      title: tr("اختصار عالمي: مسافة", "Global shortcut: Space"),
      desc: tr("حدّد أي ملف بالماوس في Explorer أو على سطح المكتب واضغط مسافة. أسهم للتنقل، Esc للإغلاق، Enter للفتح.", "Select any file in Explorer or on the desktop and press Space. Arrows browse, Esc closes, Enter launches."),
      badge: "Windows API Hook",
    },
    {
      icon: "palette",
      title: tr("خمسة ستايلات وشفافية", "Five styles + opacity"),
      desc: tr("زجاجي، مينيمال، نيون، ورقي وأسود مطفي. تحكم بالشفافية والتثبيت من النافذة نفسها أو من الإعدادات.", "Glass, minimal, neon, paper and matte black. Control opacity and pinning from the window itself."),
      badge: "Glass / Neon / Paper",
    },
    {
      icon: "image",
      title: tr("تنقّل وتكبير بدون فتح البرنامج", "Browse & zoom without the app"),
      desc: tr("الأسهم ← → تنتقل بين صور المجلد وتحدّث المعاينة، مع تكبير وتحريك للصورة داخل النافذة العائمة.", "Arrows browse images in the folder and update the preview, with zoom and pan inside the floating window."),
      badge: "Folder navigation",
    },
    {
      icon: "download",
      title: tr("إفلات وتصدير فوري", "Drop & export instantly"),
      desc: tr("اسحب أي ملف وأفلته على النافذة ليعرضه مباشرة، وانسخ المعاينة كصورة PNG جاهزة للمشاركة.", "Drag any file onto the window to preview it, and copy the preview as a shareable PNG."),
      badge: "Drag & drop",
    },
  ];

  return (
    <section id="features" className="relative px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl" data-reveal>
          <span className="pill">
            <Icon name="sparkles" size={12} className="text-accent-text" /> {tr("لماذا FAST LOOK؟", "Why FAST LOOK?")}
          </span>
          <h2 className="mt-4 text-3xl font-extrabold leading-[1.3] text-ink sm:text-[40px]">
            {tr("خارج البرنامج.", "Outside the app.")}
            <br />
            <span className="text-accent-text">{tr("أمام عينيك دائمًا.", "Always in front of you.")}</span>
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-muted sm:text-[15px]">
            {tr(
              "FAST LOOK ليس عارضًا داخل نافذة برنامج؛ إنه خدمة خلفية تظهر لك ملفك في نافذة عائمة أنيقة فوق أي تطبيق، وتختفي بضغطة واحدة.",
              "FAST LOOK is not a viewer buried inside an app window. It is a background service that surfaces your file in an elegant floating window above any app, then disappears.",
            )}
          </p>
        </div>

        <div className="mt-9 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <div key={card.title} className="group relative overflow-hidden rounded-2xl border border-line bg-[var(--glass-2)] p-5 transition-all duration-300 hover:border-line-strong" data-reveal>
              <div className="pointer-events-none absolute -right-14 -top-14 h-28 w-28 rounded-full bg-accent/[0.08] blur-2xl" />
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-elevated text-accent-text">
                  <Icon name={card.icon} size={15} />
                </span>
                {card.badge && <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[7.5px] text-faint">{card.badge}</span>}
              </div>
              <h3 className="mt-3 text-[14px] font-bold text-ink">{card.title}</h3>
              <p className="mt-1.5 text-[11.5px] leading-6 text-muted">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-3.5 grid gap-3.5 overflow-hidden rounded-2xl border border-line bg-[var(--glass-2)] p-5 lg:grid-cols-[1fr_280px] sm:p-6" data-reveal>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-ink">{tr("كل الستايلات، نافذة واحدة", "Every style, one window")}</h3>
              <span className="pill !text-[8.5px]">{tr("بلا إعادة تشغيل", "No restart")}</span>
            </div>
            <p className="mt-1.5 text-[11.5px] leading-6 text-muted">
              {tr("اختر ستايل النافذة العائمة من شريط المعاينة أو من الإعدادات، وأضف لونًا أساسيًا خاصًا بك لكل المنظومة.", "Pick a window style from the preview bar or settings, then set an accent color for the whole system.")}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(["glass", "minimal", "neon", "paper", "matte"] as const).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setGlass(style)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1.5 text-[9.5px] font-semibold capitalize transition",
                    glass === style ? "border-accent-line bg-accent-soft text-accent-text" : "border-line text-muted hover:text-ink",
                  )}
                >
                  {style}
                </button>
              ))}
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {[
                { label: tr("تثبيت فوق الكل", "Pin above all"), icon: "pin" as const },
                { label: tr("تذكّر الموضع والحجم", "Remember geometry"), icon: "maximize" as const },
                { label: tr("وضع تركيز كامل", "Full focus mode"), icon: "expand" as const },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-1.5 rounded-lg border border-line px-2 py-1.5 text-[9px] text-muted">
                  <Icon name={item.icon} size={11} className="text-accent-text" /> {item.label}
                </div>
              ))}
            </div>
          </div>
          <div
            className={cn(
              "self-center overflow-hidden rounded-xl border border-line-strong shadow-xl",
              glass === "glass" && "bg-[var(--glass)] backdrop-blur-xl",
              glass === "minimal" && "bg-[#0b1017]",
              glass === "neon" && "bg-[#050a12] shadow-[0_0_30px_-6px_var(--accent)]",
              glass === "paper" && "bg-[#faf7ef]",
              glass === "matte" && "bg-[#0a0a0b]",
            )}
          >
            <div className={cn("flex items-center justify-between border-b px-2 py-1.5", glass === "paper" ? "border-black/10" : "border-white/10")}>
              <span className={cn("text-[8px] font-bold", glass === "paper" ? "text-[#231d13]" : "text-white/85")}>preview.png</span>
              <span className="flex gap-1">
                <span className="h-1 w-1 rounded-full bg-accent" />
                <span className={cn("h-1 w-1 rounded-full", glass === "paper" ? "bg-black/20" : "bg-white/25")} />
              </span>
            </div>
            <div className="p-2">
              <div className={cn("h-16 rounded-md", glass === "paper" ? "bg-[#e6dcc8]" : "bg-white/[0.08]")} />
              <div className="mt-1.5 flex items-center justify-between">
                <span className={cn("h-1 w-12 rounded", glass === "paper" ? "bg-black/20" : "bg-white/20")} />
                <span className="font-mono text-[7px] text-accent">38ms</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2.5 text-[9.5px] text-faint" data-reveal>
          <span className="flex items-center gap-1.5">
            <Icon name="code" size={11} /> {tr("تحت الغطاء", "Under the hood")}
          </span>
          <span className="font-mono">C# · .NET 8 · WPF + WinUI 3 · WebView2 · Windows API</span>
          <span className="flex items-center gap-1.5">
            <Icon name="lock" size={10} className="text-accent" /> {tr("معالجة محلية بالكامل", "100% local processing")}
          </span>
          <a href="#settings" className="flex items-center gap-1 font-semibold text-accent-text">
            {tr("كل الإعدادات", "All settings")} <Icon name={lang === "ar" ? "arrowLeft" : "arrowRight"} size={10} />
          </a>
        </div>
      </div>
    </section>
  );
}

const formatGroups = [
  {
    id: "images",
    ar: "صور وتصاميم",
    en: "Images & design",
    icon: "image" as const,
    color: "#38bdf8",
    arBlurb: "الصور بدقتها الأصلية مع تكبير، وملفات PSD و AI و RAW بطبقاتها دون فتح برامج التصميم.",
    enBlurb: "Images at native resolution with zoom, plus PSD, AI and RAW with layers — no design app needed.",
    items: ["PNG", "JPG", "WEBP", "GIF", "BMP", "SVG", "ICO", "TIFF", "HEIC", "PSD", "AI", "EPS", "CR2", "NEF", "DNG", "RAW"],
  },
  {
    id: "docs",
    ar: "مستندات",
    en: "Documents",
    icon: "file" as const,
    color: "#fb7185",
    arBlurb: "PDF بشريط صفحات وعداد، وملفات Office تُعرض عبر WebView2 بمظهرها الحقيقي.",
    enBlurb: "PDF with a page scrubber and counter; Office files rendered via WebView2 with true layout.",
    items: ["PDF", "DOCX", "XLSX", "PPTX", "ODT", "ODS", "XPS", "RTF", "EPUB"],
  },
  {
    id: "media",
    ar: "وسائط",
    en: "Media",
    icon: "film" as const,
    color: "#a78bfa",
    arBlurb: "مشغل مدمج للفيديو والصوت مع شريط تقديم والتحكم بالصوت بعجلة الماوس.",
    enBlurb: "Built-in video and audio player with a timeline and mouse-wheel volume control.",
    items: ["MP4", "MKV", "AVI", "MOV", "WEBM", "MP3", "WAV", "FLAC", "OGG", "M4A"],
  },
  {
    id: "archives",
    ar: "أرشيف",
    en: "Archives",
    icon: "archive" as const,
    color: "#fbbf24",
    arBlurb: "شجرة كاملة للمجلدات والملفات داخل الأرشيف مع حجم كل ملف ونسبة ضغطه دون فك الضغط.",
    enBlurb: "The full folder tree inside an archive with each file's size and compression ratio.",
    items: ["ZIP", "RAR", "7Z", "TAR", "GZ", "ISO"],
  },
  {
    id: "code",
    ar: "أكواد ونصوص",
    en: "Code & text",
    icon: "code" as const,
    color: "#34d399",
    arBlurb: "تلوين نحوي وأرقام أسطر وكشف ترميز تلقائي لكل ملفات النصوص والبيانات والتهيئة.",
    enBlurb: "Syntax highlighting, line numbers and automatic encoding detection for text, data and config files.",
    items: ["JSON", "XML", "CSV", "TXT", "HTML", "CSS", "JS", "TS", "CS", "PY", "MD", "YAML"],
  },
];

export function Formats() {
  const { tr, lang } = useApp();
  const [active, setActive] = useState("images");
  const group = formatGroups.find((g) => g.id === active) ?? formatGroups[0];

  return (
    <section id="formats" className="relative px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end" data-reveal>
          <div className="max-w-2xl">
            <span className="pill">
              <Icon name="layers" size={12} className="text-accent-text" /> {tr("دعم الصيغ", "Format support")}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-[1.3] text-ink sm:text-[40px]">
              {tr("كل ملف تعمل عليه.", "Every file you work with.")}
              <br />
              <span className="text-accent-text">{tr("معاينة من أول ضغطة.", "Previewed on first press.")}</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted sm:text-[15px]">
              {tr("الصور، التصاميم، المستندات، الوسائط، الأرشيف، الأكواد والمجلدات — كلها في نفس النافذة العائمة.", "Images, designs, documents, media, archives, code and folders — all in the same floating window.")}
            </p>
          </div>
          <span className="pill pill-accent self-start !px-3 !py-2 lg:self-auto">
            <span className="font-mono text-[16px] font-bold">40+</span> {tr("صيغة مدعومة", "formats supported")}
          </span>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-[var(--glass-2)]" data-reveal>
          <div className="no-scrollbar flex overflow-x-auto border-b border-line">
            {formatGroups.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActive(item.id)}
                className={cn("relative flex flex-none items-center gap-2 px-4 py-3.5 text-[11.5px] font-semibold transition-colors", active === item.id ? "text-ink" : "text-faint hover:text-ink")}
              >
                <Icon name={item.icon} size={14} style={{ color: active === item.id ? item.color : undefined }} />
                {tr(item.ar, item.en)}
                {active === item.id && <span className="absolute inset-x-3 bottom-0 h-[2px] rounded-full" style={{ background: item.color }} />}
              </button>
            ))}
          </div>
          <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border" style={{ color: group.color, borderColor: `color-mix(in srgb, ${group.color} 32%, transparent)`, background: `color-mix(in srgb, ${group.color} 12%, transparent)` }}>
                  <Icon name={group.icon} size={17} />
                </span>
                <h3 className="text-lg font-bold text-ink">{tr(group.ar, group.en)}</h3>
              </div>
              <p className="mt-3 text-[12px] leading-7 text-muted">{tr(group.arBlurb, group.enBlurb)}</p>
              <ul className="mt-4 space-y-2">
                {[tr("شفافية كاملة عن الملف: الأبعاد، الحجم، التعديل", "Full metadata: dimensions, size and modified date"), tr("فتح بالبرنامج الافتراضي مع إغلاق المعاينة", "Open in default app and close the preview"), tr("مشاركة ونسخ المعاينة كصورة PNG", "Share and copy the preview as PNG")].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[11px] text-muted">
                    <span className="mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded-full bg-accent-soft text-accent-text">
                      <Icon name="check" size={9} strokeWidth={2.5} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <a href="#demo" className="mt-4 flex items-center justify-between rounded-md border border-accent-line bg-accent-soft px-2.5 py-2 text-[10px] font-semibold text-accent-text transition hover:brightness-110">
                {tr("جرّب معاينة من هذا النوع", "Preview this category")}
                <Icon name={lang === "ar" ? "arrowLeft" : "arrowRight"} size={11} />
              </a>
            </div>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-4">
              {group.items.map((ext) => (
                <div key={ext} className="flex items-center gap-1.5 rounded-lg border border-line bg-solid/50 px-2 py-2 transition hover:border-line-strong">
                  <span className="flex h-6 w-8 flex-none items-center justify-center rounded border font-mono text-[8px] font-bold" style={{ color: group.color, borderColor: `color-mix(in srgb, ${group.color} 28%, transparent)`, background: `color-mix(in srgb, ${group.color} 10%, transparent)` }}>
                    {ext}
                  </span>
                  <span className="truncate text-[8.5px] text-muted">{tr("مدعومة", "supported")}</span>
                </div>
              ))}
              <div className="flex items-center gap-1.5 rounded-lg border border-dashed border-line-strong px-2 py-2 text-[8.5px] text-faint">
                <Icon name="plus" size={10} /> {tr("المزيد قريبًا", "More soon")}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DownloadFaq() {
  const { tr, notify } = useApp();
  const [arch, setArch] = useState<"x64" | "arm64">("x64");
  const [state, setState] = useState<"idle" | "preparing" | "done">("idle");
  const [copied, setCopied] = useState(false);
  const [faq, setFaq] = useState(0);

  const download = () => {
    setState("preparing");
    window.setTimeout(() => {
      const content = `FAST LOOK 3.0.0 (${arch})\nInstant floating file previewer for Windows.\n\nThis is an interactive product page. The full Setup.exe package is not attached to this demo.\nSet preview key: Space\nWindow styles: Glass, Minimal, Neon, Paper, Matte black\n\nhttps://alg.studio/fastlook\n`;
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `FAST-LOOK-3.0.0-${arch}-readme.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setState("done");
      notify(tr("تم تنزيل ملف التعريف", "Release notes downloaded"));
      window.setTimeout(() => setState("idle"), 3200);
    }, 800);
  };

  const copyHash = async () => {
    try {
      await navigator.clipboard.writeText("9f3c2b8e41a75d60c9e8f2a1b7d43e6c9a81f5d2c4b7e930af16d8c25b71a6f4");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  const faqs = [
    {
      q: tr("هل المعاينة تظهر داخل البرنامج؟", "Does the preview appear inside the app?"),
      a: tr("لا. النافذة العائمة مستقلة ودائمًا فوق كل شيء. يمكنك إغلاق نافذة FAST LOOK بالكامل وتبقى المعاينة تعمل عند الضغط على أي ملف لأن خدمة الالتقاط تسجّل نفسها في شريط المهام.", "No. The floating window is separate and always on top. You can close the FAST LOOK window entirely and previews still work because the capture service lives in the system tray."),
    },
    {
      q: tr("ماذا يحدث عند إغلاق النافذة؟", "What happens when I close the window?"),
      a: tr("افتراضيًا يُصغَّر البرنامج إلى شريط المهام ويبقى يعمل. يمكنك تغيير السلوك إلى «إخفاء فقط» أو «خروج» من الإعدادات ← السلوك.", "By default the app minimizes to the tray and keeps running. Change it to hide or exit from Settings → Behavior."),
    },
    {
      q: tr("هل تُرسل ملفاتي إلى خادم؟", "Are my files uploaded anywhere?"),
      a: tr("إطلاقًا. كل قراءة وعرض يحدث على جهازك. لا سجلات سحابية ولا أسماء ملفات تُرسل. يمكنك مسح كل البيانات من مركز الخصوصية في أي وقت.", "Never. All reading and rendering is local. No cloud logs or file names are transmitted, and the privacy center can clear everything at any time."),
    },
    {
      q: tr("كيف أنقل إعداداتي إلى جهاز آخر؟", "How do I move settings to another PC?"),
      a: tr("من الإعدادات ← عام استخدم «تصدير JSON»، ثم «استيراد JSON» على الجهاز الآخر. يشمل الملف الستايل، الشفافية، الاختصارات والتفضيلات كلها.", "From Settings → General use Export JSON, then Import JSON on the other machine. Styles, opacity, shortcuts and all preferences are included."),
    },
    {
      q: tr("هل يعمل على Windows 10؟", "Does it work on Windows 10?"),
      a: tr("نعم، على نسخة 22H2 فأحدث. يتحول التأثير إلى Acrylic على ويندوز 10 بدل Mica مع نفس المزايا.", "Yes, on 22H2 or newer. On Windows 10 the backdrop gracefully falls back to Acrylic with the same features."),
    },
  ];

  return (
    <>
      <section id="download" className="relative px-4 pb-16 pt-6 sm:px-6 sm:pb-20">
        <div className="mx-auto max-w-6xl">
          <div className="relative overflow-hidden rounded-3xl border border-line-strong bg-solid" data-reveal>
            <div className="pointer-events-none absolute inset-0">
              <div className="grid-bg absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
              <div className="absolute -right-20 -top-24 h-[320px] w-[320px] rounded-full bg-accent/20 blur-[90px]" />
            </div>
            <div className="relative grid gap-8 p-6 sm:p-9 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
              <div>
                <span className="pill pill-accent">
                  <WindowsLogo size={11} /> {tr("الإصدار 3.0.0", "Version 3.0.0")}
                </span>
                <h2 className="mt-4 text-[30px] font-extrabold leading-[1.28] text-ink sm:text-[40px]">
                  {tr("ثبّتها مرة.", "Install once.")}
                  <br />
                  <span className="text-accent-text">{tr("كل ملف بضغطة مسافة.", "Every file, one space away.")}</span>
                </h2>
                <p className="mt-3 max-w-md text-[13px] leading-7 text-muted sm:text-sm">
                  {tr("تثبيت لا يستغرق دقيقة، بلا صلاحيات مسؤول. تعمل في الخلفية وتظهر لك النافذة العائمة عند الحاجة فقط.", "Install in under a minute with no admin rights. It lives quietly in the background and only surfaces the floating window when you need it.")}
                </p>

                <div className="mt-5 flex gap-1.5">
                  {([
                    { id: "x64", label: "Intel / AMD (x64)", tag: tr("موصى به", "Recommended") },
                    { id: "arm64", label: "ARM64", tag: "Surface" },
                  ] as const).map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setArch(option.id)}
                      className={cn("flex-1 rounded-xl border px-3 py-2 text-right transition sm:flex-none sm:min-w-[152px]", arch === option.id ? "border-accent-line bg-accent-soft" : "border-line bg-elevated/40 hover:border-line-strong")}
                    >
                      <p className="flex items-center justify-between gap-1 text-[10px] font-semibold text-ink">
                        {option.label} {arch === option.id && <Icon name="checkCircle" size={10} className="text-accent" />}
                      </p>
                      <p className="mt-0.5 text-[8.5px] text-faint">{option.tag}</p>
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <button type="button" onClick={download} className="btn btn-primary group !h-[52px] !rounded-xl !px-5 !text-[13px]">
                    <WindowsLogo size={16} />
                    <span className="flex flex-col items-start leading-tight">
                      <span>{state === "preparing" ? tr("جارٍ التحضير…", "Preparing…") : state === "done" ? tr("تم التنزيل", "Downloaded") : tr("تحميل لويندوز", "Download for Windows")}</span>
                      <span className="font-mono text-[8px] font-medium opacity-70">3.0.0 · {arch} · 12.4 MB</span>
                    </span>
                    <Icon name={state === "done" ? "check" : "download"} size={15} className="mr-1" />
                  </button>
                  <a href="#demo" className="btn btn-ghost !h-[52px] !rounded-xl !px-4 !text-[12px]">
                    <Icon name="eye" size={14} /> {tr("تجربة بدون تثبيت", "Try without installing")}
                  </a>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[9.5px] text-faint">
                  <span className="flex items-center gap-1"><Icon name="shield" size={11} className="text-accent" /> {tr("موقّع رقميًا", "Digitally signed")}</span>
                  <span className="flex items-center gap-1"><Icon name="checkCircle" size={11} className="text-accent" /> {tr("إلغاء تثبيت نظيف", "Clean uninstall")}</span>
                  <span className="flex items-center gap-1"><Icon name="tray" size={11} className="text-accent" /> {tr("بدء مع ويندوز", "Starts with Windows")}</span>
                </div>

                <button type="button" onClick={copyHash} className="mt-3 flex w-full max-w-md items-center gap-2 rounded-lg border border-line bg-elevated/40 px-2.5 py-1.5 text-left transition hover:border-line-strong">
                  <span className="flex-none font-mono text-[8px] uppercase text-faint">SHA-256</span>
                  <span className="min-w-0 flex-1 truncate font-mono text-[8px] text-muted" dir="ltr">9f3c2b8e41a75d60c9e8f2a1b7d43e6c9a81f5d2c4b7e930af16d8c25b71a6f4</span>
                  <Icon name={copied ? "check" : "copy"} size={10} className={copied ? "text-accent" : "text-faint"} />
                </button>
              </div>

              <div className="glass-soft rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AppLogo size={26} />
                    <div>
                      <p className="text-[10.5px] font-bold text-ink">{tr("متطلبات التشغيل", "Requirements")}</p>
                      <p className="text-[8.5px] text-faint">{tr("افحص جهازك قبل التثبيت", "Check your PC before installing")}</p>
                    </div>
                  </div>
                  <span className="pill !px-2 !py-0.5 !text-[7.5px]"><span className="h-1 w-1 rounded-full bg-emerald-400" /> {tr("متوافق", "Compatible")}</span>
                </div>
                <div className="mt-3 overflow-hidden rounded-xl border border-line bg-solid/60">
                  {[
                    { k: tr("النظام", "OS"), v: tr("ويندوز 10 (22H2) أو 11", "Windows 10 (22H2) or 11") },
                    { k: tr("المعمارية", "Architecture"), v: "x64 / ARM64" },
                    { k: tr("الذاكرة", "Memory"), v: tr("12 MB للأداة · 4 GB للنظام", "12 MB app · 4 GB system") },
                    { k: tr("مساحة القرص", "Disk"), v: "80 MB" },
                    { k: tr("متطلب إضافي", "Extra"), v: "WebView2" },
                  ].map((row, i, all) => (
                    <div key={row.k} className={cn("flex items-center justify-between gap-2 px-2.5 py-2", i !== all.length - 1 && "border-b border-line")}>
                      <span className="flex-none text-[8.5px] text-faint">{row.k}</span>
                      <span className="text-left text-[9px] font-medium text-muted">{row.v}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-accent-line bg-accent-softer px-2.5 py-2">
                  <Icon name="keyboard" size={14} className="text-accent-text" />
                  <p className="flex-1 text-[9px] leading-4 text-faint">{tr("بعد التثبيت: حدّد ملفًا في Explorer واضغط مسافة.", "After install: select a file in Explorer and press Space.")}</p>
                  <span className="keycap !h-5 !text-[7.5px]">Space</span>
                </div>
                <p className="mt-2 flex items-start gap-1.5 text-[8px] leading-4 text-faint">
                  <Icon name="info" size={10} className="mt-0.5 flex-none" />
                  {tr("صفحة تعريفية تفاعلية — حزمة التثبيت الكاملة غير مرفقة.", "Interactive product page — the full installer is not attached.")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="text-center" data-reveal>
            <span className="pill"><Icon name="info" size={12} className="text-accent-text" /> {tr("الأسئلة الشائعة", "FAQ")}</span>
            <h2 className="mt-4 text-2xl font-extrabold text-ink sm:text-3xl">{tr("قبل أن تبدأ", "Before you start")}</h2>
          </div>
          <div className="mt-7 space-y-2">
            {faqs.map((item, i) => {
              const open = faq === i;
              return (
                <div key={item.q} className={cn("overflow-hidden rounded-xl border transition-colors", open ? "border-line-strong bg-[var(--glass-2)]" : "border-line")} data-reveal>
                  <button type="button" onClick={() => setFaq(open ? -1 : i)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-right">
                    <span className={cn("text-[12px] font-semibold", open ? "text-ink" : "text-muted")}>{item.q}</span>
                    <span className={cn("flex h-6 w-6 flex-none items-center justify-center rounded-md border transition", open ? "rotate-180 border-accent-line bg-accent-soft text-accent-text" : "border-line text-faint")}>
                      <Icon name="chevronDown" size={12} />
                    </span>
                  </button>
                  {open && <div className="animate-rise px-4 pb-4"><p className="border-t border-line pt-3 text-[11.5px] leading-7 text-muted">{item.a}</p></div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="relative border-t border-line bg-bg-soft/60 px-4 pb-6 pt-10 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 pb-8 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
            <div>
              <a href="#overview" className="flex items-center gap-2.5">
                <AppLogo size={34} />
                <span className="flex flex-col leading-none">
                  <span className="flex items-baseline gap-1">
                    <span className="text-[15px] font-extrabold text-ink">FAST</span>
                    <span className="text-[15px] font-extrabold text-accent-text">LOOK</span>
                  </span>
                  <span className="mt-1 text-[8.5px] text-faint">{tr("معاينة عائمة فورية", "Instant floating preview")}</span>
                </span>
              </a>
              <p className="mt-3 max-w-xs text-[10.5px] leading-6 text-faint">
                {tr("أداة خفيفة تعيد تعريف الوصول إلى ملفاتك على ويندوز. صُنعت بعناية في ALG Studio.", "A lightweight tool that redefines file access on Windows. Crafted by ALG Studio.")}
              </p>
              <div className="mt-3 flex items-center gap-1.5">
                <span className="pill !text-[8.5px]"><WindowsLogo size={9} /> Windows 10 / 11</span>
                <span className="pill !text-[8.5px]"><span className="h-1 w-1 rounded-full bg-emerald-400" /> v3.0.0</span>
              </div>
            </div>
            {[
              { title: tr("المنتج", "Product"), links: [tr("نظرة عامة", "Overview"), tr("النافذة العائمة", "Floating window"), tr("الصيغ", "Formats"), tr("الإعدادات", "Settings")], hrefs: ["#overview", "#demo", "#formats", "#settings"] },
              { title: tr("الموارد", "Resources"), links: [tr("دليل الاستخدام", "User guide"), tr("الأسئلة الشائعة", "FAQ"), tr("سجل التغييرات", "Changelog"), tr("بلّغ عن مشكلة", "Report a problem")], hrefs: ["#download", "#download", "#download", "#settings"] },
              { title: tr("المطوّر", "Studio"), links: ["ALG Studio", "support@alg.studio", tr("سياسة الخصوصية", "Privacy policy"), tr("شروط الاستخدام", "Terms")], hrefs: ["#overview", "#overview", "#settings", "#settings"] },
            ].map((col) => (
              <div key={col.title}>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink">{col.title}</p>
                <ul className="mt-3 space-y-2">
                  {col.links.map((link, i) => (
                    <li key={link}>
                      <a href={col.hrefs[i]} className="text-[10.5px] text-faint transition hover:text-accent-text" dir={link.includes("@") ? "ltr" : undefined}>{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="flex flex-col items-center justify-between gap-3 border-t border-line pt-5 text-[9.5px] text-faint sm:flex-row">
            <p>© 2026 ALG Studio. {tr("جميع الحقوق محفوظة.", "All rights reserved.")}</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5"><Icon name="lock" size={10} className="text-accent" /> {tr("لا تتبّع · لا إعلانات", "No tracking · no ads")}</span>
              <a href="#overview" className="flex items-center gap-1 transition hover:text-ink">{tr("العودة للأعلى", "Back to top")} <Icon name="arrowUp" size={11} /></a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
