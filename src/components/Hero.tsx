import { useApp, winStyleVars, winStyles } from "../store";
import { cn } from "../utils/cn";
import { AppLogo, FileTypeIcon, Icon, WindowsLogo } from "./icons";

export default function Hero() {
  const { tr, settings, update, lang } = useApp();

  const stats = [
    { value: "38ms", label: tr("متوسط الاستجابة", "Average response") },
    { value: "+40", label: tr("صيغة مدعومة", "Supported formats") },
    { value: "12 MB", label: tr("استهلاك الذاكرة", "Memory footprint") },
    { value: "100%", label: tr("معالجة محلية", "Local processing") },
  ];

  return (
    <section id="overview" className="relative overflow-hidden pb-16 pt-28 sm:pb-20 sm:pt-32">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-bg absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_20%,black,transparent)]" />
        <div className="absolute -top-24 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-accent/[0.09] blur-[120px]" />
        <div className="absolute -right-24 top-40 h-72 w-72 rounded-full bg-[#a78bfa]/10 blur-[100px]" />
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="pill pill-accent">
              <WindowsLogo size={11} /> {tr("ويندوز 10 و 11", "Windows 10 & 11")}
            </span>
            <span className="pill">
              <span className="font-mono text-[10px] text-accent-text">v3.0</span>
              <span className="h-3 w-px bg-line-strong" />
              {tr("تحديث 2026", "2026 release")}
            </span>
            <span className="pill">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
              {tr("يعمل في الخلفية", "Runs in the background")}
            </span>
          </div>

          <h1 className="mt-5 text-[38px] font-extrabold leading-[1.2] tracking-tight text-ink sm:text-[52px] lg:text-[57px]">
            {lang === "ar" ? (
              <>
                ملفّك يظهر
                <br />
                في نافذة{" "}
                <span className="relative inline-block text-accent-text">
                  عائمة
                  <svg viewBox="0 0 200 14" className="absolute -bottom-2 left-0 h-3 w-full text-accent/60" fill="none" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M3 10C45 3 120 2 197 8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                </span>
                .
              </>
            ) : (
              <>
                Any file appears
                <br />
                in a{" "}
                <span className="relative inline-block text-accent-text">
                  floating window
                  <svg viewBox="0 0 200 14" className="absolute -bottom-2 left-0 h-3 w-full text-accent/60" fill="none" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M3 10C45 3 120 2 197 8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                </span>
                .
              </>
            )}
          </h1>

          <p className="mt-6 max-w-[510px] text-[14.5px] leading-8 text-muted sm:text-[15.5px]">
            {tr(
              "اختر أي ملف بالماوس واضغط مسافة: تظهر المعاينة فورًا في نافذة عائمة مستقلة دائمًا فوق كل النوافذ — خارج البرنامج، ودون فتح التطبيق الأصلي.",
              "Click any file and hit space: a separate always-on-top floating window appears instantly — outside the app, without opening the original program.",
            )}
          </p>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <a href="#download" className="btn btn-primary group !h-[52px] !rounded-xl !px-6 !text-[14px]">
              <WindowsLogo size={16} />
              {tr("تحميل START LOOK مجانًا", "Download START LOOK free")}
              <Icon name="download" size={15} className="transition-transform group-hover:translate-y-0.5" />
            </a>
            <a href="#demo" className="btn btn-secondary group !h-[52px] !rounded-xl !px-5 !text-[13.5px]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-soft text-accent-text">
                <Icon name="play" size={10} className="-scale-x-100" />
              </span>
              {tr("جرّب النافذة العائمة", "Try the floating window")}
              <Icon name={lang === "ar" ? "arrowLeft" : "arrowRight"} size={14} className="text-faint transition-transform group-hover:translate-x-1" />
            </a>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10.5px] text-faint">
            <span className="flex items-center gap-1.5">
              <Icon name="checkCircle" size={12} className="text-accent" /> {tr("مجاني بلا إعلانات", "Free, no ads")}
            </span>
            <span className="flex items-center gap-1.5">
              <Icon name="shield" size={12} className="text-accent" /> {tr("ملفاتك لا تغادر جهازك", "Files never leave your PC")}
            </span>
            <span className="hidden items-center gap-1.5 sm:flex">
              <Icon name="tray" size={12} /> {tr("يعمل إن كان البرنامج مغلقًا", "Works with the app closed")}
            </span>
          </div>

          <dl className="mt-8 grid max-w-[510px] grid-cols-2 gap-x-4 gap-y-5 border-t border-line pt-6 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="font-mono text-[21px] font-semibold leading-none tracking-tight text-ink">{stat.value}</dt>
                <dd className="mt-1.5 text-[10px] text-faint">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* desktop scene */}
        <div className="relative mx-auto w-full max-w-[540px] lg:max-w-none">
          <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
            <div className="h-[380px] w-[380px] rounded-full bg-accent/[0.12] blur-[80px]" />
          </div>

          <div className="glass relative h-[430px] overflow-hidden rounded-2xl border border-line-strong sm:h-[460px]">
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(120% 90% at 80% 10%, color-mix(in srgb, var(--accent) 26%, transparent), transparent 55%), radial-gradient(80% 80% at 10% 90%, rgba(96,165,250,.2), transparent 60%), linear-gradient(160deg, #0a1622, #071019)",
              }}
            />
            <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)", backgroundSize: "42px 42px" }} />

            {/* taskbar */}
            <div className="absolute inset-x-0 bottom-0 flex h-10 items-center justify-center gap-2 border-t border-white/10 bg-black/40 backdrop-blur-md">
              {["grid", "folder", "globe", "music", "settings"].map((i) => (
                <span key={i} className="flex h-6 w-6 items-center justify-center rounded-md text-white/45">
                  <Icon name={i as "folder"} size={12} />
                </span>
              ))}
              <span className="flex h-7 w-8 items-center justify-center rounded-md border border-accent/40 bg-accent/15">
                <AppLogo size={16} />
              </span>
              <span className="ml-auto mr-2 font-mono text-[8px] text-white/40">10:42</span>
            </div>

            {/* explorer */}
            <div className="absolute right-3 top-6 w-[64%] overflow-hidden rounded-xl border border-white/12 bg-[#0b1420]/80 shadow-xl backdrop-blur-xl">
              <div className="flex items-center gap-1.5 border-b border-white/10 px-2.5 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400/60" />
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400/60" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/60" />
                <span className="mr-2 truncate text-[8.5px] text-white/50">{tr("مشروع الهوية 2026", "Brand project 2026")}</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 p-2">
                {[
                  { t: "image", e: "PNG" },
                  { t: "pdf", e: "PDF" },
                  { t: "video", e: "MP4" },
                  { t: "archive", e: "ZIP" },
                  { t: "code", e: "CS" },
                  { t: "psd", e: "PSD" },
                ].map((f, i) => (
                  <div key={f.e} className={cn("rounded-md border p-1.5", i === 0 ? "border-accent/60 bg-accent/10" : "border-white/10 bg-white/[0.03]")}>
                    <div className="flex h-7 items-center justify-center">
                      <FileTypeIcon type={f.t} size={22} rounded={5} />
                    </div>
                    <div className="mt-1 h-1 w-4/5 rounded bg-white/15" />
                  </div>
                ))}
              </div>
            </div>

            {/* separate floating window */}
            <div
              className="absolute bottom-[54px] left-2 w-[76%] overflow-hidden rounded-xl border border-white/20 shadow-[0_30px_60px_-20px_rgba(0,0,0,.85)] sm:left-3"
              style={{ background: "color-mix(in srgb, var(--solid) 88%, transparent)", backdropFilter: "blur(22px)", ...winStyleVars[settings.winStyle] }}
            >
              <div className="flex items-center justify-between gap-2 border-b border-line px-2 py-1.5">
                <div className="flex min-w-0 items-center gap-1.5">
                  <FileTypeIcon type="image" size={16} rounded={4} />
                  <span className="truncate text-[8.5px] font-bold text-ink">{tr("لقطة-الساحل.png", "coast-shot.png")}</span>
                </div>
                <div className="flex flex-none items-center gap-1 text-faint">
                  <Icon name="pin" size={8} className="text-accent-text" />
                  <Icon name="close" size={8} />
                </div>
              </div>
              <img
                src="https://images.pexels.com/photos/12762343/pexels-photo-12762343.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=520&w=900"
                alt={tr("معاينة صورة ساحلية داخل النافذة العائمة", "Coastal image preview in the floating window")}
                className="h-[112px] w-full object-cover sm:h-[128px]"
                draggable={false}
              />
              <div className="flex items-center justify-between px-2 py-1.5">
                <span className="flex items-center gap-1 text-[7.5px] text-faint">
                  <span className="h-1 w-1 rounded-full bg-emerald-400" /> {tr("دائمًا فوق النوافذ", "Always on top")}
                </span>
                <div className="flex gap-0.5">
                  {["←", "→", "Esc"].map((k) => (
                    <span key={k} dir="ltr" className="rounded border border-line-strong bg-elevated px-1 py-0.5 font-mono text-[7px] text-muted">{k}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="absolute left-3 top-4 z-10 flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/45 px-2 py-1.5 backdrop-blur-md">
              <AppLogo size={16} />
              <div>
                <p className="text-[8px] font-bold text-white/85">START LOOK</p>
                <p className="text-[7px] text-emerald-300/90">{tr("شغال في الصينية", "Running in tray")}</p>
              </div>
            </div>

            <div className="absolute bottom-[58px] right-3 z-10 flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/45 px-2 py-1.5 backdrop-blur-md">
              <Icon name="bolt" size={10} className="text-accent" />
              <span className="font-mono text-[8px] text-white/80">38ms</span>
            </div>
          </div>

          {/* theme chips */}
          <div className="glass relative z-10 mx-auto mt-3 flex w-[96%] flex-wrap items-center justify-center gap-1.5 rounded-xl px-2 py-2 shadow-xl sm:w-[90%]">
            <span className="text-[8.5px] font-semibold text-faint">{tr("ستايل النافذة", "Window style")}</span>
            {winStyles.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => update({ winStyle: style.id })}
                className={cn(
                  "rounded-md border px-1.5 py-1 text-[8.5px] font-semibold transition",
                  settings.winStyle === style.id ? "border-accent-line bg-accent-soft text-accent-text" : "border-line text-muted hover:text-ink",
                )}
              >
                {tr(style.ar, style.en)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-14 max-w-6xl px-4 sm:px-6" data-reveal>
        <div className="flex flex-col items-center gap-4 border-t border-line pt-6 sm:flex-row sm:justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-faint">{tr("يعمل بسلاسة مع", "Works smoothly with")}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
            {[
              { label: "Windows Explorer", icon: "folder" as const },
              { label: "WebView2", icon: "globe" as const },
              { label: "Adobe PSD", icon: "layers" as const },
              { label: "7-Zip / RAR", icon: "archive" as const },
              { label: "Cairo Font", icon: "type" as const },
            ].map((item) => (
              <span key={item.label} className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
                <Icon name={item.icon} size={13} className="text-faint" />
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
