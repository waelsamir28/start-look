import { useRef, useState } from "react";
import {
  accentPresets,
  useApp,
  winStyles,
  winStyleVars,
  type CloseBehavior,
  type ThemeMode,
  type WinSize,
} from "../store";
import { cn } from "../utils/cn";
import { AppLogo, Icon, WindowsLogo, type IconName } from "./icons";

function Toggle({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "relative h-[19px] w-[34px] flex-none rounded-full border transition-colors duration-200",
        on ? "border-transparent bg-accent" : "border-line-strong bg-elevated",
      )}
    >
      <span
        className={cn(
          "absolute top-1/2 h-[13px] w-[13px] -translate-y-1/2 rounded-full bg-white shadow transition-all duration-200",
          on ? "right-[3px]" : "right-[16px]",
        )}
      />
    </button>
  );
}

function Row({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line py-2.5 last:border-0">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-ink">{title}</p>
        {desc && <p className="mt-0.5 text-[9px] leading-4 text-faint">{desc}</p>}
      </div>
      <div className="flex-none">{children}</div>
    </div>
  );
}

function SectionHead({ title, desc, icon }: { title: string; desc: string; icon: IconName }) {
  return (
    <div className="mb-3">
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent-soft text-accent-text">
          <Icon name={icon} size={12} />
        </span>
        <h3 className="text-[12.5px] font-bold text-ink">{title}</h3>
      </div>
      <p className="mt-1.5 text-[9.5px] leading-5 text-faint">{desc}</p>
    </div>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-xl border border-line bg-elevated/30 p-3", className)}>{children}</div>;
}

export default function SettingsPage() {
  const {
    settings,
    update,
    tr,
    errors,
    addError,
    clearErrors,
    recent,
    clearRecent,
    exportSettings,
    importSettings,
    resetAll,
    notify,
    lang,
  } = useApp();
  const [tab, setTab] = useState("general");
  const [checking, setChecking] = useState(false);
  const [uptodate, setUptodate] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [reportCopied, setReportCopied] = useState(false);
  const fileInput = useRef<HTMLInputElement | null>(null);

  const tabs: { id: string; ar: string; en: string; icon: IconName }[] = [
    { id: "general", ar: "عام", en: "General", icon: "settings" },
    { id: "appearance", ar: "المظهر", en: "Appearance", icon: "palette" },
    { id: "behavior", ar: "السلوك", en: "Behavior", icon: "cursor" },
    { id: "integration", ar: "التكامل مع ويندوز", en: "Windows integration", icon: "window" },
    { id: "updates", ar: "التحديثات", en: "Updates", icon: "refresh" },
    { id: "privacy", ar: "الخصوصية", en: "Privacy", icon: "shield" },
    { id: "about", ar: "عن البرنامج", en: "About", icon: "info" },
  ];

  const report = [
    "START LOOK — Diagnostic report",
    `Generated: ${new Date().toISOString()}`,
    `App: 3.0.0 (build 2026.03.1) · Windows 11 24H2 · x64`,
    `Window style: ${settings.winStyle} · Opacity: ${settings.opacity}% · Pinned: ${settings.pinDefault}`,
    `Shortcut: ${settings.shortcutKey} (${settings.shortcutEnabled ? "enabled" : "disabled"}) · Startup: ${settings.startup}`,
    `Theme: ${settings.themeMode} · Language: ${settings.lang} · Accent: ${settings.accent}`,
    "",
    `Recent previews: ${recent.length ? recent.map((r) => `${r.name} (${r.type})`).join(", ") : "none"}`,
    "",
    `Error log (${errors.length}):`,
    ...(errors.length ? errors.map((e) => `[${e.time}] ${e.level.toUpperCase()} ${e.where}: ${e.message}`) : ["(empty)"]),
    "",
    "End of report.",
  ].join("\n");

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(report);
      setReportCopied(true);
      window.setTimeout(() => setReportCopied(false), 2000);
      notify(tr("تم نسخ تقرير الأخطاء الجاهز", "Diagnostic report copied"));
    } catch {
      addError("Clipboard write failed", "report.copy", "warning");
      notify(tr("تعذّر النسخ — جرّب مرة أخرى", "Copy failed — try again"));
    }
  };

  const checkUpdates = () => {
    setChecking(true);
    setUptodate(false);
    window.setTimeout(() => {
      setChecking(false);
      setUptodate(true);
      notify(tr("أنت على أحدث إصدار: 3.0.0", "You are on the latest version: 3.0.0"));
    }, 1200);
  };

  const themeOptions: { id: ThemeMode; ar: string; en: string; icon: IconName }[] = [
    { id: "dark", ar: "ليلي", en: "Dark", icon: "moon" },
    { id: "light", ar: "نهاري", en: "Light", icon: "sun" },
    { id: "system", ar: "يتبع النظام", en: "Follow system", icon: "monitor" },
  ];
  const closeOptions: { id: CloseBehavior; ar: string; en: string; icon: IconName }[] = [
    { id: "tray", ar: "تصغير إلى الصينية (يبقى يعمل)", en: "Minimize to tray (keeps running)", icon: "tray" },
    { id: "hide", ar: "إخفاء النافذة فقط", en: "Hide the window only", icon: "eyeOff" },
    { id: "exit", ar: "إنهاء البرنامج بالكامل", en: "Exit the app completely", icon: "power" },
  ];

  return (
    <section id="settings" className="relative px-4 py-20 sm:px-6 sm:py-24">
      <div className="pointer-events-none absolute inset-x-0 top-1/4 -z-10 mx-auto h-[420px] max-w-4xl rounded-full bg-accent/[0.07] blur-[120px]" />
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end" data-reveal>
          <div className="max-w-2xl">
            <span className="pill">
              <Icon name="sliders" size={12} className="text-accent-text" /> {tr("إعدادات حقيقية", "Real settings")}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-[1.3] text-ink sm:text-[40px]">
              {tr("شاشة إعدادات كاملة.", "One complete settings screen.")}
              <br />
              <span className="text-accent-text">{tr("سبعة أقسام، كل شيء تتحكم به.", "Seven sections, fully yours.")}</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted sm:text-[15px]">
              {tr(
                "بدلًا من أزرار متفرقة: عام، المظهر، السلوك، التكامل مع ويندوز، التحديثات، الخصوصية وعن البرنامج — كل تغيير يُحفظ ويُطبّق على الموقع والنافذة العائمة فورًا.",
                "Instead of scattered buttons: general, appearance, behavior, Windows integration, updates, privacy and about. Every change is saved and applied live to this site and the floating window.",
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={exportSettings} className="btn btn-secondary !h-9 !rounded-lg !px-3 !text-[11px]">
              <Icon name="download" size={12} /> {tr("تصدير الإعدادات", "Export settings")}
            </button>
            <button type="button" onClick={() => fileInput.current?.click()} className="btn btn-secondary !h-9 !rounded-lg !px-3 !text-[11px]">
              <Icon name="download" size={12} className="rotate-180" /> {tr("استيراد", "Import")}
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(event) => {
                const f = event.target.files?.[0];
                if (f) void importSettings(f);
                event.target.value = "";
              }}
            />
          </div>
        </div>

        <div className="mock-shadow mt-8 overflow-hidden rounded-2xl border border-line-strong bg-solid" data-reveal>
          <div className="flex h-10 items-center justify-between gap-3 border-b border-line bg-elevated/40 px-3">
            <div className="flex min-w-0 items-center gap-2">
              <AppLogo size={20} />
              <span className="truncate text-[11px] font-semibold text-ink">START LOOK — {tr("الإعدادات", "Settings")}</span>
              <span className="hidden text-[9.5px] text-faint sm:inline">v3.0.0</span>
            </div>
            <div className="flex items-center gap-0.5">
              <button type="button" className="icon-btn h-7 w-8 rounded-md" aria-label={tr("تصغير", "Minimize")}>
                <Icon name="minus" size={12} />
              </button>
              <button type="button" className="icon-btn h-7 w-8 rounded-md" aria-label={tr("تكبير", "Maximize")}>
                <Icon name="square" size={10} />
              </button>
              <button type="button" onClick={() => notify(tr("النافذة تُغلق إلى الصينية — الإعدادات محفوظة", "Window closes to tray — settings saved"))} className="icon-btn h-7 w-8 rounded-md hover:bg-rose-500/90 hover:text-white" aria-label={tr("إغلاق", "Close")}>
                <Icon name="close" size={12} />
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-[196px_1fr]">
            <aside className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line p-2 md:flex-col md:border-b-0 md:border-l" role="tablist">
              {tabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "flex flex-none items-center gap-2 rounded-lg px-2.5 py-2 text-[10.5px] font-medium transition md:w-full",
                    tab === item.id ? "bg-accent-soft text-accent-text" : "text-muted hover:bg-elevated hover:text-ink",
                  )}
                >
                  <Icon name={item.icon} size={13} />
                  <span className="whitespace-nowrap">{tr(item.ar, item.en)}</span>
                  {tab === item.id && <span className="mr-auto hidden h-1 w-1 rounded-full bg-accent md:block" />}
                </button>
              ))}
              <div className="mt-auto hidden px-1 pb-1 pt-5 md:block">
                <button type="button" onClick={() => setConfirmReset(true)} className="mb-2 flex items-center gap-1.5 text-[9px] text-faint transition hover:text-danger">
                  <Icon name="refresh" size={10} /> {tr("إعادة الضبط الكامل", "Factory reset")}
                </button>
                <div className="rounded-lg border border-line bg-elevated/50 p-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-emerald-400" />
                    <span className="text-[8.5px] font-semibold text-ink">{tr("الخدمة تعمل", "Service running")}</span>
                  </div>
                  <p className="mt-1 font-mono text-[8px] text-faint">3.0.0 · {settings.updateChannel}</p>
                </div>
              </div>
            </aside>

            <div className="min-w-0">
              {confirmReset && (
                <div className="m-3 mb-0 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-danger/40 bg-danger/10 px-2.5 py-2">
                  <span className="text-[9.5px] font-semibold text-ink">{tr("سيتم مسح كل الإعدادات والسجل والأخطاء. متابعة؟", "This clears all settings, history and logs. Continue?")}</span>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => { resetAll(); setConfirmReset(false); }} className="rounded border border-danger/50 bg-danger/15 px-2 py-0.5 text-[8.5px] font-bold text-danger">
                      {tr("نعم، امسح", "Yes, clear")}
                    </button>
                    <button type="button" onClick={() => setConfirmReset(false)} className="rounded border border-line px-2 py-0.5 text-[8.5px] text-muted">
                      {tr("إلغاء", "Cancel")}
                    </button>
                  </div>
                </div>
              )}

              <div className="animate-rise p-3.5 sm:p-4">
                {tab === "general" && (
                  <div className="grid gap-3 xl:grid-cols-2">
                    <Card>
                      <SectionHead icon="globe" title={tr("اللغة والواجهة", "Language & interface")} desc={tr("الواجهة تدعم العربية والإنجليزية مع اتجاه تلقائي RTL/LTR.", "Full Arabic/English UI with automatic RTL/LTR direction.")} />
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: "ar" as const, label: "العربية", sub: "RTL" },
                          { id: "en" as const, label: "English", sub: "LTR" },
                        ].map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => update({ lang: option.id })}
                            className={cn("flex items-center justify-between rounded-lg border px-2.5 py-2 transition", settings.lang === option.id ? "border-accent-line bg-accent-soft" : "border-line hover:border-line-strong")}
                          >
                            <span className="text-[10.5px] font-semibold text-ink">{option.label}</span>
                            <span className="font-mono text-[8px] text-faint">{option.sub}</span>
                          </button>
                        ))}
                      </div>
                      <Row title={tr("حجم النافذة العائمة الافتراضي", "Default floating size")} desc={tr("يتكيّف تلقائيًا مع نوع الملف عند التفعيل", "Adapts to file type when smart sizing is on")}>
                        <div className="flex gap-0.5 rounded-md border border-line p-0.5">
                          {(["s", "m", "l"] as WinSize[]).map((size) => (
                            <button key={size} type="button" onClick={() => update({ winSize: size })} className={cn("h-5 w-5 rounded text-[8px] font-bold", settings.winSize === size ? "bg-accent-soft text-accent-text" : "text-faint hover:text-ink")}>
                              {size.toUpperCase()}
                            </button>
                          ))}
                        </div>
                      </Row>
                      <Row title={tr("تثبيت النافذة فوق الكل افتراضيًا", "Pin window on top by default")}>
                        <Toggle on={settings.pinDefault} onChange={() => update({ pinDefault: !settings.pinDefault })} label="pin default" />
                      </Row>
                    </Card>

                    <Card>
                      <SectionHead icon="image" title={tr("كاش الصور المصغّرة", "Thumbnail cache")} desc={tr("توليد صور مصغّرة محفوظة لتفتح شبكة المستكشف فورًا حتى مع آلاف الصور.", "Persisted thumbnails so the explorer grid opens instantly even with thousands of images.")} />
                      <div className="rounded-lg border border-line bg-solid/50 p-2.5">
                        <div className="flex items-baseline justify-between">
                          <span className="font-mono text-lg font-semibold text-ink">2,481</span>
                          <span className="text-[8.5px] text-faint">{tr("صورة مصغّرة · 14.2 MB", "thumbnails · 14.2 MB")}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                          <div className="h-full w-[38%] rounded-full bg-accent" />
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[8px] text-faint">
                          <span>{tr("حد الكاش: 40 MB", "Cache limit: 40 MB")}</span>
                          <span className="text-accent-text">{tr("فوري", "instant")}</span>
                        </div>
                      </div>
                      <div className="mt-2 flex gap-1.5">
                        <button type="button" onClick={() => notify(tr("أُعيد توليد كاش الصور المصغّرة", "Thumbnail cache regenerated"))} className="btn btn-secondary !h-7 flex-1 !rounded-md !px-2 !text-[9px]">
                          <Icon name="refresh" size={10} /> {tr("إعادة التوليد", "Rebuild")}
                        </button>
                        <button type="button" onClick={() => notify(tr("تم مسح كاش الصور المصغّرة", "Thumbnail cache cleared"))} className="btn btn-ghost !h-7 flex-1 !rounded-md !px-2 !text-[9px]">
                          {tr("مسح الكاش", "Clear")}
                        </button>
                      </div>
                      <Row title={tr("تخزين الصور المصغّرة", "Cache thumbnails")} desc={tr("توليد وحفظ تلقائي", "Generate and persist")}>
                        <Toggle on={settings.thumbCache} onChange={() => update({ thumbCache: !settings.thumbCache })} label="thumbnail cache" />
                      </Row>
                    </Card>

                    <Card className="xl:col-span-2">
                      <SectionHead icon="link" title={tr("النسخ الاحتياطي والاستيراد", "Backup & import")} desc={tr("احفظ إعداداتك في ملف JSON وانقلها بين الأجهزة بسهولة.", "Save your configuration as JSON and move it between devices.")} />
                      <div className="flex flex-wrap gap-1.5">
                        <button type="button" onClick={exportSettings} className="btn btn-secondary !h-8 !rounded-lg !px-2.5 !text-[10px]">
                          <Icon name="download" size={11} /> {tr("تصدير JSON", "Export JSON")}
                        </button>
                        <button type="button" onClick={() => fileInput.current?.click()} className="btn btn-ghost !h-8 !rounded-lg !px-2.5 !text-[10px]">
                          <Icon name="download" size={11} className="rotate-180" /> {tr("استيراد JSON", "Import JSON")}
                        </button>
                        <span className="ml-auto flex items-center gap-1 font-mono text-[8px] text-faint">
                          <Icon name="check" size={9} className="text-emerald-400" /> fastlook-settings.json
                        </span>
                      </div>
                    </Card>
                  </div>
                )}

                {tab === "appearance" && (
                  <div className="grid gap-3 xl:grid-cols-[1fr_250px]">
                    <div className="space-y-3">
                      <Card>
                        <SectionHead icon="moon" title={tr("سمة التطبيق", "App theme")} desc={tr("ليلي افتراضيًا، نهاري، أو يتبع إعدادات ويندوز تلقائيًا.", "Dark by default, light, or follow Windows automatically.")} />
                        <div className="grid grid-cols-3 gap-2">
                          {themeOptions.map((option) => (
                            <button
                              key={option.id}
                              type="button"
                              onClick={() => update({ themeMode: option.id })}
                              className={cn("flex flex-col items-center gap-1.5 rounded-lg border px-1.5 py-2.5 transition", settings.themeMode === option.id ? "border-accent-line bg-accent-soft" : "border-line hover:border-line-strong")}
                            >
                              <Icon name={option.icon} size={15} className={settings.themeMode === option.id ? "text-accent-text" : "text-faint"} />
                              <span className="text-[9.5px] font-semibold text-ink">{tr(option.ar, option.en)}</span>
                              {settings.themeMode === option.id && <Icon name="checkCircle" size={10} className="text-accent" />}
                            </button>
                          ))}
                        </div>
                      </Card>

                      <Card>
                        <SectionHead icon="palette" title={tr("اللون الأساسي (Accent)", "Accent color")} desc={tr("اختر لونًا من القائمة أو منتقي ألوان مخصص — يغيّر كل الواجهة.", "Pick a preset or a custom color — it recolors the whole app.")} />
                        <div className="flex flex-wrap gap-1.5">
                          {accentPresets.map((color) => (
                            <button
                              key={color.value}
                              type="button"
                              onClick={() => update({ accent: color.value })}
                              aria-label={tr(color.ar, color.en)}
                              className={cn("flex items-center gap-1.5 rounded-full border py-1 pl-2 pr-1 text-[9px] transition", settings.accent === color.value ? "border-accent-line bg-accent-soft text-ink" : "border-line text-muted hover:border-line-strong")}
                            >
                              <span className="flex h-4 w-4 items-center justify-center rounded-full" style={{ background: color.value, color: "#06120f" }}>
                                {settings.accent === color.value && <Icon name="check" size={8} strokeWidth={3.5} />}
                              </span>
                              {tr(color.ar, color.en)}
                            </button>
                          ))}
                          <label className="flex cursor-pointer items-center gap-1.5 rounded-full border border-line py-1 pl-2 pr-1 text-[9px] text-muted">
                            <input type="color" value={settings.accent} onChange={(e) => update({ accent: e.target.value })} className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent p-0" aria-label={tr("لون مخصص", "Custom color")} />
                            {tr("مخصص", "Custom")}
                          </label>
                        </div>
                      </Card>

                      <Card>
                        <SectionHead icon="window" title={tr("ستايل النافذة العائمة", "Floating window style")} desc={tr("زجاجي، مينيمال، نيون، ورقي، أسود مطفي — طبّق على النافذة فورًا.", "Glass, minimal, neon, paper, matte — applied to the window instantly.")} />
                        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                          {winStyles.map((style) => (
                            <button
                              key={style.id}
                              type="button"
                              onClick={() => update({ winStyle: style.id })}
                              className={cn("rounded-lg border p-1.5 text-right transition", settings.winStyle === style.id ? "border-accent-line bg-accent-soft" : "border-line hover:border-line-strong")}
                            >
                              <div
                                className="flex h-11 flex-col overflow-hidden rounded-md border border-line-strong/60"
                                style={{ background: "var(--solid)", ...winStyleVars[style.id] }}
                              >
                                <div className="m-1 flex-1 rounded-sm" style={{ background: "var(--elevated)" }} />
                              </div>
                              <div className="mt-1 flex items-center justify-between">
                                <span className="text-[9px] font-semibold text-ink">{tr(style.ar, style.en)}</span>
                                {settings.winStyle === style.id && <Icon name="checkCircle" size={9} className="text-accent" />}
                              </div>
                            </button>
                          ))}
                        </div>
                        <div className="mt-2.5">
                          <div className="flex items-center justify-between text-[9.5px] text-muted">
                            <span>{tr("شفافية النافذة", "Window opacity")}</span>
                            <span className="font-mono text-accent-text">{settings.opacity}%</span>
                          </div>
                          <input
                            type="range"
                            min={35}
                            max={100}
                            value={settings.opacity}
                            onChange={(e) => update({ opacity: Number(e.target.value) })}
                            aria-label={tr("شفافية النافذة", "Window opacity")}
                            className="mt-1 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line-strong"
                            style={{ accentColor: "var(--accent)" }}
                          />
                        </div>
                        <Row title={tr("تقليل الحركة", "Reduce motion")} desc={tr("تعطيل الانتقالات والحركات الزخرفية", "Disable transitions and decorative motion")}>
                          <Toggle on={settings.reduceMotion} onChange={() => update({ reduceMotion: !settings.reduceMotion })} label="reduce motion" />
                        </Row>
                        <Row title={tr("إظهار شريط التفاصيل", "Show details bar")} desc={tr("الأبعاد والحجم والتعديل أعلى النافذة العائمة", "Dimensions, size and modified date above the floating window")}>
                          <Toggle on={settings.showDetails} onChange={() => update({ showDetails: !settings.showDetails })} label="show details" />
                        </Row>
                      </Card>
                    </div>

                    <div>
                      <Card>
                        <div className="mb-1.5 flex items-center justify-between">
                          <span className="text-[9px] font-semibold text-muted">{tr("معاينة النافذة", "Window preview")}</span>
                          <span className="pill !px-1.5 !py-0.5 !text-[7.5px]">{tr(winStyles.find((w) => w.id === settings.winStyle)?.ar ?? "", winStyles.find((w) => w.id === settings.winStyle)?.en ?? "")}</span>
                        </div>
                        <div
                          className="overflow-hidden rounded-lg border border-line-strong shadow-xl"
                          style={{ background: "var(--solid)", opacity: settings.opacity / 100, ...winStyleVars[settings.winStyle] }}
                        >
                          <div className="flex items-center justify-between border-b border-line px-2 py-1.5">
                            <span className="flex items-center gap-1.5 text-[8.5px] font-bold text-ink">
                              <span className="h-3 w-3 rounded-[3px]" style={{ background: "var(--accent)" }} />
                              {tr("معاينة.png", "preview.png")}
                            </span>
                            <span className="flex gap-1 text-faint">
                              <Icon name="pin" size={8} />
                              <Icon name="close" size={8} />
                            </span>
                          </div>
                          <img src="https://images.pexels.com/photos/12762343/pexels-photo-12762343.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=240&w=420" alt="" className="h-[104px] w-full object-cover" />
                          <div className="space-y-1 p-2">
                            <div className="h-1.5 w-3/4 rounded bg-ink/15" />
                            <div className="h-1.5 w-1/2 rounded bg-ink/10" />
                            <div className="mt-1.5 flex items-center justify-between">
                              <span className="rounded border border-line px-1 py-0.5 font-mono text-[7px] text-faint">PNG</span>
                              <span className="flex items-center gap-1 text-[7px] text-accent-text"><Icon name="bolt" size={7} /> 38ms</span>
                            </div>
                          </div>
                        </div>
                        <p className="mt-2 text-center text-[8px] leading-4 text-faint">{tr("التغييرات تنطبق على النافذة الحقيقية في الأعلى.", "Changes apply to the live window above.")}</p>
                      </Card>
                    </div>
                  </div>
                )}

                {tab === "behavior" && (
                  <div className="grid gap-3 xl:grid-cols-2">
                    <Card>
                      <SectionHead icon="close" title={tr("سلوك زر الإغلاق", "Close button behavior")} desc={tr("اختر ماذا يحدث عند الضغط على زر إغلاق النافذة العائمة.", "Choose what the floating window's close button does.")} />
                      <div className="space-y-1.5">
                        {closeOptions.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => update({ closeBehavior: option.id })}
                            className={cn("flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-right transition", settings.closeBehavior === option.id ? "border-accent-line bg-accent-soft" : "border-line hover:border-line-strong")}
                          >
                            <span className={cn("flex h-6 w-6 flex-none items-center justify-center rounded-md", settings.closeBehavior === option.id ? "bg-accent text-[var(--accent-ink)]" : "bg-elevated text-faint")}>
                              <Icon name={option.icon} size={12} />
                            </span>
                            <span className="flex-1 text-[10px] font-semibold text-ink">{tr(option.ar, option.en)}</span>
                            <span className={cn("flex h-3.5 w-3.5 items-center justify-center rounded-full border", settings.closeBehavior === option.id ? "border-accent bg-accent" : "border-line-strong")}>
                              {settings.closeBehavior === option.id && <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-ink)]" />}
                            </span>
                          </button>
                        ))}
                      </div>
                      <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-accent-line bg-accent-softer p-2 text-[8.5px] leading-4 text-muted">
                        <Icon name="info" size={10} className="mt-0.5 flex-none text-accent-text" />
                        {tr("حتى لو أُغلق البرنامج، خدمة الالتقاط الخلفية تبقى جاهزة لفتح النافذة العائمة.", "Even with the app closed, the background hook stays ready to open the floating window.")}
                      </p>
                    </Card>

                    <Card>
                      <SectionHead icon="keyboard" title={tr("الاختصار والتنقل", "Shortcut & navigation")} desc={tr("الضغط على مسافة يفتح المعاينة لأي ملف محدد، والأسهم تتنقل بين ملفات المجلد.", "Space opens the preview for any selected file; arrows browse the folder.")} />
                      <Row title={tr("تفعيل الاختصار العام", "Enable global shortcut")} desc={tr("يعمل داخل مستكشف الملفات وعلى سطح المكتب", "Works in Explorer and on the desktop")}>
                        <Toggle on={settings.shortcutEnabled} onChange={() => update({ shortcutEnabled: !settings.shortcutEnabled })} label="global shortcut" />
                      </Row>
                      <div className="flex items-center justify-between gap-2 py-2.5">
                        <span className="text-[10px] text-muted">{tr("مفتاح المعاينة", "Preview key")}</span>
                        <div className="flex items-center gap-1">
                          {["Space", "Ctrl + Space", "Alt + Space"].map((key) => (
                            <button
                              key={key}
                              type="button"
                              dir="ltr"
                              onClick={() => update({ shortcutKey: key })}
                              className={cn(
                                "rounded-md border px-1.5 py-1 font-mono text-[8.5px] transition",
                                settings.shortcutKey === key ? "border-accent-line bg-accent-soft text-accent-text" : "border-line text-muted hover:text-ink",
                              )}
                            >
                              {key}
                            </button>
                          ))}
                        </div>
                      </div>
                      <Row title={tr("التنقل بالأسهم", "Arrow navigation")} desc={tr("← → بين الملفات داخل المجلد", "← → between files in the folder")}>
                        <Toggle on={settings.zoomEnabled} onChange={() => update({ zoomEnabled: !settings.zoomEnabled })} label="arrow navigation" />
                      </Row>
                      <Row title={tr("تحديد الحجم الذكي", "Smart sizing")} desc={tr("حجم النافذة حسب نوع الملف تلقائيًا", "Auto-size the window by file type")}>
                        <Toggle on={settings.smartSizing} onChange={() => update({ smartSizing: !settings.smartSizing })} label="smart sizing" />
                      </Row>
                      <Row title={tr("تذكّر موضع وحجم النافذة", "Remember position & size")} desc={tr("يعود لنفس المكان في المرة القادمة", "Restores the same geometry next time")}>
                        <Toggle on={settings.rememberGeometry} onChange={() => update({ rememberGeometry: !settings.rememberGeometry })} label="remember geometry" />
                      </Row>
                    </Card>
                  </div>
                )}

                {tab === "integration" && (
                  <div className="grid gap-3 xl:grid-cols-2">
                    <Card>
                      <SectionHead icon="power" title={tr("التشغيل مع ويندوز", "Start with Windows")} desc={tr("سجّل START LOOK في بدء التشغيل ليبقى جاهزًا بعد كل تسجيل دخول.", "Register START LOOK at startup so it is ready after every sign-in.")} />
                      <Row title={tr("التشغيل التلقائي (Startup)", "Run at startup")} desc={tr("يُسجَّل في HKCU\\...\\Run للمستخدم الحالي", "Registered under HKCU\\...\\Run for this user")}>
                        <Toggle on={settings.startup} onChange={() => update({ startup: !settings.startup })} label="startup" />
                      </Row>
                      <Row title={tr("البدء مصغّرًا في الصينية", "Start minimized to tray")} desc={tr("بدون فتح نافذة رئيسية عند الإقلاع", "No main window on boot")}>
                        <Toggle on={settings.startMinimized} onChange={() => update({ startMinimized: !settings.startMinimized })} label="start minimized" />
                      </Row>
                      <div className="mt-1.5 rounded-lg border border-line bg-solid/50 p-2">
                        <p className="flex items-center justify-between text-[8px] text-faint">
                          <span>HKCU\Software\Microsoft\Windows\CurrentVersion\Run</span>
                          <Icon name="lock" size={9} className="text-accent" />
                        </p>
                        <p dir="ltr" className="mt-1 font-mono text-[8px] leading-4 text-muted">
                          "FASTLOOK" = "C:\Users\ALG\AppData\Local\START LOOK\FastLook.exe" --tray --silent
                        </p>
                      </div>
                    </Card>

                    <Card>
                      <SectionHead icon="window" title={tr("التكامل مع مستكشف الملفات", "File Explorer integration")} desc={tr("اختيار الملف بالماوس يكفي — لا حاجة لفتح البرنامج.", "A mouse selection is all it takes — no app launch needed.")} />
                      <Row title={tr("التقاط التحديد من Explorer", "Capture Explorer selection")} desc={tr("Global keyboard hook + Shell API", "Global keyboard hook + Shell API")}>
                        <Toggle on={settings.explorerIntegration} onChange={() => update({ explorerIntegration: !settings.explorerIntegration })} label="explorer integration" />
                      </Row>
                      <Row title={tr("أيقونة شريط المهام", "System tray icon")} desc={tr("قائمة سريعة: فتح، إيقاف الالتقاط، خروج", "Quick menu: open, pause hook, exit")}>
                        <Toggle on={settings.trayIcon} onChange={() => update({ trayIcon: !settings.trayIcon })} label="tray icon" />
                      </Row>
                      <div className="mt-1.5 grid grid-cols-3 gap-2">
                        {[
                          { label: tr("المعالج", "CPU"), value: "0.1%" },
                          { label: tr("الذاكرة", "RAM"), value: "12 MB" },
                          { label: tr("الإقلاع", "Startup"), value: "0.3s" },
                        ].map((stat) => (
                          <div key={stat.label} className="rounded-lg border border-line p-2 text-center">
                            <p className="text-[8px] text-faint">{stat.label}</p>
                            <p className="mt-0.5 font-mono text-[11px] font-semibold text-ink">{stat.value}</p>
                          </div>
                        ))}
                      </div>
                      <button type="button" onClick={() => notify(tr("أُعيد تشغيل خدمة الالتقاط بنجاح", "Capture service restarted"))} className="btn btn-secondary mt-2 !h-7 w-full !rounded-md !text-[9px]">
                        <Icon name="refresh" size={10} /> {tr("إعادة تشغيل الخدمة", "Restart hook service")}
                      </button>
                    </Card>
                  </div>
                )}

                {tab === "updates" && (
                  <div className="grid gap-3 xl:grid-cols-2">
                    <Card>
                      <SectionHead icon="refresh" title={tr("قناة التحديثات", "Update channel")} desc={tr("التحديثات الصامتة تُثبَّت عند إغلاق البرنامج.", "Silent updates install when the app restarts.")} />
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: "stable" as const, label: tr("مستقرة", "Stable"), sub: "v3.0.0" },
                          { id: "beta" as const, label: tr("تجريبية", "Beta"), sub: "v3.1.0-b2" },
                        ].map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => update({ updateChannel: option.id })}
                            className={cn("rounded-lg border px-2.5 py-2 text-right transition", settings.updateChannel === option.id ? "border-accent-line bg-accent-soft" : "border-line hover:border-line-strong")}
                          >
                            <p className="text-[10px] font-semibold text-ink">{option.label}</p>
                            <p className="font-mono text-[8px] text-faint">{option.sub}</p>
                          </button>
                        ))}
                      </div>
                      <Row title={tr("فحص التحديثات تلقائيًا", "Check for updates automatically")} desc={tr("كل 24 ساعة في الخلفية", "Every 24 hours in the background")}>
                        <Toggle on={settings.autoUpdate} onChange={() => update({ autoUpdate: !settings.autoUpdate })} label="auto update" />
                      </Row>
                      <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-line px-2.5 py-2">
                        <div>
                          <p className="text-[10px] font-semibold text-ink">{uptodate ? tr("أنت على أحدث إصدار", "You're up to date") : tr("الإصدار الحالي 3.0.0", "Current version 3.0.0")}</p>
                          <p className="text-[8px] text-faint">{tr("آخر فحص: اليوم 10:30", "Last check: today 10:30")}</p>
                        </div>
                        <button type="button" onClick={checkUpdates} disabled={checking} className="btn btn-secondary !h-7 !rounded-md !px-2 !text-[9px]">
                          <Icon name="refresh" size={10} className={checking ? "animate-spin" : ""} />
                          {checking ? tr("جارٍ الفحص…", "Checking…") : tr("افحص الآن", "Check now")}
                        </button>
                      </div>
                    </Card>

                    <Card>
                      <SectionHead icon="sparkles" title={tr("الجديد في 3.0", "What's new in 3.0")} desc={tr("سجل التغييرات لهذا الإصدار.", "Changelog for this release.")} />
                      <ul className="space-y-1.5">
                        {[
                          tr("نافذة عائمة مستقلة دائمًا فوق كل النوافذ مع سحب وتذكّر الموضع.", "Separate always-on-top floating window with drag and saved geometry."),
                          tr("خمسة ستايلات للنافذة: زجاجي، مينيمال، نيون، ورقي وأسود مطفي.", "Five window styles: glass, minimal, neon, paper and matte black."),
                          tr("تحكم كامل بالشفافية من النافذة نفسها ومن الإعدادات.", "Full opacity control from the window itself and settings."),
                          tr("سحب وإفلات أي ملف على النافذة لعرضه فورًا.", "Drag & drop any file onto the window for instant preview."),
                          tr("تصدير المعاينة كصورة PNG ومركز خصوصية كامل.", "Preview export as PNG and a complete privacy center."),
                        ].map((item) => (
                          <li key={item} className="flex items-start gap-1.5 text-[9.5px] leading-5 text-muted">
                            <span className="mt-1 flex h-3.5 w-3.5 flex-none items-center justify-center rounded-full bg-accent-soft text-accent-text"><Icon name="check" size={8} strokeWidth={3} /></span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </Card>
                  </div>
                )}

                {tab === "privacy" && (
                  <div className="grid gap-3 xl:grid-cols-2">
                    <Card>
                      <SectionHead icon="shield" title={tr("مركز الخصوصية", "Privacy center")} desc={tr("كل معاينة تحدث محليًا. لا يُرسل أي محتوى أو اسم ملف إلى أي خادم.", "All previews happen locally. No file content or name ever leaves your device.")} />
                      <Row title={tr("حفظ سجل المعاينات", "Save preview history")} desc={tr("آخر الملفات المعروضة داخل البرنامج", "Recently previewed files inside the app")}>
                        <Toggle on={settings.saveHistory} onChange={() => update({ saveHistory: !settings.saveHistory })} label="save history" />
                      </Row>
                      <Row title={tr("سجلات التشخيص المحلية", "Local diagnostics logs")} desc={tr("تُستخدم فقط عند الإبلاغ عن مشكلة", "Only used when you report a problem")}>
                        <Toggle on={settings.diagnostics} onChange={() => update({ diagnostics: !settings.diagnostics })} label="diagnostics" />
                      </Row>
                      <div className="mt-2">
                        <div className="mb-1.5 flex items-center justify-between">
                          <span className="text-[9.5px] font-semibold text-muted">{tr("سجل المعاينات", "Preview history")}</span>
                          <button type="button" onClick={clearRecent} className="text-[8.5px] text-faint transition hover:text-ink">{tr("مسح السجل", "Clear history")}</button>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {recent.length === 0 && <span className="text-[8.5px] text-faint">{tr("لا يوجد سجل بعد — اضغط على ملف في الأعلى.", "No history yet — click a file above.")}</span>}
                          {recent.map((item) => (
                            <span key={`${item.name}-${item.at}`} className="rounded border border-line bg-elevated/50 px-1.5 py-0.5 text-[8px] text-muted">
                              {item.name} <span className="font-mono text-faint">{item.at}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </Card>

                    <Card>
                      <SectionHead icon="file" title={tr("سجل الأخطاء", "Error log")} desc={tr("أحدث الأحداث والأخطاء — انسخ تقريرًا جاهزًا وأرفقه ببلاغك.", "Recent events and errors — copy a ready report to attach to your ticket.")} />
                      <div className="nice-scroll max-h-[168px] space-y-1 overflow-y-auto pr-1">
                        {errors.length === 0 && <p className="py-3 text-center text-[9px] text-faint">{tr("السجل فارغ — لا أخطاء.", "Log is empty — no errors.")}</p>}
                        {errors.map((entry) => (
                          <div key={entry.id} className="rounded-md border border-line bg-solid/50 px-2 py-1.5">
                            <div className="flex items-center gap-1.5">
                              <span className={cn("h-1.5 w-1.5 rounded-full", entry.level === "error" ? "bg-rose-400" : entry.level === "warning" ? "bg-amber-400" : "bg-accent")} />
                              <span className="font-mono text-[7.5px] text-faint">{entry.time}</span>
                              <span className="font-mono text-[7px] text-faint">{entry.where}</span>
                            </div>
                            <p className="mt-0.5 line-clamp-2 text-[8.5px] leading-4 text-muted" dir="ltr">{entry.message}</p>
                          </div>
                        ))}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <button type="button" onClick={copyReport} className="btn btn-secondary flex-1 !h-7 !rounded-md !px-2 !text-[9px]">
                          <Icon name={reportCopied ? "check" : "copy"} size={10} /> {reportCopied ? tr("نُسخ التقرير", "Report copied") : tr("انسخ تقرير المشكلة", "Copy diagnostic report")}
                        </button>
                        <button type="button" onClick={() => clearErrors()} className="btn btn-ghost !h-7 !rounded-md !px-2 !text-[9px]">{tr("مسح السجل", "Clear log")}</button>
                        <button type="button" onClick={() => addError("Manual test event from the report button", "user.report", "info")} className="btn btn-ghost !h-7 !rounded-md !px-2 !text-[9px]">{tr("حدث تجريبي", "Add test event")}</button>
                      </div>
                      <button type="button" onClick={resetAll} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-danger/40 bg-danger/10 px-2 py-1.5 text-[9px] font-bold text-danger transition hover:bg-danger/20">
                        <Icon name="close" size={10} /> {tr("مسح كل شيء (السجل، المثبّتة، بيانات الجلسة)", "Clear everything (history, pinned, session data)")}
                      </button>
                    </Card>
                  </div>
                )}

                {tab === "about" && (
                  <div className="grid gap-3 xl:grid-cols-[1fr_1fr]">
                    <Card>
                      <div className="flex items-center gap-2.5">
                        <AppLogo size={42} />
                        <div>
                          <p className="text-[14px] font-extrabold leading-none text-ink">START LOOK</p>
                          <p className="mt-1 text-[8.5px] text-faint">{tr("معاينة عائمة فورية لويندوز", "Instant floating preview for Windows")}</p>
                        </div>
                      </div>
                      <div className="mt-2.5 overflow-hidden rounded-lg border border-line">
                        {[
                          { k: tr("الإصدار", "Version"), v: "3.0.0 (2026.03.1)" },
                          { k: tr("المنصة", "Platform"), v: ".NET 8 · WPF + WinUI 3" },
                          { k: tr("المحركات", "Engines"), v: "WebView2 · Media Foundation" },
                          { k: tr("المعمارية", "Architecture"), v: "x64 / ARM64" },
                          { k: tr("الترخيص", "License"), v: tr("مجاني للاستخدام الشخصي", "Free for personal use") },
                        ].map((row, i) => (
                          <div key={row.k} className={cn("flex items-center justify-between gap-2 px-2.5 py-1.5", i !== 4 && "border-b border-line")}>
                            <span className="text-[8.5px] text-faint">{row.k}</span>
                            <span className="font-mono text-[8.5px] text-muted">{row.v}</span>
                          </div>
                        ))}
                      </div>
                      <p className="mt-2 text-[8.5px] leading-4 text-faint">
                        {tr("صُنع بعناية في ALG Studio. جميع الحقوق محفوظة © 2026.", "Crafted by ALG Studio. © 2026 All rights reserved.")}
                      </p>
                    </Card>

                    <Card>
                      <SectionHead icon="link" title={tr("روابط ومساعدة", "Links & support")} desc={tr("الوثائق، سجل التغييرات والدعم الفني.", "Docs, changelog and support.")} />
                      <div className="space-y-1.5">
                        {[
                          { icon: "file" as const, label: tr("دليل الاستخدام الكامل", "Full user guide") },
                          { icon: "globe" as const, label: "alg.studio/fastlook" },
                          { icon: "share" as const, label: "support@alg.studio" },
                          { icon: "shield" as const, label: tr("سياسة الخصوصية", "Privacy policy") },
                        ].map((link) => (
                          <div key={link.label} className="flex items-center gap-2 rounded-lg border border-line px-2 py-1.5 text-[9.5px] text-muted">
                            <Icon name={link.icon} size={11} className="text-faint" />
                            <span className="flex-1">{link.label}</span>
                            <Icon name="external" size={9} className="text-faint" />
                          </div>
                        ))}
                      </div>
                      <button type="button" onClick={copyReport} className="btn btn-secondary mt-2.5 w-full !h-8 !rounded-lg !text-[10px]">
                        <Icon name="copy" size={11} /> {tr("نسخ تقرير التشخيص", "Copy diagnostic report")}
                      </button>
                      <div className="mt-1.5 flex gap-1.5">
                        <button type="button" onClick={exportSettings} className="btn btn-ghost flex-1 !h-7 !rounded-md !text-[9px]">{tr("تصدير", "Export")}</button>
                        <button type="button" onClick={() => fileInput.current?.click()} className="btn btn-ghost flex-1 !h-7 !rounded-md !text-[9px]">{tr("استيراد", "Import")}</button>
                      </div>
                    </Card>
                  </div>
                )}
              </div>

              <div className="flex h-8 items-center justify-between gap-2 border-t border-line px-3 text-[8.5px] text-faint">
                <span className="flex items-center gap-1.5">
                  <Icon name="checkCircle" size={10} className="text-emerald-400" />
                  {tr("كل التغييرات محفوظة تلقائيًا", "All changes saved automatically")}
                </span>
                <span className="flex items-center gap-2">
                  <span className="hidden font-mono sm:inline">fastlook.settings.json</span>
                  <span className="flex items-center gap-1"><WindowsLogo size={9} /> {lang === "ar" ? "ويندوز 11" : "Windows 11"}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
